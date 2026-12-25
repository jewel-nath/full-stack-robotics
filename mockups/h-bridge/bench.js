// The same circuit as real parts on a table, still flat and calm: a breadboard, two slide switches, a gear motor, four cells and a meter.
//
// Each slide switch joins its middle pin to the left pin (+ rail) or to the right one (− rail). So the left switch is S1 and S3 in one,
// and the right switch S2 and S4. The holes and rows are those of a half-size breadboard, so the wiring can be copied hole by hole.

import { Flow, pace, pressable, svg, text, wheel } from "./draw.js";

const SLOW = 0.2;
const column = (n) => 322 + (n - 1) * 15; // 1 to 30
const ROW = { plus: 94, minus: 109, J: 146, I: 161, H: 176, G: 191, F: 206, E: 251, D: 266, C: 281, B: 296, A: 311, plus2: 348, minus2: 363 };
const PINS = [[8, 9, 10], [20, 21, 22]].map((pins) => pins.map(column)); // of the two switches, in row H
const POLE = { plus: [230, 118], minus: [230, 262] }; // where the battery's wires leave the holder
const ENDS = [[326, 548], [326, 584]]; // of the motor

/** A wire of cubic curves that can be followed both ways. */
function cable(start, ...curves) {
  const [x, y] = start;
  const points = [start, ...curves.map((one) => one.slice(4))];
  return {
    start, end: points.at(-1),
    d: `M${x} ${y}${curves.map((one) => `C${one.join(" ")}`).join("")}`,
    forth: curves.map((one) => `C${one.join(" ")}`).join(""),
    back: curves.map(([a, b, c, d], n) => `C${[c, d, a, b, ...points[n]].join(" ")}`).reverse().join(""),
  };
}

const up = PINS.map(([left]) => cable([left, ROW.plus], [left - 6, 112, left - 6, 130, left, ROW.J]));
const down = PINS.map(([, , right]) => cable([right, ROW.minus], [right + 6, 120, right + 6, 136, right, ROW.J]));
const toMotor = [
  cable([PINS[0][1], ROW.F], [442, 330, 336, 380, 312, 460], [300, 505, 300, 548, ...ENDS[0]]),
  cable([PINS[1][1], ROW.F], [622, 400, 310, 390, 288, 490], [277, 545, 290, 584, ...ENDS[1]]),
];
const red = cable(POLE.plus, [262, 118, 290, 94, column(2), ROW.plus]);
const black = cable(POLE.minus, [296, 262, 280, 112, column(2), ROW.minus]);
const redLead = cable(POLE.plus, [250, 118, 246, 160, 246, 210], [246, 330, 246, 480, 244, 590], [238, 694, 76, 704, 76, 634]);
const blackLead = cable([130, 634], [130, 676, 260, 684, 264, 580], [266, 440, 264, 280, 266, 180], [270, 118, 296, 94, column(2), ROW.plus]);

/** From the rail through switch n to its end of the motor, and the same way back. */
function leg(n, right) {
  const wire = (right ? down : up)[n];
  const pin = PINS[n][right ? 2 : 0];
  const middle = PINS[n][1];
  return {
    rail: right ? ROW.minus : ROW.plus,
    pin,
    forth: `${wire.forth}L${pin} ${ROW.H}L${middle} ${ROW.H}L${middle} ${ROW.F}${toMotor[n].forth}`,
    back: `${toMotor[n].back}L${middle} ${ROW.H}L${pin} ${ROW.H}L${pin} ${ROW.J}${wire.back}`,
  };
}

export class Bench {
  step = 0;
  ticks = [false, false, false, false];

  /** `slide(n)` hears which of the two switches was pushed. */
  constructor(words, slide) {
    const wire = (one, group, colour) => svg("g", { class: `cable ${colour}`, "data-group": group }, svg("path", { d: one.d, pathLength: 1 }));
    this.flow = new Flow("bead");
    this.wheel = wheel(106);
    this.wheel.node.setAttribute("transform", "translate(622 566)");
    this.shown = text(194, 402, "", { class: "digits", "text-anchor": "end" });
    this.switches = PINS.map((pins, n) => this.slider(pins, n, slide));
    this.names = {
      board: text(540, 54, words.kit.board), battery: text(135, 64, words.kit.battery), switches: text(542, 435, words.kit.switches, { "text-anchor": "start" }),
      motor: text(414, 636, words.kit.motor), meter: text(130, 328, words.kit.meter), wires: text(336, 500, words.kit.wires),
    };
    const spare = [[0, "red"], [22, "black"], [44, "green"]].map(([x, colour]) => svg("g", { class: `spare ${colour}` }, svg("path", { d: `M${258 + x} 412C${246 + x} 432 ${284 + x} 444 ${270 + x} 468` })));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" },
      this.board(), this.cells(), this.gears(), this.meter(),
      ...this.switches,
      wire(up[0], 0, "red"), wire(up[1], 0, "red"), wire(down[0], 1, "black"), wire(down[1], 1, "black"),
      wire(toMotor[0], 2, "green"), wire(toMotor[1], 2, "violet"), wire(black, 3, "black"), wire(red, 3, "red direct"),
      wire(redLead, 3, "red measured"), wire(blackLead, 3, "black measured"),
      this.flow.node, svg("g", { class: "kit" }, spare, Object.values(this.names)));
  }

  board() {
    const rail = (n) => (n - 1) % 6 !== 0; // five holes, a gap, five holes
    const holes = Object.entries(ROW).flatMap(([row, y]) => Array.from({ length: 30 }, (_, n) => n + 1)
      .filter((n) => row.length === 1 || rail(n)).map((n) => `M${column(n) - 2.6} ${y - 2.6}h5.2v5.2h-5.2z`)).join("");
    const along = (y) => `M322 ${y}H757`;
    return svg("g", { class: "board" },
      svg("rect", { class: "board-body", x: 300, y: 70, width: 480, height: 318, rx: 10 }),
      svg("rect", { class: "board-gap", x: 300, y: 221, width: 480, height: 15 }),
      svg("path", { class: "board-edge", d: "M300 127H780M300 330H780" }),
      svg("path", { class: "rail-plus", d: along(83) + along(338) }), svg("path", { class: "rail-minus", d: along(120) + along(375) }),
      svg("path", { class: "holes", d: holes }),
      text(311, 99, "+", { class: "rail-sign plus" }), text(311, 116, "−", { class: "rail-sign minus" }), text(769, 99, "+", { class: "rail-sign plus" }), text(769, 116, "−", { class: "rail-sign minus" }));
  }

  cells() {
    const cell = (n) => svg("g", { transform: `translate(135 ${113 + n * 51})${n % 2 ? " rotate(180)" : ""}` },
      svg("rect", { class: "cell-tip", x: 70, y: -9, width: 11, height: 18, rx: 3 }),
      svg("rect", { class: "cell-body", x: -76, y: -21, width: 148, height: 42, rx: 7 }),
      svg("path", { class: "cell-band", d: "M36 -21H65Q72 -21 72 -14V14Q72 21 65 21H36Z" }));
    const volts = (n) => text(135 + (n % 2 ? 20 : -20), 120 + n * 51, "1.5 V", { class: "cell-volts" });
    return svg("g", { class: "cells" }, svg("rect", { class: "holder", x: 40, y: 80, width: 190, height: 220, rx: 14 }), [0, 1, 2, 3].map(cell), [0, 1, 2, 3].map(volts));
  }

  gears() {
    return svg("g", { class: "gear-motor" },
      svg("rect", { class: "copper", x: 324, y: 540, width: 22, height: 14, rx: 3 }), svg("rect", { class: "copper", x: 324, y: 577, width: 22, height: 14, rx: 3 }),
      svg("rect", { class: "plastic", x: 342, y: 534, width: 20, height: 64, rx: 5 }),
      svg("rect", { class: "steel", x: 356, y: 530, width: 122, height: 72, rx: 8 }),
      svg("rect", { class: "gearbox", x: 460, y: 522, width: 212, height: 88, rx: 14 }),
      svg("rect", { class: "strap", x: 398, y: 524, width: 16, height: 84, rx: 4 }),
      this.wheel.node);
  }

  meter() {
    const mark = (x, y, words, name = "") => text(x, y, words, { class: `meter-mark ${name}` });
    this.dial = svg("path", { class: "dial-hand", d: "M130 500V470" });
    return svg("g", { class: "meter" },
      svg("rect", { class: "meter-body", x: 36, y: 342, width: 188, height: 322, rx: 20 }),
      svg("rect", { class: "meter-screen", x: 56, y: 358, width: 148, height: 58, rx: 7 }), this.shown,
      svg("circle", { class: "dial", cx: 130, cy: 500, r: 38 }), this.dial,
      mark(130, 452, "OFF"), mark(68, 507, "V"), mark(196, 507, "10A"), mark(130, 562, "Ω"),
      ...[76, 130, 184].map((x, n) => svg("g", {}, svg("circle", { class: "socket", cx: x, cy: 634, r: 13 }), mark(x, 610, ["10A", "COM", "V"][n], n ? "small" : "small wanted"))));
  }

  slider([left, middle, right], n, slide) {
    const names = n ? ["S2", "S4"] : ["S1", "S3"];
    const node = svg("g", { class: n ? "slider second-one" : "slider", role: "switch", "aria-label": names.join(" / ") },
      svg("rect", { class: "hit", x: middle - 76, y: 142, width: 152, height: 74, rx: 12 }),
      svg("rect", { class: "slider-body", x: left - 16, y: 162, width: right - left + 32, height: 28, rx: 5 }),
      svg("rect", { class: "slider-slot", x: left - 5, y: 168, width: right - left + 10, height: 16, rx: 3 }),
      svg("rect", { class: "slider-nub", x: middle - 9, y: 166, width: 18, height: 20, rx: 3 }),
      text(left - 36, 183, names[0], { class: "slider-name first" }), text(right + 36, 183, names[1], { class: "slider-name second" }));
    return pressable(node, () => slide(n));
  }

  /** The way of the current from the cells and back, or round the motor alone in a brake. */
  way(on) {
    const [left, right] = [leg(0, on[2]), leg(1, on[3])];
    const inside = `L${ENDS[1].join(" ")}`;
    if (left.rail === right.rail) return `M${left.pin} ${left.rail}${left.forth}${inside}${right.back}Z`;
    const measured = this.step === 3;
    const out = measured ? `M${redLead.start.join(" ")}${redLead.forth}M${blackLead.start.join(" ")}${blackLead.forth}` : `M${red.start.join(" ")}${red.forth}`;
    const home = `L${column(2)} ${ROW.minus}${black.back}`;
    if (left.rail === ROW.plus) return `${out}L${left.pin} ${ROW.plus}${left.forth}${inside}${right.back}${home}`;
    return `${out}L${right.pin} ${ROW.plus}${right.forth}L${ENDS[0].join(" ")}${left.back}${home}`;
  }

  get ready() {
    return this.step > 1 || (this.step === 1 && this.ticks.every(Boolean));
  }

  update(circuit, seconds) {
    const { on, state, amps } = circuit;
    this.node.dataset.step = this.step;
    for (const one of this.node.querySelectorAll(".cable")) one.classList.toggle("in", this.step > 1 || (this.step === 1 && this.ticks[one.dataset.group]));
    this.switches.forEach((one, n) => {
      one.setAttribute("aria-checked", Boolean(on[n]));
      one.classList.toggle("right", Boolean(on[n + 2]));
    });
    this.flow.along(amps > 0.01 && this.ready ? this.way(on) : null);
    this.flow.move((state === "brake" ? Math.sign(circuit.current) : 1) * pace(amps) * seconds);
    this.wheel.turn(circuit.angle * SLOW);
    const digits = this.step === 3 ? amps.toFixed(2) : "";
    if (this.shown.textContent !== digits) this.shown.textContent = digits;
    this.dial.setAttribute("transform", this.step === 3 ? "rotate(90 130 500)" : "");
  }
}
