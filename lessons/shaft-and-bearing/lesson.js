// Lesson 20 of mechanics: two bearings carry a shaft, so that the motor only turns it, and the further apart they are, the less each has to bear.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { RUBS, WHEEL, bear, bends, gap, judgeOuter, judgeScale, judgeSwing, show, shows, swing } from "./carry.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { hold: "motor", inside: "ball", load: WHEEL.newtons, count: "one", spread: 10, apart: WHEEL.apart, side: "wheel", fit: "both", warmer: 30, thick: 3, which: "n608", press: "outer", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { // what a word sets
  motor: { hold: "motor" }, own: { hold: "own" }, bushing: { inside: "bushing" }, ball: { inside: "ball" }, one: { count: "one" }, two: { count: "two" }, wheel: { side: "wheel" }, table: { side: "table" }, crane: { side: "crane" },
  both: { fit: "both" }, free: { fit: "free" }, n608: { which: "n608" }, n623: { which: "n623" }, n6800: { which: "n6800" }, outer: { press: "outer" }, inner: { press: "inner" },
};

class ShaftAndBearing {
  static SLIDERS = {
    load: { unit: "N", from: 10, to: 100, step: 10 }, spread: { unit: "mm", from: 10, to: 50, step: 5 }, apart: { unit: "mm", from: 10, to: 80, step: 10 }, warmer: { unit: "°C", from: 0, to: 40, step: 10 }, thick: { unit: "mm", from: 3, to: 8, step: 1 },
    thing: { unit: "g", from: 50, to: 150, step: 5 }, first: { unit: "mm", from: 3, to: 20, step: 1 },
  };
  now = { ...OPENS, thing: 100, first: 10 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ press, thick }) => `${press}${thick}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => Object.assign(this.now, { [name]: value }, name === "spread" ? CHOICES.two : {}); // only two can be moved apart
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "practice-0" ? judgeOuter(value) : key === "build-2" ? judgeScale(value, now.thing) : judgeSwing(value, now.first);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  guesses = () => ["build-2", "build-4"].includes(this.page.key) && !this.now.told;
  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { load, inside, spread, apart, warmer, thick, thing } = now;
    const { outer, inner } = bear(apart);
    return { ...now, mu: String(RUBS[inside]), rubs: show(RUBS[inside] * load, 3), swing: now.count === "one" ? "?" : show(swing(spread)), far: String(apart + WHEEL.out), outer: show(outer), inner: show(inner), gap: show(gap(warmer), 2), mpa: show(bends(thick), 0), two: show(shows(thing, 10), 0) };
  }
}

play(ShaftAndBearing, WORDS);
