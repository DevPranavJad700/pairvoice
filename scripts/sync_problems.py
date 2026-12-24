"""Generate agent, web index, and full web problem catalogs from shared/problems/.

Supports multiple study sheets (NeetCode 150 + Striver's A2Z DSA Sheet) with
shared problem IDs so overlapping problems never duplicate and progress stays
synchronized across sheets.

Outputs:
    agent/src/problems.generated.json      Full mentor notes (server-side only)
    web/lib/catalog-index.generated.json   Lightweight index for /, /problems, /progress
    web/lib/problems.generated.json        Full public problem specs (server-loaded on /solve/[id])

Usage:
    python scripts/sync_problems.py          # write generated files
    python scripts/sync_problems.py --check  # exit 1 if out of date
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from starter_gen import generate_starter_codes  # noqa: E402

NC_SOURCE_DIR = ROOT / "shared" / "problems"
STRIVER_SOURCE_DIR = ROOT / "shared" / "problems" / "striver"
LB_SOURCE_DIR = ROOT / "shared" / "problems" / "love-babbar"
SHEETS_DIR = ROOT / "shared" / "sheets"
SHEET_SOURCES = (
    ("striver-a2z", SHEETS_DIR / "striver-a2z.json"),
    ("love-babbar-450", SHEETS_DIR / "love-babbar-450.json"),
)

AGENT_OUT = ROOT / "agent" / "src" / "problems.generated.json"
WEB_INDEX_OUT = ROOT / "web" / "lib" / "catalog-index.generated.json"
WEB_FULL_OUT = ROOT / "web" / "lib" / "problems.generated.json"
WEB_HINTS_OUT = ROOT / "web" / "lib" / "hints.generated.json"

PUBLIC_FIELDS = (
    "id",
    "title",
    "section",
    "sectionOrder",
    "order",
    "difficulty",
    "topic",
    "functionName",
    "description",
    "examples",
    "constraints",
    "compare",
    "tests",
)

OPTIONAL_PUBLIC_FIELDS = (
    "harness",
    "params",
    "returnType",
    "classMethods",
    "floatTolerance",
    "subtopic",
)
AGENT_FIELDS = ("id", "title", "section", "signature", "statement")
MENTOR_FIELDS = ("insight", "pitfalls", "hint_ladder", "optimal", "keyterms")

VALID_DIFFICULTIES = ("Easy", "Medium", "Hard")
VALID_COMPARES = (
    "exact",
    "sortedArray",
    "sortedRows",
    "sortedGroups",
    "anyOf",
    "float",
)
VALID_HARNESSES = (
    "function",
    "inPlace",
    "listNode",
    "listCycle",
    "removeLoop",
    "yList",
    "randomList",
    "reorderList",
    "dll",
    "treeNode",
    "bstLca",
    "subtree",
    "treeCodec",
    "graphNode",
    "classDesign",
    "roundTrip",
)


def _dump_json(data: object) -> str:
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def _load_dir(source_dir: Path, default_sheet: str) -> list[dict]:
    if not source_dir.exists():
        return []
    problems: list[dict] = []
    for path in sorted(source_dir.glob("*.json")):
        chunk = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(chunk, list):
            raise ValueError(f"{path.name} must contain a JSON array of problems")
        for item in chunk:
            item = dict(item)
            item.setdefault("sheets", [default_sheet])
            problems.append(item)
    return problems


def load_source_problems() -> list[dict]:
    nc = _load_dir(NC_SOURCE_DIR, "neetcode-150")
    if not nc:
        raise ValueError(f"No section JSON files found in {NC_SOURCE_DIR}")
    striver = _load_dir(STRIVER_SOURCE_DIR, "striver-a2z")
    lb = _load_dir(LB_SOURCE_DIR, "love-babbar-450")

    all_problems = [*nc, *striver, *lb]
    by_id: dict[str, dict] = {}
    for p in all_problems:
        pid = p.get("id")
        if pid in by_id:
            raise ValueError(f"Duplicate problem id across sources: {pid}")
        placements = dict(p.get("sheetPlacements") or {})
        sheets = list(p.get("sheets") or [])
        for sheet_id in ("neetcode-150", "striver-a2z", "love-babbar-450"):
            if sheet_id in sheets and sheet_id not in placements:
                pl: dict = {
                    "section": p["section"],
                    "sectionOrder": p["sectionOrder"],
                    "order": p["order"],
                }
                if p.get("subtopic") and sheet_id != "neetcode-150":
                    pl["subtopic"] = p["subtopic"]
                placements[sheet_id] = pl
        p["sheetPlacements"] = placements
        p["sheets"] = sorted(set(sheets))
        by_id[pid] = p

    # Apply declarative sheet mappings (attaches overlapping IDs across sheets).
    for sheet_id, sheet_file in SHEET_SOURCES:
        if not sheet_file.exists():
            continue
        sheet_def = json.loads(sheet_file.read_text(encoding="utf-8"))
        for step in sheet_def.get("steps", []):
            step_order = step["stepOrder"]
            section = step["section"]
            for entry in step.get("problems", []):
                pid = entry["id"]
                if pid not in by_id:
                    raise ValueError(
                        f"{sheet_file.name} references unknown problem id: {pid}"
                    )
                target = by_id[pid]
                if sheet_id not in target["sheets"]:
                    target["sheets"].append(sheet_id)
                placement = {
                    "section": section,
                    "sectionOrder": step_order,
                    "order": entry["order"],
                }
                if entry.get("subtopic"):
                    placement["subtopic"] = entry["subtopic"]
                target["sheetPlacements"][sheet_id] = placement

    result = list(by_id.values())
    for p in result:
        p["sheets"] = sorted(set(p["sheets"]))
    result.sort(
        key=lambda p: (
            0
            if "neetcode-150" in p["sheets"]
            else 1
            if "striver-a2z" in p["sheets"]
            else 2,
            p.get("sectionOrder", 999),
            p.get("order", 999),
        )
    )
    return result


def validate_source(problems: list[dict]) -> None:
    if not isinstance(problems, list) or not problems:
        raise ValueError("shared/problems must contain at least one problem")

    seen_ids: set[str] = set()
    for p in problems:
        pid = p.get("id")
        if not pid or not isinstance(pid, str):
            raise ValueError(f"Invalid problem id: {pid!r}")
        if pid in seen_ids:
            raise ValueError(f"Duplicate problem id: {pid}")
        seen_ids.add(pid)

        for field in (*PUBLIC_FIELDS, *AGENT_FIELDS, "mentor"):
            if field not in p:
                raise ValueError(f"Problem '{pid}' is missing field '{field}'")

        if p["difficulty"] not in VALID_DIFFICULTIES:
            raise ValueError(f"Problem '{pid}' invalid difficulty: {p['difficulty']!r}")

        if p["compare"] not in VALID_COMPARES:
            raise ValueError(f"Problem '{pid}' invalid compare mode: {p['compare']!r}")

        harness = p.get("harness", "function")
        if harness not in VALID_HARNESSES:
            raise ValueError(f"Problem '{pid}' invalid harness: {harness!r}")

        if harness in ("classDesign", "treeCodec"):
            if not p.get("classMethods"):
                raise ValueError(f"Problem '{pid}' ({harness}) requires classMethods")
        elif "params" not in p:
            raise ValueError(f"Problem '{pid}' requires params")

        mentor = p["mentor"]
        for field in MENTOR_FIELDS:
            if field not in mentor:
                raise ValueError(f"Problem '{pid}' mentor notes missing '{field}'")

        if not p["tests"]:
            raise ValueError(f"Problem '{pid}' must have at least one test case")


def build_outputs(problems: list[dict]) -> tuple[str, str, str]:
    web_index: list[dict] = []
    web_problems: list[dict] = []
    agent_problems: list[dict] = []

    for p in problems:
        starter_codes = generate_starter_codes(p)
        sheets = list(p.get("sheets") or ["neetcode-150"])
        placements = p.get("sheetPlacements") or {}

        index_entry: dict = {
            "id": p["id"],
            "title": p["title"],
            "section": p["section"],
            "sectionOrder": p["sectionOrder"],
            "order": p["order"],
            "difficulty": p["difficulty"],
            "topic": p["topic"],
            "sheets": sheets,
            "sheetPlacements": placements,
        }
        if p.get("subtopic"):
            index_entry["subtopic"] = p["subtopic"]
        web_index.append(index_entry)

        web_entry = {k: p[k] for k in PUBLIC_FIELDS}
        web_entry["harness"] = p.get("harness", "function")
        web_entry["sheets"] = sheets
        web_entry["sheetPlacements"] = placements
        for opt in OPTIONAL_PUBLIC_FIELDS:
            if opt in p and opt != "harness":
                web_entry[opt] = p[opt]
        web_entry["starterCode"] = starter_codes["javascript"]
        web_entry["starterCodes"] = starter_codes
        web_problems.append(web_entry)

        agent_problems.append(
            {
                "id": p["id"],
                "title": p["title"],
                "section": p["section"],
                "sheets": sheets,
                "signature": p["signature"],
                "statement": p["statement"],
                "insight": p["mentor"]["insight"],
                "pitfalls": p["mentor"]["pitfalls"],
                "hint_ladder": p["mentor"]["hint_ladder"],
                "optimal": p["mentor"]["optimal"],
                "keyterms": p["mentor"]["keyterms"],
            }
        )

    return _dump_json(agent_problems), _dump_json(web_index), _dump_json(web_problems)


def build_hints_json(problems: list[dict]) -> str:
    """Server-only progressive hints and editorial lookup keyed by problem ID."""
    hints_map = {
        p["id"]: {
            "id": p["id"],
            "title": p["title"],
            "section": p["section"],
            "signature": p["signature"],
            "insight": p["mentor"]["insight"],
            "pitfalls": p["mentor"]["pitfalls"],
            "hintLadder": p["mentor"]["hint_ladder"],
            "optimal": p["mentor"]["optimal"],
        }
        for p in problems
    }
    return _dump_json(hints_map)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Sync shared/problems and shared/sheets to agent and web."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify generated files match sources without writing.",
    )
    args = parser.parse_args()

    problems = load_source_problems()
    validate_source(problems)
    agent_json, web_index_json, web_full_json = build_outputs(problems)
    web_hints_json = build_hints_json(problems)

    targets = [
        (AGENT_OUT, agent_json),
        (WEB_INDEX_OUT, web_index_json),
        (WEB_FULL_OUT, web_full_json),
        (WEB_HINTS_OUT, web_hints_json),
    ]
    if args.check:
        stale: list[str] = []
        for path, expected in targets:
            actual = path.read_text(encoding="utf-8") if path.exists() else None
            if actual != expected:
                stale.append(str(path.relative_to(ROOT)))
        if stale:
            print(
                "Generated problem files are out of date:\n  - "
                + "\n  - ".join(stale)
                + "\nRun: python scripts/sync_problems.py",
                file=sys.stderr,
            )
            return 1
        nc_count = sum(1 for p in problems if "neetcode-150" in p["sheets"])
        sv_count = sum(1 for p in problems if "striver-a2z" in p["sheets"])
        lb_count = sum(1 for p in problems if "love-babbar-450" in p["sheets"])
        print(
            f"OK: {len(problems)} unique problems in sync "
            f"(NeetCode 150: {nc_count}, Striver A2Z: {sv_count}, Love Babbar 450: {lb_count})."
        )
        return 0

    for path, content in targets:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8", newline="\n")
        print(f"Wrote {path.relative_to(ROOT)}")
    nc_count = sum(1 for p in problems if "neetcode-150" in p["sheets"])
    sv_count = sum(1 for p in problems if "striver-a2z" in p["sheets"])
    lb_count = sum(1 for p in problems if "love-babbar-450" in p["sheets"])
    print(
        f"Synced {len(problems)} unique problems "
        f"(NeetCode 150: {nc_count}, Striver A2Z: {sv_count}, Love Babbar 450: {lb_count})."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
