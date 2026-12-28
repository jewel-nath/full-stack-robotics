// Lesson 4 of mechanics: the one place where all the weight of a robot can be thought to sit. Where it is decides at which slope, and at which braking, the robot falls over.

import { play } from "../player/player.js";
import { Above } from "./above.js";
import { Angles } from "./angles.js";
import { Bench } from "./bench.js";
import { Lean } from "./lean.js";
import { Loads } from "./loads.js";
import { FRAME, GENTLE, HALF, MIDDLE, RAMP, ROD, REACHER, WHEELS, WEIGHT, average, behind, braked, centreOf, judgeCoin, judgeHeight, judgeTilt, nearest, reached, show, tips } from "./mass.js";
import { Mix } from "./mix.js";
import { Tilt } from "./tilt.js";
import { WORDS } from "./words.js";

const START = { kg: 1, up: MIDDLE, along: 0, tilt: 20, let: false, far: 10, high: 16, wheels: "four", shift: 0, load: 1, reach: 20, brake: 6, told: false, tried: false, picked: null, found: false };
const OWN = { "learn-4": { tilt: 0 }, "learn-7": { up: 36, along: 6 }, "learn-11": { up: 36, along: 0 } }; // what differs when these screens open
const VIEWS = { "learn-0": "tilt", "learn-1": "mix", "learn-2": "mix", "learn-3": "lean", "learn-4": "lean", "learn-5": "angles", "learn-6": "tilt", "learn-7": "angles", "learn-8": "above", "learn-9": "loads", "learn-10": "loads", "learn-11": "tilt", "practice-0": "loads", "practice-1": "mix", "practice-2": "angles", "practice-3": "above" };
const JUDGES = { "practice-1": judgeHeight, "practice-2": judgeTilt, "build-3": judgeCoin };
const FIRM = 40; // degrees that the robot of learn-7 shall stand, forwards and backwards
const SPARE = 2; // times as much as it has to bear, in learn-11

class CentreOfMass {
  static SLIDERS = {
    kg: { unit: "kg", from: 1, to: 4, step: 1 }, up: { unit: "cm", from: 12, to: 36, step: 2 }, along: { unit: "cm", from: -8, to: 8, step: 1 }, tilt: { unit: "°", from: 0, to: 50, step: 5 }, far: { unit: "cm", from: 6, to: 14, step: 1 }, high: { unit: "cm", from: 10, to: 22, step: 1 },
    shift: { unit: "cm", from: -6, to: 6, step: 1 }, load: { unit: "kg", from: 0.5, to: 2, step: 0.5 }, reach: { unit: "cm", from: 14, to: 50, step: 2 }, brake: { unit: "N", from: 0, to: 14, step: 1 },
  };
  now = { ...START };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { tilt: new Tilt(words, this.now), mix: new Mix(words, this.now), lean: new Lean(words, this.now), angles: new Angles(words, this.now), above: new Above(words, this.now), loads: new Loads(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, START, OWN[key], { picked, tried: picked !== null, told: page.solved });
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
    if (name === "let") this.now.let = !this.now.let;
    else this.now.wheels = name;
  }

  set(name, value) {
    const { now } = this;
    now[name] = value;
    if (name === "tilt") now.let = false;
    if (this.page.key === "learn-7" && Math.min(...this.sides) >= FIRM) now.found = true;
    if (this.page.key === "learn-11" && this.sides[0] / (RAMP + GENTLE) >= SPARE) now.found = true;
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => (name === "let" ? this.now.let : this.now.wheels === name);

  /** Two screens let the learner look for a good place of the battery. */
  guesses = () => ["learn-7", "learn-11"].includes(this.page.key) && !this.now.found;

  /** The tilt at which it falls, forwards and backwards. */
  get sides() {
    const { x, high } = centreOf(this.now.along, this.now.up);
    return [tips(HALF - x, high), tips(HALF + x, high)];
  }

  get numbers() {
    const { kg, up, along, tilt, far, high, wheels, shift, load, reach, brake } = this.now;
    const middle = centreOf(along, up);
    const aside = behind(tilt, HALF, centreOf(0, MIDDLE).high);
    const level = Number(Math.abs(aside).toFixed(1));
    const { back: comes, over: goes } = this.page.words.names.way;
    const [ahead, back] = this.sides;
    return {
      kg, up, along, tilt, far, high, shift, load, reach, brake, swing: show(braked(brake, middle.high).swing, 0), way: aside < 0 ? goes : comes, mid: show(middle.high), mean: show(middle.x), sum: FRAME.high + up,
      place: show(average([[FRAME.mass, 0], [kg, ROD]])), all: kg + 1, aside: show(level), turn: show(level * WEIGHT, 0), angle: show(tips(far, high), 0), ahead: show(ahead, 0), back: show(back, 0),
      near: show(nearest([shift, 0], WHEELS[wheels]).far), whole: REACHER + load, out: show(reached(load, reach)), times: show(ahead / (RAMP + GENTLE)), toFront: show(HALF - middle.x), toBack: show(HALF + middle.x),
    };
  }
}

play(CentreOfMass, WORDS);
