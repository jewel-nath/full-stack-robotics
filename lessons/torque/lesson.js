// Lesson 2 of mechanics: why a motor strains when the arm stretches, what torque is, and which motor an arm needs.

import { plain } from "../drawing/draw.js";
import { play } from "../player/player.js";
import { Balance, side } from "./balance.js";
import { Finger } from "./finger.js";
import { Lever } from "./lever.js";
import { Pull } from "./pull.js";
import { Reach } from "./reach.js";
import { Swing } from "./swing.js";
import { Table } from "./table.js";
import { RESERVE, SERVOS, choose, reach, shared, torque, BOX, POSES } from "./torque.js";
import { MARKED, Units } from "./units.js";
import { WORDS } from "./words.js";

const VIEWS = {
  swing: ["learn-0"], reach: ["learn-1", "learn-6", "learn-9", "learn-10", "build-4"], lever: ["learn-2", "learn-3", "learn-4", "learn-8", "practice-0", "practice-1"],
  finger: ["learn-5"], pull: ["learn-7"], balance: ["practice-2"], units: ["practice-3"], table: ["build-0", "build-1", "build-2", "build-3"],
};
const START = { push: null, stretched: false, box: true, moon: false, on: "side", motor: "usual", mass: 0.2, far: 10, angle: 0, back: 10, mark: 15, hidden: false, fallen: false, guess: null, solved: false };
const BEGIN = { // how things stand when a screen opens, where that is not as above
  "learn-3": { far: 30 },
  "learn-4": { mass: 0.5, far: 40, angle: 60 },
  "learn-8": { mass: 1 },
  "practice-0": { far: 40 },
  "practice-1": { far: 25, mass: 0.3, hidden: true },
};
const DOORS = { handle: "handle", hinge: "hinge" }; // where a word pushes the door
const LAID = { side: "side", middle: "middle", lying: "arm" }; // what a word lays on the finger
const ON = { s10: 10, s15: 15 }; // cm on the ruler
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Torque {
  static SLIDERS = {
    angle: { unit: "°", from: 0, to: 90, step: 5 },
    mass: { unit: "kg", from: 0.1, to: 0.5, step: 0.1 }, far: { unit: "cm", from: 10, to: 50, step: 5 },
    back: { unit: "cm", from: 5, to: 30, step: 5 },
    lift: { unit: "g", from: 0, to: 500, step: 25 }, reach: { unit: "cm", from: 15, to: 60, step: 5 }, arm: { unit: "g", from: 100, to: 1000, step: 50 },
  };
  now = { ...START, weight: 200, weighed: false, lift: 100, reach: 40, arm: 400 }; // the last five are the learner's own and stay

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = Object.fromEntries(Object.entries({ swing: Swing, reach: Reach, lever: Lever, finger: Finger, pull: Pull, balance: Balance, units: Units, table: Table }).map(([view, Picture]) => [view, new Picture(words, this.now)]));
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, START, BEGIN[key]);
    delete this.page.replies[key]; // the picture begins anew, so an old reply would not fit it any more
    this.found = new Set(); // what was tried on a screen that lets one find something out
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(key);
    this.page.show(view);
  }

  move(seconds) {
    const { page, pictures } = this;
    if (page.view === "table") pictures.table.update(page.ticks, seconds);
    else pictures[page.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, found } = this;
    found.add(name);
    if (name in DOORS) now.push = now.push === DOORS[name] ? null : DOORS[name];
    else if (name in LAID) now.on = LAID[name];
    else if (name in ON) now.mark = ON[name];
    else if (name in SERVOS) now.motor = name;
    else if (name === "stretch") now.stretched = !now.stretched;
    else if (name === "drop") now.box = !now.box;
    else if (name === "moon") now.moon = !now.moon;
    else if (name === "twice") now.far = now.far === 10 ? 20 : 10;
    else if (name === "loaded") now.mass = now.mass === 0.2 ? 0.4 : 0.2;
  }

  set(name, value) {
    this.now[name] = value;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in DOORS) return now.push === DOORS[name];
    if (name in LAID) return now.on === LAID[name];
    if (name in ON) return now.mark === ON[name];
    if (name in SERVOS) return now.motor === name;
    return { stretch: now.stretched, drop: !now.box, moon: now.moon, twice: now.far === 20, loaded: now.mass === 0.4 }[name];
  }

  /** On the first screen and on the one with the cells the learner finds out what the sentence to keep says. */
  guesses() {
    const wanted = { "learn-0": ["handle", "hinge"], "learn-2": ["twice", "loaded"] }[this.page.key];
    return Boolean(wanted) && !wanted.every((name) => this.found.has(name));
  }

  get numbers() {
    const { now, page: { words } } = this;
    const own = choose(now.lift / 1000, now.reach, now.arm / 1000);
    const need = reach(POSES.far, BOX).total;
    const { rated } = SERVOS[now.motor];
    const strong = Object.values(SERVOS).some((one) => one.rated >= own.rated);
    return {
      ...now, mass: plain(now.mass), kgcm: plain(torque(now.mass, now.far, now.angle)), beside: plain(torque(1, now.far, now.angle)),
      strain: now.stretched ? words.strain : "", counted: this.guesses() ? "" : words.counted, verdict: rated < need ? words.verdicts.weak : rated < need * RESERVE ? words.verdicts.tight : words.verdicts.good, half: Math.round(shared(now.weight, 15)),
      liftKg: plain(now.lift / 1000), armKg: plain(now.arm / 1000), middle: plain(now.reach / 2), lifted: plain(own.lifted), own: plain(own.own), hold: plain(own.hold), need: plain(own.rated), advice: strong ? words.advice.some : words.advice.none,
    };
  }

  /** "Let it float" is answered with the weight itself. */
  state() {
    return side(this.now.back);
  }

  answer() {
    if (this.page.key === "learn-9") return this.pictures.reach.hold();
    Object.assign(this.now, { mass: 0.4, far: 20 }); // twice as heavy at half the distance, whatever was guessed
    return this.pictures.lever.move();
  }

  check(value) {
    return { "practice-1": () => this.checkLoad(value), "practice-3": () => this.checkUnit(value), "build-1": () => this.checkWeight(value), "build-3": () => this.checkThird(value) }[this.page.key]();
  }

  /** 10 kg·cm at 25 cm: how many kg? The picture hangs up what was answered, and what is more than the motor's stall torque falls. */
  checkLoad(value) {
    const { now } = this;
    if (value <= 0) return "none";
    const { rated, stall } = SERVOS.usual;
    const goal = rated / now.far;
    Object.assign(now, { mass: value, hidden: false, fallen: value * now.far > stall });
    if (near(value, goal)) return "right";
    if (near(value, goal * 1000)) return "gram";
    if (near(value, rated * now.far)) return "times";
    if (near(value, 1 / goal)) return "upside";
    if (now.fallen) return "falls";
    return value < goal ? "light" : "heavy";
  }

  /** 2 N·m: how many kg·cm? */
  checkUnit(value) {
    const right = value >= 19.5 && value <= 20.6;
    Object.assign(this.now, { guess: value, solved: right });
    if (right) return "right";
    return value <= MARKED ? "small" : value >= 100 ? "large" : "wrong";
  }

  checkWeight(value) {
    if (value <= 0) return "none";
    if (value < 10) return "light"; // the ruler alone would hide so little
    Object.assign(this.now, { weight: value, weighed: true });
    return value < 50 ? "light" : value > 500 ? "heavy" : "right";
  }

  /** What the scale shows when the jar stands at 10: worked out before it is measured. */
  checkThird(value) {
    const { weight } = this.now;
    const goal = shared(weight, 10);
    this.now.mark = 10;
    this.now.solved = near(value, goal, 0.1);
    if (this.now.solved) return "right";
    if (near(value, weight * 3, 0.05) || near(value, weight * 10, 0.05)) return "times";
    if (near(value, weight / 10, 0.05)) return "tenth";
    if (near(value, weight, 0.05)) return "whole";
    return near(value, weight / 2, 0.05) ? "half" : "wrong";
  }
}

play(Torque, WORDS);
