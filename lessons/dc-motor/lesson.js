// Lesson 22 of electronics: why a motor that turns makes a voltage, why it takes more current when it has more to do, and what the line of its speed
// and torque says.

import { plain, short } from "../drawing/draw.js";
import { BATTERY, FREE_SPEED } from "../h-bridge/circuit.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Hill } from "./hill.js";
import { Line } from "./line.js";
import { Loop } from "./loop.js";
import { BIGGER, MOST, climb, drives, measured, own, runs, speed, through } from "./motor.js";
import { Start } from "./start.js";
import { Wire } from "./wire.js";
import { WORDS } from "./words.js";

const VIEWS = {
  hill: ["learn-0", "learn-6"], loop: ["learn-1", "learn-2", "practice-1", "practice-2"], wire: ["learn-3", "learn-4", "learn-5"],
  line: ["learn-7", "learn-8", "learn-9", "learn-10", "learn-11", "practice-3", "build-4"], start: ["practice-0"], bench: ["build-0", "build-1", "build-2", "build-3"],
};
const BEGIN = { slope: 0, hand: 0, rpm: FREE_SPEED, grams: 0, load: 100, volts: BATTERY, answered: false, right: false, picked: null };
const OPENS = { "learn-7": { grams: null }, "learn-10": { grams: 100 }, "learn-11": { load: MOST / 2 }, "practice-1": { grams: 200 } }; // how things stand when a screen opens, where that is not as above
const SOLVED = { "practice-0": { answered: true }, "practice-1": { answered: true }, "practice-2": { right: true }, "practice-3": { picked: 1 } }; // and when its question has been answered rightly before
const HANDS = { slow: 60, fast: 120, other: -60 }; // rpm
const SHARES = { half: MOST / 2, quarter: MOST / 4 }; // g on the string
const WEAKER = { v6: 6, v4: 4.5, v3: 3 }; // V
const WIRE = ["pull", "lift", "drive", "swap"];
const STEEP = 8; // °: from here on one has seen what a slope does
const near = (value, goal) => Math.abs(value - goal) <= Math.abs(goal) * 0.02;

class DcMotor {
  static SLIDERS = { slope: { unit: "°", from: 0, to: 30, step: 1 }, rpm: { unit: "rpm", from: 0, to: 250, step: 10 }, load: { unit: "g", from: 0, to: MOST, step: 20 } };
  now = { ...BEGIN, mine: { turns: null, grams: null } }; // `mine` is what the learner has measured

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { hill: new Hill(words, this.now), loop: new Loop(words, this.now, () => this.grab()), wire: new Wire(words), line: new Line(words, this.now), start: new Start(words, this.now), bench: new Bench(words, this.now) };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, BEGIN, { tried: new Set(), weaker: new Set([BATTERY]) }, OPENS[key], this.page.solved && SOLVED[key]); // the loads and the batteries that were tried on this screen
    this.found = false; // what a slope does
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(view === "bench" ? this.page.index : key);
    this.page.show(view);
  }

  move(seconds) {
    const { page } = this;
    if (page.view === "bench") this.pictures.bench.update(page.ticks, seconds);
    else this.pictures[page.view].update(seconds);
  }

  // ---- what the learner does ----

  /** Takes hold of the wheel in the picture. */
  grab() {
    this.now.hand = 0;
    this.page.refresh();
  }

  act(name) {
    const { now, pictures: { wire } } = this;
    if (name in HANDS) now.hand = now.hand === HANDS[name] ? 0 : HANDS[name];
    else if (name in SHARES) now.load = SHARES[name];
    else if (name in WEAKER) now.weaker.add((now.volts = WEAKER[name]));
    else if (WIRE.includes(name)) wire.set(wire.mode === name ? null : name);
    else if (name === "block") now.rpm = now.rpm ? 0 : FREE_SPEED;
    else now.tried.add((now.grams = Number(name.slice(1)))); // g0 to g400
  }

  set(name, value) {
    this.now[name] = value;
    if (name === "slope" && value >= STEEP) this.found = true;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, pictures: { wire } } = this;
    if (name in HANDS) return now.hand === HANDS[name];
    if (name in SHARES) return now.load === SHARES[name];
    if (name in WEAKER) return now.volts === WEAKER[name];
    if (WIRE.includes(name)) return wire.mode === name;
    return name === "block" ? now.rpm === 0 : now.grams === Number(name.slice(1));
  }

  /** On the first screen one tilts the floor to find out what the sentence to keep says. */
  guesses() {
    return this.page.key === "learn-0" && !this.found;
  }

  get numbers() {
    const { now, page: { words } } = this;
    const { slope, rpm, load, mine } = now;
    const motor = measured(mine);
    const quarter = motor.stall / 4;
    const { push, both, mass } = drives(quarter);
    return {
      slope, rpm, load, own: short(own(rpm)), left: short(BATTERY - own(rpm)), amps: short(through(BATTERY, own(rpm))), stuck: runs(climb(slope)).rpm > 0 ? "" : words.stuck,
      whose: mine.turns || mine.grams ? words.yours : words.typical, free: Math.round(motor.free), stall: plain(motor.stall), quarter: plain(quarter), easy: Math.round(speed(motor, quarter)),
      push: short(push), both: short(both), mass: plain(mass),
    };
  }

  answer(n) {
    const { now, page: { key }, pictures } = this;
    if (key === "practice-3") now.picked = n;
    else now.answered = true;
    return { "practice-0": () => pictures.start.run(), "practice-1": () => pictures.loop.settled() }[key]?.(); // the reply waits until the picture has shown it
  }

  check(value) {
    return { "practice-2": () => this.checkCurrent(value), "build-1": () => this.checkVolts(Math.abs(value)), "build-2": () => this.checkTurns(value), "build-3": () => this.checkGrams(value) }[this.page.key]();
  }

  /** 12 V, 7 V of back-EMF and 2 Ω: how many amperes? */
  checkCurrent(value) {
    const { volts, back, ohms } = BIGGER;
    this.now.right = near(value, through(volts, back, ohms));
    if (this.now.right) return "right";
    const slips = { blocked: volts / ohms, volts: volts - back, back: back / ohms, added: (volts + back) / ohms, times: (volts - back) * ohms };
    return Object.keys(slips).find((one) => near(value, slips[one])) ?? "wrong";
  }

  /** What the meter shows when the wheel is turned by hand, whichever way. */
  checkVolts(value) {
    if (value < 0.02) return "none";
    if (value < 0.3) return "low";
    if (value > 3.5) return value > 20 ? "milli" : "high";
    return "right";
  }

  /** Turns in five seconds, and grams at the end of the stick. Only a likely number is kept. */
  checkTurns(value) {
    if (value < 7) return "low";
    if (value > 40) return "high";
    this.now.mine.turns = value;
    return "right";
  }

  checkGrams(value) {
    if (value < 20) return "low";
    if (value > 300) return "high";
    this.now.mine.grams = value;
    return "right";
  }
}

play(DcMotor, WORDS);
