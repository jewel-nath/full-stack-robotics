// F = m·a: one cart at four moments, one below the other. Its speed grows by the same step in each second.

import { force } from "../drawing/cut.js";
import { put, svg, text } from "../drawing/draw.js";
import { wheel } from "../drawing/robot.js";

const ROWS = [150, 300, 450, 600]; // y of the floor, 0 to 3 s
const FAR = 290 / 18; // units for a metre: 18 m are the most that it gets, with 4 m/s²
const [FROM, WIDE, R] = [318, 112, 13];

export class Moments {
  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.rows = ROWS.map((y, n) => {
      const block = svg("rect", { class: "kilo", x: -50, width: 100, rx: 4 });
      const mass = text(0, 0, "", { class: "kilo-word" });
      const own = svg("g", {}, svg("rect", { class: "steel", x: -WIDE / 2, y: -34, width: WIDE, height: 10, rx: 3 }), [-32, 32].map((x) => svg("g", { transform: `translate(${x} ${-R})` }, wheel(R).node)), block, mass);
      const arrow = force("own");
      const speed = text(0, 0, "", { class: "pull-name" });
      return { y, block, mass, own, arrow, speed, node: svg("g", {}, svg("path", { class: "floor", d: `M-900 ${y}H1700` }), text(34, y - 26, `${n} s`, { class: "pull-name", "text-anchor": "start" }), own, arrow.node, speed) };
    });
    this.node = svg("svg", { class: "moments-picture", viewBox: "0 0 800 700", role: "group" }, this.rows.map((one) => one.node));
  }

  open() {}

  update() {
    const { load, want } = this.state;
    const high = 30 + load * 6;
    this.rows.forEach(({ y, block, mass, own, arrow, speed }, n) => {
      const x = FROM + (want / 2) * n * n * FAR;
      own.setAttribute("transform", `translate(${x} ${y})`);
      block.setAttribute("y", -34 - high);
      block.setAttribute("height", high);
      put(mass, 0, -34 - high / 2 + 10, `${load} kg`);
      const long = 14 + load * want * 5;
      arrow.set(x - WIDE / 2 - 8 - long, y - 30, long, 0, n ? "" : `${load * want} N`, [x - WIDE / 2 - 8 - long / 2, y - 56]);
      put(speed, x + WIDE / 2 + 16, y - 26, `${want * n} m/s`, "start");
    });
  }
}
