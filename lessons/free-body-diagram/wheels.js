// How much the front and the rear wheels carry: a flat robot with a heavy battery that can be moved, and below it the two torques as areas of one size.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { area, centre } from "../drawing/force.js";
import { wheel } from "../drawing/robot.js";
import { BASE, LOADED, ROBOT, carried, show } from "./free.js";

const [REAR, WIDE, FLOOR] = [236, 350, 250]; // x of the rear wheel, units between the wheels, and y of the floor
const [R, GAP] = [40, 8];
const PLATE = FLOOR - R - 34; // y of its top

export class Wheels {
  now = { middle: 10 };

  constructor(words, state) {
    Object.assign(this, { state, words: words.names });
    this.floor = svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 24 });
    this.floor.style.opacity = 0.3;
    this.plate = svg("rect", { class: "robot-body", x: REAR - 66, y: PLATE, width: WIDE + 132, height: 26, rx: 8 });
    this.wheels = [REAR, REAR + WIDE].map((x) => svg("g", { transform: `translate(${x} ${FLOOR - R})` }, wheel(R).node));
    this.battery = svg("g", {}, svg("rect", { class: "holder", x: -56, y: -66, width: 112, height: 66, rx: 8 }), svg("rect", { class: "copper", x: 56, y: -48, width: 10, height: 30, rx: 2 }), svg("g", { transform: "translate(0 -33)" }, centre()));
    this.hinge = svg("circle", { class: "hinge", cx: REAR, cy: FLOOR, r: 13 });
    [this.weight, this.rear, this.front] = ["load", "push", "push"].map(force);
    this.areas = [area("load"), area("push")];
    this.plumb = svg("path", { class: "plumb" });
    this.torque = text(REAR + WIDE / 2, 0, "", { class: "pull-name" });
    this.names = [text(REAR - 20, 346, this.words.rear, { class: "wheel-name", "text-anchor": "end" }), text(REAR + WIDE + 22, 346, this.words.front, { class: "wheel-name", "text-anchor": "start" })];
    this.node = svg("svg", { class: "wheels-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.plumb, this.areas.map((one) => one.node), this.torque, this.plate, this.wheels, this.battery, this.hinge, [this.weight, this.rear, this.front].map((one) => one.node), this.names);
  }

  open(key) {
    this.asks = key !== "learn-10";
    this.now.middle = this.goal;
  }
  get goal() {
    return this.asks ? LOADED.middle : this.state.middle;
  }

  update(seconds) {
    const { now, asks, state, words } = this;
    now.middle = follow(now.middle, this.goal, seconds * 7);
    const [weight, base, unit] = asks ? [LOADED.weight, LOADED.base, 3.7] : [ROBOT, BASE, 5.5];
    const cm = WIDE / base;
    const x = REAR + now.middle * cm;
    const { front, rear } = carried(now.middle, weight, base);
    const goal = carried(this.goal, weight, base);
    const known = !asks || state.told;
    this.battery.setAttribute("transform", `translate(${x} ${PLATE})`);
    this.weight.set(x, PLATE - 33, 0, weight * unit, `${words.weight} ${weight} N`, [x, PLATE - 84]);
    const up = (one, at, newtons, says, spot) => one.set(at, FLOOR + GAP + newtons * unit, 0, -newtons * unit, says, spot);
    up(this.rear, REAR, known ? rear : 0, `${show(goal.rear)} N`, [REAR - 20, 300, "end"]);
    up(this.front, REAR + WIDE, known ? front : 0, `${show(goal.front)} N`, [REAR + WIDE + 22, 300, "start"]);
    const [first, second] = [378, 378 + weight * unit + 26];
    this.areas[0].set(REAR, first, now.middle * cm, weight * unit, `${weight} N × ${show(this.goal, 0)} cm`, 230);
    this.areas[1].set(REAR, second, known ? WIDE : 0, front * unit);
    const high = front * unit;
    put(this.torque, REAR + WIDE / 2, second + (high < 40 ? high + 34 : high / 2 + 11), known ? `${show(goal.front)} N × ${base} cm` : ""); // below a strip that is too low for it
    this.plumb.setAttribute("d", `M${x} ${PLATE - 33 + weight * unit}V${first}`);
  }
}
