// Lesson 1 of microcontrollers: the chip without its lid, one line of a program beat by beat, and the registers with which a program works its pins. Then what the pins do before the first line runs.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { bearing, apart, fourSteps, listening, oneBeat, opened, switching, twoJobs } from "./chip.js";
import { LAMP, judgeBit, judgeFaster, judgeMask, judgeShare, judgeSteady, judgeTime, show } from "./micro.js";
import { BOARDS, PROGRAMS, plan } from "./programs.js";
import { beside, counted, held, jumping, mask, matrix, planned, powerOn, straps } from "./start.js";
import { BUTTON, RACE, SHARE, STEADY } from "./table.js";
import { WORDS } from "./words.js";

const SCREENS = {
  "learn-0": opened, "learn-1": fourSteps, "learn-2": oneBeat, "learn-3": switching, "learn-4": listening, "learn-5": bearing, "learn-6": twoJobs, "learn-7": apart, "learn-8": beside, "learn-9": matrix, "learn-10": powerOn,
  "learn-11": jumping, "learn-12": (names) => jumping(names, { cure: true }), "learn-13": straps,
  "practice-0": mask, "practice-1": planned, "practice-2": counted, "practice-3": held,
};
const OPENS = { part: null, done: 0, since: 0, bits: 0, enable: true, pull: false, press: false, load: "lamp", alone: false, piece: null, reached: false, beside: null, end: "four", loads: false, again: 0, held: false, free: false, twelve: false, plugged: false, copied: null, found: false };
const PACE = 1.1; // s for each instruction, while they go on by themselves
const STEPS = 4; // instructions of the line
const SWITCHES = ["enable", "pull", "press", "alone"]; // what a word turns on and off
const CHOICES = { // what a word sets
  flash: { part: "flash" }, processor: { part: "processor" }, ram: { part: "ram" }, clock: { part: "clock" }, machines: { part: "machines" }, lamp: { load: "lamp" }, lamps: { load: "lamps" }, motor: { load: "motor" },
  value: { piece: "value" }, address: { piece: "address" }, type: { piece: "type" }, star: { piece: "star" }, volatile: { piece: "volatile" }, timer: { beside: "timer" }, uart: { beside: "uart" }, adc: { beside: "adc" }, dma: { beside: "dma" },
  four: { end: "four" }, other: { end: "other" }, read: { end: "read" }, wires: { end: "wires" }, start: { loads: false }, load: { loads: true }, bare: { held: false, free: false }, hold: { held: true }, free: { free: true }, low: { twelve: false }, high: { twelve: true },
};
const COPIES = [null, "blink", "wrong", "button", "race", "steady", "beats"]; // the program of each step of Build
const FOUND = { "learn-3": ({ found }) => found, "learn-4": ({ found }) => found, "learn-7": ({ reached }) => reached, "learn-12": ({ held, free }) => held || free }; // what the learner has to have tried before the sentence to keep is shown

class Microcontroller {
  now = { ...OPENS, board: "esp" };
  own = "esp"; // the board that the learner has chosen for Build
  steady = null; // V of their steady 1
  mean = null; // V that their meter showed while the pin turned over

  constructor(page) {
    this.page = page;
    const { words } = page;
    const flip = (n) => {
      this.now.bits ^= 128 >> n;
      this.now.found ||= n === 7 - LAMP;
      page.refresh();
    };
    const scenes = Object.fromEntries(Object.entries(SCREENS).map(([key, make]) => [key, (names) => make(names, { flip })]));
    this.scenes = new Scenes(words, this.now, scenes, ({ tried, alone, again, held, free }) => [tried, alone, again, held, free].join());
    this.bench = new Bench(words);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    this.view = page.part === "build" ? "bench" : "scenes";
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]?.text), told: page.solved, ticks: page.ticks, board: this.view === "bench" ? this.own : "esp", steady: this.volts, mean: this.mean });
    this.goal = key === "learn-1" ? STEPS : 0;
    if (key === "learn-7") now.piece = "value";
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
    now.since += seconds;
    if (now.done < this.goal && now.since > PACE) {
      Object.assign(now, { done: now.done + 1, since: 0 });
      page.refresh();
    }
    if (this.view === "bench") this.bench.update(now, seconds);
    else this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, page } = this;
    if (name === "step") this.goal = now.done = now.done >= STEPS ? 1 : now.done + 1;
    else if (name === "bit") {
      now.bits ^= 1 << LAMP;
      now.found = true;
    } else if (name in BOARDS) this.choose(name);
    else if (name === "copy") this.copy(name, PROGRAMS[COPIES[page.index]](BOARDS[this.own]));
    else if (name === "plan") this.copy(name, plan(this.own));
    else if (name === "plug") now.plugged = !now.plugged;
    else if (SWITCHES.includes(name)) this.turn(name);
    else {
      const again = this.isOn(name) && ["part", "beside"].some((what) => what in CHOICES[name]);
      Object.assign(now, CHOICES[name], again && { part: null, beside: null });
      if ("loads" in CHOICES[name]) now.again += 1;
      if (name === "star") now.reached = true;
    }
  }

  choose(name) {
    if (this.view === "bench") {
      if (name !== this.own) this.steady = this.mean = null;
      this.own = name;
    }
    this.now.board = name;
  }

  /** A button or a pull-up belongs to an input, so they turn the output off. */
  turn(name) {
    const { now } = this;
    now[name] = !now[name];
    if (name === "pull" || name === "press") now.enable = false;
    if (name === "press") now.found = true;
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(name, words) {
    this.now.copied = navigator.clipboard ? name : null;
    navigator.clipboard?.writeText(words).catch(() => {
      this.now.copied = null;
      this.page.refresh();
    });
  }

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right, plugged: true });
  }

  check(value) {
    const { page, own } = this;
    const uno = own === "uno";
    const judge = { "practice-0": judgeMask, "practice-2": judgeTime, [`build-${BUTTON}`]: judgeBit, [`build-${RACE}`]: judgeFaster, [`build-${STEADY}`]: judgeSteady(BOARDS[own].volts), [`build-${SHARE}`]: (volts) => judgeShare(volts, this.volts, uno) }[page.key];
    const kind = judge(value);
    const told = kind === "right" || kind === "own";
    if (told && page.key === `build-${STEADY}`) this.now.steady = this.steady = value;
    if (told && page.key === `build-${SHARE}`) this.now.mean = this.mean = value;
    Object.assign(this.now, { tried: true, told });
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "step") return false;
    if (name === "bit") return Boolean((now.bits >> LAMP) & 1);
    if (name in BOARDS) return now.board === name;
    if (name === "copy" || name === "plan") return now.copied === name;
    if (name === "plug") return now.plugged;
    if (name === "enable") return !now.enable;
    if (SWITCHES.includes(name)) return now[name];
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  guesses() {
    const known = FOUND[this.page.key];
    return Boolean(known) && !known(this.now);
  }

  get numbers() {
    const { now, page } = this;
    const { steps, nothing, noTable, unoNote } = page.words.names;
    const board = BOARDS[this.own];
    const program = page.part === "build" && COPIES[page.index];
    return { did: now.done ? steps[now.done - 1] : nothing, read: board.read, key: board.button, rounds: show(board.rounds), listing: program ? PROGRAMS[program](board).trimEnd() : "", steady: show(this.volts), beatsOf: this.own === "uno" ? "" : noTable, unoNote: this.own === "uno" ? unoNote : "" };
  }
}

play(Microcontroller, WORDS);
