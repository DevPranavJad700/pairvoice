"""Private mentor notes for each practice problem.

Generated from shared/problems/*.json via scripts/sync_problems.py into
problems.generated.json so agent/ stays self-contained for Docker builds while
keeping mentor notes out of the web client bundle.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

_DATA_FILE = Path(__file__).with_name("problems.generated.json")

LANGUAGE_LABELS: dict[str, str] = {
    "javascript": "JavaScript",
    "typescript": "TypeScript",
    "python": "Python",
    "java": "Java",
    "cpp": "C++",
    "c": "C",
    "csharp": "C#",
    "rust": "Rust",
}
DEFAULT_LANGUAGE = "javascript"


@dataclass(frozen=True)
class MentorNotes:
    id: str
    title: str
    section: str
    signature: str
    statement: str
    insight: str
    pitfalls: list[str] = field(default_factory=list)
    hint_ladder: list[str] = field(default_factory=list)
    optimal: str = ""
    keyterms: list[str] = field(default_factory=list)
    sheets: list[str] = field(default_factory=lambda: ["neetcode-150"])


def _load_problems() -> dict[str, MentorNotes]:
    raw = json.loads(_DATA_FILE.read_text(encoding="utf-8"))
    return {entry["id"]: MentorNotes(**entry) for entry in raw}


PROBLEMS: dict[str, MentorNotes] = _load_problems()
DEFAULT_PROBLEM_ID = "two-sum" if "two-sum" in PROBLEMS else next(iter(PROBLEMS))


def language_label(lang_id: str) -> str:
    return LANGUAGE_LABELS.get(lang_id, LANGUAGE_LABELS[DEFAULT_LANGUAGE])


def problem_catalog() -> str:
    """A compact list of problems grouped by section, for tool error messages."""
    return ", ".join(f"{p.id} ({p.title})" for p in PROBLEMS.values())


def all_keyterms(limit: int = 80) -> list[str]:
    """Deduplicated domain keyterms sampled across all sections for STT boosting."""
    seen: dict[str, None] = {}
    core_terms = (
        "LiveKit",
        "PairVoice",
        "Python",
        "JavaScript",
        "TypeScript",
        "Java",
        "C++",
        "C sharp",
        "Rust",
        "const",
        "let",
        "return",
        "hash map",
        "two pointers",
        "sliding window",
        "stack",
        "binary search",
        "linked list",
        "binary tree",
        "trie",
        "min-heap",
        "backtracking",
        "Dijkstra",
        "dynamic programming",
        "Fibonacci",
        "intervals",
        "XOR",
    )
    for term in core_terms:
        seen[term] = None
        if len(seen) >= limit:
            return list(seen)
    # Round-robin across problems so every NeetCode section is represented.
    problem_list = list(PROBLEMS.values())
    max_len = max((len(p.keyterms) for p in problem_list), default=0)
    for idx in range(max_len):
        for problem in problem_list:
            if idx < len(problem.keyterms):
                seen[problem.keyterms[idx]] = None
                if len(seen) >= limit:
                    return list(seen)
    return list(seen)
