// Lesson 1 of electronics: what drives a current, what a current is, what holds it back, and the one rule that joins the three.

import { Water } from "../drawing/water.js";
import { play } from "../player/player.js";
import { AMPS, Bench, OHMS, STRIPS, VOLTS } from "./bench.js";
import { CELL, CELLS, Circuit, GOAL, LIFE, SAVER, TOO_MUCH, digits } from "./circuit.js";
import { Loop } from "./loop.js";
import { WORDS } from "./words.js";

const MEND = 1.4; // s between finding the break and mending it
const BEGIN = { // how the circuit stands when a screen opens, where that is not simply 6 V on 300 Ω
  "learn-0": { led: true, ohms: 0, closed: false },
  "learn-8": { cells: 2 },
  "learn-11": { led: true, ohms: SAVER },
  "learn-12": { led: true, ohms: 0, closed: false, life: 4 }, // it burns out slowly here, so that one can read what flows
  "learn-13": { led: true, ohms: 0, closed: false },
  "practice-2": { led: true, ohms: SAVER, cut: true },
};
const CELLS_OF = { one: 1, two: 2, four: 4, v3: 2, v6: 4 }; // how many cells a word puts in
const OHMS_OF = { r100: 100, r300: 300, r600: 600, r1000: 1000 };
const ASKS = { askOhms: "Ω", askVolts: "V", askAmps: "mA" }; // what a word sets the meter on the table to
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= goal * off;

class Ohm {
  static SLIDERS = { volts: { unit: "V", from: CELL, to: CELL * CELLS, step: CELL }, ohms: { unit: "Ω", from: 100, to: 1000, step: 100 } };
  circuit = new Circuit();
  instead = null; // "water" or "inside" while that picture stands in the place of the loop
  picked = null; // a piece of the opened resistor
  mine = { volts: 6, ohms: 1000 }; // what the learner has measured

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.loop = new Loop(words, this.circuit, { press: () => this.press(), touch: (n) => this.touch(n) });
    this.water = new Water(words.water, () => this.press());
    this.bench = new Bench(words, (strip) => this.light(strip));
    page.add(this.loop.node, "loop");
    page.add(this.water.node, "water");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    this.mending = 0;
    this.picked = null;
    this.found = false; // with the sliders, what both of them do
    this.circuit.set({ cells: CELLS, ohms: 300, led: false, closed: true, cut: false, burnt: false, life: LIFE, ...BEGIN[key] });
    if (this.page.part === "build") this.bench.open(this.page.index);
    else this.loop.open(key);
    this.turnTo(null);
  }

  /** Shows the loop, or the same as water, or the resistor opened. */
  turnTo(other) {
    this.instead = other;
    if (other === "water") this.water.begin({ tap: true, count: Boolean(this.loop.scene.tag) });
    if (other === "inside") this.load();
    this.page.show(this.page.part === "build" ? "bench" : (other ?? "loop"));
  }

  /** The 3D picture is loaded when it is first needed. */
  async load() {
    if (this.inside) this.inside.opened = 0; // it opens once more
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
    const { circuit, loop, page, mine } = this;
    if (circuit.step(seconds)) page.refresh(); // the LED has burnt out, and the text says so
    if (this.mending > 0 && (this.mending -= seconds) <= 0) circuit.set({ cut: false });
    if (page.view === "loop") loop.update(seconds);
    if (loop.found && !this.found) {
      this.found = true;
      page.refresh();
    }
    if (page.view === "water") this.water.update({ cells: circuit.cells, ohms: circuit.ohms, open: circuit.closed }, loop.speed * seconds, seconds, loop.rate);
    if (page.view === "inside" && this.inside) {
      this.inside.picked = this.picked;
      this.inside.update(circuit, seconds);
    }
    if (page.view === "bench") this.bench.update(page.ticks, mine, seconds);
  }

  // ---- what the learner does ----

  /** The switch in the picture, or the tap. */
  press() {
    this.act(this.circuit.led ? "burn" : "open");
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

  /** A strip of the breadboard. */
  light(strip) {
    this.bench.light(strip);
    this.page.refresh();
  }

  act(name) {
    const { circuit } = this;
    if (name === "water" || name === "inside") this.turnTo(this.instead === name ? null : name);
    else if (name in CELLS_OF) circuit.set({ cells: CELLS_OF[name] });
    else if (name in OHMS_OF) circuit.set({ ohms: OHMS_OF[name] });
    else if (name === "burn") circuit.set(circuit.closed ? { closed: false, burnt: false } : { closed: true }); // pressed again, it gets a new LED
    else if (name === "open") circuit.set(this.loop.scene.lever === "below" ? { cut: !circuit.cut } : { closed: !circuit.closed }); // below, the switch lies behind the resistor
    else if (name === "save") circuit.set({ ohms: circuit.ohms ? 0 : SAVER, burnt: false, closed: true });
    else if (name.startsWith("find")) this.loop.sought = name.at(-1); // findI, findV or findR
    else if (name in ASKS) this.bench.ask(ASKS[name]);
    else if (name === "apart") this.bench.swap();
    else if (name === "strips") this.bench.show(!this.bench.shows);
    else if (name in STRIPS) this.bench.light(STRIPS[name]);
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
    if (name === "water" || name === "inside") return this.instead === name;
    if (name in CELLS_OF) return circuit.cells === CELLS_OF[name];
    if (name in OHMS_OF) return circuit.ohms === OHMS_OF[name];
    if (name === "burn") return circuit.closed;
    if (name === "save") return circuit.ohms > 0;
    if (name === "open") return circuit.cut || !circuit.closed;
    if (name.startsWith("find")) return this.loop.sought === name.at(-1);
    if (name in ASKS) return this.bench.asks === ASKS[name];
    if (name === "apart") return this.bench.apart;
    if (name === "strips") return this.bench.shows;
    if (name in STRIPS) return this.bench.lit === STRIPS[name];
    return this.loop.point === Number(name.slice(1)) - 1;
  }

  /** The sliders are there to find out what the sentence to keep says. */
  guesses() {
    return Boolean(this.page.part === "learn" && this.loop.scene.tried) && !this.found;
  }

  get numbers() {
    const { circuit, mine } = this;
    const own = digits(mine.volts / mine.ohms);
    return { volts: circuit.volts, ohms: circuit.ohms, flash: circuit.burnt ? this.page.words.flash : "", mineVolts: mine.volts, mineOhms: mine.ohms, mineAmps: own.amps, mineMilli: own.milli };
  }

  answer(n) {
    const { key, part } = this.page;
    if (key === "learn-1") return this.circuit.set({ closed: false }); // the switch opens, and one sees which beads stop
    if (part === "build") return this.bench.fold(); // the only question there: both legs in one strip
    if (key === "practice-0") return this.loop.count();
    if (key === "practice-2" && n === 1) {
      this.loop.solved = true; // the break is seen, and then mended
      this.mending = MEND;
    }
    return undefined;
  }

  check(value) {
    const { key } = this.page;
    if (key === "practice-1") return this.checkOhms(value);
    if (key === "practice-3") return this.checkLoss(value);
    return this.checkMeasured(Math.abs(value), value < 0);
  }

  /** 6 V and 40 mA: how many ohms? The picture shows what the answer gives. */
  checkOhms(value) {
    const { volts } = this.circuit;
    const milli = GOAL * 1000;
    if (value <= 0) return "none";
    this.loop.guess = value;
    this.circuit.set({ ohms: value });
    if (near(value, volts / GOAL)) return "right";
    if (near(value, volts / milli)) return "milli";
    if (near(value, volts * milli) || near(value, volts * GOAL)) return "times";
    if (near(value, milli / volts) || near(value, GOAL / volts, 0.05)) return "upside";
    if (volts / value > TOO_MUCH) return "wild";
    return value < volts / GOAL ? "low" : "high";
  }

  /** 2 A through 0.5 Ω: how many volts are lost? */
  checkLoss(value) {
    this.loop.solved = near(value, 1);
    if (this.loop.solved) return "right";
    if (near(value, 4) || near(value, 0.25)) return "divided";
    return near(value, 5) ? "left" : "wrong";
  }

  /** What the learner's own meter says. It is kept for the sum at the end. `turned` when the probes were the other way round. */
  checkMeasured(value, turned) {
    const { mine } = this;
    const step = this.page.index;
    if (step === OHMS) {
      if (value > 0) mine.ohms = value < 10 ? value * 1000 : value;
      return near(value, 1000, 0.05) ? "right" : near(value, 1, 0.1) ? "kilo" : "off";
    }
    if (step === VOLTS) {
      if (value) mine.volts = value;
      return value < 0.2 ? "none" : value < 5.2 ? "low" : value > 6.8 ? "high" : turned ? "turned" : "right";
    }
    const goal = (mine.volts / mine.ohms) * 1000;
    if (step === AMPS && value && near(value, goal / 1000, 0.3)) return "amps";
    return !value ? "none" : near(value, goal, 0.1) ? "right" : value < goal ? "low" : "high";
  }
}

play(Ohm, WORDS);
