// Lesson 9 of mathematics and physics: from the speed to the way, strip by strip. What that undoes, what it does not know, and how small mistakes grow in it.

import { play } from "../player/player.js";
import { Bench, TRIP as PAGE } from "./bench.js";
import { Loop } from "./loop.js";
import { Stack } from "./stack.js";
import { ERROR, TOP, TRIP, counted, judgeBattery, judgeMinute, judgeReadings, show, strays, straysTwice, strips, total } from "./sums.js";
import { Trip } from "./trip.js";
import { WORDS } from "./words.js";

const OPENS = { count: 4, side: "low", time: 2, goes: "down", back: 2, loop: 120, use: "tank", off: 2, minutes: 1, secs: 10, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "trip", "learn-1": "trip", "learn-2": "trip", "learn-7": "loop" }; // all others are the stack of papers
const CHOICES = { low: { side: "low" }, high: { side: "high" }, down: { goes: "down" }, up: { goes: "up" }, battery: { use: "battery" }, tank: { use: "tank" }, energy: { use: "energy" } }; // what a word sets
const USED = { battery: "0.5 × 2 + 2 × 1 = 3 Ah", tank: "3 × 2 + 1 × 4 = 10 L", energy: "5 × 20 + 20 × 10 = 300 J" };
const READINGS = ["s1", "s2", "s3", "s4", "s5", "s6"];

class AddingUp {
  static SLIDERS = {
    count: { unit: "", from: 4, to: 40, step: 4 }, time: { unit: "s", from: 0, to: 4, step: 0.5 }, back: { unit: "s", from: 0, to: 3, step: 1 }, loop: { unit: "ms", from: 100, to: 200, step: 10 }, off: { unit: "cm/s", from: 0, to: 5, step: 1 }, minutes: { unit: "min", from: 1, to: 10, step: 1 }, secs: { unit: "s", from: 10, to: 60, step: 10 },
    ...Object.fromEntries(READINGS.map((one) => [one, { unit: "km/h", from: 0, to: 60, step: 1 }])),
  };
  now = { ...OPENS, ...Object.fromEntries(READINGS.map((one, n) => [one, PAGE[n]])) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { trip: new Trip(words, this.now), stack: new Stack(words, this.now), loop: new Loop(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key] ?? "stack";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  get readings() {
    return READINGS.map((one) => this.now[one]);
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeBattery(value) : key === "practice-2" ? judgeReadings(value) : judgeMinute(value, this.readings);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { count, back, loop, use, off, minutes, secs } = now;
    const [low, high] = [total(strips(count)), total(strips(count, true))];
    const { times, believes } = counted(loop / 1000);
    return {
      ...now, sum: show(low), low: show(low), high: show(high), wide: show(TRIP / count), gap: show((TOP * TRIP) / count),
      ends: show(3 - back), whole: 3 + back, real: show(loop / 1000), times, believes: show(believes, 1), uses: USED[use],
      metre: show(off / 100), long: minutes * 60, drift: show(strays(off / 100, minutes * 60), 1), fast: show(ERROR * secs), gone: show(straysTwice(ERROR, secs), 1), all: this.readings.reduce((sum, one) => sum + one, 0),
    };
  }
}

play(AddingUp, WORDS);
