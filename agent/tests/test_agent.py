"""Unit and contract tests for PairVoice's agent logic, controller, and problem catalog.

Written with stdlib ``unittest`` (and ``IsolatedAsyncioTestCase``) so both
``uv run pytest`` and ``python -m unittest`` run them without live LiveKit SDK
or cloud credentials.
"""

from __future__ import annotations

import copy
import json
import re
import sys
import unittest
from pathlib import Path
from typing import Any

AGENT_ROOT = Path(__file__).resolve().parent.parent
REPO_ROOT = AGENT_ROOT.parent
SRC_DIR = AGENT_ROOT / "src"
SCRIPTS_DIR = REPO_ROOT / "scripts"

if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import sync_problems  # noqa: E402

from controller import MentorController  # noqa: E402
from problems import DEFAULT_PROBLEM_ID, PROBLEMS, all_keyterms, problem_catalog  # noqa: E402
from state import (  # noqa: E402
    EditorState,
    is_matching_problem,
    parse_json_object,
    sanitize_single_line,
    validate_code_suggestion,
)


class _FakeEditor:
    def __init__(
        self,
        responses: dict[str, str | Exception] | None = None,
    ) -> None:
        self.responses = responses or {}
        self.calls: list[tuple[str, dict[str, Any]]] = []

    async def __call__(self, method: str, payload: dict[str, Any]) -> str:
        self.calls.append((method, payload))
        result = self.responses.get(method, "ok")
        if isinstance(result, Exception):
            raise result
        return result


class TestSuggestionValidation(unittest.TestCase):
    def test_sanitize_normalizes_crlf_and_outer_newlines(self) -> None:
        self.assertEqual(sanitize_single_line("\r\nconst x = 1;\r\n"), "const x = 1;")

    def test_accepts_single_line_and_standard_for_loop(self) -> None:
        line, err = validate_code_suggestion("const seen = new Map();")
        self.assertIsNone(err)
        self.assertEqual(line, "const seen = new Map();")

        loop, err = validate_code_suggestion("for (let i = 0; i < nums.length; i++) {")
        self.assertIsNone(err)
        self.assertEqual(loop, "for (let i = 0; i < nums.length; i++) {")

        early_ret, err = validate_code_suggestion(
            "if (seen.has(comp)) return [seen.get(comp), i];"
        )
        self.assertIsNone(err)
        self.assertEqual(early_ret, "if (seen.has(comp)) return [seen.get(comp), i];")

    def test_rejects_empty_and_whitespace(self) -> None:
        for raw in ("", "   ", "\n\r\n"):
            line, err = validate_code_suggestion(raw)
            self.assertIsNone(line)
            self.assertIsNotNone(err)

    def test_rejects_multiline_suggestion(self) -> None:
        line, err = validate_code_suggestion("const m = new Map();\nreturn [];")
        self.assertIsNone(line)
        self.assertIn("one line", err.lower())

    def test_rejects_overlong_and_packed_solutions(self) -> None:
        line, err = validate_code_suggestion("const x = " + "'a'" * 60 + ";")
        self.assertIsNone(line)
        self.assertIn("too long", err.lower())

        packed = "const m = new Map(); m.set(1, 0); m.set(2, 1); return [0, 1];"
        line, err = validate_code_suggestion(packed)
        self.assertIsNone(line)
        self.assertIn("multiple statements", err.lower())

        one_liner = "for (let i = 0; i < n; i++) return i;"
        line, err = validate_code_suggestion(one_liner)
        self.assertIsNone(line)
        self.assertIn("multiple statements", err.lower())

    def test_language_specific_validation(self) -> None:
        py_ok, err = validate_code_suggestion("seen: dict[int, int] = {}", "python")
        self.assertIsNone(err)
        self.assertEqual(py_ok, "seen: dict[int, int] = {}")

        py_bad, err = validate_code_suggestion("def f(x): return x", "python")
        self.assertIsNone(py_bad)
        self.assertIn("multiple statements", err.lower())

        rs_ok, err = validate_code_suggestion("let mut seen = HashMap::new();", "rust")
        self.assertIsNone(err)
        self.assertEqual(rs_ok, "let mut seen = HashMap::new();")


class TestParsingAndMatching(unittest.TestCase):
    def test_parse_json_object(self) -> None:
        self.assertEqual(parse_json_object('{"a": 1}'), {"a": 1})
        for bad in (None, "", "{bad", "[]", "123", "null", '"str"'):
            self.assertIsNone(parse_json_object(bad))

    def test_is_matching_problem(self) -> None:
        self.assertTrue(is_matching_problem(None, "two-sum"))
        self.assertTrue(is_matching_problem("two-sum", "two-sum"))
        self.assertFalse(is_matching_problem("merge-intervals", "two-sum"))
        self.assertFalse(is_matching_problem(42, "two-sum"))


class TestEditorState(unittest.TestCase):
    def test_solved_guards_against_empty_or_malformed_runs(self) -> None:
        state = EditorState()
        self.assertFalse(state.solved)
        for run in (
            {},
            {"failures": []},
            {"passed": 0, "total": 0},
            {"passed": 5, "total": 5, "fatalError": "boom"},
        ):
            state.last_run = run
            self.assertFalse(state.solved)

        state.last_run = {"passed": 4, "total": 5}
        self.assertFalse(state.solved)

        state.last_run = {"passed": 5, "total": 5}
        self.assertTrue(state.solved)

    def test_switch_problem_resets_state(self) -> None:
        state = EditorState(
            problem_id="two-sum",
            cursor_line=9,
            last_run={"passed": 5, "total": 5},
            nudges_this_problem=2,
        )
        state.switch_problem("unknown-id")
        self.assertEqual(state.problem_id, "two-sum")
        self.assertIsNotNone(state.last_run)

        state.switch_problem("valid-parentheses")
        self.assertEqual(state.problem_id, "valid-parentheses")
        self.assertIsNone(state.last_run)
        self.assertEqual(state.cursor_line, 1)
        self.assertEqual(state.nudges_this_problem, 0)

    def test_apply_snapshot_clears_last_run_on_explicit_null(self) -> None:
        state = EditorState(
            problem_id="two-sum",
            code="old code",
            last_run={"passed": 5, "total": 5},
        )
        state.apply_snapshot(
            {
                "problemId": "two-sum",
                "code": "function twoSum(nums, target) {\n  \n}\n",
                "cursorLine": 0,
                "lastRun": None,
            },
            identity="student-1",
        )
        self.assertTrue(state.has_editor)
        self.assertEqual(state.user_identity, "student-1")
        self.assertEqual(state.cursor_line, 1)
        self.assertIsNone(state.last_run)
        self.assertFalse(state.solved)

    def test_apply_snapshot_ignores_boolean_cursor(self) -> None:
        state = EditorState(cursor_line=4)
        state.apply_snapshot({"cursorLine": True}, identity="student-1")
        self.assertEqual(state.cursor_line, 4)

    def test_context_block_distinguishes_unseen_vs_empty_editor(self) -> None:
        unseen = EditorState()
        self.assertIn("editor not visible yet", unseen.context_block())

        empty = EditorState(has_editor=True, code="   \n")
        self.assertIn("editor is currently empty", empty.context_block())

        with_code = EditorState(
            has_editor=True,
            code="function twoSum(nums, target) {\n  return [];\n}",
            cursor_line=2,
            last_run={
                "passed": 0,
                "total": 5,
                "failures": [
                    {"input": "[2,7], 9", "expected": "[0,1]", "actual": "[]"},
                    "malformed-entry",
                ],
            },
        )
        ctx = with_code.context_block()
        self.assertIn("  2|   return [];", ctx)
        self.assertIn("Last run: 0/5 tests passed.", ctx)
        self.assertIn("expected [0,1], got []", ctx)


class TestMentorControllerAsync(unittest.IsolatedAsyncioTestCase):
    async def test_dictate_code_line_validation_and_rpc(self) -> None:
        editor = _FakeEditor()
        ctrl = MentorController(EditorState(), editor)

        msg = await ctrl.dictate_code_line(2, "const a = 1;\nconst b = 2;")
        self.assertIn("one line", msg.lower())
        self.assertEqual(editor.calls, [])
        self.assertEqual(ctrl.state.dictations_this_problem, 0)

        ok = await ctrl.dictate_code_line(2, "const seen = new Map();\n")
        self.assertIn("suggested in their editor", ok)
        self.assertEqual(ctrl.state.dictations_this_problem, 1)
        self.assertEqual(ctrl.state.hint_rung, 4)
        self.assertEqual(
            editor.calls,
            [("pairvoice.suggestLine", {"line": 2, "code": "const seen = new Map();"})],
        )

        # Hard dictation cap blocks further dictations on the same problem
        capped = MentorController(
            EditorState(), _FakeEditor(), max_dictations_per_problem=2
        )
        await capped.dictate_code_line(2, "const a = 1;")
        await capped.dictate_code_line(3, "const b = 2;")
        blocked = await capped.dictate_code_line(4, "return [0, 1];")
        self.assertIn("already dictated 2 lines", blocked.lower())
        self.assertEqual(capped.state.dictations_this_problem, 2)

        # Setting max_dictations_per_problem <= 0 disables the per-problem cap
        unlimited = MentorController(
            EditorState(), _FakeEditor(), max_dictations_per_problem=0
        )
        for line_no in range(2, 7):
            res = await unlimited.dictate_code_line(line_no, f"const x{line_no} = 1;")
            self.assertIn("suggested in their editor", res)
            self.assertIn("no cap", res)
            self.assertNotIn("0 dictations left", res)
        self.assertEqual(unlimited.state.dictations_this_problem, 5)

        # Socratic mode blocks dictation even when max_dictations_per_problem == 0
        socratic_state = EditorState(mentor_mode="socratic")
        socratic_editor = _FakeEditor()
        socratic = MentorController(
            socratic_state, socratic_editor, max_dictations_per_problem=0
        )
        blocked_socratic = await socratic.dictate_code_line(2, "const a = 1;")
        self.assertIn("socratic", blocked_socratic.lower())
        self.assertEqual(socratic_editor.calls, [])
        self.assertEqual(socratic_state.dictations_this_problem, 0)

        # Pair mode bypasses balanced dictation cap
        pair_state = EditorState(mentor_mode="pair")
        pair = MentorController(pair_state, _FakeEditor(), max_dictations_per_problem=2)
        for line_no in range(2, 6):
            res = await pair.dictate_code_line(line_no, f"const p{line_no} = 1;")
            self.assertIn("pair mode", res.lower())
            self.assertIn("no cap", res.lower())
        self.assertEqual(pair_state.dictations_this_problem, 4)

        # Mock interview mode blocks dictation even in pair mode with cap=0
        iv_state = EditorState(
            mentor_mode="pair", interview_active=True, interview_phase="code"
        )
        iv_editor = _FakeEditor()
        iv_ctrl = MentorController(iv_state, iv_editor, max_dictations_per_problem=0)
        blocked_iv = await iv_ctrl.dictate_code_line(2, "const a = 1;")
        self.assertIn("mock interview", blocked_iv.lower())
        self.assertEqual(iv_editor.calls, [])

        offline = MentorController(
            EditorState(),
            _FakeEditor({"pairvoice.suggestLine": RuntimeError("offline")}),
        )
        fallback = await offline.dictate_code_line(2, "const seen = new Map();")
        self.assertIn("not connected", fallback.lower())
        self.assertEqual(offline.state.dictations_this_problem, 0)

    async def test_hint_rung_progression_metrics_and_reset(self) -> None:
        state = EditorState(problem_id="two-sum")
        ctrl = MentorController(state, _FakeEditor())

        msg1 = ctrl.record_hint_rung(1)
        self.assertIn("1/4", msg1)
        self.assertEqual(state.hint_rung, 1)
        self.assertEqual(state.hints_given, 1)

        # Recording a lower rung increments hints_given without regressing hint_rung
        ctrl.record_hint_rung(3)
        ctrl.record_hint_rung(2)
        self.assertEqual(state.hint_rung, 3)
        self.assertEqual(state.hints_given, 3)
        self.assertIn("hint rung 3/4", state.context_block())

        await ctrl.run_tests()
        metrics = state.session_metrics()
        self.assertEqual(metrics["problem_id"], "two-sum")
        self.assertEqual(metrics["hint_rung"], 3)
        self.assertEqual(metrics["hints_given"], 3)
        self.assertEqual(metrics["test_runs"], 0)  # invalid JSON mock wasn't counted

        # editor_reset clears hint ladder & dictation metrics
        ctrl.handle_event_message(
            json.dumps({"type": "editor_reset", "problemId": "two-sum"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=lambda _: None,
        )
        self.assertEqual(state.hint_rung, 0)
        self.assertEqual(state.hints_given, 0)
        self.assertEqual(state.dictations_this_problem, 0)

    async def test_highlight_line_success_and_fallback(self) -> None:
        ctrl = MentorController(EditorState(), _FakeEditor())
        self.assertEqual(await ctrl.highlight_line(3, "check edge"), "Highlighted.")

        offline = MentorController(
            EditorState(),
            _FakeEditor({"pairvoice.highlightLine": RuntimeError("offline")}),
        )
        self.assertIn("not connected", (await offline.highlight_line(3, "x")).lower())

    async def test_run_tests_branches_and_cleanup(self) -> None:
        # RPC failure discards expecting_tool_event
        offline = MentorController(
            EditorState(), _FakeEditor({"pairvoice.runTests": RuntimeError("timeout")})
        )
        self.assertIn("not connected", (await offline.run_tests()).lower())
        self.assertNotIn("tests_run", offline.expecting_tool_event)

        # Malformed JSON discards expecting_tool_event
        bad_json = MentorController(
            EditorState(), _FakeEditor({"pairvoice.runTests": "{not-json"})
        )
        self.assertIn("could not read", (await bad_json.run_tests()).lower())
        self.assertNotIn("tests_run", bad_json.expecting_tool_event)

        # Fatal error
        fatal = MentorController(
            EditorState(),
            _FakeEditor(
                {"pairvoice.runTests": json.dumps({"fatalError": "SyntaxError"})}
            ),
        )
        self.assertIn("SyntaxError", await fatal.run_tests())

        # Partial failure
        partial = MentorController(
            EditorState(),
            _FakeEditor(
                {
                    "pairvoice.runTests": json.dumps(
                        {
                            "passed": 2,
                            "total": 5,
                            "failures": [
                                {"input": "a", "expected": "b", "actual": "c"}
                            ],
                        }
                    )
                }
            ),
        )
        self.assertIn("2 of 5 tests passed", await partial.run_tests())
        self.assertFalse(partial.state.solved)

        # All passed
        solved = MentorController(
            EditorState(),
            _FakeEditor(
                {
                    "pairvoice.runTests": json.dumps(
                        {"passed": 5, "total": 5, "failures": []}
                    )
                }
            ),
        )
        self.assertIn("All 5 tests passed", await solved.run_tests())
        self.assertTrue(solved.state.solved)

    async def test_open_problem_failure_cleanup_and_simulation_mode(self) -> None:
        ctrl = MentorController(EditorState(problem_id="two-sum"), _FakeEditor())
        unknown = await ctrl.open_problem("does-not-exist")
        self.assertIn("Unknown problem", unknown)

        # Non-simulation RPC failure keeps old problem and discards expecting_tool_event
        failing = MentorController(
            EditorState(problem_id="two-sum"),
            _FakeEditor({"pairvoice.openProblem": RuntimeError("disconnected")}),
            is_simulation=False,
        )
        msg = await failing.open_problem("climbing-stairs")
        self.assertIn("could not switch", msg.lower())
        self.assertEqual(failing.state.problem_id, "two-sum")
        self.assertNotIn("problem_opened", failing.expecting_tool_event)

        # Simulation mode switches state even without browser RPC
        sim = MentorController(
            EditorState(problem_id="two-sum"),
            _FakeEditor({"pairvoice.openProblem": RuntimeError("no browser")}),
            is_simulation=True,
        )
        msg = await sim.open_problem("climbing-stairs")
        self.assertIn("Opened Climbing Stairs", msg)
        self.assertEqual(sim.state.problem_id, "climbing-stairs")
        self.assertNotIn("problem_opened", sim.expecting_tool_event)

    async def test_event_message_dedup_stale_reset_and_ack(self) -> None:
        replies: list[str] = []
        state = EditorState(problem_id="two-sum", nudges_this_problem=2)
        ctrl = MentorController(state, _FakeEditor())

        # Bad JSON
        self.assertFalse(ctrl.handle_editor_message("[]", "u1"))
        self.assertIsNone(
            ctrl.handle_event_message(
                "{bad", "u1", can_speak_now=lambda: True, trigger_reply=replies.append
            )
        )

        # Deduplicated tool event updates state without speaking twice
        ctrl.expecting_tool_event.add("tests_run")
        status = ctrl.handle_event_message(
            json.dumps(
                {
                    "type": "tests_run",
                    "problemId": "two-sum",
                    "run": {"passed": 3, "total": 5, "failures": []},
                }
            ),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(status, "deduplicated")
        self.assertEqual(state.last_run["passed"], 3)
        self.assertEqual(replies, [])

        # Stale tests_run for different problem is ignored
        status = ctrl.handle_event_message(
            json.dumps(
                {
                    "type": "tests_run",
                    "problemId": "merge-intervals",
                    "run": {"passed": 5, "total": 5, "failures": []},
                }
            ),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(status, "stale")
        self.assertEqual(state.last_run["passed"], 3)
        self.assertEqual(replies, [])

        # Matching tests_run triggers reply when listening
        status = ctrl.handle_event_message(
            json.dumps(
                {
                    "type": "tests_run",
                    "problemId": "two-sum",
                    "run": {"passed": 5, "total": 5, "failures": []},
                }
            ),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(status, "replied")
        self.assertTrue(state.solved)
        self.assertEqual(len(replies), 1)
        self.assertIn("ALL passed", replies[0])

        # editor_reset clears run & nudge count on matching problem only
        stale_reset = ctrl.handle_event_message(
            json.dumps({"type": "editor_reset", "problemId": "merge-intervals"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(stale_reset, "stale")
        self.assertIsNotNone(state.last_run)

        reset = ctrl.handle_event_message(
            json.dumps({"type": "editor_reset", "problemId": "two-sum"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(reset, "reset")
        self.assertIsNone(state.last_run)
        self.assertEqual(state.nudges_this_problem, 0)

        # language_changed updates active language cleanly
        lang_ev = ctrl.handle_event_message(
            json.dumps({"type": "language_changed", "language": "rust"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(lang_ev, "acknowledged")
        self.assertEqual(state.language, "rust")
        self.assertIn("Language: Rust", state.context_block())

        # mentor_mode_changed updates active mentor mode cleanly
        mode_ev = ctrl.handle_event_message(
            json.dumps({"type": "mentor_mode_changed", "mentorMode": "socratic"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(mode_ev, "acknowledged")
        self.assertEqual(state.mentor_mode, "socratic")
        self.assertIn("Mentor mode: Socratic", state.context_block())

        state.apply_snapshot({"problemId": "two-sum", "mentorMode": "pair"}, "u1")
        self.assertEqual(state.mentor_mode, "pair")
        self.assertIn("Mentor mode: Pair Programmer", state.context_block())

        iv_ev = ctrl.handle_event_message(
            json.dumps(
                {
                    "type": "interview_state_changed",
                    "active": True,
                    "phase": "approach",
                    "persona": "strict",
                    "remainingMin": 22,
                }
            ),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(iv_ev, "acknowledged")
        self.assertTrue(state.interview_active)
        self.assertEqual(state.interview_phase, "approach")
        self.assertEqual(state.interview_persona, "strict")
        self.assertEqual(state.interview_remaining_min, 22)
        self.assertIn(
            "Mock interview ACTIVE: persona=strict, phase=approach, ~22m left",
            state.context_block(),
        )

        state.apply_snapshot(
            {"problemId": "two-sum", "interview": {"active": False}}, "u1"
        )
        self.assertFalse(state.interview_active)
        self.assertNotIn("Mock interview ACTIVE", state.context_block())

        # suggestion_accepted acknowledged
        ack = ctrl.handle_event_message(
            json.dumps({"type": "suggestion_accepted", "code": "const x = 1;"}),
            "u1",
            can_speak_now=lambda: True,
            trigger_reply=replies.append,
        )
        self.assertEqual(ack, "acknowledged")


class TestProblemCatalogSyncAndContracts(unittest.TestCase):
    def test_generated_files_match_shared_source(self) -> None:
        source = sync_problems.load_source_problems()
        sync_problems.validate_source(source)
        expected_agent, expected_index, expected_full = sync_problems.build_outputs(
            source
        )

        self.assertEqual(
            sync_problems.AGENT_OUT.read_text(encoding="utf-8"), expected_agent
        )
        self.assertEqual(
            sync_problems.WEB_INDEX_OUT.read_text(encoding="utf-8"), expected_index
        )
        self.assertEqual(
            sync_problems.WEB_FULL_OUT.read_text(encoding="utf-8"), expected_full
        )
        self.assertEqual(
            sync_problems.WEB_HINTS_OUT.read_text(encoding="utf-8"),
            sync_problems.build_hints_json(source),
        )
        hints_map = json.loads(sync_problems.WEB_HINTS_OUT.read_text(encoding="utf-8"))
        self.assertEqual(len(hints_map), len(source))
        for item in hints_map.values():
            self.assertNotIn("keyterms", item)
            self.assertIn("hintLadder", item)
            self.assertIn("insight", item)

    def test_validate_source_rejects_invalid_entries(self) -> None:
        base = sync_problems.load_source_problems()

        dup = copy.deepcopy(base)
        dup.append(copy.deepcopy(base[0]))
        with self.assertRaises(ValueError):
            sync_problems.validate_source(dup)

        bad_compare = copy.deepcopy(base)
        bad_compare[0]["compare"] = "unordered"
        with self.assertRaises(ValueError):
            sync_problems.validate_source(bad_compare)

        missing_mentor = copy.deepcopy(base)
        del missing_mentor[0]["mentor"]["hint_ladder"]
        with self.assertRaises(ValueError):
            sync_problems.validate_source(missing_mentor)

        empty_tests = copy.deepcopy(base)
        empty_tests[0]["tests"] = []
        with self.assertRaises(ValueError):
            sync_problems.validate_source(empty_tests)

    def test_web_catalog_excludes_private_mentor_notes(self) -> None:
        forbidden = {
            "mentor",
            "insight",
            "pitfalls",
            "hint_ladder",
            "optimal",
            "keyterms",
        }
        for path in (sync_problems.WEB_INDEX_OUT, sync_problems.WEB_FULL_OUT):
            web_data = json.loads(path.read_text(encoding="utf-8"))
            for item in web_data:
                self.assertEqual(set(item.keys()) & forbidden, set())
                self.assertIn("sheets", item)
                self.assertIn("sheetPlacements", item)
                self.assertTrue(item["sheets"])

    def test_multi_sheet_counts_and_unique_placements(self) -> None:
        web_index = json.loads(sync_problems.WEB_INDEX_OUT.read_text(encoding="utf-8"))
        ids = [p["id"] for p in web_index]
        self.assertEqual(len(ids), len(set(ids)), "Duplicate problem ids found")

        nc = [p for p in web_index if "neetcode-150" in p["sheets"]]
        striver = [p for p in web_index if "striver-a2z" in p["sheets"]]
        lb = [p for p in web_index if "love-babbar-450" in p["sheets"]]
        self.assertEqual(len(nc), 150)
        self.assertEqual(len(striver), 495)
        self.assertEqual(len(lb), 588)

        for sheet in ("neetcode-150", "striver-a2z", "love-babbar-450"):
            seen_slots: set[tuple[int, int]] = set()
            for p in web_index:
                if sheet not in p["sheets"]:
                    continue
                pl = p["sheetPlacements"][sheet]
                slot = (pl["sectionOrder"], pl["order"])
                self.assertNotIn(
                    slot,
                    seen_slots,
                    f"Duplicate placement {slot} in {sheet} for {p['id']}",
                )
                seen_slots.add(slot)

    def test_agent_helpers_and_keyterms(self) -> None:
        self.assertIn(DEFAULT_PROBLEM_ID, PROBLEMS)
        self.assertIn("valid-parentheses", problem_catalog())
        terms = all_keyterms()
        self.assertEqual(len(terms), len(set(terms)))
        self.assertIn("stack", terms)
        self.assertIn("Fibonacci", terms)

    def test_cross_language_topics_and_rpc_contract(self) -> None:
        agent_src = (SRC_DIR / "agent.py").read_text(encoding="utf-8")
        ctrl_src = (SRC_DIR / "controller.py").read_text(encoding="utf-8")
        bridge_src = (REPO_ROOT / "web" / "hooks" / "usePairVoiceBridge.ts").read_text(
            encoding="utf-8"
        )

        # Text stream topics match
        for topic in ("pairvoice.editor", "pairvoice.event"):
            self.assertIn(f'"{topic}"', agent_src)
            self.assertIn(f"'{topic}'", bridge_src)

        # Every RPC method called by controller.py is registered in usePairVoiceBridge.ts
        called_rpcs = set(
            re.findall(r'_call_editor\(\s*"(pairvoice\.[a-zA-Z]+)"', ctrl_src)
        )
        registered_rpcs = set(
            re.findall(r"'(pairvoice\.[a-zA-Z]+)':\s*async", bridge_src)
        )
        self.assertTrue(called_rpcs)
        self.assertTrue(
            called_rpcs.issubset(registered_rpcs),
            f"Unregistered RPCs: {called_rpcs - registered_rpcs}",
        )

    def test_scenarios_yaml_covers_all_sections_and_valid_ids(self) -> None:
        scenarios_text = (AGENT_ROOT / "scenarios.yaml").read_text(encoding="utf-8")
        self.assertNotIn("\t", scenarios_text)

        ids = re.findall(r"^\s*-\s+id:\s+(\S+)", scenarios_text, re.MULTILINE)
        self.assertEqual(len(ids), len(set(ids)), f"Duplicate scenario ids: {ids}")

        self.assertGreaterEqual(len(PROBLEMS), 150)
        self.assertIn("trapping-rain-water", PROBLEMS)
        self.assertIn("largest-rectangle-histogram", PROBLEMS)

        labels = re.findall(
            r"^\s*(?:-\s+)?label:\s+(.+)$", scenarios_text, re.MULTILINE
        )
        self.assertGreaterEqual(len(labels), 27)
        self.assertEqual(len(labels), len(set(labels)), "Duplicate scenario labels")

        problem_ids = re.findall(
            r"^\s+problem_id:\s+(\S+)", scenarios_text, re.MULTILINE
        )
        for pid in problem_ids:
            self.assertIn(pid, PROBLEMS, f"Unknown problem_id in scenarios.yaml: {pid}")
        nc_sections = {
            p.section for p in PROBLEMS.values() if "neetcode-150" in p.sheets
        }
        covered_sections = {
            PROBLEMS[pid].section for pid in problem_ids if pid in PROBLEMS
        }
        self.assertEqual(
            nc_sections - covered_sections,
            set(),
            f"Missing sections in scenarios.yaml: {sorted(nc_sections - covered_sections)}",
        )


if __name__ == "__main__":
    unittest.main()
