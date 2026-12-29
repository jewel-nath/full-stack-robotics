// Lesson 22 of mechanics: strips and pins change one motion into another, and where they move less they push harder.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BARS, cuts, degrees, grips, judgeFinger, judgeHalf, judgeWays, knee, lifts, show, swings, ways } from "./linkage.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { thing: "card", which: "three", joints: 1, crank: 3, arms: "one", at: 8, lean: 45, locked: false, runs: false, open: 5, ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { // what a word sets
  card: { thing: "card" }, door: { thing: "door" }, scissors: { thing: "scissors" }, lamp: { thing: "lamp" }, three: { which: "three" }, four: { which: "four" }, five: { which: "five" },
  one: { arms: "one" }, equal: { arms: "equal" }, unequal: { arms: "unequal" }, tip: { at: 8 }, middle: { at: 4 }, near: { at: 2 }, lock: { locked: true, lean: 5 }, dead: { runs: false }, run: { runs: true },
};
const STRIPS = { three: 2, four: 3, five: 4 }; // how many of them can move

class LinkageAndGripper {
  static SLIDERS = { joints: { unit: "", from: 1, to: 3, step: 1 }, crank: { unit: "cm", from: 3, to: 5, step: 2 }, lean: { unit: "°", from: 5, to: 45, step: 5 }, open: { unit: "mm", from: 5, to: 35, step: 5 }, bag: { unit: "g", from: 50, to: 200, step: 5 } };
  now = { ...OPENS, bag: 100 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ thing, which }) => `${thing}${which}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => Object.assign(this.now, { [name]: value }, name === "lean" ? { locked: false } : {});
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "practice-0" ? judgeWays(value) : key === "practice-2" ? judgeFinger(value) : judgeHalf(value, now.bag);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { which, crank, at, lean, open } = now;
    const parts = STRIPS[which];
    const [cut, press, grip] = [cuts(at), knee(lean), grips(open)];
    const [low, high] = swings({ ...BARS, crank });
    return {
      ...now, parts: String(parts), pins: String(parts + 1), ways: String(ways(parts, parts + 1)), swing: show(degrees(high - low), 0), newtons: show(cut.newtons), way: show(cut.way),
      pushes: show(press.newtons, press.newtons < 10 ? 1 : 0), goes: show(press.way, 2), finger: show(grip.newtons), holds: show(lifts(open).most), half: show(lifts(open).half, 2), grams: show(lifts(open).grams, 0),
    };
  }
}

play(LinkageAndGripper, WORDS);
