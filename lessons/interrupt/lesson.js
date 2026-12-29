// Lesson 3 of the microcontroller: a loop that looks now and then misses what is short. A pin that calls by itself does not, if one keeps the call short and hands its number over in one piece.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "../two-jobs/bench.js";
import { BUILD as CIRCUIT } from "../two-jobs/programs.js";
import { COST, ROUND, TEARS, beside, busy, bytes, counted, filled, gaps, judgeHalf, judgeLooked, judgeMany, judgeMissed, judgeQuiet, judgeTorn, readings, show, torn } from "./calls.js";
import { BUILD } from "./programs.js";
import { LAST_STEP, SCENES, mark } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { round: ROUND, step: 0, edge: "rising", calls: 1000, what: "count", guarded: false, strike: 0, cure: false, how: "bare", lasts: 0.4, byTimer: false, copied: null, typed: null, tornOnce: false, stood: false };
const CHOICES = { // what a word sets
  rising: { edge: "rising" }, falling: { edge: "falling" }, change: { edge: "change" }, count: { what: "count" }, sum: { what: "sum", stood: true }, print: { what: "print", stood: true }, wait: { what: "wait", stood: true },
  plain: { guarded: false }, guarded: { guarded: true }, bare: { how: "bare" }, quiet: { how: "quiet" }, half: { how: "half" }, inLoop: { byTimer: false }, byTimer: { byTimer: true },
};
const JUDGES = { "practice-0": judgeMissed, "practice-2": judgeTorn, "build-2": judgeLooked, "build-3": judgeMany, "build-4": judgeQuiet, "build-5": judgeHalf };
const PROGRAMS = { "build-2": "looks", "build-3": "many", "build-4": "quiet", "build-5": "half" };

class Interrupt {
  static SLIDERS = {
    round: { unit: "ms", from: 0.1, to: ROUND, step: 0.1 }, calls: { unit: "", from: 1000, to: 100000, step: 1000 }, strike: { unit: "/ 4 byte", from: 0, to: 4, step: 1 }, lasts: { unit: "ms", from: 0.2, to: 6, step: 0.2 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    this.scenes = new Scenes(page.words, this.now, SCENES, mark);
    this.bench = new Bench(page.words);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { key, how: key === "learn-7" ? "quiet" : key === "learn-8" ? "half" : OPENS.how, told: page.solved, tried: Boolean(page.replies[key]?.text) });
    this.view = SCENES[key] ? "scenes" : "bench";
    if (this.view === "scenes") this.scenes.open(key);
    else this.bench.open(page.index);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.bench.update(this.page.ticks);
    else this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "step") now.step = now.step === LAST_STEP ? 0 : now.step + 1;
    else if (name === "cure") Object.assign(now, { cure: !now.cure, strike: now.cure ? now.strike : 1 }); // the moment that does harm without it
    else if (CHOICES[name]) Object.assign(now, CHOICES[name]);
    else this.copy(name);
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(name) {
    const { now, page } = this;
    now.copied = name;
    navigator.clipboard?.writeText(name === "parts" ? CIRCUIT.parts : BUILD[PROGRAMS[page.key]]).catch(() => {
      now.copied = null;
      page.refresh();
    });
  }

  set(name, value) {
    this.now[name] = value;
    if (name === "strike" && value === 1) this.now.tornOnce = true;
  }

  answer(n) {
    const { now, page } = this;
    Object.assign(now, { tried: true, told: n === page.own.right });
  }

  check(value) {
    const { now, page } = this;
    const kind = JUDGES[page.key](value);
    Object.assign(now, { told: kind === "right", typed: value });
    return kind;
  }

  /** The sentence to keep waits until the learner has walked through a call, has put something slow into the ISR, or has torn the number. */
  guesses() {
    const { step, stood, tornOnce, cure } = this.now;
    return { "learn-1": step < LAST_STEP && !this.walked, "learn-4": !stood, "learn-6": !tornOnce && !cure }[this.page.key] ?? false;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "step") return false;
    if (name === "cure") return now.cure;
    if (CHOICES[name]) return Object.entries(CHOICES[name]).every(([what, value]) => what === "stood" || now[what] === value);
    return now.copied === name;
  }

  get numbers() {
    const { now } = this;
    const { names } = this.page.words;
    const { step, calls, what, strike, cure, how, lasts, byTimer, key } = now;
    const at = cure ? 4 : strike;
    const [least, most] = gaps(readings(byTimer).reads);
    const lost = key === "learn-9" ? beside(lasts).lost.length : what === "wait" ? "?" : filled(what).lost.filter(({ who }) => !who).length;
    const read = bytes(torn(TEARS, at));
    return {
      ...now, counted: counted(how).counts.length, did: names.did[step], many: show(calls), busy: show(busy(calls), 1), share: show(busy(calls) / 10, 1), lost,
      b0: read[0], b1: read[1], copy: torn(TEARS, at), gap: byTimer ? names.always : names.range.replace("{a}", least).replace("{b}", most),
    };
  }
}

play(Interrupt, WORDS);
