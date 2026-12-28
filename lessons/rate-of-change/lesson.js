// Lesson 8 of mathematics and physics: how fast something changes at one moment. The rate of the place is the speed, and the rate of the speed is the acceleration.

import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Cup, Squares } from "./cup.js";
import { Changes, Curve } from "./curve.js";
import { Counts, Pair, Three } from "./lines.js";
import { CHANGES, START, WATCHED, coarse, judgeBrake, judgeFaster, judgeHeat, judgeLast, mean, place, show, steep } from "./rate.js";
import { Begin, Signs, Wall } from "./wall.js";
import { WORDS } from "./words.js";

const OPENS = { what: "water", time: 1, step: 2, zoom: 1, secs: 1, brake: 1, window: 10, piece: null, first: false, second: false, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "wall", "learn-1": "changes", "learn-2": "curve", "learn-3": "curve", "learn-4": "curve", "learn-5": "pair", "learn-6": "begin", "learn-7": "signs", "learn-8": "three", "learn-9": "cup", "learn-10": "squares", "learn-11": "counts", "practice-0": "changes", "practice-1": "curve", "practice-2": "changes", "practice-3": "counts" };
const PIECES = { start: 0, even: 1, brakes: 2, stand: 3 };
const ZOOMS = { z1: 1, z5: 5, z50: 50 };
const JUDGES = { "practice-0": judgeHeat, "practice-2": judgeBrake };

class RateOfChange {
  static SLIDERS = {
    time: { unit: "s", from: 0, to: 4, step: 0.5 }, step: { unit: "s", from: 0.1, to: 2, step: 0.1 }, secs: { unit: "s", from: 0.5, to: 3, step: 0.5 }, brake: { unit: "m/s²", from: 0.5, to: 8, step: 0.5 }, window: { unit: "ms", from: 10, to: 200, step: 10 },
    p1: { unit: "cm", from: 0, to: 120, step: 1 }, p2: { unit: "cm", from: 0, to: 120, step: 1 }, p3: { unit: "cm", from: 0, to: 120, step: 1 },
  };
  now = { ...OPENS, p1: 6, p2: 23, p3: 53 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { wall: new Wall(words, this.now), changes: new Changes(words, this.now), curve: new Curve(words, this.now), pair: new Pair(words, this.now), begin: new Begin(words, this.now), signs: new Signs(words, this.now), three: new Three(words, this.now), cup: new Cup(words, this.now), squares: new Squares(words, this.now), counts: new Counts(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key];
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in CHANGES) now.what = name;
    else if (name in ZOOMS) now.zoom = ZOOMS[name];
    else if (name in PIECES) now.piece = now.piece === PIECES[name] ? null : PIECES[name];
    else now[name] = !now[name];
    if (name === "second" && now.second) now.first = true;
  }

  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const places = [now.p1, now.p2, now.p3];
    const kind = key === "build-2" ? judgeLast(value, places) : key === "build-3" ? judgeFaster(value, places) : JUDGES[key](value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in CHANGES) return now.what === name;
    if (name in ZOOMS) return now.zoom === ZOOMS[name];
    if (name in PIECES) return now.piece === PIECES[name];
    return now[name];
  }

  get numbers() {
    const { now } = this;
    const { what, time, step, secs, brake, window } = now;
    const { change, span, unit, per } = CHANGES[what];
    return {
      ...Object.fromEntries(["p1", "p2", "p3", "time", "step", "secs", "brake", "window"].map((name) => [name, now[name]])),
      change: `${show(change)} ${unit}`, span: `${span} ${per}`, rate: `${show(change / span)} ${unit}/${per}`, after: show(place(WATCHED + step), 4), mean: show(mean(step), 3),
      gain: show(START / secs, 2), stops: show(1 / brake, 2), lean: show(steep(brake), 0), jumps: show(coarse(window / 1000), 4), last: now.p3 - now.p2, before: now.p2 - now.p1,
    };
  }
}

play(RateOfChange, WORDS);
