// Lesson 1 of electronics: what drives a current, what a current is, what holds it back, and the one rule that joins the three.

import { play } from "../player/player.js";
import { AMPS, Bench, OHMS, PARTS, VOLTS } from "./bench.js";
import { CELL, CELLS, Circuit, digits } from "./circuit.js";
import { Loop } from "./loop.js";
import { WORDS } from "./words.js";

const GOAL = 0.02; // A, in the question "how many ohms?"
const SAVER = 330; // Ω, for the LED
const MEND = 1400; // ms between finding the break and mending it
const BEGIN = { // how the circuit stands when a screen opens, where that is not simply 6 V on 300 Ω
  "learn-0": { led: true, ohms: 0, closed: false },
  "learn-1": { cells: 1 },
  "learn-5": { led: true, ohms: 0, burnt: true },
  "practice-2": { led: true, ohms: SAVER, cut: true },
};
const STACKS = { one: 1, two: 2, four: 4 }; // cells
const OHM = { r100: 100, r300: 300, r1000: 1000 };
const PIECES = ["film", "groove"];
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Ohm {
  static SLIDERS = { volts: { unit: "V", from: CELL, to: CELL * CELLS, step: CELL }, ohms: { unit: "Ω", from: 100, to: 1000, step: 100 } };
  circuit = new Circuit();
  picked = null; // a piece of the opened resistor
  mine = { volts: 6, ohms: 1000 }; // what the learner has measured

  constructor(page) {
    this.page = page;
    this.loop = new Loop(page.words, this.circuit, { press: () => this.press(), touch: (n) => this.touch(n) });
    this.bench = new Bench(page.words);
    page.add(this.loop.node, "loop");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    clearTimeout(this.later);
    this.picked = null;
    this.circuit.set({ cells: CELLS, ohms: 300, led: false, closed: true, cut: false, burnt: false, ...BEGIN[key] });
    if (key === "learn-3") this.load();
    else if (this.page.part !== "build") this.loop.open(key);
    this.page.show(this.page.part === "build" ? "bench" : key === "learn-3" ? "inside" : "loop");
  }

  /** The 3D picture is loaded when it is first needed. */
  async load() {
    if (this.inside || this.loading) return;
    this.loading = true;
    try {
      const { Inside } = await import("./inside.js");
      this.inside = new Inside(this.page.words, (name) => this.pick(name));
      this.page.add(this.inside.node, "inside");
    } catch (error) {
      console.warn(error);
      this.page.add(Object.assign(document.createElement("p"), { className: "hint", textContent: this.page.words.noDepth }), "inside");
    }
  }

  move(seconds) {
    const { circuit, page, mine } = this;
    if (circuit.step(seconds)) page.refresh(); // the LED has burnt out, and the text says so
    if (page.view === "loop") this.loop.update(seconds);
    if (page.view === "inside" && this.inside) {
      this.inside.picked = this.picked;
      this.inside.update(circuit, seconds);
    }
    if (page.view === "bench") {
      const amps = mine.volts / mine.ohms;
      const reading = { [PARTS]: "", [OHMS]: String(mine.ohms), [VOLTS]: mine.volts.toFixed(2), [AMPS]: (amps * 1000).toFixed(2) }[page.index];
      this.bench.update(page.index, reading, amps, seconds);
    }
  }

  // ---- what the learner does ----

  /** The switch in the picture. */
  press() {
    this.act(this.page.key === "learn-0" ? "burn" : "open");
    this.page.refresh();
  }

  touch(n) {
    if (this.page.key === "practice-2") this.loop.touch(n);
    this.page.refresh();
  }

  pick(name) {
    this.picked = this.picked === name ? null : name;
    this.page.refresh();
  }

  act(name) {
    const { circuit } = this;
    if (PIECES.includes(name)) this.pick(name);
    else if (name in STACKS) circuit.set({ cells: STACKS[name] });
    else if (name in OHM) circuit.set({ ohms: OHM[name] });
    else if (name === "burn") circuit.set(circuit.closed ? { closed: false, burnt: false } : { closed: true }); // pressed again, it gets a new LED
    else if (name === "open") circuit.set({ closed: !circuit.closed });
    else if (name === "save") circuit.set({ ohms: circuit.ohms ? 0 : SAVER, burnt: false });
    else this.touch(Number(name.slice(1)) - 1); // p1 to p4
  }

  digit(n) {
    if (this.page.key === "practice-2" && n <= 4) this.touch(n - 1);
  }

  set(name, value) {
    this.circuit.set(name === "volts" ? { cells: Math.round(value / CELL) } : { ohms: value });
  }

  // ---- what the page asks ----

  isOn(name) {
    const { circuit } = this;
    if (PIECES.includes(name)) return this.picked === name;
    if (name in STACKS) return circuit.cells === STACKS[name];
    if (name in OHM) return circuit.ohms === OHM[name];
    if (name === "burn") return circuit.closed;
    if (name === "open") return !circuit.closed;
    if (name === "save") return circuit.ohms > 0;
    return this.loop.point === Number(name.slice(1)) - 1;
  }

  get numbers() {
    const { circuit, mine } = this;
    const { amps } = circuit.state;
    return {
      volts: circuit.volts, ohms: circuit.ohms, ...digits(Number.isFinite(amps) ? amps : 0), flash: circuit.burnt ? this.page.words.flash : "",
      mineVolts: mine.volts, mineOhms: mine.ohms, mineMilli: digits(mine.volts / mine.ohms).milli,
    };
  }

  answer(n) {
    if (this.page.index === 0) return this.loop.count();
    if (n !== 1) return undefined;
    this.loop.solved = true; // the break is seen, and then mended
    this.later = setTimeout(() => this.circuit.set({ cut: false }), MEND);
  }

  check(value) {
    const { key } = this.page;
    if (key === "practice-1") return this.checkOhms(value);
    if (key === "practice-3") return this.checkLoss(value);
    return this.checkMeasured(Math.abs(value));
  }

  /** 6 V and 20 mA: how many ohms? The picture shows what the answer gives. */
  checkOhms(value) {
    const { volts } = this.circuit;
    if (value <= 0) return "none";
    this.loop.guess = value;
    this.circuit.set({ ohms: value });
    if (near(value, volts / GOAL)) return "right";
    if (near(value, volts / 20)) return "milli";
    if (near(value, volts * 20) || near(value, volts * GOAL)) return "times";
    if (near(value, 20 / volts) || near(value, GOAL / volts, 0.05)) return "upside";
    return value < volts / GOAL ? "low" : "high";
  }

  /** 2 A through 0.5 Ω: how many volts are lost? */
  checkLoss(value) {
    this.loop.guess = Math.max(0, Math.min(6, value));
    if (near(value, 1)) return "right";
    if (near(value, 4) || near(value, 0.25)) return "divided";
    return near(value, 5) ? "left" : "wrong";
  }

  /** What the learner's own meter says. It is kept for the sum at the end. */
  checkMeasured(value) {
    const { mine } = this;
    const step = this.page.index;
    if (step === OHMS) {
      if (value > 0) mine.ohms = value < 10 ? value * 1000 : value;
      return near(value, 1000, 0.05) ? "right" : near(value, 1, 0.1) ? "kilo" : "off";
    }
    if (step === VOLTS) {
      if (value > 0) mine.volts = value;
      return value < 0.2 ? "none" : value < 5.2 ? "low" : value <= 6.8 ? "right" : "high";
    }
    const goal = (mine.volts / mine.ohms) * 1000;
    if (!value) return "none";
    if (near(value, goal / 1000, 0.3)) return "amps";
    return near(value, goal, 0.1) ? "right" : value < goal ? "low" : "high";
  }
}

play(Ohm, WORDS);
