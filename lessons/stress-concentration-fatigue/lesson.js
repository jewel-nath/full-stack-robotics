// Lesson 14 of mechanics: stress gathers at a hole and in a sharp corner, and what comes thousands of times breaks a thing that bears it once.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { A_DAY, HOLE, PLAIN, REF, about, arm, factor, judgeDays, judgeHole, judgeLarge, judgeSmall, lasts, deep, peak, show } from "./fatigue.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { view: "lines", mpa: 9, flat: HOLE, radius: 0.5, which: "alu", done: 0, zeros: 2, stress: REF.stress, ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { lines: { view: "lines" }, arrows: { view: "arrows" }, alu: { which: "alu" }, pla: { which: "pla" } }; // what a word sets
const WHOLE = 100; // %

class StressConcentration {
  static SLIDERS = {
    mpa: { unit: "MPa", from: 3, to: 15, step: 3 }, flat: { unit: "mm", from: 1, to: HOLE, step: 1 }, radius: { unit: "mm", from: 0.5, to: 5, step: 0.5 }, done: { unit: "%", from: 0, to: WHOLE, step: 5 },
    zeros: { unit: "", from: 2, to: 6, step: 1 }, stress: { unit: "MPa", from: 10, to: 30, step: 5 }, first: { unit: "", from: 4, to: 50, step: 1 },
  };
  now = { ...OPENS, first: 20, second: 70, third: 6 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, which, picked }) => `${tried}${which}${picked}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { flat: key === "learn-2" ? HOLE / 2 : HOLE, picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => Object.assign(this.now, { [name]: value }, name === "mpa" ? CHOICES.arrows : {}); // the slider shows itself in the arrows
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const { first, second } = now;
    const kind = key === "practice-0" ? judgeHole(value) : key === "practice-2" ? judgeDays(value) : key === "build-4" ? judgeSmall(value, first) : judgeLarge(value, first, second);
    now.told = kind === "right";
    if (now.told && key === "build-4") now.second = value;
    if (now.told && key === "build-5") now.third = value;
    return kind;
  }

  // ---- what the page asks ----

  guesses = () => this.page.key === "build-5" && !this.now.told;
  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { mpa, flat, radius, done, zeros, stress, first, second } = now;
    const { names } = this.page.words;
    const own = arm(radius);
    return {
      ...now, first: String(first), second: String(second), times: show(peak(flat)), most: show(peak(HOLE) * mpa), factor: show(factor(radius)), corner: show(PLAIN * factor(radius)),
      cycles: about(own.cycles), days: show(own.days, own.days < 10 ? 1 : 0), daily: A_DAY.toLocaleString("en-US"), depth: show(deep(done / WHOLE), 2),
      number: (10 ** zeros).toLocaleString("en-US"), takes: names[`takes_${zeros}`], bears: about(lasts(stress)), ratio: show(second / first),
    };
  }
}

play(StressConcentration, WORDS);
