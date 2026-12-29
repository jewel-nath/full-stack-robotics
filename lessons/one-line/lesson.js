// Lesson 16 of mathematics: one line through many scattered dots. How one measures that a line is good, finds the best one, and sees how far it can be trusted.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench, HANDS as LOADED } from "./bench.js";
import { EXAMPLE, INSIDE, LEVEL, LINE, LOADS, OUTSIDE, ROBOT, at, best, judgeInside, judgeLength, judgeOutside, judgeSlope, judgeSpread, squares, usual } from "./line.js";
import { HANDS, between, scenes } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { start: 5, slope: 6, shown: false, shift: 39, turn: 8, moved: "shift", stage: 1, found: false, which: "end", wild: -30, rest: "motor", place: 0, count: null, tried: false, told: false, compared: false, leftover: false, met: false };
const CHOICES = { // what a word sets
  flat: { ends: HANDS.map((x) => at(LEVEL, x)) }, best: { shown: true }, s9: { shift: 36, turn: 9, moved: "turn" }, s10: { shift: 36, turn: 10, moved: "turn" }, s11: { shift: 36, turn: 11, moved: "turn" }, up: { shift: 38, turn: 10, moved: "shift" },
  m2: { stage: 2 }, m3: { stage: 3 }, m4: { stage: 4 }, m5: { stage: 5 }, m6: { stage: 6 }, mid: { which: "middle", wild: -30 }, end: { which: "end", wild: -30 }, motor: { rest: "motor" }, chip: { rest: "chip" },
  v35: { place: 3.5 }, v0: { place: 0 }, v12: { place: 12 }, c2: { count: 2 }, c5: { count: 5 }, c15: { count: 15 }, compare: { compared: true, leftover: false }, left: { leftover: true }, dots: { leftover: false },
};
const short = (value) => String(Math.round(value * 10) / 10 || 0).replace("-", "−");
const whole = (value) => String(Math.round(value) || 0).replace("-", "−");

class OneLine {
  static SLIDERS = {
    start: { unit: "cm/s", from: -10, to: 10, step: 1 }, slope: { unit: "cm/s per V", from: 0, to: 12, step: 1 }, shift: { unit: "cm/s", from: 32, to: 40, step: 1 }, turn: { unit: "cm/s per V", from: 7, to: 13, step: 1 }, wild: { unit: "cm/s", from: -30, to: 30, step: 5 },
  };
  typed = { lengths: [], inside: null, outside: [] }; // what the learner has measured, in mm. It stays in here, and is gone when the page is loaded again
  now = { ...OPENS, ends: [30, 45], bandEnds: [70, 120], typed: this.typed };
  laid = false; // whether a hand has moved the line

  constructor(page) {
    this.page = page;
    const { words } = page;
    const lay = (name) => (ends) => {
      this.now[name] = ends;
      this.laid = true;
      page.refresh();
    };
    this.pictures = {
      scenes: new Scenes(words, this.now, scenes(lay("ends")), ({ tried, count, rest }) => `${tried}${count}${rest}`),
      bench: new Bench(words, this.now, lay("bandEnds")),
    };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const building = page.part === "build";
    Object.assign(now, OPENS, { tried: page.replies[key]?.picked !== undefined, told: page.solved });
    this.laid = false;
    this.shown = building ? "bench" : "scenes";
    if (building) {
      this.gather();
      this.pictures.bench.ticks = page.ticks;
    }
    this.pictures[this.shown].open(building ? page.index : key);
    page.show(this.shown);
  }

  move = (passed) => this.pictures[this.shown].update(passed);

  /** What the bench draws: the learner's own lengths when all six are there, else the example. */
  gather() {
    const { typed, now, page: { key } } = this;
    const own = typed.lengths.length === LOADS.length;
    const { lengths, inside, outside } = own ? typed : EXAMPLE;
    const measured = { "build-4": typed.inside !== null, "build-5": typed.outside.length === OUTSIDE.length }[key];
    Object.assign(now, { data: { example: !own, key: lengths.join(), lengths, dots: lengths.map((mm, n) => [LOADS[n], mm]), inside, outside }, met: own ? Boolean(measured) : now.met });
    now.line = best(now.data.dots);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, typed } = this;
    if (name === "again") Object.assign(typed, { lengths: [], inside: null, outside: [] });
    else if (name === "shows") now.met = true;
    else Object.assign(now, CHOICES[name]);
    this.settle();
  }
  set(name, value) {
    this.now[name] = value;
    if (name === "shift" || name === "turn") this.now.moved = name;
    this.settle();
  }
  settle() {
    if (this.now.shift === LINE.y && this.now.turn === LINE.slope) this.now.found = true;
    if (this.shown === "bench") this.gather();
  }

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right });
  }

  check(value) {
    const { typed, now, page: { key } } = this;
    if (key === "practice-1") {
      const kind = judgeSlope(value);
      now.told = kind === "right";
      return kind;
    }
    if (key === "build-2") {
      if (typed.lengths.length === LOADS.length) this.act("again"); // all were there: it begins anew
      return this.keeps(judgeLength(value, typed.lengths), () => typed.lengths.push(value));
    }
    if (key === "build-3") return judgeSpread(value, now.line, now.data.dots);
    if (typed.lengths.length < LOADS.length) return "alone";
    if (key === "build-4") return this.keeps(judgeInside(value, typed.lengths), () => (typed.inside = value));
    if (typed.outside.length === OUTSIDE.length) typed.outside = [];
    return this.keeps(judgeOutside(value, typed.lengths, typed.outside), () => typed.outside.push(value));
  }
  /** Keeps a length that can be true, and makes the field ready for the next one. */
  keeps(kind, keep) {
    if (kind !== "right" && kind !== "next") return kind;
    keep();
    this.gather();
    Object.assign(document.querySelector(".field input"), { value: "" }).focus();
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    if (name === "again") return !this.typed.lengths.length;
    if (name === "shows") return this.now.met;
    return Object.entries(CHOICES[name]).every(([what, value]) => String(this.now[what]) === String(value));
  }
  /** What is to be remembered waits until the learner has tried it. */
  guesses() {
    const { now, page: { key } } = this;
    return { "learn-3": !this.laid && !now.shown, "learn-4": !now.found, "build-3": !now.compared, "build-4": !now.met, "build-5": !now.met }[key] ?? false;
  }

  get numbers() {
    const { now, typed, page } = this;
    const { start, slope, shift, turn, wild, ends } = now;
    if (page.part === "build") return this.measured(typed);
    const line = page.key === "learn-4" ? { slope: turn, start: shift - turn * LINE.x } : between(ends);
    return { start, slope, shift, turn, wild, begin: whole(start), value: whole(at({ start, slope }, 5)), sum: Math.round(squares(line, ROBOT)) };
  }

  measured({ lengths }) {
    const { line, data: { dots, inside, outside }, bandEnds } = this.now;
    const { names } = this.page.words;
    const by = 2 * usual(line, dots);
    const says = at(line, INSIDE);
    const load = LOADS[lengths.length];
    return {
      load: load === 250 ? names.secret : load ? `${load} g` : names.all, mine: Math.round(squares(between(bandEnds, LOADED), dots)), least: Math.round(squares(line, dots)), middle: short(line.y), product: Math.round(line.product), square: line.square, per: line.slope.toFixed(3), begin: whole(line.start), rise: short(line.slope * 100),
      said: whole(says), usual: short(by / 2), low: whole(says - by), high: whole(says + by), met: inside ?? "", off: inside ? whole(Math.abs(inside - says)) : "", fits: inside && Math.abs(inside - says) <= by ? names.fits : names.misses,
      full: whole(at(line, OUTSIDE[0])), bare: whole(at(line, OUTSIDE[1])), metFull: outside[0] ?? "", metBare: outside[1] ?? "",
    };
  }
}

play(OneLine, WORDS);
