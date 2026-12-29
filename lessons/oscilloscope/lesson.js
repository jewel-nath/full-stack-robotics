// Lesson 11 of electronics: an oscilloscope that can be worked, its trigger, what its clip must not touch, and when a logic analyzer is the better tool.

import { Scenes } from "../drawing/papers.js";
import { lasts } from "../drawing/scope.js";
import { play } from "../player/player.js";
import { hear } from "../waves-and-frequency/hear.js";
import { Bench } from "./bench.js";
import { Desk } from "./desk.js";
import { Ear } from "./ear.js";
import { SCENES } from "./scenes.js";
import { SENSOR, TONE, judgeKnobs, judgeOften, judgeWaves, perSecond } from "./signals.js";
import { WORDS } from "./words.js";

const VOLTS = [0.2, 0.5, 1, 2, 5]; // the places of the knobs
const TIMES = [0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02];
const LOUD = [0.02, 0.05, 0.1, 0.2, 0.5]; // of the loudest that a microphone gives
const TOP = 7.5; // squares: further from 0 V no level can be set

const OPENS = { volts: 1, seconds: 0.001, level: 1.5, rising: true, single: false, zero: 1, lit: "", bare: false, tip: "plus", clip: "none", border: 2, eight: false, fault: "flat", touched: false, told: false, picked: null };
const SOUND = { volts: 0.2, level: 0.1, zero: 4 };
const SETS = { // how the scope stands when a screen opens, where that is not OPENS
  "learn-0": { volts: 0.5, seconds: 0.0005, level: 3, rising: false, single: true, bare: true },
  "learn-1": { seconds: 0.5, bare: true },
  "learn-2": { volts: 5, lit: "volts", bare: true },
  "learn-3": { lit: "time", bare: true },
  "learn-4": { level: 5, lit: "level" },
  "learn-5": { level: 3, lit: "edge" },
  "learn-6": { volts: 0.5, seconds: 0.0005, level: 3, rising: false, lit: "single" },
  "practice-0": { seconds: 0.0005 },
  "practice-1": { volts: 5, seconds: 0.02, level: 10 },
  "build-1": { ...SOUND, seconds: 0.002 }, "build-2": { ...SOUND }, "build-3": { ...SOUND, seconds: 0.005, single: true }, "build-4": { ...SOUND, seconds: 0.005, single: true },
};
const CHOICES = { // what a word sets
  five: { volts: 5 }, two: { volts: 2 }, one: { volts: 1 }, half: { volts: 0.5 }, fifth: { volts: 0.2 },
  brief: { seconds: 0.0002 }, ms1: { seconds: 0.001 }, ms2: { seconds: 0.002 }, ms20: { seconds: 0.02 },
  plus: { tip: "plus" }, cap: { tip: "cap" }, ground: { tip: "ground" }, up: { rising: true }, down: { rising: false }, auto: { single: false }, single: { single: true },
  both: { clip: "two" }, flat: { fault: "flat" }, restart: { fault: "restart" }, silent: { fault: "silent" },
};
const TONE_LASTS = 4; // s
const LEVELS = [5, 1.5, -0.5]; // V: the three answers of Learn 5

class Oscilloscope {
  static SLIDERS = { level: { unit: "V", from: 0.5, to: 5.5, step: 0.5 }, border: { unit: "V", from: 0.5, to: 3.5, step: 0.1 } };
  now = { ...OPENS };
  ear = new Ear();
  sounds = 0; // s that the tone still goes on

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { desk: new Desk(words, this.now, this.turn), scenes: new Scenes(words, this.now, SCENES), bench: new Bench(words, this.now, this.ear, this.turn) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    this.ear.close(); // the microphone is let go with every screen that is left
    Object.assign(now, OPENS, SETS[key], { picked, told: page.solved });
    if (key === "learn-4" && picked !== null) now.level = LEVELS[picked];
    if (key === "learn-7" && picked !== null) now.clip = "plus";
    this.look(key);
  }

  /** Shows the picture that belongs to a screen. The first one changes with its answer. */
  look(key) {
    const { page, now } = this;
    this.view = page.part === "build" ? "bench" : SCENES[key] && !(key === "learn-0" && now.picked !== null) ? "scenes" : "desk";
    this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    const { scope } = this.pictures[this.view];
    const before = scope?.sweep.state;
    this.pictures[this.view].update(seconds);
    const ends = this.sounds > 0 && this.sounds <= seconds;
    this.sounds = Math.max(0, this.sounds - seconds);
    if (ends || (scope && scope.sweep.state !== before)) this.page.refresh(); // what the scope has caught is told beside it
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "listen") return this.listen();
    if (name === "stop") return this.ear.close();
    if (name === "eight") return (this.now.eight = !this.now.eight);
    if (name === "tone") {
      this.sounds = TONE_LASTS;
      return hear(TONE, TONE_LASTS);
    }
    Object.assign(this.now, CHOICES[name]);
    if (name === "single" || name === "auto") this.pictures[this.view].arm();
  }

  async listen() {
    await this.ear.open();
    this.page.refresh();
  }

  /** A knob or a button of the scope in the picture. */
  turn = (name, way) => {
    const { now, page } = this;
    const next = (all, value) => all[Math.max(0, Math.min(all.length - 1, all.indexOf(value) + way))];
    now.touched = true;
    if (name === "volts") {
      const all = now.zero > 1 ? LOUD : VOLTS;
      now.volts = next(all, now.volts);
      now.level = Math.min(now.level, this.highest);
    } else if (name === "time") now.seconds = now.seconds > 0.1 ? now.seconds : next(TIMES, now.seconds);
    else if (name === "level") now.level = Number(Math.max(-now.zero * now.volts, Math.min(this.highest, now.level + (way * now.volts) / 2)).toFixed(3));
    else if (name === "edge") now.rising = !now.rising;
    else {
      now.single = name === "single";
      this.pictures[this.view].arm();
    }
    page.refresh();
  };

  /** The highest level that still stands on the screen. */
  get highest() {
    return (TOP - this.now.zero) * this.now.volts;
  }

  set = (name, value) => (this.now[name] = value);

  answer(n) {
    const { page, now } = this;
    Object.assign(now, { picked: n, told: n === page.own.right });
    if (page.key === "learn-0") this.look(page.key);
    if (page.key === "learn-4") now.level = LEVELS[n];
    if (page.key === "learn-7") now.clip = "plus"; // the picture shows what happens, whatever was guessed
    if (page.key === "build-3") this.pictures.bench.arm();
  }

  check(value) {
    const kind = this.page.part === "build" ? judgeWaves(value) : judgeOften(value);
    this.now.told = kind === "right";
    return kind;
  }

  /** What is still wrong with the knobs of Practice 2. It says nothing before one of them was touched. */
  state() {
    const { now, pictures } = this;
    return now.touched ? judgeKnobs(now, pictures.desk.scope.sweep.state, now.zero) : "start";
  }

  guesses = () => this.page.key === "learn-6" && this.pictures.desk.scope.sweep.state !== "stopped";

  // ---- what the page asks ----

  isOn(name) {
    if (name === "listen") return ["asking", "on"].includes(this.ear.state);
    if (name === "stop") return !["asking", "on"].includes(this.ear.state);
    if (name === "tone") return this.sounds > 0;
    if (name === "eight") return this.now.eight;
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { now, ear, page } = this;
    const few = (value) => String(Number(value.toPrecision(3)));
    return { ...now, each: String(now.volts), tall: few(SENSOR.volts / now.volts), wide: few(SENSOR.every / now.seconds), square: lasts(now.seconds), often: String(perSecond(SENSOR.every)), ear: page.words.names.ear[ear.state] };
  }
}

play(Oscilloscope, WORDS);
