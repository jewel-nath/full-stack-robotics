// The motor with a window in it, in the circuit of diagram.js: the long wire of its coil, and the battery that the motor is itself while it turns.
// In the lesson on the DC motor the same two stand on each other.

import { Fade, say, short, svg, text, tint } from "../drawing/draw.js";
import { lying } from "../drawing/ladder.js";
import { zigzag } from "../drawing/symbols.js";
import { BATTERY } from "./circuit.js";

const [LEFT, RIGHT, ROOM, HIGH] = [404, 596, 8, 68]; // x of its two sides, how far its inside is from them, and how high it is
const VOLT = 24; // units for a volt of the motor's own
const [TEETH, SWING] = [5, 14]; // of the zigzag, and how far it goes up and down

export class MotorWindow {
  coil = [LEFT, LEFT]; // x, from where to where the coil's wire runs
  hides = [LEFT, LEFT]; // and the cell, in which no beads are drawn, so that one can read its volts

  /** `ohms` are the words above it, over the volts that fall in the coil, and y is the middle of its wire. */
  constructor(ohms, y) {
    this.y = y;
    this.falls = text(LEFT + 26, y - 110, "", { class: "coil-says" });
    this.cell = lying({ y, volt: VOLT, full: BATTERY });
    this.fade = new Fade([LEFT, y], [RIGHT, y]);
    this.wire = svg("path", { class: "inner coil-wire", stroke: this.fade.paint });
    this.ends = [[LEFT + 3, LEFT + ROOM], [RIGHT - ROOM, RIGHT - 3]].map(([from, to]) => svg("path", { class: "wire", d: `M${from} ${y}H${to}` }));
    const top = y - HIGH / 2;
    this.node = svg("g", { class: "motor-window" }, this.fade.node, svg("rect", { class: "motor-face", x: LEFT, y: top, width: RIGHT - LEFT, height: HIGH, rx: 16 }), this.ends, this.wire, this.cell.node,
      svg("circle", { class: "motor-face small", cx: LEFT + 4, cy: top, r: 17 }), text(LEFT + 4, top + 7, "M", { class: "small-m" }), text(LEFT + 26, y - 144, ohms, { class: "coil-says" }), this.falls);
  }

  /** The motor of a circuit as it is now. With `plain` its coil is just a wire: the zigzag comes on the screen that speaks of its ohms. */
  show({ own, speed, wires, volts }, plain) {
    const [left, right] = [LEFT + ROOM, RIGHT - ROOM];
    const back = speed < 0; // then the + of its cell is on the right
    const foot = back ? left : right; // the cell's − end
    const head = foot + (back ? 1 : -1) * own * VOLT; // and its + end, where the coil's wire begins
    this.cell.show(back ? -own : own, foot);
    this.hides = back ? [foot, head] : [head, foot];
    this.coil = back ? [head, right] : [left, head];
    this.plain = plain;
    const [from, to] = this.coil;
    this.wire.setAttribute("d", `M${from} ${this.y}${plain ? `H${to}` : zigzag(to - from, SWING, { teeth: TEETH })}`);

    const loose = wires.left === "loose"; // joined to nothing: no current, so nothing falls in the coil
    const ends = ["left", "right"].map((side) => Number(!loose && wires[side] !== "minus")); // the voltage at its two sides, as parts of the full one
    const top = own / volts + ends[back ? 0 : 1]; // and at the cell's +
    const other = loose ? top : ends[back ? 1 : 0];
    this.fade.set(...(back ? [top, other] : [other, top]));
    for (const [name, x] of Object.entries({ x1: from, x2: to })) this.fade.node.setAttribute(name, x);
    this.ends.forEach((one, n) => (one.style.stroke = loose ? "var(--loose)" : tint(ends[n])));
    say(this.falls, `${short(Math.abs(top - other) * volts)} V`);
  }

  /** Where a bead at x really is, while it follows the zigzag up and down. */
  bend(x, y) {
    const [from, to] = this.coil;
    if (this.plain || y !== this.y || x <= from || x >= to) return [x, y];
    return [x, y - ((2 * SWING) / Math.PI) * Math.asin(Math.sin(((x - from) / (to - from)) * TEETH * Math.PI))];
  }
}
