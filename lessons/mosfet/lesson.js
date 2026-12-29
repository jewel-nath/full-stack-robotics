// Lesson 13 of electronics: a few volts from a brain's pin switch a large current, as long as they are enough. With too few the MOSFET is half on, and hot.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { GRAPHS } from "./graphs.js";
import { LOOPS } from "./loops.js";
import { FULL, LOAD, PARTS, PIN, itself, judgeHalf, judgeHeat, judgeLoad, judgeOn, resists, show } from "./mosfet.js";
import { HALF, LOADED, READ, SWITCH } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { way: null, signal: true, charged: false, water: false, finger: null, leak: false, gate: 0, amps: 0.5, which: "logic", brain: PIN.volts, ground: false, sits: "above", turned: false, reversed: false, begins: false, tried: false, told: false, picked: null };
const SWITCHES = { signal: "signal", charged: "charged", water: "water", leak: "leak", ground: "ground", turned: "turned", reversed: "reversed", begins: "begins" }; // what a word turns on and off
const CHOICES = { // what a word sets
  pin: { way: "pin" }, between: { way: "between" }, minus: { finger: "minus" }, plus: { finger: "plus" }, off: { way: "off" }, half: { way: "half" }, on: { way: "on" },
  logic: { which: "logic" }, plain: { which: "plain" }, small: { which: "small" }, v5: { brain: PIN.volts }, v33: { brain: PIN.small }, above: { sits: "above" }, below: { sits: "below" },
};
const JUDGES = { [SWITCH]: judgeOn, [LOADED]: judgeLoad, [HALF]: judgeHalf }; // of Build, step by step
const ENOUGH = 0.2; // V that a signal of 3.3 V has to be above the learner's own number, to be on for sure at so small a load

class Mosfet {
  static SLIDERS = { gate: { unit: "V", from: 0, to: 5, step: 0.05 }, amps: { unit: "A", from: 0.5, to: 10, step: 0.5 } };
  now = { ...OPENS };
  own = null; // V that the learner measured half on

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...LOOPS, ...GRAPHS }), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-4") now.way = picked === null ? "off" : "half";
    const building = page.part === "build";
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds, this.mine);
    else this.pictures.scenes.update(seconds);
  }

  /** The learner's MOSFET: the one whose line runs through the number that they measured. */
  get mine() {
    return this.own > 2.8 ? PARTS.plain : PARTS.logic;
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in SWITCHES) now[SWITCHES[name]] = !now[SWITCHES[name]];
    else if (name === now.finger) now.finger = null;
    else Object.assign(now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    const { own } = this.page;
    Object.assign(this.now, { tried: true, picked: n, told: n === own.right });
    if (this.page.key === "learn-4") this.now.way = "half";
    if (this.page.part !== "build" || this.page.index !== READ) return undefined;
    const opens = PIN.small > (this.own ?? itself(PARTS.logic).on) + ENOUGH;
    return { text: own.replies[(opens ? 0 : 2) + n], right: opens === (n === 0) };
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? JUDGES[index](value) : judgeHeat(value);
    this.now.told = kind === "right";
    if (part === "build" && index === HALF && kind === "right") this.own = Math.abs(value);
    return kind;
  }

  guesses = () => this.page.key === "learn-3" && this.now.gate < 2.2;

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    return name in SWITCHES ? now[SWITCHES[name]] : Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    if (this.page.part === "build") {
      const on = Number((this.own ?? itself(PARTS.logic).on).toFixed(2));
      const [left, amps] = [FULL - on, Number(((FULL - on) / LOAD.ohms).toFixed(2))];
      return { own: show(on), left: show(left), amps: show(amps), watts: show(on * amps) };
    }
    const { gate, amps } = this.now;
    const { volts, watts, warmer } = resists(PARTS.logic.rows[1][1], amps);
    return { gate, amps, volts: show(volts, 4), watts: show(watts, watts < 0.1 ? 3 : 2), warmer: show(warmer, warmer < 9.5 ? 1 : 0) };
  }
}

play(Mosfet, WORDS);
