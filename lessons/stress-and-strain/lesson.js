// Lesson 11 of mechanics: the pull on each square millimetre, how much longer a thing gets, and where it no longer comes back.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { MADE, ROD, STRIP, bagStress, judgeGrams, judgeLonger, judgeStress, longer, show, stays, strain, stress } from "./stress.js";
import { WORDS } from "./words.js";

const OPENS = { newtons: 200, wide: 5, long: 200, which: "steel", top: 0.3, load: 300, ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { steel: { which: "steel" }, alu: { which: "alu" }, pla: { which: "pla" } }; // what a word sets
const LAYERS = 64; // of the folded bag

class StressAndStrain {
  static SLIDERS = {
    newtons: { unit: "N", from: 40, to: 400, step: 40 }, wide: { unit: "mm", from: 2, to: 20, step: 1 }, long: { unit: "mm", from: 50, to: 400, step: 50 }, top: { unit: "%", from: 0.1, to: 1.2, step: 0.1 },
    load: { unit: "N", from: 100, to: 2400, step: 100 }, stack: { unit: "mm", from: 0.5, to: 6, step: 0.5 },
  };
  now = { ...OPENS, stack: 1.5, grams: 240 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, which, top }) => `${tried}${which}${top}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { which: key === "learn-4" ? "pla" : "steel", picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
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
    const kind = key === "practice-0" ? judgeStress(value) : key === "practice-2" ? judgeLonger(value) : judgeGrams(value);
    this.now.told = kind === "right";
    if (key === "build-3" && kind === "right") this.now.grams = value;
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => this.now.which === CHOICES[name].which;

  get numbers() {
    const { now } = this;
    const { newtons, wide, long, which, top, stack, grams } = now;
    const mpa = stress(ROD.newtons, ROD.wide, ROD.thick);
    const { stiff } = MADE[which];
    const thick = stack / LAYERS;
    return {
      ...now, squares: wide * STRIP.thick, each: show(stress(newtons, wide, STRIP.thick), 2), more: show(long * 0.01, 1), gpa: show(stiff / 1000, 1), mega: String(stiff), tenth: show(stiff / 1000, 1), part: strain(mpa, stiff).toFixed(5), share: show(100 * strain(mpa, stiff), 3), far: show(longer(mpa, stiff, ROD.long), which === "pla" ? 2 : 3),
      rest: show(100 * stays(top / 100, MADE.alu)), thick: show(thick, 3), film_area: show(10 * thick, 3), film_pull: show((grams / 1000) * 9.81), film: show(bagStress(grams, 10, thick), 1),
    };
  }
}

play(StressAndStrain, WORDS);
