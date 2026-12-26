// Three things to try the three kinds on: a battery that is emptied, an arm that holds a load, and a lamp that lights a wall.

import { parcel } from "../drawing/arm.js";
import { Flow, follow, put, say, svg, text } from "../drawing/draw.js";
import { lane } from "../drawing/lane.js";
import { robot } from "../drawing/robot.js";
import { columns, squares } from "../drawing/squares.js";
import { DROPS } from "./proportion.js";

const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });

/** Two batteries that hold the same, the second emptied twice as fast. What is in them flows, so it is white beads on ink. */
export class Batteries {
  static HOURS = 2; // that the first one lasts at 1 A
  static PACE = 0.6; // hours a second
  static CASE = { y: 140, wide: 200, high: 318 };
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { y, wide, high } = Batteries.CASE;
    this.all = [1, 2].map((amps, n) => {
      const x = 128 + n * 344;
      const [middle, foot] = [x + wide / 2, y + high];
      const level = rect("charge", x + 12, 0, wide - 24, 0, 6);
      const beads = Array.from({ length: 40 }, (_, k) => svg("circle", { class: "charge-bead", cx: x + 40 + (k % 5) * 30, cy: y + 30 + Math.floor(k / 5) * 36, r: 5 }));
      const [flow, hours, left] = [new Flow(), text(middle, 92, "", { class: "count-words" }), text(middle, 0, "", { class: "charge-word" })];
      flow.along(`M${middle} ${foot}V${foot + 118}`);
      return { amps, level, beads, flow, hours, left, node: svg("g", {}, rect("battery-cap", middle - 38, y - 20, 76, 26, 8), rect("battery-case", x, y, wide, high, 20), level, beads, left, svg("path", { class: "battery-lead", d: `M${middle} ${foot}v118` }), flow.node, hours, text(middle, foot + 172, `${amps} A`, { class: "count-words" })) };
    });
    this.node = picture("batteries-picture", this.all.map((one) => one.node));
  }

  open() {
    this.time = 0;
  }

  /** Both are emptied once more. Resolves when the first one is. */
  start() {
    this.time = 0;
    return new Promise((done) => (this.done = done));
  }

  update(seconds) {
    const { HOURS, PACE, CASE: { y, high } } = Batteries;
    this.time += seconds;
    const last = HOURS / PACE;
    if (this.time > last) {
      this.done?.();
      this.done = null;
    }
    if (this.time > last + 2.4) this.time = 0;
    this.all.forEach((one, n) => {
      const waits = n === 1 && this.state.guess === null;
      const hours = waits ? 0 : Math.min(HOURS / one.amps, this.time * PACE);
      const full = 1 - (hours * one.amps) / HOURS;
      const top = y + 12 + (high - 24) * (1 - full);
      one.level.setAttribute("y", top);
      one.level.setAttribute("height", (high - 24) * full);
      for (const bead of one.beads) bead.style.opacity = bead.getAttribute("cy") > top + 8 ? 1 : 0;
      one.flow.node.style.opacity = !waits && full > 0 ? 1 : 0;
      if (!waits && full > 0) one.flow.move(one.amps * 70 * seconds);
      one.left.setAttribute("class", full > 0 ? "charge-word" : "side-word");
      put(one.left, one.left.getAttribute("x"), full > 0 ? top + 96 : y + high / 2 + 10, full > 0.45 ? this.words.left : full > 0 ? "" : this.words.empty);
      say(one.hours, waits ? "?" : this.words.hours.replace("{n}", hours.toFixed(1)));
    });
  }
}

/** An arm with a motor at its foot and a load at its end. Below, load times distance as a shape: twice as far, two of them. */
export class Arm {
  static AT = { x: 150, y: 226, long: 260 };
  static PIECES = { y: 406, high: 130 };
  now = 1; // how many times as long as at first

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { x, y } = Arm.AT;
    this.beam = rect("arm-part", x - 10, y - 12, 0, 24, 12);
    this.load = svg("g", {}, svg("path", { class: "string", d: "M0 0V32" }), svg("g", { transform: "translate(0 64) scale(2)" }, parcel()));
    const { y: top, high } = Arm.PIECES;
    this.pieces = [0, 1].map((n) => rect("load-square", x + n * Arm.AT.long, top, Arm.AT.long, high));
    [this.unknown, this.far] = [text(x + Arm.AT.long * 1.5, 486, "?", { class: "count-words" }), text(0, 0, words.far, { class: "side-word" })];
    this.node = picture("arm-picture", rect("wall", 28, y - 106, 20, 212, 3), rect("arm-motor", 48, y - 42, 134, 84, 9), this.beam, svg("circle", { class: "joint", cx: x, cy: y, r: 25 }), svg("circle", { class: "hub", cx: x, cy: y, r: 7 }),
      this.load, this.pieces, this.unknown, text(x - 14, 480, words.load, { class: "side-word", "text-anchor": "end" }), this.far);
  }

  open() {
    this.now = 1;
  }

  update(seconds) {
    const { state: { guess } } = this;
    const { x, y, long } = Arm.AT;
    this.now = follow(this.now, guess === null ? 1 : 2, seconds * 4);
    const end = x + this.now * long;
    this.beam.setAttribute("width", end - x + 20);
    this.load.setAttribute("transform", `translate(${end} ${y})`);
    this.pieces[1].style.opacity = guess === null || this.now < 1.96 ? 0 : 1;
    this.unknown.style.opacity = guess === null ? 1 : 0;
    put(this.far, (x + end) / 2, 582, this.words.far);
  }
}

/** A robot lights a wall, from the side, and below the same wall from the front, with its squares: always 16 drops of light, however far they spread. */
export class Light {
  static WALL = 720;
  static CELL = 112;
  static CORNER = [288, 654]; // the lower left one of its squares
  now = 1; // how many times as far away as at first

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { WALL, CELL } = Light;
    this.robot = svg("g", {}, robot().node);
    this.rays = svg("path", { class: "rays" });
    this.cells = squares("wall-cell", 4);
    this.cells.set(columns(4, 2, ...Light.CORNER, CELL), CELL);
    this.drops = Array.from({ length: DROPS }, () => svg("circle", { class: "drop", r: 8.5 }));
    this.each = [text(560, 516, "", { class: "count-words", "text-anchor": "start" }), text(560, 576, "", { class: "side-word", "text-anchor": "start" })];
    this.node = picture("light-picture", this.rays, lane({ y: 292, from: 0, metre: 100 }).node, rect("wall", WALL, 60, 22, 232), this.robot, text(400, 384, words.wall, { class: "side-word" }), rect("dark-wall", 268, 410, 2 * CELL + 40, 2 * CELL + 40, 4), this.cells.node, this.drops, this.each);
  }

  open() {
    this.now = 1;
  }

  update(seconds) {
    const { state: { guess } } = this;
    const { WALL, CELL, CORNER: [x, foot] } = Light;
    this.now = follow(this.now, guess === null ? 1 : 2, seconds * 2.4);
    const [lamp, high, half] = [WALL - this.now * 262, 230, 25 * this.now];
    this.robot.setAttribute("transform", `translate(${lamp - 78} 292) scale(0.85)`);
    this.rays.setAttribute("d", [-1, -0.33, 0.33, 1].map((part) => `M${lamp - 10} ${high}L${WALL} ${high - 34 + part * half}`).join(""));
    const there = this.now > 1.96;
    this.drops.forEach((one, n) => {
      one.setAttribute("cx", x + ((n % 4) + 0.5) * (CELL / 4) * this.now);
      one.setAttribute("cy", foot - (Math.floor(n / 4) + 0.5) * (CELL / 4) * this.now);
    });
    say(this.each[0], String(there ? DROPS / 4 : DROPS));
    say(this.each[1], this.words.each[Number(there)]);
    for (const one of this.each) one.style.opacity = there || this.now < 1.05 ? 1 : 0;
  }
}
