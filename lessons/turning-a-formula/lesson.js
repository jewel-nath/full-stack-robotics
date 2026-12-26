// Lesson 3 of mathematics and physics: how to get out of a formula what does not stand alone in it, on a balance that stays level.

import { play } from "../player/player.js";
import { Coins } from "./coins.js";
import { ANSWERS, DISTANCE, EXAMPLE, LOOSE, TIME, TRIED, judgeAll, judgeBelt, judgePacket, judgePlate, judgeSensor, packed, short } from "./formula.js";
import { Test, Tries } from "./road.js";
import { Scales } from "./scales.js";
import { Belt, Plate, Sensor } from "./tasks.js";
import { WORDS } from "./words.js";

const START = { speed: TRIED[0], answer: ANSWERS.a, off: false, left: DISTANCE, right: DISTANCE, d: DISTANCE, t: TIME, minus: false, times: false, divide: false, line: null, guess: null, typed: null }; // how each screen opens
const SPEEDS = { v1: TRIED[0], v2: TRIED[1], v3: TRIED[2] };
const LINES = { l1: 0, l2: 1, l3: 2 };
const SIDES = { half: [DISTANCE / 2, DISTANCE / 2], twice: [2 * DISTANCE, 2 * DISTANCE], less: [DISTANCE - 1, DISTANCE - 1], one: [DISTANCE - 1, DISTANCE], side: [DISTANCE / 2, DISTANCE] }; // weights on the left and on the right
const JUDGES = { "practice-0": judgePlate, "practice-1": judgeBelt, "practice-3": judgeSensor };
const WAIT = { "learn-3": 2.4, "learn-10": 1 }; // s until the picture has shown what the answer does

class Formula {
  static SLIDERS = { d: { unit: "m", from: 2, to: 2 * DISTANCE, step: 1 }, t: { unit: "s", from: 2, to: 8, step: 1 } };
  now = { ...START, tried: new Set() };
  mine = { ...EXAMPLE }; // what the learner has counted
  counted = false;
  found = new Set(); // what was tried on the screens whose sentence to keep one finds out
  guessed = {}; // what was answered on each screen: whoever comes back finds the picture as they left it

  constructor(page) {
    this.page = page;
    const { words } = page;
    const { now, mine } = this;
    const scales = new Scales(words, now);
    this.coins = new Coins(words, mine);
    this.pictures = {
      "learn-0": new Tries(words, now), "learn-2": new Scales(words, now, (side) => this.lift(side)), "learn-4": new Test(words, now),
      "practice-0": new Plate(words, now), "practice-1": new Belt(words, now), "practice-3": new Sensor(words, now),
    };
    for (const [key, picture] of Object.entries(this.pictures)) page.add(picture.node, key);
    for (const key of ["learn-1", "learn-3", "learn-5", "learn-6", "learn-7", "learn-8", "learn-9", "learn-10", "practice-2"]) this.pictures[key] = scales;
    page.add(scales.node, "scales");
    page.add(this.coins.node, "coins");
    this.scales = scales;
  }

  open(key) {
    const { page, now, pictures, guessed } = this;
    this.arrive();
    Object.assign(now, START, { [key in JUDGES ? "typed" : "guess"]: guessed[key] ?? null });
    if (page.part === "build") this.coins.open(page.index);
    else pictures[key].open(key);
    page.show(page.part === "build" ? "coins" : pictures[key] === this.scales ? "scales" : key);
  }

  move(seconds) {
    const { page } = this;
    if (page.part === "build") this.coins.update(page.ticks, seconds);
    else this.pictures[page.key].update(seconds);
    if (this.due && (this.due.left -= seconds) <= 0) this.arrive();
  }

  /** The reply to an answer waits for the picture. */
  arrive() {
    this.due?.done();
    this.due = null;
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in SPEEDS) now.speed = SPEEDS[name];
    else if (name in ANSWERS) now.answer = ANSWERS[name];
    else if (name in LINES) now.line = now.line === LINES[name] ? null : LINES[name];
    else if (name in SIDES) this.weigh(...(this.isOn(name) ? [DISTANCE, DISTANCE] : SIDES[name]));
    else now[name] = !now[name]; // off, minus, times, divide
  }

  /** So many weights on both sides of the third screen. */
  weigh(left, right) {
    Object.assign(this.now, { left, right });
    if (left !== right) this.found.add("tipped");
    else if (left !== DISTANCE) this.found.add("level");
  }

  /** A weight in the picture was touched. */
  lift(side) {
    const { left, right } = this.now;
    this.weigh(side ? left : Math.max(1, left - 1), side ? Math.max(1, right - 1) : right);
    this.page.refresh();
  }

  set(name, value) {
    this.now[name] = value;
    this.found.add("moved");
  }

  digit(n) {
    if (this.page.key === "practice-2" && n <= 3) this.now.line = n - 1;
    this.page.refresh();
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in SPEEDS) return now.speed === SPEEDS[name];
    if (name in ANSWERS) return now.answer === ANSWERS[name];
    if (name in LINES) return now.line === LINES[name];
    if (name in SIDES) return now.left === SIDES[name][0] && now.right === SIDES[name][1];
    return now[name];
  }

  guesses() {
    const { found, page: { key } } = this;
    if (key === "learn-2") return !(found.has("tipped") && found.has("level"));
    return key === "learn-5" && !found.has("moved");
  }

  get numbers() {
    const { now: { d, t }, mine, page: { words: { whose } } } = this;
    return { d, t, v: short(d / t), ...mine, rest: mine.all - LOOSE, each: short(packed(mine)), whose: this.counted ? whose.mine : whose.ours };
  }

  answer(n) {
    const { now, guessed, page: { key } } = this;
    this.arrive();
    now.guess = guessed[key] = n;
    if (key === "practice-2") now.line = n === 1 ? null : n; // the picture shows what the reply says: that line with 14 in it, or how it should have gone on
    return key in WAIT ? new Promise((done) => (this.due = { left: WAIT[key], done })) : null;
  }

  check(value) {
    const { now, mine, guessed, page: { key } } = this;
    if (key in JUDGES) {
      now.typed = guessed[key] = value;
      return JUDGES[key](value);
    }
    if (key === "build-3") {
      const reply = judgePacket(value, mine);
      mine.told ||= reply === "right";
      return reply;
    }
    const reply = judgeAll(value);
    if (reply === "right") Object.assign(mine, { all: value, told: false });
    this.counted ||= reply === "right";
    return reply;
  }
}

play(Formula, WORDS);
