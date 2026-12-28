// Lesson 5 of mechanics: friction holds as hard as it has to, up to a limit. The limit decides when a wheel spins, and how hard a gripper has to squeeze.

import { play } from "../player/player.js";
import { Axle } from "./axle.js";
import { Bench } from "./bench.js";
import { Drag } from "./drag.js";
import { Drive } from "./drive.js";
import { BOX, PADS, PAIRS, ROBOT, carried, holdsUp, judgeAgain, judgeDrive, judgeGrip, judgeMu, limit, show, sloped } from "./friction.js";
import { Grip } from "./grip.js";
import { Rough } from "./rough.js";
import { Slope } from "./slope.js";
import { WORDS } from "./words.js";

const START = { pull: 4, boxes: 1, floor: "concrete", run: false, press: 20, slope: 10, motor: 8, middle: 12, drives: "rear", squeeze: 12, pads: "plastic", oil: false, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "drive", "learn-1": "drag", "learn-2": "rough", "learn-3": "drag", "learn-4": "drag", "learn-5": "drag", "learn-6": "drag", "learn-7": "slope", "learn-8": "drive", "learn-9": "drive", "learn-10": "grip", "learn-11": "axle", "practice-0": "drive", "practice-1": "drive", "practice-2": "grip", "practice-3": "drive" };
const CHOICES = { // what a word sets
  concrete: { floor: "concrete" }, wet: { floor: "wet" }, wood: { floor: "wood" }, ice: { floor: "ice" }, rear: { drives: "rear" }, front: { drives: "front" }, both: { drives: "both" },
  plastic: { pads: "plastic" }, soft: { pads: "soft" }, dry: { oil: false }, oiled: { oil: true },
};
const JUDGES = { "practice-1": judgeDrive, "practice-2": judgeGrip };

class Friction {
  static SLIDERS = {
    pull: { unit: "N", from: 0, to: 14, step: 1 }, boxes: { unit: "", from: 1, to: 3, step: 1 }, press: { unit: "N", from: 10, to: 60, step: 10 }, slope: { unit: "°", from: 0, to: 40, step: 2 }, motor: { unit: "N", from: 0, to: 20, step: 1 },
    middle: { unit: "cm", from: 5, to: 20, step: 1 }, squeeze: { unit: "N", from: 2, to: 14, step: 1 }, high: { unit: "cm", from: 3, to: 60, step: 0.5 }, base: { unit: "cm", from: 15, to: 80, step: 0.5 },
  };
  now = { ...START, high: 25, base: 40 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { drive: new Drive(words, this.now), drag: new Drag(words, this.now), rough: new Rough(words, this.now), slope: new Slope(words, this.now), grip: new Grip(words, this.now), axle: new Axle(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, START, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key];
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "run") this.now.run = !this.now.run;
    else Object.assign(this.now, CHOICES[name]);
  }

  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "build-1" ? judgeMu(value, now.high, now.base) : key === "build-3" ? judgeAgain(value, now.high) : JUDGES[key](value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => (name === "run" ? this.now.run : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));

  get numbers() {
    const { now, page: { key } } = this;
    const { pull, boxes, floor, press, slope, motor, middle, drives, squeeze, pads, high, base } = now;
    const { along, press: on } = sloped(BOX, slope);
    const { front, rear } = carried(middle);
    const load = { front, rear, both: ROBOT }[drives];
    const most = key === "learn-9" ? limit(PAIRS.wet.holds, load) : key === "learn-4" ? limit(PAIRS[floor].holds, BOX) : limit(PAIRS.wood.holds, boxes * BOX);
    return {
      pull, boxes, press, slope, motor, middle, squeeze, high, base, limit: show(most), stack: boxes * BOX, load: show(load), along: show(along), on: show(on), ratio: show(Number(along.toFixed(1)) / Number(on.toFixed(1)), 2),
      mu: show(key === "learn-10" ? PADS[pads] : PAIRS[floor].holds), holds: show(holdsUp(squeeze, PADS[pads])),
    };
  }
}

play(Friction, WORDS);
