// The same circuit with real parts on a table. Two slide switches do the work of four: each joins its middle pin to the left one (+ rail)
// or to the right one (− rail). So the left switch is S1 and S3 in one, and the right switch S2 and S4.
//
// WIRES and SLIDES are the wiring, hole by hole. The picture is drawn from them, and circuit.test.js checks them.

import { Flow, pace, pressable, svg, text } from "../drawing/draw.js";
import { breadboard, cable, cells, gearMotor, meter, place } from "../drawing/parts.js";
import { SLOW } from "../drawing/robot.js";

export const SLIDES = [["H8", "H9", "H10"], ["H20", "H21", "H22"]]; // the three pins of each switch
export const WIRES = [ // the step of the building, the colour, from where to where, and how it bends on the way
  { step: 0, colour: "red", from: "+8", to: "J8", bends: [[-6, 18, -6, -16]] },
  { step: 0, colour: "red", from: "+20", to: "J20", bends: [[-6, 18, -6, -16]] },
  { step: 1, colour: "black", from: "-10", to: "J10", bends: [[6, 11, 6, -10]] },
  { step: 1, colour: "black", from: "-22", to: "J22", bends: [[6, 11, 6, -10]] },
  { step: 2, colour: "green", from: "F9", to: "motor 1", bends: [[442, 330, 336, 380, 312, 460], [300, 505, 300, 548]] },
  { step: 2, colour: "violet", from: "F21", to: "motor 2", bends: [[622, 400, 310, 390, 288, 490], [277, 545, 290, 584]] },
  { step: 3, colour: "black", from: "battery −", to: "-2", bends: [[296, 262, 280, 112]] },
  { step: 3, colour: "red", from: "battery +", to: "+2", bends: [[262, 118, 290, 94]], when: "direct" },
  { step: 3, colour: "red", from: "battery +", to: "meter 10A", bends: [[250, 118, 246, 160, 246, 210], [246, 330, 246, 480, 244, 590], [238, 694, 76, 704]], when: "measured" },
  { step: 3, colour: "black", from: "meter COM", to: "+2", bends: [[130, 676, 260, 684, 264, 580], [266, 440, 264, 280, 266, 180], [270, 118, 296, 94]], when: "measured" },
];
const [BOARD, CELLS, MOTOR, METER] = [[300, 70], [40, 80], [324, 460], [36, 342]];
const MEASURE = 3; // the step in which the meter is in the circuit

export class Bench {
  step = 0;
  ticks = new Set();

  /** `slide(n)` hears which of the two switches was pushed. */
  constructor(words, slide) {
    const [board, holder, motor, dmm] = [breadboard(), cells(), gearMotor(), meter()];
    Object.assign(this, { motor, meter: dmm });
    const put = ([x, y], [dx, dy]) => [x + dx, y + dy];
    this.spots = { "motor 1": put(MOTOR, motor.ends[0]), "motor 2": put(MOTOR, motor.ends[1]), "battery +": put(CELLS, holder.plus), "battery −": put(CELLS, holder.minus), "meter 10A": put(METER, dmm.sockets["10A"]), "meter COM": put(METER, dmm.sockets.COM) };
    this.at = (name) => this.spots[name] ?? put(BOARD, board.at(name));
    this.cables = WIRES.map((wire) => ({ ...wire, ...this.cable(wire) }));
    this.flow = new Flow();
    this.switches = SLIDES.map((pins, n) => this.slider(pins, n, slide));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" },
      place(board.node, ...BOARD), place(holder.node, ...CELLS), place(motor.node, ...MOTOR), svg("g", { class: "with-meter" }, place(dmm.node, ...METER)),
      this.switches,
      this.cables.map((one) => (one.node = svg("g", { class: `cable ${one.colour} ${one.when ?? ""}` }, svg("path", { d: one.d, pathLength: 1 })))),
      this.flow.node, this.kit(words.kit));
  }

  /** Short bends are given from the two ends, long ones as places on the table. */
  cable({ from, to, bends }) {
    const [a, b] = [this.at(from), this.at(to)];
    if (Math.abs(bends[0][0]) < 20) {
      const [[x1, y1, x2, y2]] = bends;
      return cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
    }
    return cable(a, ...bends.map((one, n) => (n === bends.length - 1 ? [...one, ...b] : one)));
  }

  slider(pins, n, slide) {
    const [left, middle, right] = pins.map((pin) => this.at(pin)[0]);
    const names = n ? ["S2", "S4"] : ["S1", "S3"];
    return pressable(svg("g", { class: `slider slider-${n + 1}`, role: "switch", "aria-label": names.join(" / ") },
      svg("rect", { class: "hit", x: middle - 76, y: 142, width: 152, height: 74, rx: 12 }),
      svg("rect", { class: "slider-body", x: left - 16, y: 162, width: right - left + 32, height: 28, rx: 5 }),
      svg("rect", { class: "slider-slot", x: left - 5, y: 168, width: right - left + 10, height: 16, rx: 3 }),
      svg("rect", { class: "slider-nub", x: middle - 9, y: 166, width: 18, height: 20, rx: 3 }),
      text(left - 36, 183, names[0], { class: "slider-name first" }), text(right + 36, 183, names[1], { class: "slider-name second" })), () => slide(n));
  }

  /** The names of the parts, and a few loose wires, for the first step. */
  kit(words) {
    const loose = [["red", 258], ["black", 280], ["green", 302]].map(([colour, x]) => svg("g", { class: `loose ${colour}` }, svg("path", { d: `M${x} 412C${x - 12} 432 ${x + 26} 444 ${x + 12} 468` })));
    return svg("g", { class: "kit" }, loose, text(540, 54, words.board), text(135, 64, words.battery), text(542, 435, words.switches, { "text-anchor": "start" }), text(414, 636, words.motor), text(130, 328, words.meter), text(336, 500, words.wires));
  }

  /** Whether the battery is in. */
  get ready() {
    return this.step > 1 || (this.step === 1 && this.ticks.size === 4);
  }

  /** The way of the current from the cells and back, or round the motor alone in a brake. */
  way(on) {
    const line = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const find = (from, to, when) => this.cables.find((one) => one.from === from && one.to === to && (!one.when || one.when === when));
    const leg = (n, right) => { // from its rail through switch n to its end of the motor, and back
      const [column, middle] = [SLIDES[n][right ? 2 : 0].slice(1), SLIDES[n][1].slice(1)];
      const rail = `${right ? "-" : "+"}${column}`;
      const [wire, lead] = [find(rail, `J${column}`), find(`F${middle}`, `motor ${n + 1}`)];
      return {
        rail, minus: right,
        forth: `${wire.forth}${line(`H${column}`, `H${middle}`, `F${middle}`)}${lead.forth}`,
        back: `${lead.back}${line(`H${middle}`, `H${column}`, `J${column}`)}${wire.back}`,
      };
    };
    const [left, right] = [leg(0, Boolean(on[2])), leg(1, Boolean(on[3]))];
    if (left.minus === right.minus) return `M${this.at(left.rail).join(" ")}${left.forth}${line("motor 2")}${right.back}Z`;
    const start = (one) => `M${one.start.join(" ")}${one.forth}`;
    const out = this.step === MEASURE ? start(find("battery +", "meter 10A", "measured")) + start(find("meter COM", "+2", "measured")) : start(find("battery +", "+2", "direct"));
    const [first, second, end] = left.minus ? [right, left, "motor 1"] : [left, right, "motor 2"];
    return `${out}${line(first.rail)}${first.forth}${line(end)}${second.back}${line("-2")}${find("battery −", "-2").back}`;
  }

  update(circuit, seconds) {
    const { on, state, amps } = circuit;
    this.node.dataset.step = this.step;
    for (const one of this.cables) one.node.classList.toggle("in", this.step > 1 || (this.step === 1 && this.ticks.has(one.step)));
    this.switches.forEach((one, n) => {
      one.setAttribute("aria-checked", Boolean(on[n]));
      one.classList.toggle("right", Boolean(on[n + 2]));
    });
    this.flow.along(amps > 0.01 && this.ready ? this.way(on) : null);
    this.flow.move((state === "brake" ? Math.sign(circuit.current) : 1) * pace(amps) * seconds);
    this.motor.turn(circuit.angle * SLOW);
    const measured = this.step === MEASURE;
    this.meter.show(measured ? amps.toFixed(2) : "", "A");
    this.meter.dial(measured ? "10A" : "OFF");
  }
}
