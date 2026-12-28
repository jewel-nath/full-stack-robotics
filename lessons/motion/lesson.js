// Lesson 6 of mechanics: a force does not keep a thing going, it changes its speed. How quickly depends on the mass, F = m·a, and from that follow the way to stop and the push of a motor.

import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Fall } from "./fall.js";
import { Moments } from "./moments.js";
import { CART, DRIVE, G, PUSH, START, TYRES, covers, expected, gains, grips, judgeGain, judgeHeavy, judgeMeasured, judgeWay, measured, needs, show, stops } from "./motion.js";
import { Push } from "./push.js";
import { Roads } from "./roads.js";
import { Spread } from "./spread.js";
import { WORDS } from "./words.js";

const OPENS = { ground: "wood", push: 1, mass: 2, load: 2, want: 2, motor: 6, steady: 1, span: 1, heavy: 2, brake: 4, tyres: "concrete", secs: 0.5, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "roads", "learn-1": "push", "learn-2": "push", "learn-3": "push", "learn-4": "moments", "learn-5": "push", "learn-6": "fall", "learn-7": "spread", "learn-8": "roads", "learn-9": "push", "learn-10": "push", "practice-0": "push", "practice-1": "roads", "practice-2": "roads", "practice-3": "push" };
const CHOICES = { // what a word sets
  wood: { ground: "wood" }, ice: { ground: "ice" }, space: { ground: "space" }, concrete: { tyres: "concrete" }, wet: { tyres: "wet" }, slick: { tyres: "ice" },
};
const JUDGES = { "practice-0": judgeGain, "practice-1": judgeWay };

class Motion {
  static SLIDERS = {
    push: { unit: "N", from: 1, to: 4, step: 1 }, mass: { unit: "kg", from: 1, to: 4, step: 1 }, load: { unit: "kg", from: 1, to: 5, step: 1 }, want: { unit: "m/s²", from: 1, to: 4, step: 1 }, motor: { unit: "N", from: 0, to: 6, step: 1 },
    steady: { unit: "m/s²", from: 0.5, to: 1, step: 0.5 }, span: { unit: "s", from: 1, to: 4, step: 1 }, heavy: { unit: "kg", from: 2, to: 5, step: 1 }, brake: { unit: "N", from: 2, to: 10, step: 2 }, secs: { unit: "s", from: 0.25, to: 2, step: 0.25 },
    way: { unit: "cm", from: 20, to: 100, step: 5 }, time: { unit: "s", from: 0.5, to: 5, step: 0.05 }, extra: { unit: "g", from: 2, to: 50, step: 1 }, total: { unit: "g", from: 50, to: 1000, step: 10 },
  };
  now = { ...OPENS, way: 50, time: 1.75, extra: 10, total: 300 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { roads: new Roads(words, this.now), push: new Push(words, this.now), moments: new Moments(words, this.now), fall: new Fall(words, this.now), spread: new Spread(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key];
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "build-2" ? judgeMeasured(value, now.way, now.time) : key === "build-4" ? judgeHeavy(value, now.time) : JUDGES[key](value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { push, mass, load, want, motor, steady, span, heavy, brake, tyres, secs, way, time, extra, total } = now;
    const stop = stops(1, brake, heavy);
    const { gain, push: effort } = needs(secs);
    return {
      push, mass, load, want, motor, steady, span, heavy, brake, secs, time, extra, total,
      gain: show(gains(push, CART)), far: show(covers(steady, span)), eases: show(gains(PUSH, mass)), force: load * want, left: show(motor - DRIVE.holds), drives: show(gains(motor - DRIVE.holds, DRIVE.mass)),
      slows: show(stop.slows), stops: show(stop.time), way: this.page.part === "build" ? way : show(stop.way),
      mu: TYRES[tyres], most: show(grips(TYRES[tyres]) * heavy, 1), top: show(grips(TYRES[tyres]), 1),
      starts: show(gain), faster: show(effort - START.holds), effort: show(effort), metres: way / 100, heavier: show(time * Math.SQRT2, 1),
      extraKg: extra / 1000, tug: show((extra / 1000) * G, 3), totalKg: total / 1000, should: show(expected(extra, total)), found: show(measured(way, time)),
    };
  }
}

play(Motion, WORDS);
