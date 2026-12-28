// Lesson 1 of mechanics: a force is as strong as it is, and it has a direction. How several of them add up, what one does in two directions, and when a thing stands still.

import { play } from "../player/player.js";
import { Bands } from "./bands.js";
import { CLIMBER, HEAVY, LAMP, MOON, GRAVITY, PAIR, ROPE, TWO, along, eachRope, judgeClip, judgeHover, judgeSlope, show, together, up } from "./force.js";
import { Balance, Hang, Squares } from "./others.js";
import { Slant } from "./slant.js";
import { WORDS } from "./words.js";
import { Yard } from "./yard.js";

const START = { apart: PAIR.apart, strong: 10, way: 30, kg: 2, moon: false, between: 90, triangle: "t34", lean: 30, slope: 20, sag: 30, chain: false, told: false };
const BEGIN = { "practice-2": { slope: HEAVY.slope }, "practice-3": { sag: 10 } };
const VIEWS = { "learn-2": "balance", "learn-4": "squares", "learn-5": "slant", "learn-6": "slant", "learn-7": "hang", "practice-1": "slant", "practice-2": "slant", "practice-3": "hang" };
const CHOICES = { // what a word sets
  close: { apart: 20 }, wide: { apart: 120 }, earth: { moon: false }, moon: { moon: true }, same: { between: 0 }, square: { between: 90 }, against: { between: 180 }, t34: { triangle: "t34" }, t68: { triangle: "t68" },
  low: { lean: 0 }, middle: { lean: 30 }, steep: { lean: 60 }, flat: { sag: 10 }, hangs: { sag: 80 },
};
const JUDGES = { "practice-1": judgeHover, "practice-2": judgeSlope, "build-2": judgeClip };
const HELPS = [80, 10, 10]; // Practice 4: how the ropes hang after each answer

class Forces {
  static SLIDERS = {
    strong: { unit: "N", from: 2, to: 14, step: 1 }, way: { unit: "°", from: 0, to: 350, step: 10 }, kg: { unit: "kg", from: 1, to: 5, step: 1 }, between: { unit: "°", from: 0, to: 180, step: 10 },
    lean: { unit: "°", from: 0, to: 90, step: 5 }, slope: { unit: "°", from: 0, to: 40, step: 5 }, sag: { unit: "°", from: 10, to: 80, step: 5 },
  };
  now = { ...START };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { yard: new Yard(words, this.now), balance: new Balance(words, this.now), squares: new Squares(words, this.now), slant: new Slant(words, this.now), hang: new Hang(words, this.now), bands: new Bands(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, START, BEGIN[key], { told: page.solved || picked !== null });
    if (key === "practice-3" && picked !== null) now.sag = HELPS[picked];
    this.view = page.part === "build" ? "bands" : VIEWS[key] ?? "yard";
    this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bands") this.pictures.bands.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "chain") this.now.chain = !this.now.chain;
    else Object.assign(this.now, CHOICES[name]);
  }

  set(name, value) {
    this.now[name] = value;
  }

  answer(n) {
    this.now.told = true;
    if (this.page.key === "practice-3") this.now.sag = HELPS[n];
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    if (name === "chain") return this.now.chain;
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { strong, way, kg, moon, between, lean, slope, sag, triangle } = this.now;
    return {
      strong, way, kg, between, lean, slope, sag, pulls: show(moon ? MOON : GRAVITY), weight: show(kg * (moon ? MOON : GRAVITY)), both: show(together([[TWO[0], 0], [TWO[1], between]]).newtons),
      ahead: show(along(ROPE, lean)), lifts: show(up(ROPE, lean)), back: show(up(CLIMBER, slope)), presses: show(along(CLIMBER, slope)), each: show(eachRope(LAMP, sag)),
      squares: triangle === "t34" ? "4² + 3² = 16 + 9 = 25" : "8² + 6² = 64 + 36 = 100", root: triangle === "t34" ? "√25 = 5 N" : "√100 = 10 N",
    };
  }
}

play(Forces, WORDS);
