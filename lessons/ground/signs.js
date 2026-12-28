// The diagram of a small robot (Learn 4): all wires back to the battery drawn, or the sign for ground in their place. Every one of them is one node.

import { svg, text, tint } from "../drawing/draw.js";
import { batterySign, groundSign } from "../drawing/symbols.js";

const [TOP, FOOT, SIGN] = [120, 610, 474]; // y of the wire from +, of the wire back to −, and of the signs
const [BATTERY, THINGS] = [130, { light: 330, brain: 510, motor: 690 }]; // x
const [FROM, HIGH] = [246, 120]; // y where a thing begins, and how high it is

export class Signs {
  wires = true;

  constructor({ names }) {
    const wire = (d, volts, name = "") => svg("path", { class: `wire ${name}`, d, style: `stroke:${tint(volts)}` });
    const all = Object.entries(THINGS);
    this.back = [wire(`M${BATTERY} ${SIGN - 20}V${FOOT}H${THINGS.motor}`, 0), all.map(([, x]) => wire(`M${x} ${SIGN - 20}V${FOOT}`, 0)), all.slice(0, -1).map(([, x]) => svg("circle", { class: "contact", cx: x, cy: FOOT, r: 9 }))];
    this.signs = [BATTERY, ...Object.values(THINGS)].map((x) => svg("g", { transform: `translate(${x} ${SIGN - 14})` }, groundSign()));
    this.drawn = svg("g", { class: "drawn-back" }, this.back);
    this.instead = svg("g", { class: "drawn-signs" }, this.signs, [BATTERY, ...Object.values(THINGS)].map((x) => text(x, SIGN + 78, "GND", { class: "sign-name" })));
    const thing = ([name, x]) => [wire(`M${x} ${TOP}V${FROM}`, 1), wire(`M${x} ${FROM + HIGH}V${SIGN - 20}`, 0), svg("rect", { class: "diagram-thing", x: x - 74, y: FROM, width: 148, height: HIGH, rx: 14 }), text(x, FROM + HIGH / 2 + 10, names[name], { class: "diagram-name" })];
    this.node = svg("svg", { class: "signs", viewBox: "0 0 800 700", role: "group" }, this.drawn, this.instead,
      wire(`M${BATTERY} ${FROM + 4}V${TOP}H${THINGS.motor}`, 1), wire(`M${BATTERY} ${FROM + 118}V${SIGN - 20}`, 0), all.map(thing), all.slice(0, -1).map(([, x]) => svg("circle", { class: "contact", cx: x, cy: TOP, r: 9 })),
      svg("g", { transform: `translate(${BATTERY} ${FROM + 60})` }, batterySign()));
  }

  update() {
    this.drawn.classList.toggle("away", !this.wires);
    this.instead.classList.toggle("away", this.wires);
  }
}
