// The stairs with one thing below them, and how much of it there is under the steps. The thing never changes. Only the unit does, and with it the number.

import { arm } from "../drawing/arm.js";
import { say, svg, text } from "../drawing/draw.js";
import { gearMotor, resistor } from "../drawing/parts.js";
import { digitRow, stairs, width } from "../drawing/stairs.js";
import { STEPS, read, value } from "../drawing/thousands.js";
import { PARTS } from "./sticks.js";
import { ARM, FREE, HAIR, PILL } from "./units.js";

export const THINGS = { // how much, its unit, the step one looks with first, and which steps people use with that unit, where not all of them
  arm: { value: ARM, unit: "m", first: "" },
  amp: { value: FREE, unit: "A", first: "", used: ["", "m"] },
  pill: { value: PILL, unit: "g", first: "m" },
  ohm: { value: value(4.7, "k"), unit: "Ω", first: "k", used: ["k", ""] },
  photo: { value: value(3, "M"), unit: "B", first: "M", used: ["M", "k", ""] },
  hair: { value: HAIR, unit: "m", first: "µ", used: ["k", "", "m", "µ"] },
};
const FLOOR = 654; // y of the line on which the things stand
const LAYOUTS = { // which steps a screen has, and how large
  short: { steps: ["k", "", "m"], rise: 74, foot: 252, size: 1.24, x: 40, y: 62, number: [566, 150] },
  long: { steps: STEPS, rise: 60, foot: 350, size: 1, x: 38, y: 50, number: [566, 116] },
};

function drawings() {
  const motor = gearMotor();
  const robot = arm(PARTS);
  robot.pose([0, 0, 0]);
  robot.holds(false);
  const nodes = {
    amp: svg("g", { transform: `translate(300 ${FLOOR - 112}) scale(0.53)` }, motor.node),
    arm: svg("g", { transform: `translate(290 ${FLOOR - 78}) scale(0.61)` }, robot.node),
    pill: svg("g", { transform: `translate(400 ${FLOOR - 40})` }, svg("circle", { class: "pill", r: 40 }), svg("path", { class: "pill-line", d: "M-40 0H40" })),
    ohm: svg("g", { transform: `translate(270 ${FLOOR - 40})` }, resistor(4700, 160, 50).node),
    photo: svg("g", { transform: `translate(335 ${FLOOR - 92})` }, svg("rect", { class: "photo", width: 130, height: 92, rx: 6 }), svg("circle", { class: "photo-sun", cx: 98, cy: 26, r: 12 }), svg("path", { class: "photo-hill", d: "M8 84V66L44 34L74 62L90 48L122 74V84Z" })),
    hair: svg("path", { class: "hair", d: `M280 ${FLOOR - 36}c60 -60 90 40 140 -10s70 20 100 -10` }),
  };
  return { nodes, motor };
}

export class Climb {
  angle = 0;

  constructor(words, state, press) {
    this.words = words;
    this.state = state;
    this.scenes = Object.entries(LAYOUTS).map(([name, { steps, rise, foot, size, x, y }]) => {
      const [stair, row] = [stairs({ steps, rise, foot, press }), digitRow({ steps })];
      return { name, stair, row, node: svg("g", { transform: `translate(${x + (steps.length === 3 ? (724 - width(steps) * size) / 2 - 70 : 0)} ${y}) scale(${size})` }, stair.node, svg("g", { transform: `translate(0 ${foot + 10})` }, row.node)) };
    });
    this.number = text(0, 0, "", { class: "readout" });
    const { nodes, motor } = drawings();
    Object.assign(this, { things: nodes, motor });
    this.node = svg("svg", { class: "climb-picture", viewBox: "0 0 800 700", role: "group" }, this.scenes.map((one) => one.node), this.number, svg("path", { class: "floor", d: `M200 ${FLOOR}H600` }), Object.values(nodes));
  }

  open(layout) {
    this.layout = layout;
    const [x, y] = LAYOUTS[layout].number;
    for (const [name, one] of Object.entries({ x, y })) this.number.setAttribute(name, one);
    for (const { name, node, row } of this.scenes) {
      node.style.display = name === layout ? "" : "none";
      row.again();
    }
    this.thing = null;
  }

  update(seconds) {
    const { state: { thing, step }, words } = this;
    const { value: amount, unit, used } = THINGS[thing];
    const { stair, row } = this.scenes.find((one) => one.name === this.layout);
    if (thing !== this.thing) row.again();
    this.thing = thing;
    stair.show(unit, step, { ...words.steps, "": words.own[unit] }, used);
    if (row.show(amount, step, seconds, used)) say(this.number, `${read(amount, step)} ${step}${unit}`);
    for (const [name, node] of Object.entries(this.things)) node.style.display = name === thing ? "" : "none";
    this.motor.turn((this.angle += seconds * 3)); // it turns on, whatever unit one looks with
  }
}
