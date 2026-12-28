// Lesson 11 of mathematics and physics: what a wave is, how many of them make a crooked line, how one takes it apart again, and how often one has to look.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { hear } from "./hear.js";
import { HEARD, SEEN, SHAKES, judgeBump, judgeReadings, judgeSwings, looksLike, period, share, shaking, show, square, swing } from "./waves.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { hertz: 1, tall: 1, phase: 0, other: 5, small: 0.4, against: false, count: 1, trial: 1, part: 15, readings: 10, tone: null, told: false, tried: false, picked: null };
const CHOICES = { same: { against: false }, against: { against: true }, low: { tone: "low" }, high: { tone: "high" } }; // what a word sets

class WavesAndFrequency {
  static SLIDERS = {
    hertz: { unit: "Hz", from: 0.5, to: 5, step: 0.5 }, tall: { unit: "", from: 0.2, to: 1, step: 0.1 }, phase: { unit: "°", from: 0, to: 360, step: 30 }, other: { unit: "Hz", from: 1, to: 12, step: 1 }, small: { unit: "", from: 0, to: 1, step: 0.1 },
    count: { unit: "", from: 1, to: 15, step: 1 }, trial: { unit: "Hz", from: 1, to: 12, step: 1 }, part: { unit: "%", from: 5, to: 50, step: 5 }, readings: { unit: "", from: 10, to: 40, step: 1 }, long: { unit: "cm", from: 10, to: 100, step: 5 },
  };
  now = { ...OPENS, found: new Set([1]), long: 25 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { found: new Set([1]), picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : "scenes";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
    if (name in HEARD) hear(HEARD[name]);
  }
  set(name, value) {
    this.now[name] = value;
    if (name === "trial") this.now.found.add(value);
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeBump(value) : key === "practice-2" ? judgeReadings(value) : judgeSwings(value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses = () => this.page.key === "learn-7" && !SHAKES.every(({ hertz }) => this.now.found.has(hertz));

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { hertz, count, trial, readings, long } = now;
    return { ...now, long: String(long), period: show(period(hertz)), last: square(count).at(-1).hertz, part2: show(share(trial, shaking)), seems: looksLike(SEEN, readings), one: show(swing(long)), ten: show(10 * swing(long), 1) };
  }
}

play(WavesAndFrequency, WORDS);
