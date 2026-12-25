// Lesson 20 of electronics: why a motor takes more current when it has more to do, and what the line of its speed and torque says.

import { plain, short } from "../drawing/draw.js";
import { BATTERY, FREE_SPEED } from "../h-bridge/circuit.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Hill } from "./hill.js";
import { Line } from "./line.js";
import { Loop } from "./loop.js";
import { BIGGER, MOST, carries, climb, hanging, measured, own, runs, speed, stops, through } from "./motor.js";
import { Start } from "./start.js";
import { WORDS } from "./words.js";

const VIEWS = {
  hill: ["learn-0"], loop: ["learn-1", "learn-2", "learn-3", "practice-1", "practice-2"], line: ["learn-4", "learn-5", "practice-3", "build-4"],
  start: ["practice-0"], bench: ["build-0", "build-1", "build-2", "build-3"],
};
const BEGIN = { slope: 0, hand: 0, rpm: FREE_SPEED, grams: 0, load: 100, volts: BATTERY, answered: false, right: false, picked: null };
const OPENS = { "learn-5": { load: 200 }, "practice-1": { grams: 100 } }; // how things stand when a screen opens, where that is not as above
const SOLVED = { "practice-0": { answered: true }, "practice-1": { answered: true }, "practice-2": { right: true }, "practice-3": { picked: 1 } }; // and when its question has been answered rightly before
const HANDS = { slow: 60, fast: 120, other: -60 }; // rpm
const SHARES = { half: MOST / 2, quarter: MOST / 4 }; // g on the string
const HILL = 5; // ° that a robot of one's own shall climb
const near = (value, goal) => Math.abs(value - goal) <= Math.abs(goal) * 0.02;

class DcMotor {
  static SLIDERS = { slope: { unit: "°", from: 0, to: 30, step: 1 }, rpm: { unit: "rpm", from: 0, to: 250, step: 10 }, load: { unit: "g", from: 0, to: MOST, step: 20 }, volts: { unit: "V", from: 3, to: 6, step: 1.5 } };
  now = { ...BEGIN, mine: { turns: null, grams: null } }; // `mine` is what the learner has measured

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { hill: new Hill(words, this.now), loop: new Loop(words, this.now, () => this.grab()), line: new Line(words, this.now), start: new Start(words, this.now), bench: new Bench(words, this.now) };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, BEGIN, OPENS[key], this.page.solved && SOLVED[key]);
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(view === "bench" ? this.page.index : key);
    this.page.show(view);
  }

  move(seconds) {
    this.pictures[this.page.view].update(seconds);
  }

  // ---- what the learner does ----

  /** Takes hold of the wheel in the picture. */
  grab() {
    this.now.hand = 0;
    this.page.refresh();
  }

  act(name) {
    const { now } = this;
    if (name in HANDS) now.hand = now.hand === HANDS[name] ? 0 : HANDS[name];
    else if (name in SHARES) now.load = SHARES[name];
    else if (name === "block") now.rpm = now.rpm ? 0 : FREE_SPEED;
    else now.grams = Number(name.slice(1)); // g0 to g400
  }

  set(name, value) {
    this.now[name] = value;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in HANDS) return now.hand === HANDS[name];
    if (name in SHARES) return now.load === SHARES[name];
    return name === "block" ? now.rpm === 0 : now.grams === Number(name.slice(1));
  }

  get numbers() {
    const { now, page: { words } } = this;
    const { slope, rpm, load, volts, mine } = now;
    const motor = measured(mine);
    const quarter = motor.stall / 4;
    return {
      slope, rpm, load, volts, own: short(own(rpm)), amps: short(through(BATTERY, own(rpm))), stuck: runs(climb(slope)).rpm > 0 ? "" : words.stuck, tooMuch: hanging(load) < stops(volts) ? "" : words.tooMuch,
      whose: mine.turns || mine.grams ? words.yours : words.typical, free: Math.round(motor.free), stall: plain(motor.stall), quarter: plain(quarter), easy: Math.round(speed(motor, quarter)), mass: plain(carries(quarter, HILL)),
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
    if (value > 250) return "high";
    this.now.mine.grams = value;
    return "right";
  }
}

play(DcMotor, WORDS);
