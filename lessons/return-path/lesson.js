// Lesson 4 of PCB design: which way the current comes back in the ground below a trace, slow and quick, and what a slot in the ground does to it.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BOARD, HERTZ, SLOT } from "./cases.js";
import { FOILS, SQUARES, foretold, judgeFallen, judgeStrip, lift, more, square } from "./return.js";
import { scenes } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { quick: 0, kilo: 0, slot: 0, whole: false, sort: "row", beside: false, sensor: [85, 70], ground: "none", cable: "one", tried: false, told: false };
const CHOICES = { // what a word sets
  cut: { whole: false }, whole: { whole: true }, row: { sort: "row" }, apart: { sort: "apart" }, dive: { sort: "dive" }, far: { beside: false }, beside: { beside: true }, one: { cable: "one" }, each: { cable: "each" }, twist: { cable: "twist" },
};
const GROUNDS = ["cut", "one", "bridge"]; // the answers of Learn 9
const NEAR = 0.2; // mV: so far the sensor's ground may be from the brain's
const EDGE = 7; // mm that the sensor stays away from the rim
const within = (value, most) => Math.max(EDGE, Math.min(most - EDGE, value));

class ReturnPath {
  static SLIDERS = { quick: { unit: "", from: 0, to: HERTZ.length - 1, step: 1 }, kilo: { unit: "kHz", from: 0, to: 20, step: 1 }, slot: { unit: "mm", from: 0, to: SLOT.longest, step: SLOT.step } };
  now = {
    ...OPENS,
    own: square, // mV of one square of the learner's own foil
    pull: (mm) => {
      this.now.slot = Math.max(0, Math.min(SLOT.longest, Math.round(mm / SLOT.step) * SLOT.step));
      this.page.refresh();
    },
    carry: (x, y) => {
      this.now.sensor = [within(x, BOARD.wide), within(y, BOARD.high)];
      this.page.refresh();
    },
  };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, scenes(this.now)), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked;
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]), told: page.solved, ground: GROUNDS[picked] ?? "none" });
    this.view = page.part === "build" ? "bench" : "scenes";
    this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }
  move(seconds) {
    this.pictures[this.view].update(seconds, this.page.ticks);
  }

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
  }
  set(name, value) {
    this.now[name] = value;
  }
  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right, ground: GROUNDS[n] ?? "none" });
  }
  check(value) {
    const strip = this.page.part === "build";
    const kind = strip ? judgeStrip(value) : judgeFallen(value);
    if (strip && kind === "right") this.now.own = value / SQUARES;
    Object.assign(this.now, { tried: true, told: kind === "right" });
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  guesses() {
    const { quick, kilo, slot, sensor } = this.now;
    return ({ "learn-1": HERTZ[quick] < 1e5, "learn-2": kilo < 10, "learn-3": slot < 50, "learn-7": Math.abs(lift(sensor)) > NEAR })[this.page.key] ?? false;
  }

  get numbers() {
    const { now, page } = this;
    const { quick, kilo, slot, own, tried } = now;
    const milli = (state, pair) => foretold(state, pair, own).toFixed(1);
    return {
      quick, kilo, slot, hertz: page.words.names.hertz[quick], extra: more(slot).toFixed(1), one: own.toFixed(2),
      left: milli("whole", "left"), middle: milli("whole", "middle"), right: milli("whole", "right"), bridged: milli("bridge", "left"), count: tried ? FOILS.through.squares.left.toFixed(2) : "?", after: tried ? `${milli("through", "left")} mV` : "? mV",
    };
  }
}

play(ReturnPath, WORDS);
