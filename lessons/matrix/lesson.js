// Lesson 7 of mathematics and physics: four numbers that say where one step along x and one step along y go, and so where everything goes. With a third column they move things too.

import { play } from "../player/player.js";
import { Hand } from "./arm.js";
import { Bench } from "./bench.js";
import { Chain } from "./chain.js";
import { Field } from "./field.js";
import { QUARTER, SLANT, WIDE, applied, judgePlace, judgeRow, judgeTip, show } from "./grid.js";
import { Product, Twins } from "./twins.js";
import { WORDS } from "./words.js";

const OPENS = { a: 1, b: 0, c: 0, d: 1, px: 2, py: 1, angle: 30, kind: "wide", column: 0, mx: 2, my: 1, part: "both", way: "wrong", reads: "place", told: false, tried: false, picked: null };
const VIEWS = { "learn-5": "twins", "learn-6": "product", "learn-9": "chain", "learn-11": "hand", "practice-0": "chain", "practice-2": "chain", "practice-3": "chain" }; // all others are the field
const CHOICES = { // what a word sets
  wide: { kind: "wide" }, flip: { kind: "flip" }, lean: { kind: "lean" }, flat: { kind: "flat" }, quarter: { angle: 90 }, half: { angle: 180 }, one: { column: 0 }, two: { column: 1 },
  camera: { part: "camera" }, robot: { part: "robot" }, both: { part: "both" }, wrong: { way: "wrong" }, good: { way: "right" }, first: { reads: "first" }, second: { reads: "second" }, third: { reads: "third" }, place: { reads: "place" },
};
const JUDGES = { "practice-0": judgeRow, "practice-3": judgePlace, "build-2": judgeTip };

class Matrix {
  static SLIDERS = {
    a: { unit: "", from: -2, to: 2, step: 0.5 }, b: { unit: "", from: -2, to: 2, step: 0.5 }, c: { unit: "", from: -2, to: 2, step: 0.5 }, d: { unit: "", from: -2, to: 2, step: 0.5 },
    px: { unit: "", from: 0, to: 2, step: 1 }, py: { unit: "", from: 0, to: 2, step: 1 }, angle: { unit: "°", from: 0, to: 360, step: 10 }, mx: { unit: "", from: -3, to: 3, step: 1 }, my: { unit: "", from: -2, to: 1, step: 1 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { field: new Field(words, this.now), twins: new Twins(words, this.now), product: new Product(words, this.now), chain: new Chain(words, this.now), hand: new Hand(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key] ?? "field";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds, this.now.told);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const [x, y] = applied(SLANT, [now.px, now.py]);
    const [top, low] = WIDE[now.column];
    const [newTop, newLow] = applied(QUARTER, [top, low]);
    return { ...now, x: show(x), y: show(y), top, low, newTop: show(newTop), newLow: show(newLow) };
  }
}

play(Matrix, WORDS);
