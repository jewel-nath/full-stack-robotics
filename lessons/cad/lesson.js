// Lesson 23 of mechanics: a part is a program. Its numbers have names, its sketch is held by constraints, its steps run one after the other, and other parts and files hang on it.

import { svg } from "../drawing/draw.js";
import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Constants, Flat, Tree } from "./flat.js";
import { ALL, LOOSE, SAID, THICK, WIDE, air, judgeFree, judgeGap, judgeMove, judgeScrew, judgeTool, said, show, height, TYPED } from "./holder.js";
import { SCENES } from "./scenes.js";
import { Sketch } from "./sketch.js";
import { WORDS } from "./words.js";

const OPENS = { thick: THICK, step: 1, wide: WIDE + 6, from: "edge", bevel: false, rule: "typed", size: "thick", sides: 8, ticks: 0, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  edge: { from: "edge" }, shaft: { from: "shaft" }, plain: { bevel: false }, cut: { bevel: true }, typed: { rule: "typed" }, formula: { rule: "formula" },
  wide: { size: "wide" }, high: { size: "high" }, gap: { size: "gap" }, thickness: { size: "thick" }, hole: { size: "hole" },
};
const JUDGES = { "practice-0": judgeFree, "practice-2": judgeScrew, "build-1": judgeGap, "build-4": judgeTool, "build-6": judgeMove };
const HOLDERS = { "learn-0": "constants", "learn-5": "tree" }; // the holder in 3D, and what stands below it
const SKETCHES = {
  "learn-1": { numbers: true }, "learn-2": {}, "learn-3": { held: ALL, free: false },
  "practice-1": { held: [...said("level", "corner", "width", "height"), SAID.upright[0]], free: false, counted: false },
  "build-4": { held: said("level", "upright"), corners: [6, 5, 38, 5, 38, 33, 6, 33], counted: false },
};
const SHOWN = { clash: 6, both: 9.5 }; // s: so long the sketch that contradicts itself is seen, and both of those with a number too many

class Cad {
  static SLIDERS = {
    thick: { unit: "mm", from: 2, to: 6, step: 0.5 }, step: { unit: "", from: 1, to: Tree.LONG, step: 1 }, wide: { unit: "mm", from: 36, to: 46, step: 1 },
    sides: { unit: "", from: 8, to: 64, step: 8 },
  };
  now = { ...OPENS };
  names = new Set(); // the constraints that the learner has pressed
  time = 0;

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.sketch = new Sketch(words);
    this.scenes = new Scenes(words, this.now, SCENES, ({ tried }) => String(tried));
    this.bench = new Bench(words, this.now);
    this.below = { constants: new Constants(), tree: new Tree(), flat: new Flat() };
    this.holder = Object.assign(document.createElement("div"), { className: "holder-stage" });
    this.holder.append(svg("svg", { class: "stack-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.below).map(({ node }) => node)));
    page.add(this.sketch.node, "sketch");
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
    page.add(this.holder, "holder");
  }

  open(key) {
    const { page, now, names } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0, size: key === "practice-3" ? null : OPENS.size });
    names.clear();
    this.time = 0;
    if (key in SKETCHES) {
      this.view = "sketch";
      this.kind = null;
      this.sketch.open({ corners: LOOSE, ...SKETCHES[key] });
      if (now.told && key === "practice-1") this.mend();
    } else if (key in HOLDERS) {
      this.view = "holder";
      for (const name of ["constants", "tree"]) this.below[name].node.style.display = HOLDERS[key] === name ? "" : "none";
      this.load();
    } else {
      this.view = page.part === "build" ? "bench" : "scenes";
      this[this.view].open(page.part === "build" ? page.index : key);
    }
    page.show(this.view);
  }

  /** The 3D picture is loaded when it is first needed. Where the browser cannot show it, the flat one stays. */
  async load() {
    if (this.solid || this.loading) return;
    this.loading = true;
    try {
      const { Solid } = await import("./solid.js");
      this.solid = new Solid(this.page.words);
      this.holder.prepend(this.solid.node);
      this.below.flat.node.style.display = "none";
    } catch (error) {
      console.info(error.message);
    }
  }

  move(seconds) {
    const { now, view, sketch } = this;
    this.time += seconds;
    if (view === "holder") {
      const step = HOLDERS[this.page.key] === "tree" ? now.step : Tree.LONG;
      for (const one of Object.values(this.below)) one.update(...(one === this.below.tree ? [step] : [now.thick, step]));
      this.solid?.update(now.thick, step, seconds);
    } else if (view === "sketch") {
      if (this.page.key === "learn-3") this.overfill();
      if (this.page.key === "build-4") Object.assign(sketch, { empty: now.ticks < 2, counted: now.told });
      sketch.update(seconds);
    } else this[view].update(seconds);
  }

  /** After the answer: 38 beside 36 contradicts, and a second 36 says the same again. */
  overfill() {
    const kind = !this.now.tried ? "asked" : this.time % SHOWN.both < SHOWN.clash ? "clash" : "repeat";
    if (kind !== this.kind) this.sketch.overfill(kind);
    this.kind = kind;
  }

  mend = () => this.sketch.open({ ...SKETCHES["practice-1"], held: ALL });

  // ---- what the learner does ----

  act(name) {
    if (name in SAID) {
      this.names[this.names.has(name) ? "delete" : "add"](name);
      this.sketch.hold([...this.names]);
    } else Object.assign(this.now, CHOICES[name]);
  }

  tick = () => (this.now.ticks = this.page.ticks.size);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    this.time = 0;
    if (this.page.key === "practice-1" && this.now.told) this.mend();
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => (name in SAID ? this.names.has(name) : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));
  guesses = () => this.page.key === "learn-2" && this.sketch.state.free > 0;

  get numbers() {
    const { now } = this;
    const up = now.rule === "typed" ? TYPED : height(now.thick);
    const free = air(now.thick, up);
    return { ...now, height: show(height(now.thick)), up: show(up), air: show(free) };
  }
}

play(Cad, WORDS);
