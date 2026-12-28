// One pull that works in two directions: a drone that drags a crate, and the weight of a robot on a slope. And a drone that hovers.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { robot } from "../drawing/robot.js";
import { CLIMBER, DRONE, GRAVITY, HEAVY, ROPE, along, show, up } from "./force.js";

const FLOOR = 560; // y
const CRATE = [210, 470]; // where the rope is tied to the crate
const FOOT = [80, 524]; // of the slope
const LONG = 660; // units of it
const HIGH = 62; // units from the slope to the middle of the robot
const radians = (degrees) => (degrees * Math.PI) / 180;

/** A small drone from the side, round the place where its rope is tied. */
export const drone = () => svg("g", { class: "drone" }, [-62, 62].map((x) => [svg("rect", { class: "arm-motor", x: x - 9, y: -52, width: 18, height: 24, rx: 4 }), svg("ellipse", { class: "rotor-disc", cx: x, cy: -56, rx: 46, ry: 6 })]),
  svg("path", { class: "drone-arm", d: "M-62 -30L-20 -22H20L62 -30" }), svg("rect", { class: "robot-body", x: -36, y: -40, width: 72, height: 34, rx: 13 }), svg("circle", { class: "robot-eye", cx: 20, cy: -25, r: 8 }), svg("circle", { class: "robot-pupil", cx: 23, cy: -25, r: 3.5 }));

export class Slant {
  now = { lean: 30, slope: 20 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.drone = drone();
    this.hover = drone();
    this.rope = svg("path", { class: "pull-rope" });
    this.lines = svg("path", { class: "part-lines" });
    this.main = { hold: arrow("hold"), load: arrow("load") };
    this.parts = { hold: [arrow("hold pale-pull"), arrow("hold pale-pull")], load: [arrow("load pale-pull"), arrow("load pale-pull")] };
    this.names = [0, 1, 2, 3].map((n) => text(0, 0, "", { class: n ? "pull-name" : "pull-name main" }));
    this.robot = robot();
    this.climber = svg("g", { class: "see-through" }, this.robot.node);
    this.ramp = svg("path", { class: "ramp" });
    this.angle = text(0, 0, "", { class: "angle-word" });
    this.arc = svg("path", { class: "sector-line" });
    this.ground = svg("path", { class: "slant-floor", d: `M-900 ${FLOOR}H1700` });
    this.crate = svg("g", { class: "crate" }, svg("rect", { class: "crate-body", x: CRATE[0] - 130, y: FLOOR - 118, width: 130, height: 116, rx: 7 }), svg("path", { class: "crate-boards", d: `M${CRATE[0] - 130} ${FLOOR - 80}h130M${CRATE[0] - 130} ${FLOOR - 40}h130` }), svg("circle", { class: "crate-hook", cx: CRATE[0], cy: CRATE[1], r: 9 }));
    this.node = svg("svg", { class: "slant-picture", viewBox: "0 0 800 700", role: "group" }, this.ground, this.ramp, this.arc, this.angle, this.crate, this.rope, this.climber, this.drone, this.hover, this.lines, Object.values(this.parts).flat().map((one) => one.node), Object.values(this.main).map((one) => one.node), this.names);
  }

  open(key) {
    this.key = key;
    const [drags, climbs, hovers] = [key === "learn-5", key === "learn-6" || key === "practice-2", key === "practice-1"];
    Object.assign(this, { drags, climbs, hovers });
    for (const [node, on] of [[this.ground, drags], [this.crate, drags], [this.drone, drags], [this.rope, drags], [this.ramp, climbs], [this.climber, climbs], [this.arc, climbs || drags], [this.angle, climbs || drags], [this.hover, hovers]]) node.style.display = on ? "" : "none";
    Object.assign(this.now, { lean: this.state.lean, slope: this.state.slope });
    this.time = 0;
  }

  update(seconds) {
    this.time += seconds;
    this.now.lean = follow(this.now.lean, this.state.lean, seconds * 6);
    this.now.slope = follow(this.now.slope, this.state.slope, seconds * 6);
    if (this.drags) this.drag();
    if (this.climbs) this.climb();
    if (this.hovers) this.hang();
  }

  /** An arrow and its two parts: from (x, y), with the part along `turn` degrees and the one a right angle on from it. */
  split(kind, [x, y], newtons, unit, angle, turn, words, places) {
    const other = kind === "hold" ? "load" : "hold";
    this.main[other].set(0, 0, 0, 0);
    this.parts[other].forEach((one) => one.set(0, 0, 0, 0));
    const [dx, dy] = [Math.cos(radians(angle)), -Math.sin(radians(angle))].map((one) => one * newtons * unit);
    const long = newtons * unit * Math.cos(radians(angle - turn));
    const [ax, ay] = [Math.cos(radians(turn)) * long, -Math.sin(radians(turn)) * long];
    const [bx, by] = [dx - ax, dy - ay];
    this.main[kind].set(x, y, dx, dy);
    this.parts[kind][0].set(x, y, ax, ay);
    this.parts[kind][1].set(x, y, bx, by);
    this.lines.setAttribute("d", `M${x + ax} ${y + ay}L${x + dx} ${y + dy}L${x + bx} ${y + by}`);
    const ends = [[dx, dy], [ax, ay], [bx, by]];
    ends.forEach(([ex, ey], n) => {
      const [sideX, sideY, anchor] = places[n];
      put(this.names[n], x + ex + sideX, y + ey + sideY, Math.hypot(ex, ey) < 14 ? "" : words[n], anchor);
    });
    put(this.names[3], 0, 0, "");
  }

  drag() {
    const { now: { lean }, state } = this;
    const [x, y] = CRATE;
    const far = 400;
    const [dx, dy] = [far * Math.cos(radians(lean)), -far * Math.sin(radians(lean))];
    const sway = Math.sin(this.time * 2) * 3;
    this.rope.setAttribute("d", `M${x} ${y}L${x + dx} ${y + dy + sway}`);
    this.drone.setAttribute("transform", `translate(${x + dx} ${y + dy + sway})`);
    this.split("hold", CRATE, ROPE, 13, lean, 0, [`${ROPE} N`, `${show(along(ROPE, state.lean))} N`, `${show(up(ROPE, state.lean))} N`], [[lean > 60 ? 24 : -10, lean > 60 ? 40 : -26, lean > 60 ? "start" : "end"], [6, 44, "end"], [-24, 8, "end"]]);
    this.turn(CRATE, 74, 0, lean, `${state.lean}°`);
  }

  climb() {
    const { now: { slope }, state } = this;
    const [x, y] = FOOT;
    const lean = radians(slope);
    const at = (far, high) => [x + far * Math.cos(lean) - high * Math.sin(lean), y - far * Math.sin(lean) - high * Math.cos(lean)];
    const top = at(LONG, 0);
    this.ramp.setAttribute("d", `M${x} ${y}H${top[0]}V${top[1]}Z`);
    this.climber.setAttribute("transform", `translate(${at(360, 0).join(" ")}) rotate(${-slope})`);
    const asked = this.key === "practice-2";
    const weight = asked ? HEAVY.kg * GRAVITY : CLIMBER;
    const known = !asked || state.told;
    this.split("load", at(360, HIGH), weight, asked ? 12 : 23, 270, 180 + slope, [known ? `${show(weight)} N` : "? N", known ? `${show(up(weight, state.slope))} N` : "? N", asked ? "" : `${show(along(weight, state.slope))} N`], [slope > 24 ? [18, 14, "start"] : [-18, 2, "end"], [-16, 4, "end"], [22, 8, "start"]]);
    if (asked) put(this.names[3], ...at(300, 176), `${HEAVY.kg} kg`);
    this.turn(FOOT, 150, 0, slope, `${state.slope}°`);
  }

  /** A drone that hovers: the earth pulls it down as hard as its rotors push it up. */
  hang() {
    const { state: { told }, words } = this;
    const y = 330 + Math.sin(this.time * 1.7) * 5;
    this.hover.setAttribute("transform", `translate(400 ${y}) scale(1.7)`);
    for (const one of [...this.parts.hold, ...this.parts.load]) one.set(0, 0, 0, 0);
    this.lines.setAttribute("d", "");
    const long = DRONE * GRAVITY * 13;
    this.main.load.set(400, y - 6, 0, long);
    this.main.hold.set(400, y - 72, 0, told ? -long : 0);
    const force = told ? `${show(DRONE * GRAVITY)} N` : "? N";
    [[430, y + long, force], [474, y + 26, `${DRONE} kg`], [430, 130, force], [430, 92, words.rotors]].forEach(([x, down, says], n) => put(this.names[n], x, down, says, "start"));
  }

  turn([x, y], r, from, to, words) {
    const spot = (angle, far = r) => [x + far * Math.cos(radians(angle)), y - far * Math.sin(radians(angle))];
    this.arc.setAttribute("d", to - from < 2 ? "" : `M${spot(from).join(" ")}A${r} ${r} 0 0 0 ${spot(to).join(" ")}`);
    const [wx, wy] = spot((from + to) / 2, r + 40);
    put(this.angle, wx, wy + 10, to - from < 8 ? "" : words);
  }
}
