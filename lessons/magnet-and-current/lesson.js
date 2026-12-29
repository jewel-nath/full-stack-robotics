// Lesson 12 of mathematics and physics: a magnet pushes a wire in which a current flows. So a motor turns, and turned by hand it makes a voltage.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { HAND, WIRES, grams, judgePush, moved, plain, push } from "./magnet.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { way: 1, pole: "N", needle: 40, tesla: 0.1, amps: 2, long: 10, start: 0, angle: 0, round: 0, look: "wires", flipped: false, speed: 2, many: false, use: "motor", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { wires: { look: "wires" }, poles: { look: "poles" }, one: { many: false }, many: { many: true }, motor: { use: "motor" }, generator: { use: "generator" } }; // what a word sets
const SWITCHES = { cell: ["way", -1, 1], over: ["pole", "S", "N"], flip: ["flipped", true, false] }; // what a word turns on and off

class Magnet {
  static SLIDERS = {
    needle: { unit: "°", from: 0, to: 360, step: 10 }, tesla: { unit: "T", from: 0.1, to: 0.3, step: 0.1 }, amps: { unit: "A", from: 1, to: 4, step: 1 }, long: { unit: "cm", from: 5, to: 20, step: 5 },
    start: { unit: "°", from: 0, to: 80, step: 10 }, angle: { unit: "°", from: 0, to: 160, step: 10 }, round: { unit: "°", from: 0, to: 360, step: 10 }, speed: { unit: "m/s", from: 1, to: 5, step: 1 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    this.pictures = { scenes: new Scenes(page.words, this.now, SCENES), bench: new Bench(page.words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks.size });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in CHOICES) return Object.assign(now, CHOICES[name]);
    const [what, on, off] = SWITCHES[name];
    now[what] = now[what] === on ? off : on;
  }
  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    const { now, page: { key, own } } = this;
    Object.assign(now, { tried: true, picked: n, told: n === own.right });
    if (key === "learn-2") Object.assign(now, { way: -1, pole: "S" }); // the picture shows what happens with both
    if (key === "build-2" && n < 2) return { text: own.replies[n], right: true }; // either way tells which end of the magnet it is
  }

  check(value) {
    const kind = judgePush(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in CHOICES) return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
    const [what, on] = SWITCHES[name];
    return now[what] === on;
  }

  get numbers() {
    const { now } = this;
    const metres = now.long / 100;
    const newtons = push(now.tesla, now.amps, metres);
    const volts = moved(HAND.tesla, HAND.metres, now.speed);
    return { ...now, metres: plain(metres), newtons: plain(newtons), grams: plain(grams(newtons)), volts: plain(volts), milli: String(Math.round(volts * 1000)), sum: plain(volts * WIRES) };
  }
}

play(Magnet, WORDS);
