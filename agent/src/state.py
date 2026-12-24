"""Pure state and validation helpers for PairVoice.

Kept free of LiveKit imports so unit tests can exercise all editor state,
language awareness, hint-ladder progression, validation, and session metrics
directly without network or SDK setup.
"""

from __future__ import annotations

import json
import re
import textwrap
import time
from dataclasses import dataclass, field
from typing import Any

from problems import (
    DEFAULT_LANGUAGE,
    DEFAULT_PROBLEM_ID,
    LANGUAGE_LABELS,
    PROBLEMS,
    MentorNotes,
    language_label,
)

MAX_SUGGESTION_CHARS = 160
MAX_HINT_RUNG = 4
DEFAULT_MENTOR_MODE = "balanced"
MENTOR_MODE_LABELS = {
    "socratic": "Socratic (questions only, no code dictation)",
    "balanced": "Balanced (hint ladder, guided single-line nudges)",
    "pair": "Pair Programmer (co-code freely, no dictation cap)",
}
_LOOP_AND_RETURN_RE = re.compile(r"\b(?:for|while)\s*\(.*\breturn\b")

RUNG_LABELS = {
    0: "none yet",
    1: "guiding question",
    2: "concept named",
    3: "pseudocode described",
    4: "one line dictated",
}


def sanitize_single_line(code: str) -> str:
    """Normalize line endings and trim surrounding blank newlines."""
    return code.replace("\r\n", "\n").replace("\r", "\n").strip("\n")


def validate_code_suggestion(
    code: str, language: str = DEFAULT_LANGUAGE
) -> tuple[str | None, str | None]:
    """Validate that a dictated code suggestion is a single concise line.

    Applies language-appropriate checks across JS, TS, Python, Java, C++, C, C#,
    and Rust. Returns ``(clean_line, None)`` when valid, or ``(None, error)``.
    """
    lang_name = language_label(language)
    if not isinstance(code, str):
        return None, f"No code was provided. Provide exactly one line of {lang_name}."

    normalized = sanitize_single_line(code)
    non_empty_lines = [line for line in normalized.split("\n") if line.strip()]
    if not non_empty_lines:
        return None, f"No code was provided. Provide exactly one line of {lang_name}."
    if len(non_empty_lines) > 1:
        return (
            None,
            "Only one line of code may be dictated per request. Call the tool again with a single line.",
        )

    line = non_empty_lines[0].rstrip()
    if len(line) > MAX_SUGGESTION_CHARS:
        return (
            None,
            f"That line is too long for a single-line hint. Give one concise line of {lang_name}.",
        )

    if language == "python":
        if line.count(";") >= 2 or (
            ":" in line and "return " in line and line.startswith("def ")
        ):
            return (
                None,
                "That packs multiple statements into one line. Dictate only one single step of Python.",
            )
    elif line.count(";") >= 3 or _LOOP_AND_RETURN_RE.search(line):
        return (
            None,
            "That packs multiple statements into one line. Dictate only one single step of code.",
        )

    return line, None


def parse_json_object(raw: str | None) -> dict[str, Any] | None:
    """Parse JSON and return it only if it is an object (dict)."""
    if not raw or not isinstance(raw, str):
        return None
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        return None
    return parsed if isinstance(parsed, dict) else None


def is_matching_problem(event_problem_id: Any, active_problem_id: str) -> bool:
    """Guard against stale events arriving after a problem switch."""
    if event_problem_id is None:
        return True
    return isinstance(event_problem_id, str) and event_problem_id == active_problem_id


@dataclass
class EditorState:
    """The latest picture of the student's editor, fed by the web app."""

    problem_id: str = DEFAULT_PROBLEM_ID
    language: str = DEFAULT_LANGUAGE
    mentor_mode: str = DEFAULT_MENTOR_MODE
    interview_active: bool = False
    interview_phase: str = ""
    interview_persona: str = "balanced"
    interview_remaining_min: int | None = None
    code: str = ""
    cursor_line: int = 1
    last_run: dict[str, Any] | None = None
    has_editor: bool = False
    user_identity: str | None = None
    last_activity: float = field(default_factory=time.monotonic)
    nudges_this_problem: int = 0
    nudged_since_activity: bool = False
    hint_rung: int = 0
    hints_given: int = 0
    dictations_this_problem: int = 0
    test_runs_this_problem: int = 0
    problem_started_at: float = field(default_factory=time.monotonic)

    @property
    def notes(self) -> MentorNotes:
        return PROBLEMS.get(self.problem_id) or PROBLEMS[DEFAULT_PROBLEM_ID]

    @property
    def solved(self) -> bool:
        run = self.last_run
        if not isinstance(run, dict) or run.get("fatalError"):
            return False
        total = run.get("total")
        passed = run.get("passed")
        return isinstance(total, int) and total > 0 and passed == total

    def mark_activity(self) -> None:
        self.last_activity = time.monotonic()
        self.nudged_since_activity = False

    def reset_problem_metrics(self) -> None:
        self.last_run = None
        self.cursor_line = 1
        self.nudges_this_problem = 0
        self.hint_rung = 0
        self.hints_given = 0
        self.dictations_this_problem = 0
        self.test_runs_this_problem = 0
        self.problem_started_at = time.monotonic()

    def switch_problem(self, problem_id: str) -> None:
        if problem_id in PROBLEMS and problem_id != self.problem_id:
            self.problem_id = problem_id
            self.reset_problem_metrics()
        self.mark_activity()

    def set_language(self, lang: str) -> bool:
        if lang in LANGUAGE_LABELS and lang != self.language:
            self.language = lang
            self.last_run = None
            self.mark_activity()
            return True
        return False

    def set_mentor_mode(self, mode: str) -> bool:
        normalized = mode.strip().lower()
        if normalized in MENTOR_MODE_LABELS and normalized != self.mentor_mode:
            self.mentor_mode = normalized
            self.mark_activity()
            return True
        return False

    def set_interview_state(
        self,
        *,
        active: bool,
        phase: str = "",
        persona: str = "balanced",
        remaining_min: int | None = None,
    ) -> None:
        self.interview_active = bool(active)
        self.interview_phase = phase.strip().lower() if isinstance(phase, str) else ""
        if persona in ("supportive", "balanced", "strict"):
            self.interview_persona = persona
        self.interview_remaining_min = (
            max(0, int(remaining_min))
            if isinstance(remaining_min, (int, float))
            and not isinstance(remaining_min, bool)
            else None
        )
        self.mark_activity()

    def record_hint(self, rung: int) -> int:
        """Record a hint rung (1-4), advancing state monotonically."""
        clamped = min(max(int(rung), 1), MAX_HINT_RUNG)
        if clamped > self.hint_rung:
            self.hint_rung = clamped
        self.hints_given += 1
        return self.hint_rung

    def record_dictation(self) -> int:
        """Record a code-line dictation and advance hint_rung to 4."""
        self.dictations_this_problem += 1
        self.record_hint(MAX_HINT_RUNG)
        return self.dictations_this_problem

    def record_test_run(self, run: dict[str, Any] | None) -> None:
        self.test_runs_this_problem += 1
        self.last_run = run

    def session_metrics(self) -> dict[str, Any]:
        elapsed = max(0, int(time.monotonic() - self.problem_started_at))
        return {
            "problem_id": self.problem_id,
            "section": self.notes.section,
            "language": self.language,
            "mentor_mode": self.mentor_mode,
            "solved": self.solved,
            "hint_rung": self.hint_rung,
            "hints_given": self.hints_given,
            "dictations": self.dictations_this_problem,
            "test_runs": self.test_runs_this_problem,
            "elapsed_seconds": elapsed,
        }

    def apply_snapshot(self, data: dict[str, Any], identity: str) -> None:
        """Apply an editor snapshot message from the browser."""
        self.user_identity = identity
        self.has_editor = True

        incoming_lang = data.get("language")
        if isinstance(incoming_lang, str):
            self.set_language(incoming_lang)

        incoming_mode = data.get("mentorMode")
        if isinstance(incoming_mode, str):
            self.set_mentor_mode(incoming_mode)

        incoming_interview = data.get("interview")
        if isinstance(incoming_interview, dict):
            self.set_interview_state(
                active=bool(incoming_interview.get("active")),
                phase=str(incoming_interview.get("phase") or ""),
                persona=str(incoming_interview.get("persona") or "balanced"),
                remaining_min=incoming_interview.get("remainingMin"),
            )

        incoming_problem = data.get("problemId")
        problem_changed = (
            isinstance(incoming_problem, str)
            and incoming_problem in PROBLEMS
            and incoming_problem != self.problem_id
        )
        if isinstance(incoming_problem, str) and incoming_problem in PROBLEMS:
            self.switch_problem(incoming_problem)

        incoming_code = data.get("code")
        code_changed = False
        if isinstance(incoming_code, str):
            code_changed = incoming_code != self.code
            self.code = incoming_code

        cursor_raw = data.get("cursorLine")
        if isinstance(cursor_raw, (int, float)) and not isinstance(cursor_raw, bool):
            self.cursor_line = max(1, int(cursor_raw))

        if "lastRun" in data:
            last_run = data["lastRun"]
            if last_run is None or isinstance(last_run, dict):
                self.last_run = last_run

        if code_changed and not problem_changed:
            self.mark_activity()

    def context_block(self) -> str:
        n = self.notes
        lang_name = language_label(self.language)
        if self.code.strip():
            numbered = "\n".join(
                f"{i:>3}| {line}"
                for i, line in enumerate(self.code.split("\n"), start=1)
            )
        elif self.has_editor:
            numbered = "(editor is currently empty)"
        else:
            numbered = "(editor not visible yet; ask the student what they have so far)"

        run = self.last_run
        if not isinstance(run, dict):
            run_text = "Tests not run yet."
        elif run.get("fatalError"):
            run_text = f"Last run could not execute: {run['fatalError']}"
        elif run.get("total", 0) == 0:
            run_text = "Last run completed in remote sandbox (no automated assertions)."
        else:
            run_text = f"Last run: {run.get('passed')}/{run.get('total')} tests passed."
            for f in (run.get("failures") or [])[:3]:
                if not isinstance(f, dict):
                    continue
                got = f"error {f['error']}" if f.get("error") else f.get("actual")
                run_text += f"\n  input ({f.get('input')}) expected {f.get('expected')}, got {got}"

        rung_label = RUNG_LABELS.get(self.hint_rung, "none yet")
        mode_label = MENTOR_MODE_LABELS.get(
            self.mentor_mode, MENTOR_MODE_LABELS[DEFAULT_MENTOR_MODE]
        )
        interview_line = ""
        if self.interview_active:
            rem = (
                f", ~{self.interview_remaining_min}m left"
                if self.interview_remaining_min is not None
                else ""
            )
            interview_line = (
                f"\nMock interview ACTIVE: persona={self.interview_persona}, "
                f"phase={self.interview_phase or 'clarify'}{rem}. Do not dictate code."
            )
        return (
            textwrap.dedent(
                f"""\
            [Live editor state, private context, not spoken by the student]
            Problem: {n.title} (id {n.id}). Section: {n.section}. Language: {lang_name}.
            Mentor mode: {mode_label}.{interview_line}
            Reference signature: {n.signature}
            Statement: {n.statement}
            Mentor state: hint rung {self.hint_rung}/{MAX_HINT_RUNG} ({rung_label}), dictations used {self.dictations_this_problem}, test runs {self.test_runs_this_problem}
            Private mentor notes, never read out verbatim:
              Key insight: {n.insight}
              Common pitfalls: {"; ".join(n.pitfalls)}
              Hint ladder: {" | ".join(n.hint_ladder)}
              Optimal: {n.optimal}
            Student code ({lang_name}), cursor on line {self.cursor_line}:
            """
            )
            + f"{numbered}\n{run_text}"
        )
