// Lesson 3 of mechanics: a thing is cut free, and each thing that pushes or pulls it becomes an arrow. So one finds the forces that one does not know.

import { play } from "../player/player.js";
import { Above } from "./above.js";
import { Bench } from "./bench.js";
import { Drive } from "./drive.js";
import { Foam } from "./foam.js";
import { carried, held, judgeCrate, judgeFinger, judgeThread, judgeWheels, parked, show, turns } from "./free.js";
import { Hover } from "./hover.js";
import { Stand } from "./stand.js";
import { Wheels } from "./wheels.js";
import { WORDS } from "./words.js";

const START = { place: "floor", cut: false, under: "foam", kg: 2, push: false, whose: "both", drives: null, push2: "steady", slant: 30, train: "all", apart: 0, middle: 10, slope: 20, told: false, tried: false };
const VIEWS = { "learn-1": "stand", "learn-2": "foam", "learn-4": "stand", "learn-7": "stand", "learn-9": "above", "learn-10": "wheels", "learn-11": "stand", "practice-0": "hover", "practice-1": "hover", "practice-2": "wheels" };
const CHOICES = { // what a word sets
  books: { place: "books" }, floor: { place: "floor" }, foam: { under: "foam" }, table: { under: "table" }, both: { whose: "both" }, robot: { whose: "robot" }, ground: { whose: "ground" },
  plank: { drives: "plank" }, fixed: { drives: "fixed" }, steady: { push2: "steady" }, more: { push2: "more" }, off: { push2: "off" }, all: { train: "all" }, front: { train: "front" }, cart: { train: "cart" },
};
const SWITCHES = ["cut", "push"];
const JUDGES = { "practice-1": judgeCrate, "practice-2": judgeWheels, "build-3": judgeFinger };

class FreeBody {
  static SLIDERS = {
    kg: { unit: "kg", from: 1, to: 4, step: 1 }, slant: { unit: "°", from: 0, to: 50, step: 5 }, apart: { unit: "cm", from: 0, to: 16, step: 2 }, middle: { unit: "cm", from: 3, to: 22, step: 1 }, slope: { unit: "°", from: 0, to: 30, step: 5 },
    before: { unit: "g", from: 100, to: 1000, step: 5 }, now: { unit: "g", from: 0, to: 1000, step: 5 },
  };
  now = { ...START, before: 600, now: 450 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { drive: new Drive(words, this.now), stand: new Stand(words, this.now), foam: new Foam(words, this.now), above: new Above(words, this.now), wheels: new Wheels(words, this.now), hover: new Hover(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, START, { tried: picked !== null, told: page.solved || (key.startsWith("learn") && picked !== null) });
    this.view = own ? "bench" : VIEWS[key] ?? "drive";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    if (SWITCHES.includes(name)) this.now[name] = !this.now[name];
    else Object.assign(this.now, CHOICES[name]);
  }

  set(name, value) {
    const { now } = this;
    now[name] = value;
    if (name !== "before" && name !== "now") return;
    now.told = false;
    now.now = Math.min(now.now, now.before); // a thread cannot make it heavier
  }

  answer(n) {
    const { now, page } = this;
    now.tried = true;
    now.told = page.part === "learn" || n === page.own.right;
    if (page.key === "learn-0") now.place = "floor"; // where the arrow is
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "build-1" ? judgeThread(value, this.now.before, this.now.now) : JUDGES[key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    if (SWITCHES.includes(name)) return this.now[name];
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { kg, slant, apart, middle, slope, before, now } = this.now;
    const { floor, friction } = this.page.key === "learn-11" ? parked(slope) : held(slant);
    const { front, rear } = carried(middle);
    return { kg, slant, apart, middle, slope, before, now, floor: show(floor), friction: show(friction), metres: show(apart / 100, 2), turns: show(turns(apart), 2), front: show(front), rear: show(rear) };
  }
}

play(FreeBody, WORDS);
