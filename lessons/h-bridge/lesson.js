// Lesson 21 of electronics: how a motor turns the other way without turning the battery round, how it is stopped, and what must never happen.

import { coil } from "../drawing/coil.js";
import { follow, short, svg } from "../drawing/draw.js";
import { place } from "../drawing/parts.js";
import { play } from "../player/player.js";
import { Bench, FEEL, GAP, MEASURE, RUN, SLIDE, WIRING } from "./bench.js";
import { BATTERY, Circuit, FREE_SPEED, MOTOR_OHMS, PAIRS } from "./circuit.js";
import { Diagram } from "./diagram.js";
import { Slide } from "./slide.js";
import { WORDS } from "./words.js";

const DRIVING = { on: PAIRS.forward, speed: FREE_SPEED };
const BEGIN = { // how the circuit stands when a screen opens, where that is not simply at rest
  "learn-0": { bridge: false, speed: FREE_SPEED },
  "learn-1": { bridge: false, speed: FREE_SPEED },
  "learn-4": DRIVING, "learn-5": DRIVING, "learn-6": DRIVING, "learn-7": DRIVING, "learn-9": DRIVING,
  "learn-10": { on: PAIRS.forward, held: true },
  "practice-1": { on: [0, 1, 0, 0] },
  "practice-3": { on: PAIRS.forward, volts: 12, ohms: 3, held: true },
};
const VIEWS = { "learn-1": "motor", "learn-2": "coil" }; // which picture a screen has, where it is not the circuit
const WAYS = { ...PAIRS, other: [0, 1, 0, 1] }; // the switches that a framed word turns on
const TRIED = [[1, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 1]]; // the switches after each answer to "which other one makes a short?"
const STOPS = [PAIRS.coast, PAIRS.brake, PAIRS.short]; // and after each answer at the edge of the table
const KNOBS = { [WIRING]: { 4: PAIRS.brake }, [FEEL]: { 1: PAIRS.brake, 2: PAIRS.forward }, [GAP]: { 3: PAIRS.forward } }; // what a tick does to the two knobs
const PIECES = ["coil", "magnets"];
const DEAD_TIME = 1.1; // s in the picture, so that one can see it. In a DRV8833 it is 450 ns
const ROLLS = 0.6; // s that the robot still drives before it is stopped
const TURNING = 110; // degrees a second that the coil turns when it is drawn from the front
const same = (one, other) => one.every((on, n) => Boolean(on) === Boolean(other[n]));

class HBridge {
  static SLIDERS = { volts: { unit: "V", from: 3, to: 12, step: 1 }, ohms: { unit: "Ω", from: 1, to: 8, step: 0.5 } };
  circuit = new Circuit();
  picked = null; // a piece of the opened motor
  front = { angle: 0, speed: 0, gone: 0, turned: false, off: false }; // the motor from the front: its coil, and which way the current flows
  order = null; // what the driver was told last

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.diagram = new Diagram(words, { press: (n) => this.press(n), flip: () => this.act("flip") });
    this.coil = coil();
    this.slide = new Slide(words);
    this.bench = new Bench(words, (n) => this.push(n));
    this.mini = Diagram.mini(words);
    page.add(this.diagram.node, "circuit");
    page.add(svg("svg", { class: "from-the-front", viewBox: "0 0 800 700", role: "img" }, place(this.coil.node, 400, 330)), "coil");
    page.add(this.slide.node, "slide");
    page.add(this.bench.node, "bench");
    page.add(this.mini.node, "bench");
  }

  open(key) {
    this.next = null;
    this.stopped = null;
    this.picked = null;
    const { part, index } = this.page;
    const building = part === "build";
    this.circuit.set({ bridge: true, flipped: false, held: false, byHand: 0, speed: 0, live: true, volts: BATTERY, ohms: MOTOR_OHMS, on: PAIRS.coast, ...BEGIN[key] });
    Object.assign(this.front, { angle: 0, speed: TURNING, turned: false, off: false });
    this.right = false; // where the knob of the opened slide switch is
    this.diagram.open(key);
    this.order = this.diagram.scene.driver ? "forward" : null;
    if (building) {
      this.circuit.set({ on: index === WIRING || index === MEASURE ? PAIRS.forward : PAIRS.brake });
      this.bench.open(index);
      for (const line of [...this.page.ticks].sort()) this.tick(line, true);
    }
    this.mini.node.classList.toggle("away", ![WIRING, RUN].includes(index));
    this.page.show(building ? (index === SLIDE ? "slide" : "bench") : (VIEWS[key] ?? "circuit"));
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

  /** Does something after so many seconds of the picture. Only one thing waits at a time. */
  after(seconds, act) {
    this.next = { seconds, act };
  }

  move(seconds) {
    const { circuit, bench, page, front } = this;
    if (this.next && (this.next.seconds -= seconds) <= 0) {
      const { act } = this.next;
      this.next = null;
      act();
      page.refresh();
    }
    if (page.view === "bench") {
      bench.ticks = page.ticks;
      Object.assign(circuit, { live: bench.ready, byHand: bench.byHand });
    }
    if (circuit.step(seconds)) {
      this.stopped?.(); // the wheel stands still now
      this.stopped = null;
      page.refresh();
    }
    if (page.view === "circuit") this.diagram.update(circuit, seconds, { secret: page.key === "practice-3" && !page.solved, order: this.order, waits: this.waits });
    if (page.view === "motor" && this.motor) {
      this.motor.picked = this.picked;
      this.motor.update(circuit, seconds);
    }
    if (page.view === "coil") {
      const way = front.off ? 0 : front.turned ? -1 : 1;
      front.speed = follow(front.speed, way * TURNING, seconds * (way ? 3 : 0.9));
      front.angle += front.speed * seconds;
      front.gone += 70 * seconds;
      this.coil.show(front.angle, way, front.gone);
    }
    if (page.view === "slide") this.slide.update(this.right, seconds);
    if (page.view === "bench") {
      bench.update(circuit, page.ticks, seconds);
      this.mini.update(circuit, seconds);
    }
  }

  // ---- what the learner does ----

  /** A switch in the picture. */
  press(n) {
    if (this.diagram.scene.driver || this.diagram.scene.locked || this.diagram.scene.table) return;
    this.next = null;
    this.circuit.press(n);
    this.page.refresh();
  }

  /** On the table each switch is S1 and S3 in one, or S2 and S4. */
  push(n) {
    if (this.page.index !== RUN) return; // elsewhere the list says where the knobs stand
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
    const { circuit, front, page: { key, part } } = this;
    if (PIECES.includes(name)) this.pick(name);
    else if (name === "left" || name === "right") this.right = name === "right";
    else if (key === "learn-2") Object.assign(front, name === "off" ? { off: !front.off } : { turned: !front.turned, off: false });
    else if (name === "flip") circuit.set({ flipped: !circuit.bridge && !circuit.flipped });
    else if (name === "hold") circuit.set({ held: !circuit.held });
    else if (part === "build") circuit.set({ on: WAYS[name] });
    else if (this.diagram.scene.driver) this.tell(name);
    else if (name === "brake") this.brake();
    else circuit.set({ on: same(circuit.on, WAYS[name]) ? PAIRS.coast : WAYS[name] });
    this.page.refresh();
  }

  /** The driver opens the two switches that are on, waits for its dead time, and only then switches on the other two. */
  tell(name) {
    const { circuit } = this;
    if (this.order === name) return;
    this.order = name;
    circuit.set({ on: PAIRS.coast });
    this.after(DEAD_TIME, () => circuit.set({ on: PAIRS[name] }));
  }

  get waits() {
    return Boolean(this.diagram.scene.driver && this.next);
  }

  /** Brakes a wheel that turns. Pressed again, it drives again. */
  brake() {
    const { circuit } = this;
    if (circuit.state === "brake") circuit.set(DRIVING);
    else if (circuit.speed > FREE_SPEED * 0.8) circuit.set({ on: PAIRS.brake });
    else this.stop(PAIRS.brake);
  }

  /** From full speed, so that both ways to stop begin alike. Resolves when the wheel stands. */
  stop(on) {
    const { circuit } = this;
    circuit.set({ ...DRIVING, held: false });
    this.after(ROLLS, () => circuit.set({ on }));
    return new Promise((done) => (this.stopped = done));
  }

  digit(n) {
    if (this.page.view === "bench") n <= 2 && this.push(n - 1);
    else if (this.page.view === "circuit" && n <= 4) this.press(n - 1);
  }

  set(name, value) {
    this.circuit.set({ [name]: value });
  }

  /** What a step of the building does to the two knobs. */
  tick(n, on) {
    const knobs = KNOBS[this.page.index]?.[n];
    if (knobs && on) this.circuit.set({ on: knobs });
  }

  // ---- what the page asks ----

  isOn(name) {
    const { circuit, front, page: { key } } = this;
    if (PIECES.includes(name)) return this.picked === name;
    if (name === "left" || name === "right") return this.right === (name === "right");
    if (key === "learn-2") return name === "off" ? front.off : front.turned && !front.off;
    if (name === "flip") return circuit.flipped;
    if (name === "hold") return circuit.held;
    if (this.order) return this.order === name;
    return same(circuit.on, WAYS[name]);
  }

  get numbers() {
    const { volts, ohms, stall } = this.circuit;
    return { volts: short(volts), ohms: short(ohms), stall: short(stall) };
  }

  /** "Drive the robot back" is answered with the switches themselves. */
  state() {
    const { on, state } = this.circuit;
    if (!on.some(Boolean)) return "none";
    return state === "coast" ? "one" : state;
  }

  answer(n) {
    const { key } = this.page;
    if (key === "learn-4") return this.stop(STOPS[n]);
    if (key === "practice-1") return this.circuit.set({ on: TRIED[n] });
    return this.diagram.race(this.circuit, STOPS[n]);
  }

  check(value) {
    const near = (goal) => Math.abs(value - goal) <= goal * 0.02;
    if (this.page.part === "practice") return near(4) ? "right" : near(36) ? "times" : near(0.25) ? "upside" : "wrong";
    return value <= 0 ? "none" : value >= 20 ? "milli" : value > 1 ? "danger" : value > 0.35 ? "high" : "right";
  }
}

play(HBridge, WORDS);
