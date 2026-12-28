// Lesson 8 of mechanics: what a force does along a way is energy, and how quickly it does it is power. From that follow the watts that a ramp takes, and how much more the battery has to give.

import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Brake, Winch, Work } from "./crates.js";
import { MOTOR, chain, judgeLift, judgeOwn, judgePower, lifting, own, pushing, ramp, show, stopping, work } from "./energy.js";
import { Chain, Hold, Valley } from "./forms.js";
import { Climb, Ways } from "./ramps.js";
import { Mountain, Trade } from "./reach.js";
import { WORDS } from "./words.js";

const OPENS = { pull: 4, way: 3, slope: 30, fast: 1, rubs: false, secs: 4, speed: 0.5, wheels: 2, pace: 0.5, used: "all", told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "ways", "learn-1": "work", "learn-2": "climb", "learn-3": "brake", "learn-4": "valley", "learn-5": "winch", "learn-6": "climb", "learn-7": "chain", "learn-8": "trade", "learn-9": "mountain", "practice-0": "winch", "practice-1": "climb", "practice-2": "climb", "practice-3": "hold" };
const CHOICES = { free: { rubs: false }, rubs: { rubs: true }, all: { used: "all" }, half: { used: "half" } }; // what a word sets
const JUDGES = { "practice-0": judgeLift, "practice-1": judgePower };

class EnergyAndPower {
  static SLIDERS = {
    pull: { unit: "N", from: 1, to: 8, step: 1 }, way: { unit: "m", from: 1, to: 6, step: 1 }, slope: { unit: "°", from: 10, to: 45, step: 5 }, fast: { unit: "m/s", from: 1, to: 3, step: 0.5 }, secs: { unit: "s", from: 1, to: 10, step: 1 },
    speed: { unit: "m/s", from: 0.25, to: 2, step: 0.25 }, wheels: { unit: "W", from: 1, to: 5, step: 1 }, pace: { unit: "m/s", from: 0.25, to: 2, step: 0.25 },
    mass: { unit: "kg", from: 1, to: 130, step: 1 }, high: { unit: "m", from: 1, to: 15, step: 0.1 }, quick: { unit: "s", from: 2, to: 60, step: 0.5 }, slow: { unit: "s", from: 2, to: 120, step: 0.5 },
  };
  now = { ...OPENS, mass: 60, high: 3, quick: 6, slow: 12 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const kinds = { ways: Ways, work: Work, climb: Climb, brake: Brake, valley: Valley, winch: Winch, chain: Chain, trade: Trade, mountain: Mountain, hold: Hold, bench: Bench };
    this.pictures = Object.fromEntries(Object.entries(kinds).map(([name, Kind]) => [name, new Kind(words, this.now)]));
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key];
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
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "build-1" ? judgeOwn(value, now.mass, now.high, now.quick) : key === "build-3" ? judgeOwn(value, now.mass, now.high, now.slow) : JUDGES[key](value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { pull, way, slope, fast, secs, speed, wheels, pace, mass, high, quick, slow } = now;
    const { back, long } = ramp(slope);
    const { shaft, battery } = chain(wheels);
    const stop = stopping(fast);
    return {
      pull, way, slope, fast, secs, speed, wheels, pace, mass, high, quick, slow, work: work(pull, way), back: show(back, 1), long: show(long, 1), stop: show(stop.way, 3), held: show(stop.energy),
      watts: show(lifting(secs), 1), climb: show(pushing(Number(back.toFixed(1)), speed), 1), shaft: show(shaft, 1), battery: show(battery, 1), lost: show(battery - wheels, 1), strong: show(MOTOR.watts / pace, 1),
      best: show(own(mass, high, quick), 0), joules: show(own(mass, high, 1), 0),
    };
  }
}

play(EnergyAndPower, WORDS);
