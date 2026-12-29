// The circuit of most screens: a battery, a coil or a motor, a MOSFET that switches it, and beside the coil a diode, stripe to the +. It is switched on and off again and again,
// and what happens after switching off is shown slowly. The colour of a wire is its voltage, white beads are the current.

import { chip } from "../drawing/chip.js";
import { diode } from "../drawing/diode.js";
import { Fade, Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { humps } from "../drawing/inductor.js";
import { ladder } from "../drawing/ladder.js";
import { mosfet } from "../drawing/mosfet.js";
import { place } from "../drawing/parts.js";
import { shoe, wheel } from "../drawing/robot.js";
import { FULL } from "./spike.js";

export const [LEFT, X, BESIDE, TOP, NODE, PART, LOW, FOOT] = [100, 540, 690, 84, 318, 430, 644, 580]; // x of the battery, of the coil with the MOSFET, and of the diode. Then y: the upper wire, the drain's wire, the middle of the MOSFET, the lower wire, and where the battery stands
const [COIL_TOP, COIL_LONG, WHEEL] = [118, 172, 204]; // y where the coil begins, how long it is, and y of the motor's wheel
const HUMPS = humps(COIL_LONG, { high: 1.4, down: true });
const BRAIN = { x: 190, out: 196, pin: 60 };
const TALL = 448; // of the battery
const [BODY, WIRE] = [66, 21]; // of the diode, and of the wire at each of its ends

export const wire = (d = "") => svg("path", { class: "wire", d });
export const said = (x, y, words = "", kind = "loop-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
export const paint = (one, part) => (one.style.stroke = part === null ? "var(--loose)" : tint(part));
export const seen = (one, on) => (one.style.display = on ? "" : "none");

export class Circuit {
  turned = 0; // how far the diode is turned round, in degrees
  angle = 0; // of the wheel

  /** `load` is "coil" or "motor". `volts` is what its battery has, of `count` cells. */
  constructor(names, { load = "coil", volts = FULL, count = 4 } = {}) {
    Object.assign(this, { names, load, volts, part: mosfet(), brain: chip(names.brain), flow: new Flow(), heat: waves({ count: 4, gap: 24 }), warm: waves({ count: 3, gap: 22 }) });
    const cells = ladder({ x: LEFT, foot: FOOT, step: TALL / count, count });
    cells.show(count, true);
    this.wires = {
      high: wire(`M${LEFT} ${FOOT - TALL}V${TOP}H${X}V${COIL_TOP}`), beside: wire(`M${X} ${TOP}H${BESIDE}V152`), drain: wire(`M${X} ${COIL_TOP + COIL_LONG}V340`), across: wire(`M${X} ${NODE}H${BESIDE}V258`),
      low: wire(`M${X} 520V${LOW}H${LEFT}V${FOOT}`), gate: wire(`M${BRAIN.x + BRAIN.out} ${PART}H${X - 96}`), zero: wire(`M${BRAIN.x + BRAIN.out} ${PART + 96}h18V${LOW}`),
    };
    this.fade = new Fade([0, COIL_TOP], [0, COIL_TOP + COIL_LONG]);
    this.wheel = wheel(50);
    this.held = svg("g", { class: "held" }, place(shoe(50), X, WHEEL, 90));
    const motor = [svg("path", { class: "wire", d: `M${X} ${COIL_TOP}V${COIL_TOP + COIL_LONG}`, style: `stroke:${this.fade.paint}` }), place(this.wheel.node, X, WHEEL), this.held];
    const own = diode(BODY, WIRE);
    this.diode = svg("g", { class: "guard" }, svg("g", { transform: `translate(0 ${own.long / 2}) rotate(-90)` }, own.node));
    this.ring = svg("circle", { class: "loop-spot", cx: X, cy: NODE, r: 15 });
    [this.reads, this.where] = [said(X - 26, NODE + 8, "", "loop-volts", "end"), said(X - 148, NODE + 8, names.atDrain, "loop-word", "end")];
    this.node = svg("g", {}, this.fade.node, Object.values(this.wires), cells.node, load === "motor" ? motor : svg("path", { class: "coil-line", stroke: this.fade.paint, d: `M${X} ${COIL_TOP}${HUMPS}` }),
      place(this.part.node, X, PART), place(this.brain.node, BRAIN.x, PART - BRAIN.pin), this.guard = place(this.diode, BESIDE, 205), place(this.warm.node, BESIDE + 62, 236), place(this.heat.node, X + 112, PART + 30), this.flow.node, this.ring, this.reads, this.where);
  }

  /** The ways that the current may take. */
  get ways() {
    const inside = this.load === "motor" ? `V${COIL_TOP + COIL_LONG}` : HUMPS;
    const through = `M${LEFT} ${FOOT}V${TOP}H${X}V${COIL_TOP}${inside}V${LOW}H${LEFT}V${FOOT}`;
    return { through, round: `M${X} ${TOP}V${COIL_TOP}${inside}V${NODE}H${BESIDE}V${TOP}H${X}`, short: `M${LEFT} ${FOOT}V${TOP}H${BESIDE}V${NODE}H${X}V${LOW}H${LEFT}V${FOOT}` };
  }

  /**
   * One moment: whether the brain switches it `on`, V at the drain, `amps` and which `way` they take, null for none. `guarded` says whether there is a diode at all, `turned` whether it
   * is in backwards, `hot` how many waves rise from the MOSFET and `warm` how many from the diode. `asks` hides the volts, and `held` holds the wheel.
   */
  update({ on, drain, amps = 0, way = null, guarded = true, turned = false, hot = 0, warm = 0, asks = false, held = false, shorted = false }, passed) {
    const { wires, volts } = this;
    const part = drain / volts;
    for (const [name, high] of Object.entries({ high: 1, beside: 1, drain: part, across: part, low: 0, gate: on ? 5 / volts : 0, zero: 0 })) paint(wires[name], high);
    for (const one of ["beside", "across"]) seen(wires[one], guarded);
    for (const one of ["high", "beside", "across", "low"]) wires[one].classList.toggle("in-danger", shorted);
    seen(this.guard, guarded);
    this.turned = follow(this.turned, turned ? 180 : 0, passed * 9);
    this.diode.setAttribute("transform", `rotate(${this.turned.toFixed(1)})`);
    this.fade.set(1, part);
    this.part.show({ drain: Math.min(1, part), source: 0, gate: on ? 5 / volts : 0, open: on || way === "through" ? 1 : 0 }, passed);
    this.brain.read(on ? "5 V" : "0 V", on ? "noticed" : "low");
    this.reads.textContent = asks ? "? V" : `${Number(drain.toFixed(1))} V`;
    this.reads.classList.toggle("over", drain > 2 * volts);
    this.flow.along(way && this.ways[way]);
    seen(this.flow.node, Boolean(way) && amps > 0.02);
    this.flow.move(pace(amps) * passed);
    this.heat.move(hot, passed);
    this.warm.move(warm, passed);
    seen(this.held, held);
    if (!held && this.load === "motor") this.wheel.turn((this.angle += amps * passed * 9));
  }
}

/** The small screen of an oscilloscope, on which the volts at the drain are drawn while the time runs: `to(share, volts)`, and `clear()`. */
export function trace(names, { x = 206, y = 154, wide = 236, high = 118, most = 60, marks = [0, 55] } = {}) {
  const at = (volts) => y + high - 8 - (volts / most) * (high - 16);
  const fade = new Fade([0, at(0)], [0, at(FULL)]);
  fade.set(0, 1);
  for (const [name, value] of Object.entries({ y1: at(0), y2: at(FULL) })) fade.node.setAttribute(name, value);
  const line = svg("path", { class: "scope-line", stroke: fade.paint });
  const squares = Array.from({ length: 5 }, (_, n) => `M${x + ((n + 1) * wide) / 6} ${y}v${high}`).concat([1, 2, 3].map((n) => `M${x} ${y + (n * high) / 4}h${wide}`)).join("");
  let points = [];
  return {
    node: svg("g", { class: "trace" }, fade.node, svg("rect", { class: "scope-body", x: x - 56, y: y - 12, width: wide + 68, height: high + 24, rx: 12 }), svg("rect", { class: "scope-screen", x, y, width: wide, height: high }), svg("path", { class: "scope-squares", d: squares }), line,
      marks.map((volts) => said(x - 8, at(volts) + 8, volts, "trace-mark", "end"))),
    clear: () => (points = []),
    to(share, volts) {
      if (points.length && share < points.at(-1)[0]) points = [];
      points.push([share, volts]);
      line.setAttribute("d", points.length > 1 ? `M${points.map(([along, value]) => `${(x + 3 + along * (wide - 6)).toFixed(1)} ${at(value).toFixed(1)}`).join("L")}` : "");
    },
  };
}
