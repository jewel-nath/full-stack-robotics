// The robot of this lesson from the side, facing right: a base on wheels, and a rack in which the battery can sit anywhere. 10 units are 1 cm.

import { svg } from "../drawing/draw.js";
import { centre } from "../drawing/force.js";
import { wheel } from "../drawing/robot.js";
import { HALF, MIDDLE, centreOf } from "./mass.js";

export const CM = 10;
export const TOP = 41 * CM; // how high it is
export const LYING = 74; // degrees: then it lies on its front
const R = 40; // of its wheels

/** It stands on y = 0, its middle at x = 0. `set({ along, up, half })` puts the battery and the wheels, in cm. `lean(degrees)` tilts it over its front wheels. */
export function tower({ marked = true } = {}) {
  const wheels = [wheel(R), wheel(R)];
  const body = svg("rect", { class: "robot-body", y: -86, height: 42, rx: 11 });
  const band = svg("path", { class: "robot-band" });
  const eye = svg("g", {}, svg("circle", { class: "robot-eye", r: 11 }), svg("circle", { class: "robot-pupil", cx: 4, r: 5 }));
  const shelf = svg("rect", { class: "shelf", width: 272, x: -136, y: 30, height: 8, rx: 3 });
  const battery = svg("g", { class: "tower-battery" }, svg("rect", { class: "holder", x: -50, y: -30, width: 100, height: 60, rx: 8 }), svg("rect", { class: "copper", x: 50, y: -14, width: 9, height: 28, rx: 2 }));
  const mark = svg("g", {}, centre());
  const node = svg("g", { class: "tower" },
    svg("rect", { class: "rack", x: -78, y: -392, width: 15, height: 312, rx: 4 }), svg("rect", { class: "rack", x: 63, y: -392, width: 15, height: 312, rx: 4 }), svg("rect", { class: "robot-body", x: -92, y: -TOP, width: 184, height: 22, rx: 8 }),
    body, band, eye, wheels.map((one) => one.node), shelf, battery, mark);
  const own = { half: HALF, x: 0, high: 0 };
  mark.style.display = marked ? "" : "none";
  const set = ({ along = 0, up = MIDDLE, half = HALF } = {}) => {
    Object.assign(own, { half }, centreOf(along, up));
    const wide = half * CM + 26;
    for (const [name, value] of Object.entries({ x: -wide, width: 2 * wide })) body.setAttribute(name, value);
    band.setAttribute("d", `M${-wide} -56H${wide}`);
    eye.setAttribute("transform", `translate(${wide - 22} -70)`);
    wheels.forEach((one, n) => one.node.setAttribute("transform", `translate(${(n ? 1 : -1) * half * CM} ${-R})`));
    shelf.setAttribute("transform", `translate(0 ${-up * CM})`);
    battery.setAttribute("transform", `translate(${along * CM} ${-up * CM})`);
    mark.setAttribute("transform", `translate(${own.x * CM} ${-own.high * CM}) scale(1.35)`);
  };
  set();
  return {
    node, set, own,
    turn: (angle) => wheels.forEach((one) => one.turn(angle)),
    lean: (tilt) => node.setAttribute("transform", tilt ? `rotate(${tilt.toFixed(2)} ${own.half * CM} 0)` : ""),
    /** Where a place of the robot is after it was tilted: so many cm along and up, in units. */
    at(along, up, tilt = 0) {
      const turn = (tilt * Math.PI) / 180;
      const [dx, dy] = [(along - own.half) * CM, -up * CM];
      return [own.half * CM + dx * Math.cos(turn) - dy * Math.sin(turn), dx * Math.sin(turn) + dy * Math.cos(turn)];
    },
  };
}

/** A string with a nut at its end. `set(x, from, to)` hangs it. */
export function plumb() {
  const [line, nut] = [svg("path", { class: "plumb-string" }), svg("path", { class: "plumb-nut", d: "M-13 -22H13L20 -11L13 0H-13L-20 -11Z" })];
  return {
    node: svg("g", { class: "plumb-line" }, line, nut),
    set(x, from, to) {
      line.setAttribute("d", `M${x.toFixed(1)} ${from.toFixed(1)}V${(to - 20).toFixed(1)}`);
      nut.setAttribute("transform", `translate(${x.toFixed(1)} ${to.toFixed(1)})`);
    },
  };
}
