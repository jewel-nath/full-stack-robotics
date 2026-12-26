// Lesson 3 of electronics: what power is, where the heat of a motor that stands still comes from, and how much of it a part can bear.

import { plain } from "../drawing/draw.js";
import { Mill } from "../drawing/water.js";
import { play } from "../player/player.js";
import { BATTERY, FREE_CURRENT, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { Bench, OHMS } from "./bench.js";
import { Faults } from "./faults.js";
import { LAMP, LARGE, PLUG, SMALL, STUCK, fate, heat, power, warmer } from "./heat.js";
import { Hold } from "./hold.js";
import { Home } from "./home.js";
import { Inside } from "./inside.js";
import { Limit, Shop } from "./limit.js";
import { Pair } from "./pair.js";
import { Power } from "./power.js";
import { WORDS } from "./words.js";

const VIEWS = {
  hold: ["learn-0", "learn-10"], home: ["learn-1"], mill: ["learn-2"], power: ["learn-3", "learn-5", "learn-6", "learn-7", "learn-8", "practice-0"], inside: ["learn-4"], limit: ["learn-9"],
  pair: ["practice-1"], shop: ["practice-2"], faults: ["practice-3", "practice-4"], bench: ["build-0", "build-1", "build-2", "build-3", "build-4"],
};
const START = { holding: false, fallen: false, grams: 100, high: 1, more: 1, told: false, thing: "lamp", sends: "low", blocked: true, amps: 0.5, ohms: 330, large: false, answered: false, guess: null, right: false };
const BEGIN = { // how things stand when a screen opens, where that is not as above
  "learn-8": { amps: 1 },
  "learn-10": { holding: true, grams: 30 },
  "practice-0": { amps: 1 },
};
const SOLVED = { // and how they stand when its question has been answered
  "learn-2": { high: 2, more: 2, told: true }, "learn-7": { amps: 1 },
  "practice-0": { amps: 0.5 }, "practice-1": { answered: true }, "practice-2": { answered: true },
  "practice-3": { guess: power(STUCK.volts, STUCK.amps), right: true }, "practice-4": { guess: heat(PLUG.amps, PLUG.ohms), right: true },
};
const THINGS = ["lamp", "coil"];
const SENDS = ["low", "much"];
const AMPS = { half: 0.5, one: 1, most: 1.5 };
const OHM = { r1000: 1000, r330: 330, r100: 100, r15: 15 };
const GRAMS = { g30: 30, g100: 100, g270: 270 };
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Heat {
  now = { ...START, mine: { free: null, held: null } }; // `mine` is what the learner has measured

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { hold: new Hold(words, this.now, () => this.letGo()), home: new Home(words, this.now), mill: new Mill(words.mill), power: new Power(words, this.now), inside: new Inside(words, this.now), limit: new Limit(words, this.now), pair: new Pair(words, this.now), shop: new Shop(words, this.now), faults: new Faults(words, this.now), bench: new Bench(words, this.now) };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, START, BEGIN[key], this.page.solved && SOLVED[key]);
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(view === "bench" ? this.page.index : key);
    this.page.show(view);
  }

  move(seconds) {
    const { page: { view, ticks }, pictures, now } = this;
    if (view === "mill") pictures.mill.update(now, seconds);
    else pictures[view].update(seconds, ticks);
  }

  /** The servo has become too hot. */
  letGo() {
    Object.assign(this.now, { holding: false, fallen: true });
    this.page.refresh();
  }

  // ---- what the learner does ----

  act(name) {
    const { now, pictures } = this;
    if (THINGS.includes(name)) now.thing = name;
    else if (SENDS.includes(name)) now.sends = name;
    else if (name in AMPS) now.amps = AMPS[name];
    else if (name in OHM) now.ohms = OHM[name];
    else if (name in GRAMS) {
      Object.assign(now, { grams: GRAMS[name], holding: true, fallen: false });
      pictures.hold.start();
    } else if (name === "iron" || name === "fan") pictures.home.start(name);
    else if (name === "high" || name === "more") now[name] = now[name] === 1 ? 2 : 1;
    else if (name === "large") now.large = !now.large;
    else if (name === "free") now.blocked = !now.blocked;
    else {
      Object.assign(now, { holding: !now.holding && !(name === "rest" && now.fallen), fallen: false }); // an arm that fell rests already
      if (name === "hold" && now.holding) pictures.hold.start();
    }
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, pictures } = this;
    if (THINGS.includes(name)) return now.thing === name;
    if (SENDS.includes(name)) return now.sends === name;
    if (name in AMPS) return now.amps === AMPS[name];
    if (name in OHM) return now.ohms === OHM[name];
    if (name in GRAMS) return now.grams === GRAMS[name];
    if (name === "iron" || name === "fan") return pictures.home.thing === name;
    if (name === "high" || name === "more") return now[name] === 2;
    return { hold: now.holding, rest: !now.holding, large: now.large, free: !now.blocked }[name];
  }

  get numbers() {
    const { now, page: { key, words } } = this;
    const amps = { "learn-3": { lamp: LAMP, coil: BATTERY / MOTOR_OHMS }[now.thing], "learn-8": now.amps, "learn-9": BATTERY / now.ohms }[key];
    const watts = key === "learn-8" ? heat(amps, MOTOR_OHMS) : amps && power(BATTERY, amps);
    const free = now.mine.free ?? FREE_CURRENT;
    const held = now.mine.held && power(BATTERY, now.mine.held);
    const fold = held && Math.round(held / power(BATTERY, BATTERY / OHMS) / 10) * 10; // "about 80 times": a finer number would only be a rounding
    return {
      volts: BATTERY, ohms: now.ohms, amps: amps && plain(amps), watts: amps && plain(watts), letGo: now.fallen ? words.letGo : "", fate: key === "learn-9" ? this.fate(watts) : "",
      free, freeWatts: plain(power(BATTERY, free)), times: held ? words.times.replace("{watts}", plain(held)).replace("{n}", fold) : "",
    };
  }

  /** What becomes of the resistor, in words. */
  fate(watts) {
    const { now: { large }, page: { words: { fates } } } = this;
    const one = fate(watts, large ? LARGE : SMALL);
    return (large && one !== "hot" ? fates.small : fates[one]).replace("{n}", Math.round(warmer(watts)));
  }

  /** The picture shows what happens, whatever was guessed. */
  answer() {
    Object.assign(this.now, SOLVED[this.page.key]);
  }

  check(value) {
    return { "practice-3": () => this.checkStuck(value), "practice-4": () => this.checkPlug(value), "build-3": () => this.checkFree(value), "build-4": () => this.checkHeld(value) }[this.page.key]();
  }

  /** What was written stands in the picture when it is right. */
  show(value, right) {
    Object.assign(this.now, { guess: value, right });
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
    const amps = Math.abs(value); // a − means only that the probes are the other way round
    if (!amps) return "none";
    if (amps > 0.45) return amps > 20 ? "milli" : "high";
    this.now.mine.free = amps;
    return "right";
  }

  checkHeld(value) {
    const amps = Math.abs(value);
    if (amps < 0.6) return "low";
    if (amps > 3) return amps > 20 ? "milli" : "high";
    this.now.mine.held = amps;
    return "right";
  }
}

play(Heat, WORDS);
