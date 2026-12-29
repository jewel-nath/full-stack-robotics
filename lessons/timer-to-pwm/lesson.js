// Lesson 2 of microcontrollers: the timer inside a chip. A counter and one comparison make PWM, three numbers set it, and each choice costs something: steps, a driver's time, or a shared timer.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { PACE, comparing, fineness, midRound, ninePlusOne, threeNumbers, whoSwitches } from "./count.js";
import { chain, chipPulse, crystal, faulty, shared, tooFast, twentieth, twoLines } from "./driven.js";
import { BOARDS, PROGRAMS, plan } from "./programs.js";
import { ANGLE, LIGHT, POWER, SHARED, VOLTS } from "./table.js";
import { CHANGE, CLOCK, LOST, SERVO, beatsFor, driven, duty, judgeAngle, judgeBits, judgePulse, judgeRounds, judgeVolts, jump, longer, mostBits, numberFor, pulse, rounds, show, steps } from "./timer.js";
import { WORDS } from "./words.js";

const SCREENS = {
  "learn-0": whoSwitches, "learn-1": comparing, "learn-2": ninePlusOne, "learn-3": threeNumbers, "learn-4": fineness, "learn-5": twoLines, "learn-6": twentieth, "learn-7": tooFast, "learn-8": shared, "learn-9": midRound,
  "practice-0": chain, "practice-1": crystal, "practice-2": chipPulse, "practice-3": faulty,
};
const OPENS = { compare: 3, compareTen: 3, prescaler: 80, top: 999, compareMany: 250, khz: 20, bits: 8, fast: 20, job: "motor", apart: false, shadow: false, beat: 0, byHand: false, seenBoth: false, picked: null, copied: null };
const CHOICES = { motor: { job: "motor" }, lamp: { job: "lamp" }, servo: { job: "servo" }, direct: { shadow: false }, second: { shadow: true }, run: { byHand: false } }; // what a word sets
const LAST = 2 * (CHANGE.top + 1); // beats of the last screen of Learn
const RESTS = 5; // beats that its end stays

class Timer {
  now = { ...OPENS, board: "esp" };
  own = "esp"; // the board that the learner has chosen for Build
  steady = null; // V of a pin that is always on, as the learner has measured them

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.scenes = new Scenes(words, this.now, SCREENS, ({ tried, job }) => [tried, job].join());
    this.bench = new Bench(words);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    this.view = page.part === "build" ? "bench" : "scenes";
    this.since = 0;
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]?.text), told: page.solved, ticks: page.ticks, board: this.own, steady: this.volts });
    if (this.view === "bench") this.bench.open(page.index);
    else {
      this.scenes.open(key);
      this.scenes.scene.open?.();
    }
    page.show(this.view);
  }

  /** V of a steady 1: the learner's own, or what their board should have. */
  get volts() {
    return this.steady ?? BOARDS[this.own].volts;
  }

  move(seconds) {
    const { now, page } = this;
    this.since += seconds;
    if (!now.byHand && this.since > PACE) {
      this.since = 0;
      now.beat = page.key === "learn-9" ? (now.beat + 1) % (LAST + RESTS) : now.beat + 1;
    }
    if (this.view === "bench") this.bench.update(now, seconds);
    else this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, page } = this;
    if (name === "beat") Object.assign(now, { byHand: true, beat: page.key === "learn-9" ? (Math.min(now.beat, LAST - 1) + 1) % LAST : now.beat + 1 });
    else if (name === "own") now.apart = !now.apart;
    else if (name in BOARDS) this.choose(name);
    else if (name === "copy") this.copy(name, this.program);
    else if (name === "plan") this.copy(name, plan(this.own));
    else Object.assign(now, CHOICES[name], page.key === "learn-9" && { beat: 0, byHand: false, seenBoth: now.seenBoth || name === "second" });
  }

  choose(name) {
    if (name !== this.own) { // another board has other answers
      this.steady = null;
      this.page.done = {};
      for (const key of Object.keys(this.page.replies)) if (key.startsWith("build")) delete this.page.replies[key];
    }
    this.now.board = this.own = name;
    this.now.steady = this.volts;
  }

  /** The program of the open step, with the number that the learner has found, if it is one that asks for it. */
  get program() {
    const { page, own, now } = this;
    const board = BOARDS[own];
    const make = {
      [LIGHT]: () => PROGRAMS.light(board), [VOLTS]: () => PROGRAMS.light(board, now.told ? Math.round(numberFor(this.volts, board.full)) : board.full), [SHARED]: () => PROGRAMS.shared(board),
      [POWER]: () => PROGRAMS.arm(board), [ANGLE]: () => PROGRAMS.arm(board, now.told ? longer : undefined),
    }[page.index];
    return page.part === "build" && make ? make().trimEnd() : "";
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(name, words) {
    this.now.copied = navigator.clipboard ? name : null;
    navigator.clipboard?.writeText(words).catch(() => {
      this.now.copied = null;
      this.page.refresh();
    });
  }

  set(name, value) {
    this.now[name] = value;
    if (name === "steady") this.steady = value;
  }

  answer(n) {
    const { page, now } = this;
    const watched = page.key === `build-${SHARED}`; // there the learner says what came, and an Uno shows something else than an ESP32
    const fits = watched && (n === 2) === (this.own === "uno");
    Object.assign(now, { tried: !watched || fits, told: fits || n === page.own.right, picked: n });
    if (watched) return { text: page.own.replies[fits ? n : n === 2 ? 4 : 3], right: fits };
  }

  check(value) {
    const { page, own } = this;
    const uno = own === "uno";
    const judge = { "practice-0": judgeRounds, "practice-1": judgeBits, "practice-2": judgePulse, [`build-${VOLTS}`]: judgeVolts(this.volts, BOARDS[own].full), [`build-${ANGLE}`]: judgeAngle(uno) }[page.key];
    const kind = judge(value);
    Object.assign(this.now, { tried: true, told: kind === "right", copied: null });
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "beat") return now.byHand;
    if (name === "run") return !now.byHand;
    if (name === "own") return now.apart;
    if (name in BOARDS) return now.board === name;
    if (name === "copy" || name === "plan") return now.copied === name;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  guesses() {
    return this.page.key === "learn-9" && !this.now.seenBoth;
  }

  get numbers() {
    const { now, page } = this;
    const { names } = page.words;
    const { round, order, full } = driven(now.fast);
    const most = mostBits(now.khz * 1000);
    const known = (value) => (now.tried ? value : "?"); // it would tell the answer
    return {
      compare: now.compare, compareTen: now.compareTen, tenth: known(10), dutyTen: known(show(now.compareTen * 10)),
      prescaler: now.prescaler, top: now.top, compareMany: now.compareMany, ticks: show(CLOCK / now.prescaler, 0), beats: show(now.top + 1), hertz: show(rounds(CLOCK, now.prescaler, now.top), 0), dutySum: now.compareMany > now.top + 1 ? `${now.compareMany} > ${now.top}: 100 %` : `${now.compareMany} ÷ ${now.top + 1} = ${show(duty(now.compareMany, now.top) * 100, 1)} %`,
      khz: now.khz, beatsIn: show(beatsFor(now.khz * 1000), 0), most: known(most), mostSteps: known(show(2 ** most)),
      why: names.whys[now.job],
      bits: now.bits, all: show(2 ** now.bits), steps: show(steps(now.bits), steps(now.bits) < 100 ? 1 : 0), jump: show(jump(now.bits), jump(now.bits) < 0.1 ? 3 : 2), middle: pulse(SERVO.middle, now.bits),
      fast: now.fast, round: show(round, 1), order: show(order, 1), full: full ? `${show(order, 1)} − ${show(LOST, 1)} = ${show(order - LOST, 1)} µs` : `${show(order, 1)} − ${show(LOST, 1)}`, fullWord: full ? names.fully : names.neverFully,
      steady: this.volts.toFixed(2), listing: this.program, whole: BOARDS[this.own].full, pinLamp: BOARDS[this.own].lamp, pinServo: BOARDS[this.own].servo, soft: BOARDS[this.own].soft, scale: this.own === "uno" ? names.scaleUno : names.scaleEsp, boardNote: this.own === "uno" ? names.sharedUno : names.sharedEsp,
    };
  }

  static SLIDERS = {
    compare: { unit: "", from: 1, to: 7, step: 1 }, compareTen: { unit: "", from: 0, to: 10, step: 1 }, prescaler: { unit: "", from: 40, to: 160, step: 20 }, top: { unit: "", from: 499, to: 1999, step: 100 }, compareMany: { unit: "", from: 0, to: 2000, step: 50 },
    khz: { unit: "kHz", from: 1, to: 100, step: 1 }, bits: { unit: "bits", from: 8, to: 16, step: 1 }, fast: { unit: "kHz", from: 20, to: 100, step: 5 }, steady: { unit: "V", from: 2.8, to: 5.4, step: 0.01 },
  };
}

play(Timer, WORDS);
