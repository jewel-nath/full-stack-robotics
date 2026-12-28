// Lesson 13 of mechanics: three more ways to break. A bolt is cut, a shaft twists, and a thin post folds all at once.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { PIN, SHAFT, cut, folds, grams, inGrams, judgePasta, judgePost, judgeShaft, plain, round, show, skin, twist } from "./three.js";
import { WORDS } from "./words.js";

const OPENS = { newtons: 600, places: "one", torque: 1, thick: 4, tube: "closed", push: 40, long: 300, held: "free", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { one: { places: "one" }, two: { places: "two" }, closed: { tube: "closed" }, slit: { tube: "slit" }, free: { held: "free" }, fast: { held: "fast" }, middle: { held: "middle" } }; // what a word sets

class ThreeWays {
  static SLIDERS = {
    newtons: { unit: "N", from: 200, to: 4000, step: 200 }, torque: { unit: "N·m", from: 0, to: 3, step: 0.5 }, thick: { unit: "mm", from: 2, to: 10, step: 1 }, push: { unit: "g", from: 10, to: 120, step: 10 }, long: { unit: "mm", from: 100, to: 300, step: 50 }, first: { unit: "g", from: 10, to: 100, step: 2 },
  };
  now = { ...OPENS, first: 32 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, long, thick, held }) => `${tried}${long}${thick}${held}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { thick: key === "learn-7" ? 3 : 4, picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeShaft(value) : key === "practice-2" ? judgePost(value) : judgePasta(value, this.now.first);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { newtons, places, thick, long, first } = now;
    const most = folds(long, thick, 2300);
    return {
      ...now, first: String(first), each: show(cut(newtons, PIN.area, places === "two" ? 2 : 1), 0), skin: plain(skin(SHAFT.torque, thick)), twists: plain(twist(SHAFT.torque, SHAFT.long, thick)),
      folds: plain(most), weighs: inGrams(grams(most)), second: plain(round(thick)),
    };
  }
}

play(ThreeWays, WORDS);
