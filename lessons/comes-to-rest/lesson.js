// Lesson 10 of mathematics and physics: tea that cools and a robot that gets up to speed run along the same line, because each gives away the same share of what is left.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { CUP, MEASURED, RISES, TEA, falls, inSteps, judgeCup, judgeMotor, judgeTea, lag, left, show, teaAt } from "./rest.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { time: 0, flip: false, tau: 0.2, steps: 2, taus: 1, which: "motor", share: 10, find: 1, told: false, tried: false, picked: null };
const CHOICES = { tea: { flip: false }, robot: { flip: true }, motor: { which: "motor" }, winding: { which: "winding" }, cooling: { which: "tea" } }; // what a word sets
const SHARES = [10, 2, 50, 10]; // %: what each answer of the last question of Practice does to the smoothing

class ComesToRest {
  static SLIDERS = {
    time: { unit: "minutes", from: 0, to: 60, step: 5 }, tau: { unit: "s", from: 0.1, to: 0.4, step: 0.05 }, steps: { unit: "", from: 1, to: 50, step: 1 }, taus: { unit: "τ", from: 0, to: 5, step: 0.5 }, share: { unit: "%", from: 5, to: 50, step: 5 }, find: { unit: "s", from: 0, to: 2, step: 0.1 },
    room: { unit: "°C", from: 10, to: 40, step: 1 }, start: { unit: "°C", from: 45, to: 95, step: 1 }, ten: { unit: "°C", from: 30, to: 90, step: 1 },
  };
  now = { ...OPENS, room: CUP.room, start: CUP.start, ten: CUP.ten };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, told, which }) => `${tried}${told}${which}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "practice-3") now.share = picked === null ? 5 : SHARES[picked + 1];
    this.view = own ? "bench" : "scenes";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "practice-3") this.now.share = SHARES[n + 1];
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeTea(value) : key === "practice-2" ? judgeMotor(value) : judgeCup(value, this.now);
    this.now.told = kind === "right";
    return kind;
  }

  guesses = () => this.page.key === "learn-9" && Math.abs(this.now.find - MEASURED.tau) > 0.01;

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { time, tau, steps, taus, share, find, room, start, ten } = now;
    const over = teaAt(time) - TEA.room;
    return {
      ...now, is: show(teaAt(time)), over: show(over), falls: show(falls(time)), part: show(100 / steps, 1), rest: show(100 * inSteps(steps)), leaves: show(100 * left(taus, 1), taus > 3 ? 1 : 0), arrives: show(100 * (1 - left(taus, 1)), taus > 3 ? 1 : 0),
      part2: show(share / 100, 2), late: show(lag(share / 100), 2), reads: show(1 - left(find, MEASURED.tau), 2), percent: show(100 * (1 - left(find, MEASURED.tau)), 0), five: show(5 * tau, 2), rises: show(RISES), gap: start - room, tenth: ten - room, ratio: show((ten - room) / Math.max(1, start - room), 2),
    };
  }
}

play(ComesToRest, WORDS);
