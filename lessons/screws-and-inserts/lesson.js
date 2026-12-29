// Lesson 21 of mechanics: why a tightened screw is a spring, what its pull holds, and how that pull is lost.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { JOINT, holds, judgeNut, judgePull, judgeWay, left, pullFrom, pullOf, show, stretched, tens, torque } from "./screws.js";
import { WORDS } from "./words.js";

const OPENS = { turns: 0, side: 100, hand: 12, rubs: "dry", shake: 100, help: "", length: 20, under: "bare", test: "out", part: "size", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { // what a word sets
  dry: { rubs: "dry" }, oil: { rubs: "oil" }, more: { help: "more" }, nylon: { help: "nylon" }, lock: { help: "lock" }, bare: { under: "bare" }, washer: { under: "washer" }, sleeve: { under: "sleeve" },
  out: { test: "out" }, turn: { test: "turn" }, size: { part: "size" }, length: { part: "length" }, strength: { part: "strength" }, stainless: { part: "stainless" },
};
const JUDGES = { "practice-0": judgeWay, "practice-1": judgePull, "build-1": judgeNut };
const TRIES = { "learn-2": "side", "learn-5": "shake" }; // here the learner finds out alone what happens beyond the friction

class Screws {
  static SLIDERS = {
    turns: { unit: "", from: 0, to: 6, step: 0.5 }, side: { unit: "N", from: 0, to: 300, step: 10 }, hand: { unit: "N", from: 2, to: 20, step: 1 }, shake: { unit: "N", from: 0, to: 300, step: 10 },
    length: { unit: "mm", from: 10, to: 40, step: 10 }, slips: { unit: "g", from: 100, to: 2000, step: 50 },
  };
  now = { ...OPENS, slips: 800 };
  found = new Set(); // the screens on which the plates have slipped

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ shake, help, under, length, tried, told }) => [shake, help, under, length, tried, told].join()), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.help();
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  tick = () => (this.now.ticks = this.page.ticks.size);

  set(name, value) {
    this.now[name] = value;
    if (TRIES[this.page.key] === name && value > holds(JOINT.pull)) this.found.add(this.page.key);
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    this.help();
  }

  /** The question about the spring washer is answered by the picture, which then shows it. */
  help() {
    if (this.page.key === "learn-6" && this.now.tried) this.now.help = "spring";
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  guesses = () => this.page.key in TRIES && !this.found.has(this.page.key);

  get numbers() {
    const { now } = this;
    const turning = torque(now.hand);
    return { ...now, turning: show(turning), pull: tens(pullOf(turning)), kept: tens(left(now.length)), longer: show(stretched(JOINT.pull, now.length)), squeeze: show(pullFrom(now.slips), 0) };
  }
}

play(Screws, WORDS);
