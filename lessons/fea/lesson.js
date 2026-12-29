// Lesson 27 of mechanics: a small FEA that runs in the page. It says how far a part sinks and where its stress is, and shows when to believe it.

import { inertia } from "../bending/bend.js";
import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { ARM, COUNTS, FINE, GENTLE, PIECES, coinsFor, cornered, footed, judgeFactor, judgeHand, judgeMeasured, judgeShort, plainBar, ruled, ruledByHand, show, weighs, worst } from "./fea.js";
import { SCENES, mpa } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { mesh: 1, hold: "whole", load: "right", scale: "own", times: 100, other: -10, piece: 1, kilo: 1, fine: 1, ticks: 0, told: false, tried: false };
const CHOICES = { // what a word sets
  whole: { hold: "whole" }, screws: { hold: "screws" },
  right: { load: "right" }, kilo: { load: "kilo" }, bare: { load: "bare" },
  own: { scale: "own" }, same: { scale: "same" },
};
const GUESS = 1.25; // times the sum by hand: what stands for the measurement until there is one
const CLOSE = 0.03; // so near is as good as equal, for the slider has steps

class Fea {
  static SLIDERS = {
    mesh: { unit: "", from: 1, to: COUNTS.length, step: 1 }, times: { unit: "", from: 1, to: 100, step: 1 }, other: { unit: "MPa", from: -10, to: 10, step: 1 }, piece: { unit: "", from: 1, to: PIECES.length, step: 1 }, kilo: { unit: "kg", from: 1, to: 12, step: 1 },
    wide: { unit: "mm", from: 20, to: 45, step: 1 }, thick: { unit: "mm", from: 1.5, to: 4, step: 0.1 }, gram: { unit: "g", from: 2, to: 12, step: 0.1 }, fine: { unit: "", from: 1, to: FINE.length, step: 1 }, giga: { unit: "GPa", from: 1, to: 8, step: 0.05 },
  };
  now = { ...OPENS, wide: 30, thick: 2.5, gram: 6, giga: 3, written: null };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.follow();
    this.pictures = { scenes: new Scenes(words, this.now, SCENES), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const building = page.part === "build";
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]), told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.follow();
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  /** The learner's ruler, and how far it sank: as it was written, or our guess until then. */
  follow() {
    const { now } = this;
    const own = { wide: now.wide, thick: now.thick, gram: now.gram };
    Object.assign(now, { own, solved: now.written !== null, measured: now.written ?? Number(show(ruledByHand(own) * GUESS)) });
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set(name, value) {
    this.now[name] = value;
    if (["wide", "thick", "gram"].includes(name)) Object.assign(this.now, { written: null, told: false }); // another ruler: nothing is measured yet
    this.follow();
  }
  tick = () => (this.now.ticks = this.page.ticks.size);
  answer = (n) => void Object.assign(this.now, { tried: true, told: n === this.page.own.right });

  check(value) {
    const { now, page } = this;
    const hand = ruledByHand(now.own);
    const kind = { "practice-1": () => judgeFactor(value), "build-1": () => judgeHand(value, hand), "build-3": () => judgeMeasured(value, hand), "build-5": () => judgeShort(value, now.measured) }[page.key]();
    if (page.key === "build-3" && ["right", "more", "less"].includes(kind)) now.written = value;
    now.told = kind === "right";
    this.follow();
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  /** Whether the ruler of the FEA is still too stiff, agrees with the measured one, or is too soft. */
  state() {
    const off = this.fitted / this.now.measured;
    return Math.abs(off - 1) <= CLOSE ? "right" : off < 1 ? "high" : "low";
  }
  guesses = () => this.page.key === "build-4" && this.state() !== "right";

  get fitted() {
    return ruled(this.now.own, FINE.at(-1), this.now.giga * 1000);
  }

  get numbers() {
    const { now, page } = this;
    const { own } = now;
    const peak = (radius) => worst(cornered(radius, PIECES[now.piece - 1])) * ARM.newtons;
    const learn = { // only what stands on the open screen is solved
      "learn-2": () => (({ triangles, sinks }) => ({ triangles: triangles.length.toLocaleString("en-US"), sink: show(sinks * ARM.newtons, 2) }))(plainBar(COUNTS[now.mesh - 1])),
      "learn-3": () => ({ sunk: show(footed(now.hold).sinks * ARM.newtons) }),
      "learn-8": () => ({ sharp: mpa(peak(0)), round: mpa(peak(GENTLE)) }),
      "build-2": () => ({ fea: ruled(own, FINE[now.fine - 1]).toFixed(1), hand: ruledByHand(own).toFixed(1) }),
      "build-4": () => ({ fitted: this.fitted.toFixed(1) }),
    }[page.key]?.();
    return { ...now, ...learn, measured: show(now.measured), coins: coinsFor(own), total: show(coinsFor(own) * own.gram, 0), newtons: weighs(own).toFixed(2), second: show(inertia(now.wide, now.thick)) };
  }
}

play(Fea, WORDS);
