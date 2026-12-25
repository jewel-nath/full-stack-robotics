// Lesson 2 of electronics: what power is, where the heat of a motor that stands still comes from, and how much of it a part can bear.

import { plain } from "../drawing/draw.js";
import { play } from "../player/player.js";
import { BATTERY, FREE_CURRENT, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { Bench, OHMS } from "./bench.js";
import { Faults } from "./faults.js";
import { LAMP, LARGE, PLUG, SMALL, STRETCHED, STUCK, fate, heat, power } from "./heat.js";
import { Hold } from "./hold.js";
import { Limit } from "./limit.js";
import { Pair } from "./pair.js";
import { Power } from "./power.js";
import { WORDS } from "./words.js";

const VIEWS = {
  hold: ["learn-0", "learn-5"], power: ["learn-1", "learn-2", "learn-3", "practice-0"], limit: ["learn-4"],
  pair: ["practice-1"], faults: ["practice-2", "practice-3"], bench: ["build-0", "build-1", "build-2", "build-3"],
};
const START = { holding: false, fallen: false, load: STRETCHED, thing: "lamp", blocked: false, amps: 0.5, ohms: 330, large: false, answered: false, guess: null, right: false };
const BEGIN = { // how things stand when a screen opens, where that is not as above
  "learn-5": { holding: true, load: 1 },
  "practice-0": { amps: 1 },
};
const SOLVED = { // and how they stand when its question has been answered rightly before
  "practice-0": { amps: 0.5 }, "practice-1": { answered: true },
  "practice-2": { guess: power(STUCK.volts, STUCK.amps), right: true }, "practice-3": { guess: heat(PLUG.amps, PLUG.ohms), right: true },
};
const THINGS = ["lamp", "motor", "coil"];
const AMPS = { half: 0.5, one: 1, most: 1.5 };
const OHM = { r1000: 1000, r330: 330, r100: 100, r15: 15 };
const LOADS = { rated: 1, box: STRETCHED, double: 2 }; // shares of the rated torque
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Heat {
  now = { ...START, mine: { free: null, held: null } }; // `mine` is what the learner has measured

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { hold: new Hold(words, this.now, () => this.letGo()), power: new Power(words, this.now), limit: new Limit(words, this.now), pair: new Pair(words, this.now), faults: new Faults(words, this.now), bench: new Bench(words, this.now) };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, START, BEGIN[key], this.page.solved && SOLVED[key]);
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(view === "bench" ? this.page.index : key);
    this.page.show(view);
  }

  move(seconds) {
    this.pictures[this.page.view].update(seconds);
  }

  /** The servo has become too hot. */
  letGo() {
    Object.assign(this.now, { holding: false, fallen: true });
    this.page.refresh();
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (THINGS.includes(name)) now.thing = name;
    else if (name in AMPS) now.amps = AMPS[name];
    else if (name in OHM) now.ohms = OHM[name];
    else if (name in LOADS) Object.assign(now, { load: LOADS[name], holding: true, fallen: false });
    else if (name === "block") now.blocked = !now.blocked;
    else if (name === "large") now.large = !now.large;
    else Object.assign(now, { holding: !now.holding, fallen: false }); // "hold" and "rest"
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (THINGS.includes(name)) return now.thing === name;
    if (name in AMPS) return now.amps === AMPS[name];
    if (name in OHM) return now.ohms === OHM[name];
    if (name in LOADS) return now.holding && now.load === LOADS[name];
    return { hold: now.holding, rest: !now.holding, block: now.blocked, large: now.large }[name];
  }

  get numbers() {
    const { now, page: { key, words } } = this;
    const amps = { "learn-1": { lamp: LAMP, motor: FREE_CURRENT, coil: BATTERY / MOTOR_OHMS }[now.thing], "learn-3": now.amps, "learn-4": BATTERY / now.ohms }[key];
    const watts = key === "learn-3" ? heat(amps, MOTOR_OHMS) : amps && power(BATTERY, amps);
    const free = now.mine.free ?? FREE_CURRENT;
    const held = now.mine.held && power(BATTERY, now.mine.held);
    return {
      volts: BATTERY, amps, watts: amps && plain(watts), letGo: now.fallen ? words.letGo : "", blocked: now.blocked ? words.blocked : "",
      fate: key === "learn-4" ? words.fates[fate(watts, now.large ? LARGE : SMALL)] : "", free, freeWatts: plain(power(BATTERY, free)),
      times: held ? words.times.replace("{watts}", plain(held)).replace("{n}", Math.round(held / power(BATTERY, BATTERY / OHMS))) : "",
    };
  }

  /** The picture shows what happens, whatever was guessed: half the current, or two resistors that get warm. */
  answer() {
    Object.assign(this.now, SOLVED[this.page.key]);
  }

  check(value) {
    return { "practice-2": () => this.checkStuck(value), "practice-3": () => this.checkPlug(value), "build-2": () => this.checkFree(value), "build-3": () => this.checkHeld(value) }[this.page.key]();
  }

  /** What was written stands in the picture. */
  show(value, right) {
    Object.assign(this.now, { guess: Math.max(0, value), right });
    return right;
  }

  /** 12 V and 3 A: how many watts? */
  checkStuck(value) {
    const { volts, amps } = STUCK;
    if (this.show(value, near(value, power(volts, amps)))) return "right";
    if (near(value, volts / amps) || near(value, amps / volts)) return "divided";
    return [volts * amps ** 2, amps ** 2, volts ** 2, volts ** 2 * amps].some((one) => near(value, one)) ? "squared" : "wrong";
  }

  /** 10 A through 0.1 Ω: how many watts? */
  checkPlug(value) {
    const { volts, ohms, amps } = PLUG;
    if (this.show(value, near(value, heat(amps, ohms)))) return "right";
    if (near(value, amps * ohms)) return "volts";
    if (near(value, volts * amps)) return "robot";
    if (near(value, amps ** 2)) return "half";
    return near(value, amps * ohms ** 2) ? "ohms" : "wrong";
  }

  /** What the learner's own meter says with the wheel turning, and with the wheel held. Only a likely number is kept. */
  checkFree(value) {
    if (value <= 0) return "none";
    if (value > 0.45) return value > 20 ? "milli" : "high";
    this.now.mine.free = value;
    return "right";
  }

  checkHeld(value) {
    this.now.blocked = true;
    if (value < 0.6) return "low";
    if (value > 3) return value > 20 ? "milli" : "high";
    this.now.mine.held = value;
    return "right";
  }
}

play(Heat, WORDS);
