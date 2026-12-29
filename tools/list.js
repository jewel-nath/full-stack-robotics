// Writes lessons/list.js, the index of the whole course, from its two pages in docs/, so that a title is written in one place only: npm run list
// A lesson that is finished gets a line in READY first.

import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const READY = { // step and number on the course's page: the lesson's folder
  "1.1": "voltage-current-resistance", "1.2": "multimeter", "1.3": "power-and-heat", "1.4": "series-and-parallel", "1.5": "kcl-and-kvl", "1.6": "voltage-divider", "1.7": "ground", "1.8": "capacitor", "1.9": "inductor", "1.10": "filter", "1.11": "oscilloscope", "1.12": "diode-and-led", "1.13": "mosfet", "1.14": "flyback-diode", "1.15": "op-amp", "1.16": "logic-level", "1.17": "pwm", "1.18": "adc", "1.19": "bus", "1.20": "can", "1.21": "h-bridge", "1.22": "dc-motor", "1.23": "stepper-servo-bldc", "1.24": "ldo-and-buck", "1.25": "battery", "1.26": "fuse-and-wire", "1.27": "noise-and-decoupling", "1.28": "datasheet",
  "2.1": "force-and-vectors", "2.2": "torque", "2.3": "free-body-diagram", "2.4": "centre-of-mass", "2.5": "friction", "2.6": "motion", "2.7": "moment-of-inertia", "2.8": "energy-and-power", "2.9": "heat-and-heat-sink", "2.10": "springs-and-vibration", "2.11": "stress-and-strain", "2.12": "bending", "2.13": "torsion-shear-buckling", "2.14": "stress-concentration-fatigue", "2.15": "safety-factor", "2.16": "choosing-a-material", "2.20": "shaft-and-bearing", "2.21": "screws-and-inserts", "2.22": "linkage-and-gripper", "2.23": "cad", "2.24": "fits-and-tolerances", "2.25": "design-for-printing", "2.26": "ways-of-making", "2.27": "fea",
  "3.1": "units", "3.2": "proportion", "3.3": "turning-a-formula", "3.4": "reading-a-graph", "3.5": "angle-sine-cosine", "3.6": "places-and-frames", "3.7": "matrix", "3.8": "rate-of-change", "3.9": "adding-up", "3.10": "comes-to-rest", "3.11": "waves-and-frequency", "3.12": "magnet-and-current", "3.13": "echo-distance", "3.14": "mean-and-spread", "3.15": "probability", "3.16": "one-line",
  "4.1": "memory-and-pointers", "4.2": "bits-and-hex", "4.3": "two-jobs",
  "5.1": "inside-a-microcontroller", "5.2": "timer-to-pwm", "5.3": "interrupt", "5.5": "imu", "5.6": "distance-sensors", "5.7": "sensor-calibration", "5.9": "state-machine",
  "7.1": "inside-a-board", "7.2": "symbol-to-track", "7.3": "placement", "7.4": "return-path", "7.5": "trace-width", "7.6": "thermal-vias",
};
const SHORT = { 1: { bn: "Electronics", en: "Electronics" }, 2: { bn: "Mechanical", en: "Mechanics" }, 3: { bn: "Math", en: "Mathematics" } }; // a step's name at the top of its lessons

const PAGES = { // each page of the course, and the words where its parts begin
  bn: { file: "course.bn.md", all: "## 3. ", step: (n) => `### ধাপ ${n}: `, lessons: "**Interactive lesson**", projects: "### যে project-গুলো ", count: (n) => `**মোট ${n}টা ছোট lesson,**` },
  en: { file: "course.en.md", all: "## 3. ", step: (n) => `### Step ${n}: `, lessons: "**Interactive lessons**", projects: "### The projects ", count: (n) => `**${n} small lessons in all,**` },
};

/** Words without Markdown and without the ◆ that marks a calculator. */
const plain = (words) => words.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|\s*◆/g, "").trim();

/** What stands under a heading, up to the next one. */
function part(text, start) {
  const at = text.indexOf(`\n${start}`);
  assert.ok(at >= 0, `"${start}" is missing`);
  return text.slice(at + 1).split(/\n#{2,3} /)[0];
}

/** Its tables, each a list of rows without the head, and each row a list of cells. */
const tables = (text) => [...text.matchAll(/^\|.+\n\|---.+\n((?:\|.+\n?)+)/gm)]
  .map(([, rows]) => rows.trimEnd().split("\n").map((row) => row.replace(/^\|+|\|+$/g, "").split("|").map((cell) => cell.trim())));

/** What a step holds: groups of lessons, each lesson a number and a title, and topics, each a name and its words. */
function content(text, lessons) {
  let [groups, topics] = [[], []];
  for (const [first, second] of tables(text).flat()) {
    if (/^\d+$/.test(first)) groups.at(-1).lessons.push({ n: Number(first), title: plain(second) });
    else if (!first && second.startsWith("**")) groups.push({ name: plain(second), lessons: [] });
    else if (first) topics.push([plain(first), plain(second)]);
    else topics.at(-1)[1] += `, ${plain(second)}`;
  }
  const [, listed] = text.split(`${lessons}\n- `);
  if (listed) { // then the numbered rows are tasks
    topics.push(...groups.map(({ name, lessons: tasks }) => [name, tasks.map((one) => one.title).join(", ")]));
    groups = [{ name: "", lessons: listed.split("\n")[0].split(" · ").map((title, i) => ({ n: i + 1, title: plain(title) })) }];
  }
  return { groups, topics };
}

function read({ file, ...words }) {
  const text = readFileSync(new URL(`../docs/${file}`, import.meta.url), "utf8");
  const [overview, way] = tables(part(text, words.all));
  const [steps, parts] = [[], []];
  for (const [name, learn, build] of overview) {
    if (name.startsWith("**")) {
      parts.push({ name: plain(name), steps: [] });
      continue;
    }
    const n = steps.length + 1;
    const [, number, title] = /^(\d+)\. (.+)$/.exec(plain(name));
    assert.equal(Number(number), n, `${file}: step ${number} stands in row ${n}`);
    parts.at(-1).steps.push(n);
    steps.push({ words: { name: title, learn: plain(learn), build: plain(build) }, ...content(part(text, words.step(n)), words.lessons) });
  }
  const found = steps.flatMap((step) => step.groups).flatMap((group) => group.lessons).length;
  assert.ok(text.includes(words.count(found)), `${file}: ${found} lessons are found, and the page names another number`);
  const projects = tables(part(text, words.projects))[0].map(([name, what, after]) => ({ name: plain(name), after: Number(after), what: plain(what) }));
  return { steps, parts, projects, way: way.map(([place, question]) => [plain(place), plain(question)]) };
}

/** Two lists side by side, one for each language. */
function both(bn, en) {
  assert.equal(bn.length, en.length, `${JSON.stringify(bn).slice(0, 90)} stands beside ${JSON.stringify(en).slice(0, 90)}`);
  return bn.map((one, i) => [one, en[i]]);
}

const [bn, en] = [read(PAGES.bn), read(PAGES.en)];
const steps = both(bn.steps, en.steps).map(([a, b], i) => {
  const n = i + 1;
  const groups = both(a.groups, b.groups).map(([mine, other]) => ({
    bn: mine.name, en: other.name,
    lessons: both(mine.lessons, other.lessons).map(([one, same]) => {
      assert.equal(one.n, same.n, `step ${n}: lesson ${one.n} stands beside lesson ${same.n}`);
      const folder = READY[`${n}.${one.n}`];
      return { n: one.n, bn: one.title, en: same.title, ...(folder && { folder }) };
    }),
  }));
  groups.flatMap((group) => group.lessons).forEach((one, k) => assert.equal(one.n, k + 1, `step ${n}: the numbers are not in order`));
  return { n, short: SHORT[n] ?? { bn: a.words.name, en: b.words.name }, bn: a.words, en: b.words, groups, topics: both(a.topics, b.topics).map(([one, other]) => ({ bn: one, en: other })) };
});
const parts = both(bn.parts, en.parts).map(([a, b]) => {
  assert.deepEqual(a.steps, b.steps, a.name);
  return { bn: a.name, en: b.name, steps: a.steps };
});
const projects = both(bn.projects, en.projects).map(([a, b]) => {
  assert.deepEqual([a.name, a.after], [b.name, b.after]);
  return { name: a.name, after: a.after, bn: a.what, en: b.what };
});

const show = (one) => JSON.stringify(one, null, 1);
writeFileSync(new URL("../lessons/list.js", import.meta.url), `// Written by tools/list.js from the two pages of the course in docs/. Change those, or READY in tools/list.js, and not this file.

/** The steps: what each one teaches, what is built at its end, its lessons and its other topics. */
export const STEPS = ${show(steps)};

/** The parts of the course, each with the numbers of its steps. */
export const PARTS = ${show(parts)};

/** The way of a project from its idea to the finished robot: each place with the question that is answered there. */
export const WAY = ${show(both(bn.way, en.way).map(([a, b]) => ({ bn: a, en: b })))};

/** What one can build with it, each after one of the steps. */
export const PROJECTS = ${show(projects)};

/** Where a lesson stands: its course and its step, its number and how many the course has. */
export function find(folder) {
  for (const { n: step, short, groups } of STEPS) {
    const all = groups.flatMap((group) => group.lessons);
    const one = all.find((lesson) => lesson.folder === folder);
    if (one) return { course: short, step, n: one.n, count: all.length };
  }
  throw new Error(\`\${folder} is not in READY of tools/list.js\`);
}
`);
const lessons = steps.flatMap((step) => step.groups).flatMap((group) => group.lessons);
const ready = lessons.filter((one) => one.folder).length;
assert.equal(ready, Object.keys(READY).length, "READY names a lesson that is not there");
console.log(`${steps.length} steps, ${lessons.length} lessons, ${ready} ready, ${projects.length} projects`);
