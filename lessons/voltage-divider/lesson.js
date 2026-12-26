// Lesson 6 of electronics: make a smaller voltage out of a larger one with two resistors, why it sinks when something hangs on it, and how a knob and light become a voltage.

import { Level } from "../drawing/level.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BENCH, CELLS, FULL, LIGHTS, PAIR, TINY, TOGETHER, TURN, middle, short } from "./circuit.js";
import { Divider, SCENES } from "./divider.js";
import { Face } from "./face.js";
import { Feel } from "./feel.js";
import { BATTERY, MIDDLE, TWIST } from "./table.js";
import { WORDS } from "./words.js";

const ALONE = { r1: 1000, r10: 10000, r100: 100000 }; // Ω: what a word puts into the wire
const PAIRS = { k12: PAIR, k22: [1000, 2200], k33: [2200, 3300], turned: [2000, 1000] }; // the upper and the lower one
const LOADS = { l2: 2000, l20: 20000, l200: 200000 };
const OFFERS = [[10000, 50000], [20000, 10000], [50000, 10000]]; // Practice 2: the pairs that one can choose
const HELPS = [{ upper: 10000, lower: 20000 }, { upper: TINY[0], lower: TINY[1] }, { fed: true }]; // Practice 4: what one can change
const OPENS = 1.4; // s until somebody opens the kitchen tap
const near = (value, goal, off) => Math.abs(value - goal) <= off;

class Dividing {
  static SLIDERS = { ...Object.fromEntries(["upper", "lower"].map((name) => [name, { unit: "kΩ", from: 1, to: 10, step: 1 }])), angle: { unit: "°", from: 0, to: TURN, step: 10 } };
  instead = null; // "level" while the water stands in the place of the main picture
  found = false; // whether another pair with the same height was found

  constructor(page) {
    this.page = page;
    this.face = new Face(page.words);
    this.divider = new Divider(page.words);
    this.feel = new Feel(page.words);
    page.add(this.face.node, "face");
    page.add(this.divider.node, "divider");
    page.add(this.feel.node, "feel");
    this.level = new Level(page.words.water);
    page.add(this.level.node, "level");
    this.bench = new Bench(page.words);
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, divider, face, feel } = this;
    this.picked = page.replies[key]?.picked ?? null;
    this.instead = null;
    const feels = ["learn-13", "learn-14", "practice-2"].includes(key);
    if (key === "learn-0") face.open(this.picked);
    if (feels) feel.open(key);
    if (key in SCENES) {
      divider.open(key);
      if (["learn-1", "learn-2", "learn-3"].includes(key)) divider.set({ lower: null });
      if (key === "learn-6") divider.set({ letters: true });
      if (key === "learn-8" && this.picked !== null) divider.set({ hangs: "motor" });
      if (key === "learn-10" || key === "learn-11") divider.set({ load: LOADS.l2 });
      if (key === "practice-0") divider.set({ upper: 2000, lower: 1000, told: page.solved });
      if (key === "practice-1") divider.set({ chosen: false });
    }
    if (this.picked !== null && page.part === "practice") this.answer(this.picked);
    if (page.part === "build") {
      this.bench.open(page.index);
      this.bench.rests = page.solved;
    }
    page.show(page.part === "build" ? "bench" : key === "learn-0" ? "face" : feels ? "feel" : "divider");
  }

  move(seconds) {
    const { view, key, ticks } = this.page;
    if (view === "bench") return this.bench.update(ticks, seconds);
    if (view !== "level") return this[view].update(seconds);
    this.since += seconds;
    if (key === "learn-1") return this.level.update({ height: 1, lower: false }, seconds);
    const runs = this.since > OPENS;
    return this.level.update({ height: middle(1, ...PAIR, runs ? LOADS.l2 : Infinity), tap: true, runs }, seconds);
  }

  /** Shows the same as water, or the wires again. On the screen that asks why it sinks somebody opens a tap there. */
  turn() {
    this.instead = this.instead ? null : "level";
    this.since = 0;
    if (this.instead) this.level.open(this.page.key === "learn-1" ? 0 : null);
    this.page.show(this.instead ?? "divider");
  }

  // ---- what the learner does ----

  act(name) {
    const { divider } = this;
    const { state } = divider;
    if (name === "water") return this.turn();
    if (this.instead) this.turn(); // whatever else is pressed happens in the wires
    if (name in ALONE) divider.set({ upper: ALONE[name] });
    else if (name in PAIRS) divider.set({ upper: PAIRS[name][0], lower: PAIRS[name][1] });
    else if (name in LOADS) divider.set({ upper: PAIR[0], lower: PAIR[1], load: LOADS[name] });
    else if (name === "two") divider.set({ load: LOADS.l2, hangs: null });
    else if (name === "turns") divider.set({ load: null, hangs: "motor" });
    else if (name === "fed" || name === "direct") divider.set({ upper: PAIR[0], lower: PAIR[1], fed: false, direct: false, [name]: !state[name] });
    else if (name === "tiny") divider.set({ ...(this.isOn("tiny") ? { upper: PAIR[0], lower: PAIR[1] } : { upper: TINY[0], lower: TINY[1] }), fed: false, direct: false });
    else if (name === "second") divider.set({ lower: state.lower ? null : PAIR[1] });
    else if (name === "numbers") divider.set({ letters: !state.letters });
    else if (name === "hang") divider.set({ load: state.load ? null : LOADS.l2 });
    else if (name === "pin" || name === "light") divider.set({ hangs: name });
    else if (name in LIGHTS) this.feel.light = name;
  }

  set(name, value) {
    if (name === "angle") return (this.feel.angle = value);
    this.divider.set({ [name]: value * 1000 });
    const { upper, lower } = this.divider.state;
    if (lower === 2 * upper && upper !== PAIR[0]) this.found = true;
  }

  answer(n) {
    const { page, divider } = this;
    this.picked = n;
    if (page.key === "learn-0") this.face.picked = n;
    if (page.key === "practice-2") this.feel.light = "dark";
    if (page.key === "learn-8") divider.set({ hangs: "motor" });
    if (page.key === "practice-1") divider.set({ upper: OFFERS[n][0], lower: OFFERS[n][1], chosen: true });
    if (page.key === "practice-3") divider.set({ upper: PAIR[0], lower: PAIR[1], fed: false, ...HELPS[n] });
  }

  check(value) {
    if (this.page.key === "practice-0") {
      const kind = near(value, 3, 0.06) ? "right" : near(value, 6, 0.1) ? "upper" : near(value, 4.5, 0.05) ? "half" : near(value, 9, 0.05) ? "all" : near(value, 5 / 3, 0.06) || near(value, 10 / 3, 0.06) ? "five" : "wrong";
      this.divider.set({ told: kind === "right" });
      return kind;
    }
    return this.measured(Math.abs(value));
  }

  /** What the learner's own meter says: the battery, its middle wire, and the knob in the middle. */
  measured(value) {
    const { page: { index }, bench } = this;
    const { mine } = bench;
    if (index === BATTERY) {
      if (value >= 4 && value <= 6.8) bench.mine = value; // four cells give no other: with a mistake it is not worth going on
      return value <= 0.2 ? "none" : value < 5.2 ? "low" : value > 6.8 ? "high" : "right";
    }
    if (index === MIDDLE) return near(value, middle(mine, BENCH.front, BENCH.lower), 0.2) ? "right" : value <= 0.2 ? "none" : near(value, mine, 0.25) ? "whole" : near(value, middle(mine, BENCH.lower, BENCH.front), 0.2) ? "turned" : "off";
    if (index !== TWIST) return "off";
    const kind = near(value, mine / 2, mine * 0.12) ? "right" : value < 0.3 || value > mine - 0.3 ? "end" : "far";
    bench.rests = kind === "right";
    return kind;
  }

  guesses() {
    return this.page.key === "learn-4" && !this.found;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { state } = this.divider;
    const pair = ([upper, lower]) => state.upper === upper && state.lower === lower;
    if (name in ALONE) return state.upper === ALONE[name];
    if (name in PAIRS) return pair(PAIRS[name]);
    if (name === "tiny") return pair(TINY);
    if (name === "two") return Boolean(state.load);
    if (name === "turns") return state.hangs === "motor";
    if (name === "fed" || name === "direct") return state[name];
    if (name in LOADS) return state.load === LOADS[name] && pair(PAIR);
    if (name === "water") return Boolean(this.instead);
    if (name === "second") return Boolean(state.lower);
    if (name === "hang") return Boolean(state.load);
    if (name === "pin" || name === "light") return state.hangs === name;
    if (name in LIGHTS) return this.feel.light === name;
    return name === "numbers" && !state.letters;
  }

  get numbers() {
    const { divider: { state: { upper, lower } }, bench: { mine } } = this;
    return {
      upper: upper / 1000, lower: (lower ?? 0) / 1000, ratio: short(lower / upper), middle: short(middle(FULL, upper, lower)), angle: this.feel.angle,
      both: (upper + lower) / 1000, each: short((FULL * 1000) / (upper + lower)),
      mineVolts: mine, mineMiddle: middle(mine, BENCH.front, BENCH.lower).toFixed(1), mineTurned: middle(mine, BENCH.lower, BENCH.front).toFixed(1), mineLoaded: middle(mine, BENCH.front, TOGETHER).toFixed(1),
    };
  }
}

play(Dividing, WORDS);
