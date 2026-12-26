// Lesson 2 of mathematics and physics: when one thing doubles, what does the other do? Twice, half or four times, and how one finds out.

import { Beat } from "../drawing/beat.js";
import { play } from "../player/player.js";
import { Average, Guess, Reasons } from "./brakes.js";
import { Arm, Batteries, Light } from "./everyday.js";
import { Origin, Reading } from "./formula.js";
import { BRAKE, CORRIDOR, FAST, FASTER, LAST, NOTICE, SLOW, STRONGER, TURN, judgeFirst, judgeSecond, judgeStop, judgeWhole, rough } from "./proportion.js";
import { Slope } from "./slope.js";
import { Corridor, Edge, Floor, Kinds } from "./tiles.js";
import { Rolling, Rows } from "./wheel.js";
import { WORDS } from "./words.js";

const START = { guess: null, told: true, turned: 1, one: false, turns: 8, speed: SLOW, side: 2, pale: false, step: 0, times: 1, brake: BRAKE, back: false }; // how each screen opens
const TURNED = { t1: 1, t2: 2, t3: 3 };
const SPEEDS = { v1: 1, v2: 2, v3: 3 }; // m/s
const SIDES = { s2: 2, s4: 4, s6: 6 }; // tiles
const TIMES = { x2: 2, x3: 3 };
const STEPS = { ...Reasons.STEPS, step1: 1, step2: 2 }; // one after the other, on two screens
const TYPED = { "practice-3": judgeStop, "practice-4": judgeWhole };
const METRES = [1, 2, 4]; // what one can guess on the first screen

class Proportion {
  static SLIDERS = { turns: { unit: "", from: 2, to: 8, step: 1 } };
  now = { ...START, mine: { first: null, second: null } }; // `mine` is what the learner has measured, in cm
  beat = new Beat(LAST);
  guessed = {}; // what was answered on each screen: whoever comes back finds the picture as they left it

  constructor(page) {
    this.page = page;
    const { words } = page;
    const { now } = this;
    this.slope = new Slope(words, now, this.beat);
    this.pictures = { // the screen, and what stands beside it
      "learn-0": new Guess(words, now, { speeds: [SLOW, FAST], metre: 130 }), "learn-1": new Rolling(words, now), "learn-2": new Rows(words, now), "learn-3": new Corridor(words, now), "learn-4": new Floor(words, now),
      "learn-5": new Average(words, now), "learn-6": new Reasons(words, now), "learn-7": new Kinds(words, now), "learn-8": new Edge(words, now), "learn-9": new Origin(words, now), "learn-10": new Reading(words, now),
      "practice-0": new Batteries(words, now), "practice-1": new Arm(words, now), "practice-2": new Light(words, now), "practice-3": new Guess(words, now, { speeds: [SLOW, FASTER], brake: STRONGER, metre: 112, cell: 0.5 }), "practice-4": new Guess(words, now, { speeds: [SLOW, FAST], metre: 114, delay: NOTICE }),
    };
    for (const [key, picture] of Object.entries(this.pictures)) page.add(picture.node, key);
    page.add(this.slope.node, "slope");
  }

  open(key) {
    const { page, now } = this;
    this.beat.stop();
    Object.assign(now, START);
    this.recall(key);
    if (page.part === "build") {
      this.slope.ticks = page.ticks;
      this.slope.open(page.index);
    } else this.pictures[key].open();
    page.show(page.part === "build" ? "slope" : key);
  }

  /** What was answered on this screen. A number that one has to find is told only when it is right. */
  recall(key) {
    const guess = this.guessed[key] ?? null;
    Object.assign(this.now, { guess, told: !(key in TYPED) || (guess !== null && ["right", "centimetre"].includes(TYPED[key](guess))) });
  }

  move(seconds) {
    if (this.page.part === "build") this.slope.update(this.page.ticks, seconds);
    else this.pictures[this.page.key].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in TURNED) now.turned = TURNED[name];
    else if (name in SPEEDS) now.speed = SPEEDS[name];
    else if (name in SIDES) now.side = SIDES[name];
    else if (name in TIMES) now.times = now.times === TIMES[name] ? 1 : TIMES[name];
    else if (name in STEPS) now.step = now.step === STEPS[name] ? now.step - 1 : STEPS[name];
    else if (name === "fast") now.speed = now.speed === FAST ? SLOW : FAST;
    else if (name === "hard") now.brake = now.brake === BRAKE ? 2 * BRAKE : BRAKE;
    else if (name === "beat") this.knock();
    else now[name] = !now[name]; // one, pale, back
    if (name === "back") this.slope.time = 0;
  }

  /** The sound begins at 0, and so does the marble in the picture. */
  knock() {
    if (this.beat.on) this.beat.stop();
    else this.beat.start();
    this.slope.time = 0;
  }

  set(name, value) {
    Object.assign(this.now, { [name]: value, one: true });
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in TURNED) return now.turned === TURNED[name];
    if (name in SPEEDS) return now.speed === SPEEDS[name];
    if (name in SIDES) return now.side === SIDES[name];
    if (name in TIMES) return now.times === TIMES[name];
    if (name in STEPS) return now.step >= STEPS[name];
    if (name === "fast") return now.speed === FAST;
    if (name === "hard") return now.brake > BRAKE;
    if (name === "beat") return this.beat.on;
    return now[name];
  }

  get numbers() {
    const { now, page } = this;
    const first = now.mine.first ?? "?";
    return { ...now, way: (page.key === "learn-1" ? now.turned : now.turns) * TURN, time: rough(CORRIDOR / now.speed), tiles: now.side ** 2, first, double: now.mine.first === null ? "?" : rough(2 * first) };
  }

  /** The picture does what was chosen, and the reply waits for it. */
  answer(n) {
    const { now, page: { key, part } } = this;
    if (part === "build") return null;
    now.guess = this.guessed[key] = key === "learn-0" ? METRES[n] : n;
    return this.pictures[key].start?.() ?? this.pictures[key].run?.start();
  }

  check(value) {
    const { now, page: { key } } = this;
    if (key in TYPED) {
      this.guessed[key] = value;
      this.recall(key);
      this.pictures[key].run.start();
      return TYPED[key](value);
    }
    if (key === "build-2") {
      now.mine.first = value > 0 ? value : null;
      return judgeFirst(value);
    }
    now.mine.second = value > 0 ? value : null;
    return judgeSecond(value, now.mine.first ?? value / 4);
  }
}

play(Proportion, WORDS);
