// The pictures of three questions: a stick with two weights, a wheel that has to get to its speed, and an arm whose motor moves nearer to the shoulder.

import { follow, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { wheel } from "../drawing/robot.js";
import { ASKED, MOVED, SPUN } from "./inertia.js";

const M = 800; // units for 1 m of the stick
const CM = 14; // and for 1 cm of the arm
const [SHOULDER, LEVEL] = [140, 330];

export class Still {
  now = { angle: 0, speed: 0, at: MOVED.from };

  constructor(words, state) {
    this.state = state;
    const far = ASKED.far * M;
    this.turns = svg("g", {}, svg("rect", { class: "wood", x: -far - 40, y: -7, width: 2 * far + 80, height: 14, rx: 4 }), [-1, 1].map((side) => svg("circle", { class: "weight-disc", cx: side * far, r: 42 })));
    const words1 = [-1, 1].map((side) => text(400 + side * far, 310, `${ASKED.mass} kg`, { class: "pull-name" }));
    const gaps = [-1, 1].map((side) => {
      const one = distance();
      one.set(400, 400 + side * far, 470, `${ASKED.far} m`);
      return one.node;
    });
    this.stick = svg("g", {}, svg("g", { transform: "translate(400 380)" }, this.turns, svg("circle", { class: "axle-case", r: 24 }), svg("circle", { class: "axle-pin", r: 9 })), (this.names = svg("g", {}, words1, gaps)));
    this.wheel = wheel(170);
    this.rolling = svg("g", {}, svg("g", { transform: "translate(400 330)" }, this.wheel.node), text(400, 590, `I = ${SPUN.inertia} kg·m²`, { class: "pull-name" }), (this.speed = text(400, 90, "", { class: "speed-words" })));
    this.belt = svg("path", { class: "arm-belt" });
    this.motor = svg("rect", { class: "arm-motor", x: -34, y: -40, width: 68, height: 80, rx: 9 });
    this.gap = distance();
    this.arm = svg("g", {}, svg("path", { class: "floor", d: "M-900 600H1700" }), svg("path", { class: "arm-motor", d: `M${SHOULDER - 34} 600V${LEVEL}H${SHOULDER + 34}V600Z` }), svg("rect", { class: "arm-part", x: SHOULDER - 18, y: LEVEL - 18, width: 30 * CM + 36, height: 36, rx: 18 }), svg("rect", { class: "arm-part", x: SHOULDER + 30 * CM - 15, y: LEVEL - 15, width: 170, height: 30, rx: 15 }), this.motor, this.belt, svg("circle", { class: "joint", cx: SHOULDER, cy: LEVEL, r: 21 }), svg("circle", { class: "joint", cx: SHOULDER + 30 * CM, cy: LEVEL, r: 17 }), this.gap.node);
    this.views = { "practice-0": this.stick, "practice-1": this.rolling, "practice-2": this.arm };
    this.node = svg("svg", { class: "still-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.views));
  }

  open(key) {
    for (const [name, one] of Object.entries(this.views)) one.style.display = name === key ? "" : "none";
    this.key = key;
    Object.assign(this.now, { angle: 0, speed: 0, at: this.state.told ? MOVED.to : MOVED.from });
  }

  update(seconds) {
    const { now, state, key } = this;
    if (key === "practice-0") {
      now.angle = state.told ? now.angle + 60 * seconds : 0;
      this.turns.setAttribute("transform", `rotate(${-now.angle})`);
      this.names.style.opacity = state.told ? 0 : 1;
    } else if (key === "practice-1") {
      now.speed = state.told ? Math.min(SPUN.speed, now.speed + (SPUN.speed / SPUN.time) * seconds) : 0;
      now.angle += now.speed * 0.4 * seconds;
      this.wheel.turn(now.angle);
      this.speed.textContent = `${Math.round(now.speed)} rad/s`;
    } else {
      now.at = follow(now.at, state.told ? MOVED.to : MOVED.from, seconds * 4);
      const x = SHOULDER + now.at * CM;
      this.motor.setAttribute("transform", `translate(${x} ${LEVEL})`);
      const elbow = SHOULDER + MOVED.from * CM;
      this.belt.setAttribute("d", elbow - x > 60 ? `M${x} ${LEVEL - 13}H${elbow}M${x} ${LEVEL + 13}H${elbow}` : "");
      this.gap.set(SHOULDER, x, LEVEL - 86, `${Math.round(now.at)} cm`);
    }
  }
}
