// Lesson 2 of mechanics: why a motor strains when the arm stretches, what torque is, and which motor an arm needs.

import { plain } from "../drawing/draw.js";
import { play } from "../player/player.js";
import { Balance, side } from "./balance.js";
import { Lever } from "./lever.js";
import { Reach } from "./reach.js";
import { Table } from "./table.js";
import { PER_NEWTON_METRE, RESERVE, choose, shared, torque } from "./torque.js";
import { MARKED, Units } from "./units.js";
import { WORDS } from "./words.js";

const VIEWS = {
  reach: ["learn-0", "learn-3", "learn-5", "build-3"], lever: ["learn-1", "learn-2", "learn-4", "practice-0", "practice-2"],
  balance: ["practice-1"], units: ["practice-3"], table: ["build-0", "build-1", "build-2"],
};
const START = { stretched: false, box: true, motor: "usual", mass: 0.5, far: 20, angle: 0, back: 10, mark: 15, hidden: false, guess: null };
const BEGIN = { // how things stand when a screen opens, where that is not as above
  "learn-1": { far: 10 },
  "learn-2": { far: 40, angle: 60 },
  "learn-4": { mass: 0.2, far: 30 },
  "practice-0": { far: 40 },
  "practice-2": { far: 25, mass: 0.3, hidden: true },
};
const AT = { d10: 10, d20: 20, d40: 40 }; // cm on the lever
const ON = { s10: 10, s15: 15, s30: 30 }; // cm on the ruler
const LIMIT = 10; // kg·cm that the servo of the third question holds
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Torque {
  static SLIDERS = {
    angle: { unit: "°", from: 0, to: 90, step: 5 },
    mass: { unit: "kg", from: 0.1, to: 0.5, step: 0.1 }, far: { unit: "cm", from: 10, to: 50, step: 5 },
    back: { unit: "cm", from: 5, to: 30, step: 5 },
    lift: { unit: "g", from: 0, to: 500, step: 25 }, reach: { unit: "cm", from: 15, to: 60, step: 5 }, arm: { unit: "g", from: 100, to: 1000, step: 50 },
  };
  now = { ...START, weight: 200, lift: 100, reach: 40, arm: 400 }; // the last four are the learner's own and stay

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { reach: new Reach(words, this.now), lever: new Lever(this.now), balance: new Balance(this.now), units: new Units(this.now), table: new Table(words, this.now) };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, START, BEGIN[key]);
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(key);
    this.page.show(view);
  }

  move(seconds) {
    this.pictures[this.page.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "stretch") now.stretched = !now.stretched;
    else if (name === "drop") now.box = !now.box;
    else if (name in AT) now.far = AT[name];
    else if (name in ON) now.mark = ON[name];
    else now.motor = name;
  }

  set(name, value) {
    this.now[name] = value;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "stretch") return now.stretched;
    if (name === "drop") return !now.box;
    if (name in AT) return now.far === AT[name];
    if (name in ON) return now.mark === ON[name];
    return now.motor === name;
  }

  get numbers() {
    const { now } = this;
    const asked = torque(now.mass, now.far, now.angle);
    const { hold } = choose(now.lift / 1000, now.reach, now.arm / 1000);
    return {
      ...now, mass: plain(now.mass), metres: now.far / 100, kgcm: plain(asked), nm: plain(asked / PER_NEWTON_METRE), beside: plain(torque(1, now.far, now.angle)),
      strain: now.stretched ? this.page.words.strain : "", half: Math.round(shared(now.weight, 15)), hold: plain(hold), need: plain(hold * RESERVE),
    };
  }

  /** "Let it float" is answered with the weight itself. */
  state() {
    return side(this.now.back);
  }

  /** The weight moves to half the distance, whatever was guessed. */
  answer() {
    this.now.far = 20;
    return this.pictures.lever.move(40);
  }

  check(value) {
    return { "practice-2": () => this.checkLoad(value), "practice-3": () => this.checkUnit(value), "build-1": () => this.checkWeight(value), "build-2": () => this.checkHalf(value) }[this.page.key]();
  }

  /** 10 kg·cm at 25 cm: how many kg? The picture hangs up what was answered. */
  checkLoad(value) {
    const { now } = this;
    if (value <= 0) return "none";
    Object.assign(now, { mass: value, hidden: false });
    const goal = LIMIT / now.far;
    if (near(value, goal)) return "right";
    if (near(value, goal * 1000)) return "gram";
    if (near(value, LIMIT * now.far)) return "times";
    if (near(value, 1 / goal)) return "upside";
    return value < goal ? "light" : "heavy";
  }

  /** 2 N·m: how many kg·cm? */
  checkUnit(value) {
    this.now.guess = value;
    if (value >= 19.5 && value <= 20.6) return "right";
    return value <= MARKED ? "small" : value >= 100 ? "large" : "wrong";
  }

  checkWeight(value) {
    if (value <= 0) return "none";
    this.now.weight = value;
    return value < 50 ? "light" : value > 500 ? "heavy" : "right";
  }

  checkHalf(value) {
    const { weight } = this.now;
    if (near(value, weight / 2, 0.1)) return "right";
    if (near(value, weight, 0.1)) return "whole";
    return value < weight / 2 ? "low" : "high";
  }
}

play(Torque, WORDS);
