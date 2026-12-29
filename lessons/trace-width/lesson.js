// The fifth lesson on circuit boards: how many ohms a trace has, how warm it gets, how wide it has to be, and a strip of kitchen foil that is measured at four points.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { STEPS, PARTS } from "./table.js";
import { AIR, AMPS, COUNT, FEED, FOIL, MAIN, foilSquare, judgeMilli, judgeSquares, judgeThick, judgeWidth, lostOn, milliohms, millivolts, plain, show, squares, thickness, viasFor, warmer, wideFor } from "./trace.js";
import { WORDS } from "./words.js";

const OPENS = { flat: true, open: true, side: 2, lies: "two", wide: MAIN.wide, amps: 3, degrees: 10, where: "outside", spell: "first", neck: 1, feed: 0.25, more: "none", tried: false, told: false, picked: undefined };
const OWN = { grams: FOIL.grams, roll: FOIL.roll }; // what the reader has weighed stays
const CHOICES = {
  round: { flat: false }, flat: { flat: true }, two: { lies: "two" }, one: { lies: "one" }, outside: { where: "outside" }, inside: { where: "inside" }, first: { spell: "first" }, long: { spell: "long" },
  rolled: { open: false }, open: { open: true }, none: { more: "none" }, wider: { more: "wider" }, thicker: { more: "thicker" }, pour: { more: "pour" },
}; // what a word sets

class TraceWidth {
  static SLIDERS = {
    side: { unit: "mm", from: 1, to: 5, step: 0.5 }, wide: { unit: "mm", from: 0.1, to: 3, step: 0.05 }, amps: { unit: "A", from: 0.5, to: 10, step: 0.5 }, degrees: { unit: "°C", from: 5, to: 40, step: 5 },
    neck: { unit: "mm", from: 1, to: 30, step: 1 }, feed: { unit: "mm", from: 0.2, to: 2, step: 0.05 }, grams: { unit: "g", from: 5, to: 20, step: 1 }, roll: { unit: "cm", from: 25, to: 45, step: 1 },
  };
  now = { ...OPENS, ...OWN };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, spell }) => `${tried}${spell}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked;
    Object.assign(now, OPENS, { tried: picked !== undefined, told: page.solved, picked });
    const table = page.part === "build" && (page.index === PARTS || page.index in STEPS);
    this.view = table ? "bench" : "scenes";
    this.pictures[this.view].open(table ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => Object.assign(this.now, { [name]: value });
  answer = (n) => Object.assign(this.now, { tried: true, told: n === this.page.own.right, picked: n });

  check(value) {
    const { grams, roll } = this.now;
    const micro = thickness(grams, roll);
    const judges = { "practice-0": judgeSquares, "practice-1": judgeWidth, "build-1": () => judgeThick(value, grams, roll), "build-3": () => judgeMilli(value, micro, COUNT.strip), "build-5": () => judgeMilli(value, micro, COUNT.neck) };
    const kind = judges[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  guesses() {
    if (this.page.key === "learn-3") return AIR + warmer(AMPS, this.now.wide) < 105;
    return this.page.key === "learn-8" && lostOn(this.now.feed) > FEED.volts * FEED.may;
  }

  get numbers() {
    const { now } = this;
    const { long, wide } = MAIN;
    const degrees = AIR + warmer(AMPS, now.wide);
    const micro = thickness(now.grams, now.roll);
    return {
      ...now, main: show(wide), long: show(long, 1), many: show(squares(long, wide), 1), few: show(milliohms(long, wide), 1), double: show(long, 1), half: show(milliohms(long, 1), 1), vias: String(viasFor(wide)),
      sq: plain(squares(long, now.wide)), mohm: plain(milliohms(long, now.wide)), mv: plain(AMPS * milliohms(long, now.wide)), mw: plain(AMPS ** 2 * milliohms(long, now.wide)), warm: degrees > 140 ? "> 140" : show(degrees, 0),
      need: plain(wideFor(now.amps, now.degrees, undefined, now.where)),
      fsq: plain(squares(FEED.long, now.feed)), flost: show(lostOn(now.feed)), farrive: (FEED.volts - lostOn(now.feed)).toFixed(2), fwarm: show(warmer(FEED.amps, now.feed), 1),
      cubic: show(now.grams / FOIL.dense), area: String(100 * now.roll), micro: show(micro, 1), thin: show(micro / 1000, 4), each: show(foilSquare(micro)), before: show(millivolts(micro, COUNT.before), 1),
    };
  }
}

play(TraceWidth, WORDS);
