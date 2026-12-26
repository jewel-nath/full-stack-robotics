// A lever that turns freely, with a weight on both sides, for the question "where must the weight at the back be?".

import { CM } from "../drawing/arm.js";
import { follow, plain, svg, text } from "../drawing/draw.js";
import { area, distance } from "../drawing/force.js";
import { weight } from "./lever.js";
import { CELL, torque } from "./torque.js";

export const FRONT = { mass: 0.2, far: 30 };
export const BACK = { mass: 0.3 };
const [X, Y, FLOOR, HIGH] = [398, 176, 452, 420]; // the joint, the upper edge of the areas, and units for 1 kg

/** Which side goes down: "front", "back", or "level" for neither. */
export function side(back) {
  const more = torque(FRONT.mass, FRONT.far) - torque(BACK.mass, back);
  return Math.abs(more) < 1e-9 ? "level" : more > 0 ? "front" : "back";
}

export class Balance {
  now = { back: 10, tilt: 0 };

  constructor({ sides }, state) {
    this.state = state;
    const marks = Array.from({ length: 6 }, (_, n) => (n + 1) * 5 * CM);
    this.beam = svg("g", {}, svg("rect", { class: "arm-part", x: -32 * CM, y: -10, width: 64 * CM, height: 20, rx: 10 }), svg("path", { class: "ticks-on-lever", d: marks.map((x) => `M${x} -10v20M${-x} -10v20`).join("") }));
    this.weights = [weight(), weight()];
    this.areas = [area("load"), area("load")]; // both sides are pulled by a weight
    this.ways = [distance(), distance()];
    this.node = svg("svg", { class: "balance-picture", viewBox: "0 0 800 700", role: "group" }, text(X + 250, 40, sides.front), text(X - 250, 40, sides.back),
      svg("path", { class: "arm-motor", d: `M${X - 13} ${Y}h26l20 ${FLOOR - Y - 78}h-66z` }), this.areas.map((one) => one.node), this.ways.map((one) => one.node), this.beam, this.weights.map((one) => one.node),
      svg("g", { transform: `translate(${X} ${Y})` }, svg("circle", { class: "joint loose-joint", r: 23 }), svg("circle", { class: "hub", r: 7 })));
  }

  open() {
    Object.assign(this.now, { back: this.state.back, tilt: 0 });
  }

  update(seconds) {
    const { now, state } = this;
    const more = torque(FRONT.mass, FRONT.far) - torque(BACK.mass, state.back);
    now.back = follow(now.back, state.back, seconds * 7);
    now.tilt = follow(now.tilt, Math.max(-11, Math.min(11, more * 5)), seconds * 4); // degrees, for the eye: a free lever would swing right down
    this.beam.setAttribute("transform", `translate(${X} ${Y}) rotate(${now.tilt})`);
    const lean = (now.tilt * Math.PI) / 180;
    [[FRONT.mass, FRONT.far, FRONT.far, 1], [BACK.mass, now.back, state.back, -1]].forEach(([mass, far, goal, way], n) => {
      const [x, y] = [X + way * far * CM * Math.cos(lean), Y + way * far * CM * Math.sin(lean)];
      this.weights[n].set(x, y, mass, `${mass * 1000} g`, x > 640 || (way < 0 && x > 170) ? -1 : 1);
      this.areas[n].set(X, FLOOR, way * far * CM, mass * HIGH, `${plain(torque(mass, goal))} kg·cm`, 160, [CELL.far * CM, CELL.mass * HIGH]);
      this.ways[n].set(X, X + way * far * CM, FLOOR + mass * HIGH + 52, `${goal} cm`);
    });
  }
}
