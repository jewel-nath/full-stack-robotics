// Lesson 23 of electronics: a motor without a commutator. A magnet follows the field of its coils, blindly in a stepper, told by a knob in a servo, and with a driver that asks where it is in a motor with three coils.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { FIELDS } from "./fields.js";
import { INSIDE } from "./inside.js";
import { AT_WORK } from "./jobs.js";
import { DRIVER, DRONE, LARGE, RATED, freeSpeed, judgeMean, judgeReach, judgeSteps, show, thousands } from "./motors.js";
import { WORDS } from "./words.js";

const OPENS = { way: 0, halves: 0, load: 1.8, jams: 0, homes: 0, rpm: 150, volts: DRIVER, pulse: 1.5, push: false, asks: 0, blocked: false, lead: 30, outside: false, throttle: 50, large: false, knows: "own", speed: 40, job: null, last: null, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  a: { way: 0 }, b: { way: 1 }, an: { way: 2 }, bn: { way: 3 }, low: { volts: RATED }, high: { volts: DRIVER }, inside: { outside: false }, outside: { outside: true }, tiny: { large: false }, large: { large: true },
  own: { knows: "own" }, hall: { knows: "hall" }, encoder: { knows: "encoder" }, axis: { job: "axis" }, wheel: { job: "wheel" }, joint: { job: "joint" }, drone: { job: "drone" }, grip: { job: "grip" },
};
const ADDS = { half: ["halves", 1], step: ["halves", 2], four: ["halves", 8], turn: ["halves", 400], jam: ["jams", 1], home: ["homes", 1], ask: ["asks", 1] }; // what one more press adds
const TURNS = { push: "push", block: "blocked" }; // what a press turns on and off
const LEADS = [0, 90, 180]; // degrees that the answers of the question on the lead stand for
const JOBS = 3; // so many jobs one has to look at, before the sentence to keep is shown

class Motors {
  static SLIDERS = {
    load: { unit: "kg·cm", from: 0, to: 3.4, step: 0.2 }, rpm: { unit: "rpm", from: 30, to: 750, step: 30 }, pulse: { unit: "ms", from: 1, to: 2, step: 0.1 }, lead: { unit: "°", from: 0, to: 180, step: 10 },
    throttle: { unit: "%", from: 0, to: 100, step: 5 }, speed: { unit: "%", from: 0, to: 100, step: 5 },
  };
  now = { ...OPENS };
  seen = new Set(); // the jobs that were looked at

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...FIELDS, ...INSIDE, ...AT_WORK }), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-11") now.knows = "hall";
    this.view = page.part === "build" ? "bench" : "scenes";
    pictures[this.view].open(this.view === "bench" ? page.index : key);
    if (this.view === "scenes") pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds, this.now);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    now.last = name;
    if (name in ADDS) now[ADDS[name][0]] += ADDS[name][1];
    else if (name in TURNS) now[TURNS[name]] = !now[TURNS[name]];
    else Object.assign(now, CHOICES[name]);
    if (now.job) this.seen.add(now.job);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "learn-8") this.now.lead = LEADS[n];
    if (this.page.key === "learn-4" && !this.now.jams) this.act("jam"); // so that one sees what the reply speaks of
  }

  check(value) {
    const kind = this.page.part === "practice" ? judgeSteps(value) : this.page.key === "build-3" ? judgeMean(value) : judgeReach(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    if (name in ADDS) return this.now.last === name; // the last thing that was done
    if (name in TURNS) return this.now[TURNS[name]];
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }
  guesses = () => this.page.key === "learn-12" && this.seen.size < JOBS;

  get numbers() {
    const { now } = this;
    const { why } = this.page.words.names;
    const { kv } = now.large ? LARGE : DRONE;
    const given = (DRONE.volts * now.throttle) / 100;
    return { ...now, kv: thousands(kv), given: show(given, 1), makes: thousands(Math.round(freeSpeed(kv, given))), why: why[now.job] ?? why.none };
  }
}

play(Motors, WORDS);
