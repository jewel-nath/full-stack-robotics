// The way back to the battery (Learn 9 to 11, Practice 3 and 4): height is voltage here too, but only the lowest 3 V are drawn. A long ground wire in which a
// current flows is a slope. The brain is a ruler that measures from its own foot, so it is wrong as soon as something lifts it.

import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { Stream } from "../drawing/middle.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { AMPS, DARK, SENSOR, WIRES, believes, lifts, plain } from "./ground.js";

const [FOOT, UNIT] = [586, 132]; // y of the battery's −, and how high a volt is
const y = (volts) => FOOT - volts * UNIT;
const MIDDLE = 384; // x of the battery's −
const [MOTORS, BRAIN] = [{ from: 34, to: 214 }, { from: 588, to: 766 }]; // x between which each stands
const TALL = 2.9; // V: how far the ruler goes
const HOLD = 4; // s that the start lasts in the picture. In truth it is a small part of a second
const FULL = 3.3; // V, orange
const LAMP = 677;

export class Back {
  amps = AMPS.start; // A of the motors, by the slider or by what they do
  way = "shared";
  thick = false;
  running = null; // s since the wheels were started, or null while they rest
  now = { motor: 0, brain: 0 };

  constructor({ names }) {
    this.names = names;
    const wire = (name = "") => svg("path", { class: `wire ${name}` });
    Object.assign(this, { slopes: { motor: wire(), brain: wire() }, across: wire(), casing: svg("path", { class: "casing" }), beads: { motor: new Stream(), brain: new Stream() } });
    this.floors = { motor: svg("path", { class: "floor" }), brain: svg("path", { class: "floor" }) };
    this.wheels = [wheel(58), wheel(58)];
    this.pair = svg("g", {}, place(this.wheels[0].node, 74, -66), place(this.wheels[1].node, 176, -66));
    this.rings = [0, 1].map(() => svg("g", { class: "tag" }, svg("circle", { class: "tag-ring", r: 18 }), text(0, 0, "", { class: "amps" })));
    this.ruler = this.brain(names.brain);
    this.sensor = sensor(names.sensor);
    this.signal = svg("path", { class: "wire", style: `stroke:${tint(SENSOR / FULL)}` });
    this.plate = svg("g", { class: "reads-plate" }, svg("rect", { x: -62, y: -30, width: 124, height: 60, rx: 10 }), text(0, 13, "", { class: "reads-volts" }));
    this.lift = { line: svg("path", { class: "height-span" }), words: text(0, 0, "", { class: "height-words" }) };
    this.lamps = svg("g", { class: "robot-lamp" }, svg("circle", { class: "lamp-glow", r: 40 }), svg("circle", { class: "lamp-body", r: 17 }));
    this.words = { motor: text(124, 0, names.motors, { class: "side-name" }), minus: text(MIDDLE, FOOT + 80, names.minus, { class: "side-name" }), lamps: text(LAMP, 0, "", { class: "lamp-words" }) };
    this.node = svg("svg", { class: "back", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "plumb", d: `M20 ${FOOT}H780` }), this.across, this.slopes.motor, this.slopes.brain, this.casing, this.sensor.node, this.signal, this.floors.motor, this.floors.brain, this.pair, this.ruler, this.plate, this.lift.line, this.lift.words, svg("circle", { class: "contact", cx: MIDDLE, cy: FOOT, r: 11 }), this.beads.motor.node, this.beads.brain.node, this.rings, this.lamps, Object.values(this.words));
  }

  /** The brain: a ruler with its 0 at its own foot. */
  brain(name) {
    const wide = BRAIN.to - BRAIN.from;
    const marks = Array.from({ length: Math.floor(TALL * 10) + 1 }, (_, n) => `M0 ${(-n / 10) * UNIT}h${n % 10 ? (n % 5 ? 12 : 20) : 30}`).join("");
    return svg("g", { class: "brain-ruler" }, svg("rect", { class: "chip-body", y: -TALL * UNIT - 14, width: wide, height: TALL * UNIT + 14, rx: 12 }), svg("path", { class: "ruler-lines", d: marks }), [0, 1, 2].map((volts) => text(38, -volts * UNIT + (volts ? 9 : -6), `${volts} V`, { class: "ruler-volts", "text-anchor": "start" })), text(wide / 2 + 6, -TALL * UNIT + 34, name, { class: "chip-name" }));
  }

  open(key, picked) {
    Object.assign(this, { key, picked, way: "shared", thick: false, running: null, amps: AMPS.start, fresh: true });
    if (key === "practice-3" && picked !== null) this.choose(picked);
  }

  start() {
    this.running = this.running === null ? 0 : null;
  }
  choose(n) {
    this.picked = n;
    this.way = ["chained", "shared", "own"][n];
  }

  /** The A of the motors at this moment. */
  get takes() {
    if (this.key === "learn-8") return this.amps - AMPS.brain; // the slider is all that flows in the wire
    if (this.key === "practice-2") return 8 - AMPS.brain;
    if (this.key === "practice-3") return AMPS.start;
    if (this.running === null) return 0;
    return this.running < HOLD ? AMPS.start : AMPS.drive;
  }

  update(seconds) {
    const { key, now, slopes, floors, ruler, lift, words } = this;
    if (this.running !== null) this.running += seconds;
    const [senses, larger, asks] = [key === "learn-9" || key === "learn-10", key === "practice-2", key === "practice-3" && this.picked === null];
    const motors = Math.max(0, this.takes);
    const goal = asks ? { motor: 0, brain: 0 } : lifts(motors, this.way, larger ? 0.05 : this.thick ? WIRES.thick : WIRES.thin);
    for (const one of ["motor", "brain"]) now[one] = follow(now[one], goal[one], this.fresh ? 1 : seconds * 6);
    this.fresh = false;
    const scale = larger ? 0.6 / 0.4 : 1; // 0.4 V drawn as high as 0.6 V
    const high = { motor: y(now.motor * scale), brain: y(now.brain * scale) };
    const { way } = this;
    const at = { motor: [MOTORS.to, high.motor], brain: [BRAIN.from, high.brain] };
    for (const [name, [x, height]] of Object.entries(at)) {
      const seen = !asks && (way === "own" || (way === "chained") === (name === "motor"));
      slopes[name].classList.toggle("away", !seen);
      slopes[name].setAttribute("d", `M${x} ${height}L${MIDDLE} ${FOOT}`);
      slopes[name].style.stroke = tint(now[name] / FULL);
      slopes[name].style.strokeWidth = this.thick ? "24px" : "";
      floors[name].setAttribute("d", name === "motor" ? `M${MOTORS.from} ${height + 7}H${MOTORS.to}` : `M${BRAIN.from} ${height + 7}H${BRAIN.to}`);
    }
    this.across.classList.toggle("away", asks || way === "own");
    this.across.setAttribute("d", `M${MOTORS.to} ${high.motor}H${BRAIN.from}`);
    this.across.style.stroke = tint(now.brain / FULL);
    this.turnWheels(motors, seconds);
    this.pair.setAttribute("transform", `translate(0 ${high.motor})`);
    ruler.setAttribute("transform", `translate(${BRAIN.from} ${high.brain})`);
    words.motor.setAttribute("y", high.motor + 48);
    this.measure(senses, goal, high);
    const raised = key !== "practice-2" && !asks && (y(0) - high.brain > 20);
    const x = BRAIN.to - 26;
    lift.line.setAttribute("d", raised || larger ? `M${x - 9} ${high.brain + 16}h18M${x - 9} ${FOOT}h18M${x} ${high.brain + 16}V${FOOT}` : "");
    put(lift.words, x - 14, (high.brain + FOOT) / 2 + 20, larger ? (this.told() ? "0.4 V" : "? V") : raised ? `${plain(goal.brain)} V` : "", "end");
    this.flow(motors, way, high, asks, seconds, larger);
  }

  told = () => false; // whether the answer of Practice 3 is known: the lesson says so

  turnWheels(motors, seconds) {
    const starts = this.key === "learn-8" || this.key.startsWith("practice") || (this.running !== null && this.running < HOLD);
    this.turned = (this.turned ?? 0) + (motors > 0 ? seconds * (starts ? 0.5 : 3) : 0);
    for (const one of this.wheels) one.turn(this.turned);
  }

  /** The sensor's wire stands still. Where it meets the ruler is what the brain believes. */
  measure(senses, goal, high) {
    const { names } = this;
    for (const one of [this.sensor.node, this.signal, this.plate, this.lamps, this.words.lamps, this.casing]) one.classList.toggle("away", !senses);
    if (!senses) return;
    const level = y(SENSOR);
    this.casing.setAttribute("d", `M${MIDDLE} ${FOOT - 16}V${level + 60}`);
    this.signal.setAttribute("d", `M${MIDDLE + 50} ${level}H${BRAIN.from + 34}`);
    const volts = believes(goal.brain);
    this.plate.setAttribute("transform", `translate(${BRAIN.from + 134} ${level})`);
    say(this.plate.lastChild, `${plain(volts)} V`);
    const dark = volts < DARK;
    this.plate.classList.toggle("dark", dark);
    this.lamps.classList.toggle("on", dark);
    this.lamps.setAttribute("transform", `translate(${LAMP + 58} ${high.brain - TALL * UNIT - 40})`);
    put(this.words.lamps, LAMP + 30, high.brain - TALL * UNIT - 30, dark ? names.on : names.off, "end");
  }

  /** Beads run back to the battery: those of the motors, and the brain's few. */
  flow(motors, way, high, asks, seconds, larger) {
    const { beads } = this;
    const pace = (amps) => (amps > 0 ? 34 + 44 * amps ** 0.7 : 0) * seconds;
    for (const one of Object.values(beads)) one.node.classList.toggle("away", asks);
    for (const one of this.rings) one.classList.add("away");
    if (asks) return;
    const home = [MIDDLE, FOOT];
    const [left, right] = [[MOTORS.to, high.motor], [BRAIN.from, high.brain]];
    beads.motor.run(way === "shared" ? [left, right, home] : [left, home], motors ? pace(motors) : 0);
    beads.brain.run(way === "own" ? [right, home] : way === "chained" ? [right, left] : [right, right], way === "own" || way === "chained" ? pace(AMPS.brain) * 0.6 : 0);
    if (way === "own") {
      this.count(1, left, home, motors);
      this.count(0, right, home, AMPS.brain);
    } else this.count(way === "chained" ? 1 : 0, way === "chained" ? left : right, home, this.key === "learn-8" ? this.amps : larger ? 8 : motors + AMPS.brain);
  }

  /** A ring round the middle of a ground wire, and how much flows there. Of 3.1 A it says 3. */
  count(side, from, home, amps) {
    const ring = this.rings[side];
    ring.classList.remove("away");
    const [x, height] = [(from[0] + home[0]) / 2, (from[1] + home[1]) / 2];
    ring.firstChild.setAttribute("transform", `translate(${x} ${height})`);
    put(ring.lastChild, x + (side ? -44 : 60), height + 62, `${plain(amps > AMPS.start ? Math.floor(amps) : amps)} A`);
  }
}

/** A light sensor that stands on the battery's − itself. */
function sensor(name) {
  const level = y(SENSOR);
  const rays = [-52, -26, 0, 26, 52].map((turn) => svg("path", { class: "sun-ray", d: "M0 -58V-78", transform: `rotate(${turn})` }));
  return { node: svg("g", {}, svg("path", { class: "wire", d: `M${MIDDLE} ${FOOT}V${level + 30}`, style: `stroke:${tint(0)}` }), svg("g", { transform: `translate(${MIDDLE} ${level})` }, rays, svg("circle", { class: "sensor-rim", r: 46 }), svg("path", { class: "sensor-way", d: "M-26 -14H20Q28 -14 28 -7T20 0H-20Q-28 0 -28 7T-20 14H26" })), text(MIDDLE, level - 96, name, { class: "side-name" }), text(MIDDLE + 126, level - 20, `${SENSOR} V`, { class: "sensor-volts" })) };
}
