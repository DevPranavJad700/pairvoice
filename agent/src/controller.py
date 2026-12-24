"""SDK-free async controller for PairVoice's editor tools and incoming browser events.

Separating tool orchestration and event handling from LiveKit's Agent class lets
unit tests exercise every async branch directly using simple fake callbacks.
"""

from __future__ import annotations

import json
import logging
from collections.abc import Awaitable, Callable
from typing import Any

from problems import PROBLEMS, language_label, problem_catalog
from state import (
    MAX_HINT_RUNG,
    EditorState,
    is_matching_problem,
    parse_json_object,
    validate_code_suggestion,
)

logger = logging.getLogger("pairvoice")

DEFAULT_MAX_DICTATIONS_PER_PROBLEM = 3

CallEditorFn = Callable[[str, dict[str, Any]], Awaitable[str]]
CanSpeakFn = Callable[[], bool]
TriggerReplyFn = Callable[[str], None]


class MentorController:
    """Coordinates EditorState updates, anti-spoiler caps, RPC tools, and event dedup."""

    def __init__(
        self,
        state: EditorState,
        call_editor: CallEditorFn,
        *,
        is_simulation: bool = False,
        max_dictations_per_problem: int = DEFAULT_MAX_DICTATIONS_PER_PROBLEM,
    ) -> None:
        self.state = state
        self._call_editor = call_editor
        self.is_simulation = is_simulation
        self.max_dictations_per_problem = max_dictations_per_problem
        # Set while a tool triggers a front-end action, so the matching event
        # from the app doesn't cause a second, duplicate reply.
        self.expecting_tool_event: set[str] = set()

    def record_hint_rung(self, rung: int) -> str:
        """Record which hint-ladder rung (1-4) is being delivered."""
        current = self.state.record_hint(rung)
        logger.info(
            "hint_recorded problem=%s rung=%d total_hints=%d",
            self.state.problem_id,
            current,
            self.state.hints_given,
        )
        return (
            f"Recorded hint rung {current}/{MAX_HINT_RUNG}. "
            "Deliver only that rung briefly and let the student respond."
        )

    async def dictate_code_line(self, line_number: int, code: str) -> str:
        if self.state.interview_active:
            logger.info(
                "dictation_blocked_interview problem=%s phase=%s",
                self.state.problem_id,
                self.state.interview_phase,
            )
            return (
                "Mock interview mode is active. Do not dictate code — keep the candidate "
                "driving and give at most a subtle nudge matching the interview persona."
            )

        mode = self.state.mentor_mode
        if mode == "socratic":
            logger.info(
                "dictation_blocked_socratic problem=%s",
                self.state.problem_id,
            )
            return (
                "Mentor mode is Socratic (questions only). Do not dictate code right "
                "now — ask one guiding question or name the concept instead."
            )

        enforce_cap = mode != "pair" and self.max_dictations_per_problem > 0
        if (
            enforce_cap
            and self.state.dictations_this_problem >= self.max_dictations_per_problem
        ):
            logger.info(
                "dictation_capped problem=%s used=%d cap=%d",
                self.state.problem_id,
                self.state.dictations_this_problem,
                self.max_dictations_per_problem,
            )
            return (
                f"You have already dictated {self.max_dictations_per_problem} lines on this "
                "problem. Do not dictate another line — coach with a guiding question or "
                "plain-English pseudocode instead so the student finishes it themselves."
            )

        clean_line, error = validate_code_suggestion(code, self.state.language)
        if error is not None or clean_line is None:
            return (
                error
                or f"Provide exactly one line of {language_label(self.state.language)}."
            )

        try:
            await self._call_editor(
                "pairvoice.suggestLine", {"line": line_number, "code": clean_line}
            )
        except Exception as e:
            logger.info("dictate fallback, editor unavailable: %s", e)
            return "The editor is not connected. Say the single line out loud instead."

        used = self.state.record_dictation()
        if enforce_cap:
            remaining = max(0, self.max_dictations_per_problem - used)
            limit_note = f"{remaining} dictations left on this problem"
        elif mode == "pair":
            limit_note = f"{used} dictated on this problem, pair mode — no cap"
        else:
            limit_note = f"{used} dictated on this problem, no cap"
        return (
            f"The line is now suggested in their editor ({limit_note}) and they press "
            "Tab to accept it. Mention it naturally, for example 'try this on line "
            "two', never say 'ghost text' or 'tool', and don't read the code twice."
        )

    async def highlight_line(self, line_number: int, note: str) -> str:
        try:
            await self._call_editor(
                "pairvoice.highlightLine", {"line": line_number, "note": note}
            )
        except Exception as e:
            logger.info("highlight unavailable: %s", e)
            return "The editor is not connected. Describe the line out loud instead."
        return "Highlighted."

    async def run_tests(self) -> str:
        self.expecting_tool_event.add("tests_run")
        try:
            raw = await self._call_editor("pairvoice.runTests", {})
        except Exception as e:
            self.expecting_tool_event.discard("tests_run")
            logger.info("run_tests unavailable: %s", e)
            return (
                "The editor is not connected, so tests can't run. "
                "Ask the student to press Run tests."
            )

        run = parse_json_object(raw)
        if run is None:
            self.expecting_tool_event.discard("tests_run")
            logger.warning("invalid run_tests RPC payload: %r", raw)
            return (
                "Could not read the test results. Ask the student to press Run tests."
            )

        self.state.record_test_run(run)
        if run.get("fatalError"):
            return f"The code could not run: {run['fatalError']}"
        if self.state.solved:
            logger.info("problem_solved metrics=%s", self.state.session_metrics())
            return (
                f"All {run['total']} tests passed. "
                "Celebrate briefly, then ask about time and space complexity."
            )
        return (
            f"{run.get('passed', 0)} of {run.get('total', 0)} tests passed. Failures: "
            + json.dumps(run.get("failures", []))
            + ". Give one hint about the first failure, not the fix."
        )

    async def open_problem(self, problem_id: str) -> str:
        if problem_id not in PROBLEMS:
            return f"Unknown problem. Available: {problem_catalog()}"

        self.expecting_tool_event.add("problem_opened")
        try:
            await self._call_editor("pairvoice.openProblem", {"problemId": problem_id})
        except Exception as e:
            self.expecting_tool_event.discard("problem_opened")
            logger.info("open_problem unavailable: %s", e)
            if not self.is_simulation:
                return (
                    f"The editor could not switch to {PROBLEMS[problem_id].title}. "
                    "Ask the student to pick it from the problem list."
                )

        if problem_id != self.state.problem_id:
            logger.info("problem_exit metrics=%s", self.state.session_metrics())
        self.state.switch_problem(problem_id)
        return (
            f"Opened {PROBLEMS[problem_id].title}. "
            "Ask them to read it and restate it in their own words."
        )

    def handle_editor_message(self, raw: str, identity: str) -> bool:
        data = parse_json_object(raw)
        if data is None:
            logger.warning("bad editor payload from %s", identity)
            return False
        self.state.apply_snapshot(data, identity)
        return True

    def handle_event_message(
        self,
        raw: str,
        identity: str,
        *,
        can_speak_now: CanSpeakFn,
        trigger_reply: TriggerReplyFn,
    ) -> str | None:
        event = parse_json_object(raw)
        if event is None:
            logger.warning("bad event payload from %s", identity)
            return None

        kind = event.get("type")
        self.state.user_identity = identity
        self.state.mark_activity()

        if kind in self.expecting_tool_event:
            self.expecting_tool_event.discard(kind)
            if kind == "tests_run" and is_matching_problem(
                event.get("problemId"), self.state.problem_id
            ):
                run = event.get("run")
                if run is None or isinstance(run, dict):
                    self.state.last_run = run
            return "deduplicated"

        if kind == "tests_run":
            if not is_matching_problem(event.get("problemId"), self.state.problem_id):
                logger.debug(
                    "ignoring stale tests_run for %r (active: %r)",
                    event.get("problemId"),
                    self.state.problem_id,
                )
                return "stale"
            run = event.get("run")
            if run is None or isinstance(run, dict):
                self.state.record_test_run(run)
            if not can_speak_now() or self.state.last_run is None:
                return "updated_silent"
            if self.state.solved:
                logger.info("problem_solved metrics=%s", self.state.session_metrics())
                instructions = (
                    "The student just ran the tests and they ALL passed. "
                    "Celebrate in one short sentence, then ask them about the time and space complexity."
                )
            else:
                instructions = (
                    "The student just ran the tests and some failed. "
                    "In one or two sentences, point them at the first failing case with a question, "
                    "not the fix. You may highlight the relevant line."
                )
            trigger_reply(f"{instructions}\n\n{self.state.context_block()}")
            return "replied"

        if kind == "problem_opened":
            pid = event.get("problemId")
            if isinstance(pid, str) and pid in PROBLEMS:
                if pid != self.state.problem_id:
                    logger.info("problem_exit metrics=%s", self.state.session_metrics())
                self.state.switch_problem(pid)
            if can_speak_now():
                trigger_reply(
                    "The student just opened a new problem. In one sentence, name it and ask them "
                    f"to restate it in their own words.\n\n{self.state.context_block()}"
                )
                return "replied"
            return "updated_silent"

        if kind == "editor_reset":
            if is_matching_problem(event.get("problemId"), self.state.problem_id):
                self.state.reset_problem_metrics()
                return "reset"
            return "stale"

        if kind == "language_changed":
            lang = event.get("language")
            if isinstance(lang, str):
                self.state.set_language(lang)
            return "acknowledged"

        if kind == "mentor_mode_changed":
            mode = event.get("mentorMode")
            if isinstance(mode, str):
                self.state.set_mentor_mode(mode)
            return "acknowledged"

        if kind == "interview_state_changed":
            self.state.set_interview_state(
                active=bool(event.get("active")),
                phase=str(event.get("phase") or ""),
                persona=str(event.get("persona") or "balanced"),
                remaining_min=event.get("remainingMin"),
            )
            return "acknowledged"

        if kind == "suggestion_accepted":
            logger.debug("student accepted suggestion on %s", self.state.problem_id)
            return "acknowledged"

        return "ignored"
