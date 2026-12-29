// Lesson 3 of programming: a chip that does one line after another has two jobs. With delay() it is blind meanwhile, with the clock both are done.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BUILD } from "./programs.js";
import { SCENES, TICKS, clocked, mark } from "./scenes.js";
import { BLINK, COUNT, EVERY, MINUTE, QUICK, ROBOT, SLOW, answered, behind, beat, blind, counting, judgeButton, judgeLate, judgeLongest, judgeMended, judgeSlow, round, show, stops } from "./time.js";
import { WORDS } from "./words.js";

const PACE = 0.42; // s for a round of the clock, while it runs by itself
const OPENS = { delay: BLINK, everyA: 500, everyB: 300, rounds: 0, byHand: false, round: 7, echo: true, print: false, baud: SLOW, measured: false, byStates: false, pressed: null, clock: 0, stopped: false, order: "", copied: null };
const CHOICES = { measured: { measured: true }, assumed: { measured: false }, delays: { byStates: false }, states: { byStates: true } }; // what a word sets
const SWITCHES = { echo: "echo", print: "print" }; // what a word turns on and off
const JUDGES = { "practice-1": judgeLate, "practice-3": judgeButton, "build-2": judgeLongest, "build-3": judgeMended, "build-4": judgeSlow };
const LOOPS = { "build-2": "waits", "build-3": "clock", "build-4": "slow" };

class TwoJobs {
  static SLIDERS = {
    delay: { unit: "ms", from: 100, to: 1000, step: 100 }, everyA: { unit: "ms", from: 200, to: 1000, step: 100 }, everyB: { unit: "ms", from: 200, to: 1000, step: 100 }, round: { unit: "ms", from: 1, to: 20, step: 1 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.scenes = new Scenes(words, this.now, SCENES, mark);
    this.bench = new Bench(words);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { key, told: page.solved, tried: Boolean(page.replies[key]?.text), since: 0 });
    this.view = SCENES[key] ? "scenes" : "bench";
    if (this.view === "scenes") this.scenes.open(key);
    else this.bench.open(page.index);
    page.show(this.view);
  }

  move(seconds) {
    const { now, page } = this;
    if (this.view === "bench") return this.bench.update(page.ticks);
    now.since += seconds;
    if (now.key === "learn-2" && !now.byHand && now.since >= PACE) {
      Object.assign(now, { rounds: (now.rounds + 1) % TICKS, since: 0 });
      page.refresh();
    }
    this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "step") Object.assign(now, { byHand: true, rounds: (now.rounds + 1) % TICKS });
    else if (name === "stop") Object.assign(now, now.pressed === null ? { pressed: now.clock, stopped: true } : { pressed: null, clock: 0 });
    else if (name === "a" || name === "b") this.goOn(name.toUpperCase());
    else if (name === "again") now.order = "";
    else if (name === "quick") now.baud = now.baud === SLOW ? QUICK : SLOW;
    else if (SWITCHES[name]) now[name] = !now[name];
    else if (CHOICES[name]) Object.assign(now, CHOICES[name], { pressed: null, clock: 0 });
    else this.copy(name);
  }

  /** The next of the three small steps of one of the two. When both have done theirs, it begins anew. */
  goOn(who) {
    const { now } = this;
    if (counting(now.order).over) now.order = "";
    if (counting(now.order)[who].done < 3) now.order += who;
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(name) {
    const { now, page } = this;
    const own = name === "parts" ? BUILD.parts : BUILD[name][LOOPS[page.key]];
    now.copied = name;
    navigator.clipboard?.writeText(own).catch(() => {
      now.copied = null;
      page.refresh();
    });
  }

  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right });
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  /** The sentence to keep waits until the learner has made the pauses shorter, has pressed the stop button, or has lost a step of the count. */
  guesses() {
    const { delay, stopped, order } = this.now;
    const { over, count } = counting(order);
    return { "learn-1": delay === BLINK, "learn-8": !stopped, "learn-9": !over || count !== COUNT + 1 }[this.page.key] ?? false;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "stop") return now.pressed !== null;
    if (name === "quick") return now.baud === QUICK;
    if (SWITCHES[name]) return now[name];
    if (CHOICES[name]) return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
    return now.copied === name;
  }

  get numbers() {
    const { now } = this;
    const { names } = this.page.words;
    const { delay, rounds, pressed, byStates, order } = now;
    const clock = clocked(rounds);
    const stop = stops(2 * delay);
    const own = round(now);
    const both = counting(order);
    const holds = ({ holds: has }) => (has === null ? "?" : has);
    return {
      ...now, blind: show(blind(delay) / 1000, 1), ends: stop === null ? names.crashes : names.halts.replace("{n}", show((ROBOT.start - ROBOT.speed * stop) / 1000, 1)),
      now: show(clock.now), last: show(clock.last), gone: show(clock.since), beat: beat(now.round), more: beat(now.round) - EVERY, hour: show(behind(60 * MINUTE, now.round)[0] / 1000),
      jobs: own.jobs.filter(({ ms }) => ms > 0).map(({ ms }) => show(ms, 1)).join(" + "), all: show(own.all, 1), way: show(own.all * ROBOT.speed, 1), late: pressed === null ? "?" : show(Math.max(1, answered(pressed, byStates) - pressed)), a: holds(both.A), b: holds(both.B), count: both.count,
    };
  }
}

play(TwoJobs, WORDS);
