// Lesson 14 of mathematics: readings of one thing differ. Where they gather, how far they lie from there, and what a mean of several can do and what it cannot.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { CLOCK, EXAMPLE, FIVE, LOOSE, MEANS, READINGS, SENSOR, calmer, cost, enough, inGroups, judgeByHand, judgeCount, judgeSpread, mean, spread, within } from "./spread.js";
import { Stops } from "./stops.js";
import { WORDS } from "./words.js";

const OPENS = { amount: 100, bars: false, fifth: FIVE[1], wild: 1520, stage: 1, times: 1, kind: "bell", pm: "single", size: 4, wanted: 5, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  one: { amount: 1 }, ten: { amount: 10 }, hundred: { amount: 100 }, bars: { bars: true }, sticks: { stage: 1 }, squares: { stage: 2 }, side: { stage: 3 }, root: { stage: 4 }, bell: { kind: "bell" }, loose: { kind: "loose" },
  single: { pm: "single" }, double: { pm: "double" }, limit: { pm: "limit" }, n1: { size: 1 }, n4: { size: 4 }, n16: { size: 16 }, n100: { size: 100 }, w5: { wanted: 5 }, w2: { wanted: 2.5 }, w1: { wanted: 1 },
  watch: { view: "watch" }, heaps: { view: "heaps" }, result: { view: "result" },
};
const LEAST = 10; // stops that always stay in the heap
const seconds = (hundredths, digits = 2) => (hundredths / 100).toFixed(digits).replace("-", "−");
const short = (value) => String(Number(value.toFixed(2)));

class MeanAndSpread {
  static SLIDERS = {
    fifth: { unit: "mm", from: 505, to: 565, step: 5 }, wild: { unit: "mm", from: 520, to: 1520, step: 100 }, times: { unit: "× spread", from: 0, to: 3, step: 0.5 },
    guess: { unit: "s", from: 0.05, to: 1, step: 0.05 }, share: { unit: "%", from: 10, to: 100, step: 5 },
  };
  now = { ...OPENS, guess: 0.5, share: 100, view: "watch" };
  stops = new Stops(CLOCK.all); // these stay in here, and are gone when the page is loaded again
  four = new Stops(CLOCK.more);
  example = Object.assign(new Stops(CLOCK.all), { times: EXAMPLE.slice(0, CLOCK.all).map((at) => ({ at, out: false })) });

  constructor(page) {
    this.page = page;
    const { words } = page;
    const hands = { press: () => this.press(), anew: () => this.anew(), takeOut: (n) => this.takeOut(n) };
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, amount, pm, size, wanted }) => `${tried}${amount}${pm}${size}${wanted}`), bench: new Bench(words, this.now, hands) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
    document.addEventListener("keydown", (event) => { // the space bar works wherever the hand was last, but on a button
      if (event.key !== " " || event.repeat || event.defaultPrevented || !this.watching || event.target.closest?.("a, button, summary, textarea, input[type=checkbox]")) return;
      event.preventDefault();
      this.press();
    });
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    for (const one of [this.stops, this.four]) one.since = null; // a watch that ran while they were away tells nothing
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, stage: key === "build-2" ? (page.solved ? 2 : 0) : 1 });
    this.shown = page.part === "build" ? "bench" : "scenes";
    if (key === "build-4") now.view = this.stops.times.length < CLOCK.all ? "watch" : "heaps";
    if (key === "build-5") now.view = this.four.times.length < CLOCK.more ? "watch" : "result";
    this.gather();
    this.pictures[this.shown].open(page.part === "build" ? page.index : key);
    page.show(this.shown);
  }

  move = (passed) => this.pictures[this.shown].update(passed);

  // ---- the stops of Build ----

  get watching() {
    const { key } = this.page;
    return key === "build-1" || (["build-4", "build-5"].includes(key) && this.now.view === "watch");
  }
  /** What the bench shows on the open screen: the learner's own stops, or the example where they do not have enough. */
  gather() {
    const { page: { key }, stops, four, example, now } = this;
    const need = { "build-2": 5, "build-4": now.view === "heaps" ? CLOCK.all : CLOCK.first }[key] ?? CLOCK.first;
    const own = stops.times.length >= need ? stops : example;
    const mine = own === stops && (key !== "build-5" || four.times.length === CLOCK.more);
    const upTo = key === "build-3" ? own.times.slice(0, CLOCK.first) : own.times;
    const kept = upTo.filter((one) => !one.out).map((one) => one.at);
    const more = four.times.length === CLOCK.more ? four.kept : EXAMPLE.slice(CLOCK.all);
    const last = mean(more) - (mean(kept) - CLOCK.goal);
    const watch = key === "build-5" ? { stops: four, most: CLOCK.more, before: 0 } : key === "build-4" ? { stops, most: CLOCK.all, before: CLOCK.first } : { stops, most: CLOCK.first, before: 0 };
    Object.assign(now, { source: own, example: !mine, shown: upTo, kept, last, ...watch });
  }
  press() {
    if (!this.watching) return;
    const { now } = this;
    now.stops.press(performance.now() / 1000, now.most);
    this.settle();
  }
  anew() {
    this.now.stops.forget(this.now.before);
    this.settle();
  }
  takeOut(n) {
    const { source, kept } = this.now;
    const one = source.times[n];
    if (one.out || kept.length > LEAST) one.out = !one.out;
    this.settle();
  }
  settle() {
    this.gather();
    this.page.refresh();
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "bars") return (this.now.bars = !this.now.bars);
    Object.assign(this.now, CHOICES[name]);
    if (this.shown !== "bench") return;
    for (const one of [this.stops, this.four]) one.since = null;
    this.gather();
    this.pictures.bench.open(this.page.index);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    if (key === "build-2") {
      const kind = judgeByHand(value, now.kept);
      now.stage = kind === "right" ? 2 : Math.max(1, now.stage);
      return kind;
    }
    const kind = key === "practice-0" ? judgeSpread(value) : judgeCount(value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  /** In Build the result waits until the learner has stopped the watch, or wants to see the example. */
  guesses = () => ["build-4", "build-5"].includes(this.page.key) && this.now.view === "watch";

  get numbers() {
    const { now } = this;
    const { fifth, times, kind, size, wanted, kept, guess, share } = now;
    const five = FIVE.map((value, n) => (n === 1 ? fifth : value));
    const left = five.filter((value) => value < mean(five)).reduce((sum, value) => sum + mean(five) - value, 0);
    const count = enough(SENSOR.spread, wanted);
    const { seconds: long, way } = cost(count);
    const [middle, wide, fours] = [mean(kept), spread(kept), spread(inGroups(kept))];
    const stops = {
      mean: seconds(middle), spread: seconds(wide), offset: seconds(middle - CLOCK.goal), kept: kept.length, in1: within(kept, 1), in2: within(kept, 2), calm4: seconds(fours), ratio: Math.round((100 * fours) / wide),
      calm20: seconds(calmer(wide, kept.length)), half: seconds(wide / 2), low: seconds(CLOCK.goal - wide), high: seconds(CLOCK.goal + wide), last: seconds(now.last), guess, share,
    };
    return {
      ...stops, sum: mean(five) * 5, middle: mean(five), left, rest: left, fifth, wild: now.wild, inside: within(kind === "loose" ? LOOSE : READINGS, times), own: spread(MEANS[size]).toFixed(1), size, root: Math.sqrt(size), calm: short(calmer(SENSOR.spread, size)),
      times: this.page.key === "learn-8" ? SENSOR.spread / wanted : times, wanted, count, seconds: short(long), way: way.toFixed(2),
    };
  }
}

play(MeanAndSpread, WORDS);
