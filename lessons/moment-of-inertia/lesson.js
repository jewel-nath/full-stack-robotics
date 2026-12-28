// Lesson 7 of mechanics: how hard something is to turn depends on where its mass sits, and the distance counts twice. So one folds an arm before it swings, and keeps batteries in the middle.

import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BAR, PLACES, ROBOT, WEIGHT, inertia, judgeHarder, judgeInertia, judgeTimes, judgeTorque, lifts, quarter, show, spins, swing } from "./inertia.js";
import { Race } from "./race.js";
import { Still } from "./still.js";
import { Dots, Gains, Out, Square, Twist, Two } from "./spin.js";
import { Lift, Reach, Spot, boxInertia } from "./swing.js";
import { WORDS } from "./words.js";

const OPENS = { motor: "off", turns: 2, out: 10, mass: 1, torque: 0.1, reach: 40, quick: 5, apart: 20, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "two", "learn-1": "dots", "learn-2": "twist", "learn-3": "out", "learn-4": "square", "learn-5": "gains", "learn-6": "race", "learn-7": "reach", "learn-8": "lift", "learn-9": "spot", "practice-0": "still", "practice-1": "still", "practice-2": "still", "practice-3": "reach" };
const MOTOR = ["on", "off", "back"];
const JUDGES = { "practice-0": judgeInertia, "practice-1": judgeTorque, "practice-2": judgeTimes };

class MomentOfInertia {
  static SLIDERS = {
    turns: { unit: "rad/s", from: 1, to: 6, step: 1 }, out: { unit: "cm", from: 10, to: 30, step: 5 }, mass: { unit: "kg", from: 1, to: 3, step: 1 }, torque: { unit: "N·m", from: 0.05, to: 0.4, step: 0.05 },
    reach: { unit: "cm", from: 10, to: 40, step: 5 }, quick: { unit: "rad/s²", from: 0, to: 20, step: 5 }, apart: { unit: "cm", from: 0, to: 20, step: 5 },
    first: { unit: "s", from: 5, to: 60, step: 0.5 }, second: { unit: "s", from: 10, to: 120, step: 0.5 },
  };
  now = { ...OPENS, first: 26, second: 50 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const kinds = { two: Two, twist: Twist, dots: Dots, out: Out, square: Square, gains: Gains, race: Race, reach: Reach, lift: Lift, spot: Spot, still: Still, bench: Bench };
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

  act = (name) => (this.now.motor = name);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { now, page: { key } } = this;
    const kind = key === "build-3" ? judgeHarder(value, now.first, now.second) : JUDGES[key](value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => MOTOR.includes(name) && this.now.motor === name;

  get numbers() {
    const { now } = this;
    const { turns, out, mass, torque, reach, quick, apart, first, second } = now;
    const far = out / 100;
    const cells = 2 * inertia(ROBOT.battery, apart / 100);
    return {
      turns, out, mass, torque, quick, apart, first, second, reach,
      slow: show(turns * 0.1), fast: show(turns * 0.2), metres: show(far), gains: show(BAR.gain * far), force: show(BAR.mass * BAR.gain * far), needs: show(BAR.mass * BAR.gain * far * far, 3),
      own: show(inertia(mass, far), 4), gain: show(spins(torque, 2 * inertia(WEIGHT, PLACES[1] / 100))), reachM: show(reach / 100), boxI: show(boxInertia(reach), 4), swings: show(swing(reach), 3),
      starts: show(lifts(quick).start), both: show(lifts(quick).all), apartM: show(apart / 100), cells: show(cells, 4), whole: show(quarter(apart).own, 4),
    };
  }
}

play(MomentOfInertia, WORDS);
