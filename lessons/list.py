"""Writes list.js, the index of the whole course, from the two plans, so that a title is written in one place only.

A lesson that is finished gets a line in READY. Then run: python lessons/list.py
"""
import json
import re
from pathlib import Path

READY = {  # step and number in the plan: the lesson's folder
    (1, 1): "voltage-current-resistance", (1, 2): "multimeter", (1, 3): "power-and-heat", (1, 4): "series-and-parallel", (1, 21): "h-bridge", (1, 22): "dc-motor",
    (2, 2): "torque",
    (3, 1): "units",
    (3, 2): "proportion",
    (3, 3): "turning-a-formula",
}
SHORT = {1: {"bn": "Electronics", "en": "Electronics"}, 2: {"bn": "Mechanical", "en": "Mechanics"}, 3: {"bn": "গণিত", "en": "Mathematics"}}  # a step's name at the top of its lessons

HERE = Path(__file__).parent
PLANS = {  # each plan, and the words where its parts begin
    "bn": (HERE.parent / "plan.bn.md", {"all": "## 3. ", "step": "### ধাপ {}: ", "lessons": "**Interactive lesson**", "projects": "### যে project-গুলো ", "count": "**মোট {}টা ছোট lesson,**"}),
    "en": (HERE.parent / "plan.en.md", {"all": "## 3. ", "step": "### Step {}: ", "lessons": "**Interactive lessons**", "projects": "### The projects ", "count": "**{} small lessons in all,**"}),
}


def plain(words):
    """Words without Markdown and without the ◆ that marks a calculator."""
    return re.sub(r"\*\*|\s*◆", "", re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", words)).strip()


def part(text, start):
    """What stands under a heading, up to the next one."""
    return re.split(r"\n#{2,3} ", text[text.index(f"\n{start}") + 1:])[0]


def tables(text):
    """Its tables, each a list of rows without the head, and each row a list of cells."""
    found = re.findall(r"^\|.+\n\|---.+\n((?:\|.+\n?)+)", text, re.M)
    return [[[cell.strip() for cell in line.strip("|").split("|")] for line in table.splitlines()] for table in found]


def content(text, lessons):
    """What a step holds: groups of lessons, each lesson a number and a title, and topics, each a name and its words."""
    groups, topics = [], []
    for first, second, *_ in sum(tables(text), []):
        if first.isdigit():
            groups[-1][1].append((int(first), plain(second)))
        elif not first and second.startswith("**"):
            groups.append((plain(second), []))
        elif first:
            topics.append([plain(first), plain(second)])
        else:
            topics[-1][1] += f", {plain(second)}"
    if listed := re.search(re.escape(lessons) + r"\n- (.+)", text):  # then the numbered rows are tasks
        topics += [[name, ", ".join(title for _, title in tasks)] for name, tasks in groups]
        groups = [("", list(enumerate(map(plain, listed[1].split(" · ")), 1)))]
    return groups, topics


def read(plan, words):
    text = plan.read_text(encoding="utf-8")
    overview, way = tables(part(text, words["all"]))
    steps, parts = [], []
    for name, learn, build, _ in overview:
        if name.startswith("**"):
            parts.append((plain(name), []))
            continue
        n = len(steps) + 1
        number, title = plain(name).split(". ", 1)
        assert int(number) == n, f"{plan.name}: step {number} stands in row {n}"
        parts[-1][1].append(n)
        groups, topics = content(part(text, words["step"].format(n)), words["lessons"])
        steps.append({"words": {"name": title, "learn": plain(learn), "build": plain(build)}, "groups": groups, "topics": topics})
    found = sum(len(lessons) for step in steps for _, lessons in step["groups"])
    assert words["count"].format(found) in text, f"{plan.name}: {found} lessons are found, and the plan names another number"
    projects = [(plain(name), int(after), plain(what)) for name, what, after in tables(part(text, words["projects"]))[0]]
    return steps, parts, projects, [[plain(place), plain(question)] for place, question, _ in way]


def both(bn, en):
    """Two lists side by side, one for each language."""
    return list(zip(bn, en, strict=True))


def main():
    (bn_steps, bn_parts, bn_projects, bn_way), (en_steps, en_parts, en_projects, en_way) = (read(*plan) for plan in PLANS.values())
    steps = []
    for n, (bn, en) in enumerate(both(bn_steps, en_steps), 1):
        groups = []
        for (bn_name, bn_lessons), (en_name, en_lessons) in both(bn["groups"], en["groups"]):
            lessons = []
            for (k, bn_title), (m, en_title) in both(bn_lessons, en_lessons):
                assert k == m, f"step {n}: lesson {k} stands beside lesson {m}"
                lessons.append({"n": k, "bn": bn_title, "en": en_title, **({"folder": READY[n, k]} if (n, k) in READY else {})})
            groups.append({"bn": bn_name, "en": en_name, "lessons": lessons})
        numbers = [one["n"] for group in groups for one in group["lessons"]]
        assert numbers == list(range(1, len(numbers) + 1)), f"step {n}: the numbers are not in order"
        topics = [{"bn": one, "en": other} for one, other in both(bn["topics"], en["topics"])]
        short = SHORT.get(n, {"bn": bn["words"]["name"], "en": en["words"]["name"]})
        steps.append({"n": n, "short": short, "bn": bn["words"], "en": en["words"], "groups": groups, "topics": topics})
    parts = []
    for (bn, numbers), (en, others) in both(bn_parts, en_parts):
        assert numbers == others, f"{bn}: steps {numbers} stand beside {others}"
        parts.append({"bn": bn, "en": en, "steps": numbers})
    projects = []
    for (name, after, bn), (same, step, en) in both(bn_projects, en_projects):
        assert (name, after) == (same, step), f"{name} after step {after} stands beside {same} after step {step}"
        projects.append({"name": name, "after": after, "bn": bn, "en": en})

    show = lambda one: json.dumps(one, ensure_ascii=False, indent=1)
    (HERE / "list.js").write_text(f"""// Written by list.py from the two plans. Change the plans or READY in list.py, not this file.

/** The steps: what each one teaches, what is built at its end, its lessons and its other topics. */
export const STEPS = {show(steps)};

/** The parts of the course, each with the numbers of its steps. */
export const PARTS = {show(parts)};

/** The way of a project from its idea to the finished robot: each place with the question that is answered there. */
export const WAY = {show([{"bn": bn, "en": en} for bn, en in both(bn_way, en_way)])};

/** What one can build with it, each after one of the steps. */
export const PROJECTS = {show(projects)};

/** Where a lesson stands: its course, its number and how many the course has. */
export function find(folder) {{
  for (const {{ short, groups }} of STEPS) {{
    const all = groups.flatMap((group) => group.lessons);
    const one = all.find((lesson) => lesson.folder === folder);
    if (one) return {{ course: short, n: one.n, count: all.length }};
  }}
  throw new Error(`${{folder}} is not in READY of list.py`);
}}
""", encoding="utf-8", newline="\n")
    counts = [sum(len(group["lessons"]) for group in step["groups"]) for step in steps]
    print(f"{len(steps)} steps, {sum(counts)} lessons {counts}, {len(READY)} ready, {len(projects)} projects")


if __name__ == "__main__":
    main()
