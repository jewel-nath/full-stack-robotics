// Lesson 16 of electronics: from which volts a pin takes a wire for a 1 or a 0, what 3.3 V and 5 V do to each other, and why a pin that nobody holds changes by itself.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { CIRCUITS, amount } from "./circuits.js";
import { INNER, LEAK, PULL, guard, judgeAgainst, judgeDown, judgeOwn, judgeUp, pulled, show } from "./level.js";
import { STRIPS } from "./strips.js";
import { BEGINS, DOWN, KNOB, READ, UP, promised } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { pressed: false, tried: false, told: false, volts: 1.65, what: "one", letters: false, ohms: 0, given: 5, which: "shifter", shifted: false, near: null, rises: false, pull: PULL, first: false, second: false, meter: true };
const SWITCHES = ["pressed", "letters", "shifted", "first", "second", "meter"]; // what a word turns on and off
const CHOICES = { // what a word sets
  one: { what: "one" }, zero: { what: "zero" }, most: { given: 5 }, least: { given: 4.2 }, none: { given: 0.4 }, shifter: { which: "shifter" }, uno: { which: "uno" }, lights: { which: "lights" }, hand: { near: "hand" }, cable: { near: "cable" },
  down: { rises: false }, up: { rises: true }, r100: { pull: 100 }, r1k: { pull: 1000 }, r10k: { pull: PULL }, r100k: { pull: 1e5 }, r1m: { pull: 1e6 },
};
const JUDGES = { [DOWN]: judgeDown, [UP]: judgeUp, [KNOB]: judgeOwn }; // of Build, step by step

class LogicLevel {
  static SLIDERS = { volts: { unit: "V", from: 0, to: 3.3, step: 0.05 }, ohms: { unit: "Ω", from: 0, to: 3000, step: 100 } };
  now = { ...OPENS, clock: 0 };
  own = undefined; // V at which the learner's LED began to glow

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...STRIPS, ...CIRCUITS }), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    Object.assign(now, OPENS, { clock: 0, tried: Boolean(page.replies[key]?.text), told: page.solved, second: key === "learn-10", own: this.own ?? BEGINS });
    const building = page.part === "build" && page.index !== READ;
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    this.now.clock += seconds;
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds, this.own);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (SWITCHES.includes(name)) now[name] = !now[name];
    else if (now.near && now.near === CHOICES[name].near) now.near = null;
    else Object.assign(now, CHOICES[name]);
    if (name === "shifted" && now.shifted) now.which = "lights";
    if (["shifter", "uno"].includes(name)) now.shifted = false;
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right });
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? JUDGES[index](value) : judgeAgainst(value);
    this.now.told = kind === "right";
    if (part === "build" && index === KNOB && kind === "right") this.own = Math.abs(value);
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    return SWITCHES.includes(name) ? this.now[name] : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { volts, ohms, pull } = this.now;
    const { amps, volts: left } = pulled(pull);
    const own = this.own ?? BEGINS;
    const [mine, { name: other, low: otherLow, high: otherHigh }] = promised(own);
    const whose = this.page.words.names.whose[this.own === undefined ? 1 : 0];
    return { ...mine, other, otherLow, otherHigh, whose, own: show(own), volts, ohms, both: show(ohms + INNER), forced: show(guard(ohms).amps * 1000), pull, milli: amount(amps), lost: show(pull * LEAK, 4), left: show(left, 4) };
  }
}

play(LogicLevel, WORDS);
