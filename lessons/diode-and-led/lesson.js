// Lesson 12 of electronics: a diode lets current through one way only and takes a step of volts for it, and so a resistor has to decide an LED's current.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { FRESH, FULL, LEDS, SAVER, USED, choose, judgeBack, judgeBlue, judgeLed, judgeRest, judgeThird, mA, settle, show } from "./diode.js";
import { LINES } from "./lines.js";
import { LOOPS } from "./loops.js";
import { WORDS } from "./words.js";

const OPENS = { turned: false, guard: false, reversed: false, water: false, push: 0, beside: false, cells: 4, colour: "all", ohms: SAVER, battery: FULL, want: 15, scale: "even", read: null, amps: 0.5, which: "rect", tried: false, told: false, picked: null };
const SWITCHES = { turn: "turned", guard: "guard", back: "reversed", water: "water", compare: "beside" }; // what a word turns on and off
const CHOICES = { // what a word sets
  four: { cells: 4 }, one: { cells: 1 }, red: { colour: "red" }, green: { colour: "green" }, blue: { colour: "blue" },
  used: { battery: 4 * USED }, six: { battery: FULL }, fresh: { battery: 4 * FRESH },
  even: { scale: "even", read: null }, tens: { scale: "tens" }, m2: { scale: "tens", read: 2 }, m5: { scale: "tens", read: 5 }, m20: { scale: "tens", read: 20 }, m50: { scale: "tens", read: 50 },
  rect: { which: "rect" }, schottky: { which: "schottky" },
};
const JUDGES = [null, judgeRest, judgeBack, judgeLed, judgeThird]; // of Build, step by step

class Diode {
  static SLIDERS = {
    push: { unit: "V", from: 0, to: 0.65, step: 0.05 }, ohms: { unit: "Ω", from: 150, to: 1000, step: 10 }, want: { unit: "mA", from: 5, to: 20, step: 1 }, amps: { unit: "A", from: 0.1, to: 1, step: 0.1 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...LOOPS, ...LINES }), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-7") now.colour = "red";
    const building = page.part === "build";
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in SWITCHES) now[SWITCHES[name]] = !now[SWITCHES[name]];
    else Object.assign(now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? JUDGES[index](value) : judgeBlue(value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses = () => this.page.key === "learn-3" && this.now.push < 0.6;

  // ---- what the page asks ----

  isOn = (name) => (name in SWITCHES ? this.now[SWITCHES[name]] : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));

  get numbers() {
    const { now } = this;
    const { push, ohms, battery, want, colour } = now;
    const { milli, each: [own], rest } = settle(battery, ohms, "red");
    const { step } = LEDS[colour] ?? LEDS.red;
    const { left, exact, sold, real } = choose(FULL, step, want);
    return {
      ...now, push: show(push), milli: mA(milli), own: show(own, 1), rest: show(rest, 1),
      step: show(step), left: show(left), wantAmps: show(want / 1000, 3), exact: show(exact, 0), sold, real: mA(real),
    };
  }
}

play(Diode, WORDS);
