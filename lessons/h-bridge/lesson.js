// Lesson 19 of electronics: how a motor turns the other way without turning the battery.

import { short } from "../drawing/draw.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BATTERY, Circuit, MOTOR_OHMS, PAIRS } from "./circuit.js";
import { Diagram } from "./diagram.js";
import { WORDS } from "./words.js";

const BEGIN = { // how the circuit stands when a screen opens, where that is not simply at rest
  "learn-0": { bridge: false },
  "learn-1": { bridge: false },
  "learn-3": { on: PAIRS.forward },
  "learn-5": { on: PAIRS.forward },
  "practice-1": { on: [0, 1, 0, 0] },
  "practice-3": { on: PAIRS.forward, volts: 12, ohms: 3, held: true },
};
const TRIED = [[1, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 1]]; // the switches after each answer to "which other one makes a short?"
const STOPS = [PAIRS.coast, PAIRS.brake, PAIRS.short]; // and after each answer at the edge of the table
const PIECES = ["brushes", "commutator", "coil", "magnets", "case"];

class HBridge {
  static SLIDERS = { volts: { unit: "V", from: 3, to: 12, step: 1 }, ohms: { unit: "Ω", from: 1, to: 8, step: 0.5 } };
  circuit = new Circuit();
  picked = null; // a piece of the opened motor

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.diagram = new Diagram(words, { press: (n) => this.press(n), flip: () => this.act("flip") });
    this.bench = new Bench(words, (n) => this.slide(n));
    this.mini = Diagram.mini(words);
    page.add(this.diagram.node, "circuit");
    page.add(this.bench.node, "bench");
    page.add(this.mini.node, "bench");
  }

  open(key) {
    clearTimeout(this.later);
    const building = this.page.part === "build";
    this.picked = null;
    this.circuit.set({ bridge: true, flipped: false, held: false, volts: BATTERY, ohms: MOTOR_OHMS, on: building ? PAIRS.forward : PAIRS.coast, stops: {}, ...BEGIN[key] });
    this.diagram.reset(key === "practice-2");
    this.bench.step = this.page.index;
    this.mini.node.classList.toggle("away", !["build-1", "build-2"].includes(key));
    this.page.show(building ? "bench" : key === "learn-1" ? "motor" : "circuit");
    if (key === "learn-1") this.load();
  }

  /** The 3D picture is loaded when it is first needed. */
  async load() {
    if (this.motor || this.loading) return;
    this.loading = true;
    try {
      const { Motor } = await import("./motor.js");
      this.motor = new Motor(this.page.words, (name) => this.pick(name));
      this.page.add(this.motor.node, "motor");
    } catch (error) {
      console.warn(error);
      this.page.add(Object.assign(document.createElement("p"), { className: "hint", textContent: this.page.words.noDepth }), "motor");
    }
  }

  move(seconds) {
    const { circuit, bench, page } = this;
    circuit.live = page.view !== "bench" || bench.ready;
    if (circuit.step(seconds)) page.refresh(); // it has stopped, and the text says after how long
    if (page.view === "circuit") this.diagram.update(circuit, seconds, page.key === "practice-3" && !page.solved);
    if (page.view === "motor") this.motor?.update(circuit, seconds);
    if (page.view === "bench") {
      bench.update(circuit, seconds);
      this.mini.update(circuit, seconds);
    }
    if (this.motor) this.motor.picked = this.picked;
  }

  // ---- what the learner does ----

  press(n) {
    clearTimeout(this.later);
    if (this.circuit.bridge && this.page.key !== "practice-3") this.circuit.press(n);
    this.page.refresh();
  }

  /** On the table each switch is S1 and S3 in one, or S2 and S4. */
  slide(n) {
    const on = [...this.circuit.on];
    [on[n], on[n + 2]] = [on[n + 2], on[n]];
    this.circuit.set({ on });
    this.page.refresh();
  }

  pick(name) {
    this.picked = this.picked === name ? null : name;
    this.page.refresh();
  }

  act(name) {
    const { circuit } = this;
    clearTimeout(this.later);
    if (PIECES.includes(name)) this.pick(name);
    else if (name === "flip") circuit.set({ flipped: !circuit.bridge && !circuit.flipped });
    else if (name === "hold") circuit.set({ held: !circuit.held });
    else if (this.page.part === "build") circuit.set({ on: PAIRS[name] });
    else if (name === "coast" || name === "brake") this.stop(PAIRS[name]);
    else circuit.set({ on: circuit.state === name ? PAIRS.coast : PAIRS[name], held: false });
    this.page.refresh();
  }

  /** A wheel that stands has to roll before it can be stopped. */
  stop(on) {
    const { circuit, page } = this;
    if (Math.abs(circuit.speed) > 200) return circuit.set({ on });
    circuit.set({ on: PAIRS.forward, held: false });
    this.later = setTimeout(() => {
      circuit.set({ on });
      page.refresh();
    }, 1300);
  }

  digit(n) {
    if (this.page.view === "bench") n <= 2 && this.slide(n - 1);
    else if (n <= 4) this.press(n - 1);
  }

  set(name, value) {
    this.circuit.set({ [name]: value });
  }

  tick(n, on) {
    this.bench.ticks[on ? "add" : "delete"](n);
  }

  // ---- what the page asks ----

  isOn(name) {
    const { circuit } = this;
    if (PIECES.includes(name)) return this.picked === name;
    if (name === "flip") return circuit.flipped;
    if (name === "hold") return circuit.held;
    return circuit.state === name;
  }

  get numbers() {
    const { volts, ohms, stall, stops } = this.circuit;
    const after = (seconds) => (seconds ? this.page.words.stopped.replace("{n}", seconds.toFixed(1)) : "");
    return { volts: short(volts), ohms: short(ohms), stall: short(stall), coast: after(stops.coast), brake: after(stops.brake) };
  }

  /** "Drive the robot back" is answered with the switches themselves. */
  state() {
    const { on, state } = this.circuit;
    if (!on.some(Boolean)) return "none";
    return state === "coast" ? "one" : state;
  }

  answer(n) {
    if (this.page.index === 1) this.circuit.set({ on: TRIED[n] });
    else return this.diagram.race(this.circuit, STOPS[n]);
  }

  check(value) {
    const near = (goal) => Math.abs(value - goal) <= goal * 0.02;
    if (this.page.part === "practice") return near(4) ? "right" : near(36) ? "times" : near(0.25) ? "upside" : "wrong";
    return value <= 0 ? "none" : value >= 20 ? "milli" : value > 1 ? "danger" : value > 0.35 ? "high" : "right";
  }
}

play(HBridge, WORDS);
