"""Writes list.js, the lessons of the first two steps, from the two plans, so that a title is written in one place only.

A lesson that is finished gets a line in READY. Then run: python lessons/list.py
"""
import json
import re
from pathlib import Path

READY = {  # course and number in the plan: the lesson's folder
    ("electronics", 1): "voltage-current-resistance", ("electronics", 2): "power-and-heat", ("electronics", 19): "h-bridge",
    ("electronics", 20): "dc-motor",
    ("mechanics", 2): "torque",
}

HERE = Path(__file__).parent
PLANS = {
    "bn": (HERE.parent / "plan.bn.md", {"electronics": "### ধাপ 1:", "mechanics": "### ধাপ 2:"}),
    "en": (HERE.parent / "plan.en.md", {"electronics": "### Step 1:", "mechanics": "### Step 2:"}),
}
NAMES = {"electronics": {"bn": "Electronics", "en": "Electronics"}, "mechanics": {"bn": "Mechanical", "en": "Mechanics"}}


def lessons(plan, start):
    """The groups of one step's table, each with the titles of its lessons: | **group** | and | number | title | ..."""
    text = plan.read_text(encoding="utf-8")
    step = re.split(r"\n#{2,3} ", text[text.index(start) + 4:])[0]
    groups = []
    for line in step.splitlines():
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        if line.startswith("| | **"):
            groups.append((cells[1].strip("*"), []))
        elif groups and re.match(r"\| \d+ \|", line):
            groups[-1][1].append((int(cells[0]), re.sub(r"\s*◆", "", cells[1])))
    return groups


def main():
    courses = {}
    for course, name in NAMES.items():
        both = {tongue: lessons(plan, starts[course]) for tongue, (plan, starts) in PLANS.items()}
        groups = []
        for (bn, bn_lessons), (en, en_lessons) in zip(both["bn"], both["en"], strict=True):
            rows = []
            for (n, bn_title), (m, en_title) in zip(bn_lessons, en_lessons, strict=True):
                assert n == m, f"{course}: lesson {n} stands beside lesson {m}"
                folder = READY.get((course, n))
                rows.append({"n": n, "bn": bn_title, "en": en_title, **({"folder": folder} if folder else {})})
            groups.append({"bn": bn, "en": en, "lessons": rows})
        numbers = [row["n"] for group in groups for row in group["lessons"]]
        assert numbers == list(range(1, len(numbers) + 1)), f"{course}: the numbers are not in order"
        courses[course] = {"name": name, "groups": groups}
    body = json.dumps(courses, ensure_ascii=False, indent=1)
    (HERE / "list.js").write_text(f"""// Written by list.py from the two plans. Change the plans or READY in list.py, not this file.

export const COURSES = {body};

/** Where a lesson stands: its course, its number and how many the course has. */
export function find(folder) {{
  for (const {{ name, groups }} of Object.values(COURSES)) {{
    const all = groups.flatMap((group) => group.lessons);
    const one = all.find((lesson) => lesson.folder === folder);
    if (one) return {{ course: name, n: one.n, count: all.length }};
  }}
  throw new Error(`${{folder}} is not in READY of list.py`);
}}
""", encoding="utf-8", newline="\n")
    print({course: sum(len(group["lessons"]) for group in one["groups"]) for course, one in courses.items()}, "ready:", len(READY))


if __name__ == "__main__":
    main()
