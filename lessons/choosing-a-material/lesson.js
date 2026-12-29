// Lesson 16 of mechanics: the same arm in five materials, first equally high, then equally stiff, and the four questions that leave one of them.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { ARM, HIGH, MATERIALS, RULERS, UNSET, evened, grams, judgePlate, judgeStiff, plain, show, sinks } from "./material.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { rulers: RULERS, which: "alu", high: ARM.high, shape: "stiff", fibre: "along", around: "heat", part: "arm", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { // what a word sets
  ...Object.fromEntries(Object.keys(MATERIALS).map((which) => [which, { which }])),
  stiff: { shape: "stiff" }, same: { shape: "same" },
  along: { fibre: "along" }, across: { fibre: "across" }, woven: { fibre: "woven" },
  heat: { around: "heat" }, water: { around: "water" }, time: { around: "time" },
  arm: { part: "arm" }, finger: { part: "finger" }, bumper: { part: "bumper" }, drone: { part: "drone" },
};
const KINDS = Object.keys(RULERS);
const sag = { unit: "mm", from: 0.5, to: 60, step: 0.5 };
const gram = { unit: "g", from: 5, to: 100, step: 1 };

class ChoosingAMaterial {
  touched = false; // whether a ruler was measured
  static SLIDERS = { high: { unit: "mm", from: 5, to: 12, step: 0.5 }, ...Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}Sag`, sag], [`${kind}Gram`, gram]])) };
  now = { ...OPENS, ...Object.fromEntries(KINDS.flatMap((kind) => [[`${kind}Sag`, UNSET.sag], [`${kind}Gram`, UNSET.gram]])) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ part }) => part), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { rulers: this.measured, picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set(name, value) {
    this.now[name] = value;
    this.touched ||= /Sag|Gram/.test(name);
    this.now.rulers = this.measured;
  }
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    const { key, own } = this.page;
    Object.assign(this.now, { tried: true, picked: n, told: n === own.right });
    if (key !== "build-2") return undefined;
    if (!this.touched) for (const kind of KINDS) Object.assign(this.now, { [`${kind}Sag`]: RULERS[kind].sag, [`${kind}Gram`]: RULERS[kind].gram }); // so that sliders and picture say the same
    const { rulers } = this.now;
    const all = KINDS.map((kind) => evened(rulers[kind].gram, rulers[kind].sag, rulers.plastic.sag));
    const right = all[n] === Math.min(...all); // the learner's own rulers decide
    return { text: own.replies[rulers === RULERS ? (right ? "right_ours" : "wrong_ours") : right ? "right" : "wrong"], right };
  }

  /** The rulers as they were measured, or ours as long as nobody has set a slider. */
  get measured() {
    return this.touched ? Object.fromEntries(KINDS.map((kind) => [kind, { sag: this.now[`${kind}Sag`], gram: this.now[`${kind}Gram`] }])) : RULERS;
  }

  check(value) {
    const kind = this.page.key === "practice-0" ? judgePlate(value) : judgeStiff(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  /** Whether the arm of steel is still too stiff, just as stiff as the one of aluminium, or not stiff enough. */
  state() {
    const { high } = this.now;
    return high === HIGH.steel ? "right" : high > HIGH.steel ? "high" : "low";
  }
  guesses = () => this.page.key === "learn-4" && this.state() !== "right";

  get numbers() {
    const { now } = this;
    return { ...now, dense: MATERIALS[now.which].dense, gram: show(grams(now.which), 0), steel: show(grams("steel", now.high), 0), sink: plain(sinks(MATERIALS.steel.stiff, now.high)) };
  }
}

play(ChoosingAMaterial, WORDS);
