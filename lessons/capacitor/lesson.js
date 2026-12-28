// Lesson 8 of electronics: what a capacitor holds, how it fills and empties through a resistor, and how it keeps a brain awake while a motor starts.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Circuit } from "./circuit.js";
import { BURST, energy, judgeOwn, judgeServo, judgeTau, judgeTen, needs, show, sinks, tau } from "./fill.js";
import { Kinds } from "./kinds.js";
import { SCENES } from "./scenes.js";
import { SLOW } from "./table.js";
import { Tank } from "./tank.js";
import { WORDS } from "./words.js";

const OPENS = { mode: "fill", bare: false, micro: 1000, height: 5, kilo: 1, store: 500, kind: "round", secs: 10, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "circuit", "learn-1": "circuit", "learn-2": "tank", "learn-3": "tank", "learn-5": "circuit", "learn-8": "circuit", "learn-9": "kinds", "practice-1": "circuit", "practice-3": "kinds" }; // all others are lines on paper
const CHOICES = { fill: { mode: "fill" }, empty: { mode: "empty" }, off: { mode: "off" }, with: { bare: false }, bare: { bare: true }, round: { kind: "round" }, small: { kind: "small" }, wrong: { kind: "wrong" } }; // what a word sets

class Capacitor {
  static SLIDERS = {
    micro: { unit: "µF", from: 100, to: 1000, step: 100 }, height: { unit: "V", from: 1, to: 6, step: 1 }, kilo: { unit: "kΩ", from: 1, to: 10, step: 1 }, store: { unit: "µF", from: 500, to: 4000, step: 100 }, secs: { unit: "s", from: 5, to: 16, step: 0.5 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { circuit: new Circuit(words, this.now), tank: new Tank(words, this.now), scenes: new Scenes(words, this.now, SCENES, ({ told, mode }) => `${told}${mode}`), kinds: new Kinds(words, this.now), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-8") now.mode = "off";
    this.view = own ? "bench" : VIEWS[key] ?? "scenes";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.view === "circuit") this.pictures.circuit.now.time = 0;
  }

  check(value) {
    const { key, index, part } = this.page;
    const kind = part === "build" ? (index === SLOW ? judgeTen(value) : judgeOwn(value, this.now.secs)) : key === "practice-0" ? judgeTau(value) : judgeServo(value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses = () => this.page.key === "learn-7" && this.now.store < needs(BURST.amps, BURST.long, BURST.volts - BURST.least) * 1e6;

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { micro, height, kilo, store } = now;
    const long = tau(kilo * 1000, micro * 1e-6);
    const drop = sinks(BURST.amps, BURST.long, store * 1e-6);
    return { ...now, holds: show(micro * height * 1e-3), farads: show(micro * 1e-6, 4), long: show(long, 2), five: show(5 * long, 1), drop: show(drop, 2), stays: show(BURST.volts - drop, 2), joule: show(energy(1000e-6, 6), 3) };
  }
}

play(Capacitor, WORDS);
