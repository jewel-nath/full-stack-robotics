// Lesson 1 of programming: the memory is a row of numbered boxes, and a pointer is a variable that holds such a number. What a function may change, and what goes wrong without a word.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { TURN, counted, element, judgeApart, judgeFar, judgeFollow, judgeNamed, judgeScan, show } from "./memory.js";
import { BUILD } from "./programs.js";
import { RUNS, SCENES, WAITS, stepsOf } from "./scenes.js";
import { WORDS } from "./words.js";

const PACE = 0.9; // s for each line, where the program goes on by itself
const QUICK = 0.65; // where a loop does the same again
const OPENS = { which: "two", inside: false, way: "pointers", wideType: false, i: 0, turns: 20, fate: "gone", build: "plain", copied: false };
const CHOICES = { tiny: { which: "tiny" }, two: { which: "two" }, int: { which: "int" }, float: { which: "float" }, pointers: { way: "pointers" }, names: { way: "names" }, narrow: { wideType: false }, wide: { wideType: true }, gone: { fate: "gone" }, nowhere: { fate: "nowhere" }, plain: { build: "plain" }, fast: { build: "fast" } };
const LOOPS = ["learn-8", "learn-9"];
const RUNS_ON = ["learn-9", "practice-1", "practice-2"]; // here it goes to the question by itself
const JUDGES = { "practice-0": judgeFar, "practice-1": judgeFollow, "practice-3": judgeScan, "build-1": judgeApart, "build-3": judgeNamed };

class Memory {
  static SLIDERS = { i: { unit: "", from: 0, to: 3, step: 1 }, turns: { unit: "", from: 0, to: 40, step: 0.5 } };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    this.scenes = new Scenes(page.words, this.now, SCENES);
    page.add(this.scenes.node, "scenes");
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { key, told: page.solved, ticks: page.ticks?.size ?? 0, done: 0, since: 0 });
    this.goal = RUNS_ON.includes(key) ? WAITS[key] : key === "learn-8" ? this.last : 1;
    this.scenes.open(key);
    page.show("scenes");
  }

  move(seconds) {
    const { now, page } = this;
    now.since += seconds;
    if (RUNS[now.key] && now.done < this.goal && now.since >= (LOOPS.includes(now.key) ? QUICK : now.done ? PACE : 0.7)) {
      Object.assign(now, { done: now.done + 1, since: 0 });
      page.refresh();
    }
    this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  /** The last step that may be seen: before the learner has guessed, the program waits. */
  get last() {
    const { now, page } = this;
    const wait = WAITS[now.key];
    return wait && !page.replies[now.key]?.text ? wait : stepsOf(RUNS[now.key](now)).length - 1;
  }

  act(name) {
    const { now, page } = this;
    if (name === "step") {
      now.done = now.done >= this.last ? 0 : now.done + 1;
      this.goal = now.done;
    } else if (name === "inside") now.inside = !now.inside;
    else if (name === "copy") this.copy(Object.values(BUILD)[page.index]);
    else {
      Object.assign(now, CHOICES[name]);
      if (RUNS[now.key]) this.goal = now.done = Math.min(1, now.done);
    }
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(source) {
    this.now.copied = Boolean(navigator.clipboard);
    navigator.clipboard?.writeText(source).catch(() => {
      this.now.copied = false;
      this.page.refresh();
    });
  }

  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  /** Once it is guessed, the program goes on to its end. */
  goOn() {
    if (!RUNS[this.now.key]) return;
    const { now } = this;
    Object.assign(now, { done: Math.max(now.done, WAITS[now.key]), since: 0 });
    this.goal = stepsOf(RUNS[now.key](now)).length - 1;
  }

  answer(n) {
    this.now.told = n === this.page.own.right;
    this.goOn();
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    if (this.now.told) this.goOn();
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "step") return false;
    if (name === "inside") return now.inside;
    if (name === "copy") return now.copied;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { now } = this;
    const { i, turns, wideType, key } = now;
    const { size, address, value } = element(wideType ? "int" : "int16_t", i);
    const line = RUNS[key] ? stepsOf(RUNS[key](now))[now.done].line : -1;
    return { i, size, address, value, turns, line: line < 0 ? "–" : line + 1, truly: show(Math.round(turns * TURN)), count: show(counted(turns)) };
  }
}

play(Memory, WORDS);
