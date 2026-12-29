// Lesson 24 of mechanics: no part has exactly its size. Two zones say whether it goes in, a row adds the errors up, and shape and place have zones of their own.

import { mean, spread } from "../mean-and-spread/spread.js";
import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { COINS, EXAMPLE, FACE, LIMITS, RING, ROW, SHIFT, STRIPS, TEN, WEDGE, WIDE, fit, judgeRow, judgeThree, kept, place, printed, row, show, wide, worst } from "./fits.js";
import { PULL, SCENES, pullable } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { limit: 0.06, shift: -20, sign: "size", job: "axle", count: ROW.count, errors: "long", box: "centred", from: "chain", shape: "flat", bent: 0.2, beside: [0, 0], outline: "round", ticks: 0, view: "jig", tried: false, told: false };
const CHOICES = { // what a word sets
  clear: { shift: -20 }, trans: { shift: 2 }, press: { shift: 18 }, size: { sign: "size" }, hole: { sign: "hole" }, seven: { sign: "seven" }, shaft: { sign: "shaft" }, six: { sign: "six" },
  axle: { job: "axle" }, hub: { job: "hub" }, pin: { job: "pin" }, seat: { job: "seat" }, lid: { job: "lid" }, long: { errors: "long" }, less: { errors: "less" }, mixed: { errors: "mixed" },
  centred: { box: "centred" }, shifted: { box: "shifted" }, chain: { from: "chain" }, datum: { from: "datum" }, flat: { shape: "flat" }, square: { shape: "square" }, round: { outline: "round" }, box: { outline: "box" },
  eye: { kind: "eye" }, stop: { kind: "stop" }, jig: { view: "jig" }, wedge: { view: "wedge" },
};
const AT = { round: [0.14, 0.14], box: [0.2, 0.2] }; // where the hole goes when a zone is pressed: to the edge of the circle, or into a corner of the square
const KINDS = { clearance: "clear", transition: "trans", press: "press" }; // the word that is on while the zones lie so
const CUTS = { "build-3": "eye", "build-4": "stop" }; // which strips are put down on a screen
const [STEP, FINE] = [0.02, 1]; // how far an arrow key moves the hole, in mm, and the strip, in mm along the ruler
const inside = (value, most, least = -most) => Math.min(most, Math.max(least, value));

class Fits {
  static SLIDERS = {
    limit: { unit: "mm", from: LIMITS[0], to: LIMITS[1], step: 0.02 }, shift: { unit: "µm", from: SHIFT.from, to: SHIFT.to, step: 1 }, count: { unit: "", from: 1, to: ROW.most, step: 1 }, bent: { unit: "mm", from: 0, to: FACE.most, step: 0.05 },
    coin: { unit: "mm", from: WEDGE.near, to: WEDGE.far, step: 0.05 }, at: { unit: "mm", from: 0, to: WEDGE.long, step: 1 },
  };
  now = { ...OPENS, coin: COINS.pound, coinAt: Math.round(place(COINS.pound)), at: 150, kind: "eye", sets: { eye: [], stop: [] }, borrowed: { eye: false, stop: false }, sizes: [], lent: true };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const hands = { down: () => this.down(), back: () => this.back(), to: (at) => this.slide(at), by: (steps) => this.slide(this.now.at + steps * FINE) };
    this.scenes = new Scenes(words, this.now, SCENES, ({ tried, job, box }) => `${tried}${job}${box}`);
    this.bench = new Bench(words, this.now, hands);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { tried: page.replies[key]?.picked !== undefined, told: page.solved, ticks: page.ticks.size });
    this.gather();
    this.view = page.part === "build" ? "bench" : "scenes";
    this[this.view].open(page.part === "build" ? page.index : key);
    if (key === "learn-10" && !this.held) {
      this.held = true;
      pullable(this.scenes.node, this.scenes.scene, { move: (x, y) => this.pull(x, y), by: (right, up) => this.pull(now.beside[0] + right * STEP, now.beside[1] + up * STEP) });
    }
    page.show(this.view);
  }

  move = (passed) => this[this.view].update(passed);

  // ---- the hole that is dragged, and the strips of Build ----

  pull(x, y) {
    this.now.beside = [x, y].map((one) => inside(one, PULL));
    this.page.refresh();
  }
  slide(at) {
    this.now.at = Math.round(inside(at, WEDGE.long, 0));
    this.page.refresh();
  }
  get cuts() {
    return CUTS[this.page.key];
  }
  down() {
    const { now, cuts } = this;
    if (now.borrowed[cuts]) this.empty(cuts);
    if (now.sets[cuts].length < STRIPS.count) now.sets[cuts].push(this.strip(now.at));
    this.settle();
  }
  back() {
    const { now, cuts } = this;
    if (now.borrowed[cuts]) this.empty(cuts);
    else now.sets[cuts].pop();
    this.settle();
  }
  empty(kind) {
    this.now.sets[kind] = [];
    this.now.borrowed[kind] = false;
  }
  borrow(kind) {
    this.now.sets[kind] = EXAMPLE[kind].map((at) => ({ at, mm: wide(at) }));
    this.now.borrowed[kind] = true;
  }
  /** How long a strip is that stopped there, without what the coin has shown to be too much. */
  strip = (at) => ({ at, mm: wide(at) - this.offset });
  get offset() {
    return wide(this.now.coinAt) - this.now.coin;
  }
  settle() {
    this.gather();
    this.page.refresh();
  }
  /** The sizes from which the row is foretold. Whoever has not put down all ten gets those of the example here, and keeps their own. */
  gather() {
    const { now } = this;
    const own = now.sets[now.kind];
    now.lent = now.borrowed[now.kind] || own.length < STRIPS.count;
    now.sizes = now.lent ? EXAMPLE[now.kind].map(wide) : own.map(({ mm }) => mm);
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "example") {
      this.borrow(this.cuts);
      this.now.view = "wedge";
    }
    if (name in AT) Object.assign(this.now, { outline: name, beside: AT[name] });
    else Object.assign(this.now, CHOICES[name]);
    if (this.view === "bench") this.bench.open(this.page.index);
    this.settle();
  }
  tick = () => (this.now.ticks = this.page.ticks.size);
  set(name, value) {
    const { now } = this;
    now[name === "at" ? "coinAt" : name] = value;
    if (name !== "at" && name !== "coin") return;
    for (const kind of ["eye", "stop"]) if (!now.borrowed[kind]) now.sets[kind] = now.sets[kind].map(({ at }) => this.strip(at));
  }
  answer = (n) => Object.assign(this.now, { tried: true, told: n === this.page.own.right });
  check(value) {
    if (this.page.key === "build-5") return judgeRow(value, this.now.sizes);
    const kind = judgeThree(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "example") return now.borrowed[this.cuts];
    if (Object.values(KINDS).includes(name)) return KINDS[fit(TEN.H7, [now.shift, now.shift + WIDE])] === name;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }
  guesses = () => this.page.key === "build-3" && this.now.sets.eye.length < STRIPS.count;

  /** The row of five as the text writes it: from the numbers that one reads there, so that the sum comes out. */
  foretold(sizes) {
    const [middle, aside] = Object.values(row(sizes)).map((one) => Number(one.toFixed(1)));
    return { middle: middle.toFixed(1), aside: aside.toFixed(1), low: (middle - aside).toFixed(1), high: (middle + aside).toFixed(1) };
  }

  get numbers() {
    const { now } = this;
    const about = (sizes, digits = 1) => (sizes.length < STRIPS.count ? ["–", "–"] : [mean(sizes).toFixed(digits), spread(sizes).toFixed(2)]);
    const [eye, stop] = ["eye", "stop"].map((kind) => about(now.sets[kind].map(({ mm }) => mm)));
    const [own, foretold] = [this.page.key === "build-3" ? eye : about(now.sizes, 2), this.foretold(now.sizes)];
    return {
      ...now, limit: now.limit.toFixed(2), kept: kept(now.limit), printed: printed(now.limit), low: (RING.mean - now.limit).toFixed(2), high: (RING.mean + now.limit).toFixed(2), zone: (2 * now.limit).toFixed(2), worst: worst(now.count).toFixed(1), double: (2 * worst(now.count)).toFixed(1), room: (now.count * ROW.long + worst(now.count)).toFixed(1), row: (now.count * ROW.long - worst(now.count)).toFixed(1),
      ...(this.page.part === "build" && {
        at: now.coinAt, coin: now.coin.toFixed(2), says: wide(now.coinAt).toFixed(2), offset: show(Number(wide(now.coinAt).toFixed(2)) - now.coin), mean: own[0], spread: own[1], mean_eye: eye[0], spread_eye: eye[1], mean_stop: stop[0], spread_stop: stop[1],
        ...foretold,
      }),
    };
  }
}

play(Fits, WORDS);
