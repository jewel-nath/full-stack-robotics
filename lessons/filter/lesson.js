// Lesson 10 of electronics: how a resistor and a capacitor hold a trembling back and let a movement through, where that begins, and what it costs.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { ARM, CODE, MOTOR, PAIR, SIZES, TRIES, cutoff, hertz, judgeCutoff, judgeHum, judgeSink, passes, percent, shareFor, show, tauOf } from "./filter.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { wave: "slow", at: 1, place: "cut", kilo: PAIR.kilo, micro: PAIR.micro, part: 0.06, where: "raw", told: false, tried: false, picked: null };
const CHOICES = { // what a word sets
  slow: { wave: "slow" }, fast: { wave: "fast" }, both: { wave: "both" }, low: { place: "low" }, cut: { place: "cut" }, high: { place: "high" }, twice: { place: "twice" }, ten: { place: "ten" }, raw: { where: "raw" }, code: { where: "code" }, parts: { where: "parts" },
  ...Object.fromEntries(TRIES.map((at, n) => [`h${n}`, { at }])), ...Object.fromEntries(SIZES.map((micro, n) => [`c${n}`, { micro }])),
};

class Filter {
  static SLIDERS = { kilo: { unit: "kΩ", from: 2, to: 20, step: 1 }, micro: { unit: "µF", from: 1, to: 10, step: 0.1 }, part: { unit: "", from: 0.005, to: 0.1, step: 0.001 } };
  now = { ...OPENS, found: new Set() };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { found: new Set([OPENS.at]), micro: key === "learn-6" ? SIZES[0] : PAIR.micro, picked, tried: picked !== null, told: page.solved });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
    this.now.found.add(this.now.at);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeCutoff(value) : key === "practice-1" ? judgeHum(value) : judgeSink(value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses() {
    const { page: { key }, now } = this;
    if (key === "learn-2") return now.found.size < 5;
    if (key === "learn-6") return now.micro !== PAIR.micro;
    return key === "learn-8" && Math.abs(now.part - shareFor(tauOf(PAIR))) > 0.002;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { at, part, kilo, micro } = now;
    const [ours, own, coded] = [cutoff(tauOf(PAIR)), cutoff(tauOf(now)), cutoff(CODE.step / part)];
    return {
      ...now, kilo: String(kilo), micro: String(micro), hertz: String(at), gets: percent(passes(at, ours)), tau: show(1000 * tauOf(now)), secs: show(tauOf(now), 4), cut: hertz(own), cut3: hertz(own), cut2: hertz(coded),
      slow: percent(passes(ARM.hertz, own)), fast: percent(passes(MOTOR.hertz, own)), long: show((1000 * CODE.step) / part, 0),
    };
  }
}

play(Filter, WORDS);
