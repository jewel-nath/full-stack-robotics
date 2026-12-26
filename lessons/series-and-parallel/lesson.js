// Lesson 4 of electronics: one thing after the other or side by side, what is shared in the one way and in the other, and which way a robot needs where.

import { Pipes } from "../drawing/water.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BEADS, DRIVES, FULL, LARGE, OHMS, SPARE, series, two } from "./circuit.js";
import { Crooked } from "./crooked.js";
import { Insides, SCENES as INSIDES } from "./insides.js";
import { Joined, SCENES } from "./joined.js";
import { Robots } from "./robots.js";
import { WHOLE } from "./table.js";
import { WORDS } from "./words.js";

const SECOND = { r200: 200, r400: 400, r600: 600 }; // Ω: what a word puts in the place of the second one
const OUT = { fuse: "fuse", switch: "switch", light: 1, motor: 2 }; // what a word takes out of the robot, or cuts there
const STOPS = ["fuse", "switch"]; // cut one of these, and everything stands still. So the others are all in then, and the other way round
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Joining {
  static SLIDERS = Object.fromEntries(["first", "second"].map((name) => [name, { unit: "Ω", from: 100, to: 600, step: 100 }]));
  state = { ohms: [...OHMS], out: false, swapped: false, told: false };
  instead = null; // "water" while that picture stands in the place of the other
  mine = FULL; // V: what the learner's own battery gives

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.robots = new Robots(words.robots);
    this.joined = new Joined(this.state);
    this.water = new Pipes(words.water);
    this.insides = new Insides(words.names, (what) => this.take(what));
    this.crooked = new Crooked();
    this.bench = new Bench(words);
    page.add(this.robots.node, "robots");
    page.add(this.joined.node, "joined");
    page.add(this.water.node, "water");
    page.add(this.insides.node, "insides");
    page.add(this.crooked.node, "crooked");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, state } = this;
    this.instead = null;
    this.picked = page.replies[key]?.picked ?? null;
    Object.assign(state, { ohms: key === "practice-1" ? [SPARE, SPARE, SPARE] : [...OHMS], swapped: false, told: page.solved, out: key === "learn-6" && this.picked === null });
    if (key === "learn-0") this.robots.open(this.picked !== null);
    if (key in SCENES) this.joined.open(key);
    if (key in INSIDES) {
      this.insides.open(key);
      this.insides.told = page.solved;
      if (key === "practice-3" && this.picked !== null) this.insides.put(this.picked);
    }
    if (page.part === "build") this.bench.open(page.index);
    page.show(page.part === "build" ? "bench" : key === "learn-0" ? "robots" : key === "practice-0" ? "crooked" : key in INSIDES ? "insides" : "joined");
  }

  move(seconds) {
    if (this.page.view === "bench") return this.bench.update(this.page.ticks, this.mine, seconds);
    if (this.page.view !== "water") return this[this.page.view].update(seconds, this.picked);
    const { amps, parts } = this.joined.goal;
    return this.water.update(parts, amps * BEADS * seconds);
  }

  /** Shows the same as water, with both in it, or the resistors again. */
  turn() {
    this.instead = this.instead ? null : "water";
    if (this.instead) {
      this.water.open(this.joined.scene.joined);
      this.state.out = false;
    }
    this.page.show(this.instead ?? "joined");
  }

  // ---- what the learner does ----

  /** Takes something out of the robot, or puts it back. */
  take(what) {
    if (this.page.key !== "learn-8") return;
    const { out } = this.insides;
    if (!out.delete(what)) {
      for (const one of [...out]) if (STOPS.includes(one) || STOPS.includes(what)) out.delete(one);
      out.add(what);
    }
    this.page.refresh();
  }

  act(name) {
    const { state } = this;
    if (name === "water") this.turn();
    else if (name === "out") {
      state.out = !state.out;
      if (this.instead) this.turn(); // one sees it in the circuit
    }
    else if (name === "swap") state.swapped = !state.swapped;
    else if (name in SECOND) state.ohms[1] = SECOND[name];
    else if (name in OUT) this.take(OUT[name]);
  }

  set(name, value) {
    this.state.ohms[name === "first" ? 0 : 1] = value;
  }

  answer(n) {
    const { key } = this.page;
    this.picked = n;
    if (key === "learn-0") this.robots.open(true);
    if (key === "learn-6") this.state.out = false;
    if (key === "practice-3") this.insides.put(n);
  }

  check(value) {
    const { key } = this.page;
    if (key === "practice-1") return this.told(near(value, 3 * SPARE), near(value, SPARE) ? "one" : near(value, SPARE / 3) ? "divided" : near(value, 2 * SPARE) ? "two" : "wrong");
    if (key === "practice-2") return this.told(near(value, 4 * DRIVES), near(value, DRIVES) ? "one" : near(value, DRIVES / 4) ? "shared" : "wrong");
    return this.checkMeasured(Math.abs(value));
  }

  /** What the learner's own meter says: first the battery, then the two shares added up. */
  checkMeasured(value) {
    if (this.page.index === WHOLE) {
      if (value > 0.2) this.mine = value;
      return value <= 0.2 ? "none" : value < 5.2 ? "low" : value > 6.8 ? "high" : "right";
    }
    if (near(value, this.mine, 0.05)) return "right";
    return series(this.mine, [SPARE, LARGE]).volts.some((one) => near(value, one, 0.12)) ? "one" : "off";
  }

  /** The picture says how much it is as soon as it was answered rightly. */
  told(right, otherwise) {
    this.state.told = right;
    this.insides.told = right;
    return right ? "right" : otherwise;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { state } = this;
    if (name === "out") return state.out;
    if (name === "swap") return state.swapped;
    if (name in SECOND) return state.ohms[1] === SECOND[name];
    if (name in OUT) return this.insides.out.has(OUT[name]);
    return this.instead === name;
  }

  get numbers() {
    const { ohms } = this.state;
    const shares = series(FULL, ohms).volts.map((volts) => Math.round(volts * 10) / 10);
    const own = series(this.mine, [SPARE, LARGE]);
    return { first: ohms[0], second: ohms[1], one: shares[0], two: shares[1], mineVolts: this.mine, mineAmps: two(own.amps), small: two(own.volts[0]), large: two(own.volts[1]) };
  }
}

play(Joining, WORDS);
