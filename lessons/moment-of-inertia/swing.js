// An arm from above that swings to the side, folded or stretched out; an arm that lifts; and a robot with two batteries that turns on the spot.

import { follow, put, svg, text } from "../drawing/draw.js";
import { parcel } from "../drawing/arm.js";
import { distance, turning } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { LIFT, REACH, ROBOT, inertia, lifts, quarter, show, swing } from "./inertia.js";

const CM = 9.4; // units for 1 cm of the arm
const PART = 22; // cm: each of its two parts
const [X, Y] = [400, 560]; // its base

/** The arm from above: two parts and a box at its end. `to(cm, radians)` puts the box so far out in that direction. */
function above() {
  const parts = [0, 1].map(() => svg("rect", { class: "arm-part", x: -15, y: -15, width: PART * CM + 30, height: 30, rx: 15 }));
  const elbow = svg("circle", { class: "joint", r: 13 });
  const box = svg("g", {}, svg("g", { transform: "scale(1.5)" }, parcel()));
  return {
    node: svg("g", {}, svg("circle", { class: "arm-motor", r: 46 }), parts[1], box, parts[0], elbow, svg("circle", { class: "joint", r: 17 })),
    to(cm, angle) {
      const half = Math.acos(Math.min(1, cm / 2 / PART)); // both parts are equally long, so they lean by the same angle to each side
      const [a, b] = [angle + half, angle - half];
      const [ex, ey] = [PART * CM * Math.cos(a), -PART * CM * Math.sin(a)];
      const turn = (one, x, y, radians) => one.setAttribute("transform", `translate(${x} ${y}) rotate(${(-radians * 180) / Math.PI})`);
      turn(parts[0], 0, 0, a);
      turn(parts[1], ex, ey, b);
      elbow.setAttribute("transform", `translate(${ex} ${ey})`);
      turn(box, ex + PART * CM * Math.cos(b), ey - PART * CM * Math.sin(b), angle);
    },
  };
}

export class Reach {
  now = { reach: 40, time: 0 };

  constructor(words, state) {
    Object.assign(this, { state });
    this.arm = above();
    this.arrow = turning("hold", 74);
    this.far = text(0, 0, "", { class: "pull-name" });
    this.torque = text(X, 676, "", { class: "speed-words" });
    this.node = svg("svg", { class: "reach-picture", viewBox: "0 0 800 700", role: "group" }, svg("g", { transform: `translate(${X} ${Y})` }, [10, 20, 30, 40].map((cm) => svg("path", { class: "round-way", d: `M${-cm * CM} 0A${cm * CM} ${cm * CM} 0 0 1 ${cm * CM} 0` })), this.arm.node, this.arrow.node), this.far, this.torque);
  }

  open(key) {
    this.asks = key !== "learn-7";
    Object.assign(this.now, { reach: this.asks ? 20 : this.state.reach, time: 0 });
  }

  /** To the left and back, half of each way speeding up and half braking. A quarter turn at 20 cm takes 1 s when it is asked for. */
  update(seconds) {
    const { now, state, asks } = this;
    const goal = asks ? (state.tried ? 40 : 20) : state.reach;
    now.reach = follow(now.reach, goal, seconds * 5);
    const each = asks ? goal / 20 : 1.4; // s for one way
    now.time = (now.time + seconds) % (2 * each + 1);
    const back = now.time > each + 0.5;
    const t = Math.min(1, (back ? now.time - each - 0.5 : now.time) / each);
    const share = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
    const angle = Math.PI / 4 + (back ? 1 - share : share) * (Math.PI / 2);
    this.arm.to(now.reach, angle);
    const way = (t < 0.5 ? 1 : -1) * (back ? -1 : 1);
    const strong = asks ? 90 : 26 + (swing(goal) / swing(40)) * 90;
    this.arrow.set(90 - way * strong * 0.5, t >= 1 ? 90 - way * strong * 0.5 : 90 + way * strong * 0.5);
    const out = now.reach * CM + 62;
    put(this.far, X + out * Math.cos(angle), Y - out * Math.sin(angle) + 10, `${goal} cm`);
    put(this.torque, X, 676, asks ? (state.tried ? "2 s" : "1 s") : `${show(swing(goal))} N·m`);
  }
}

/** The arm from the side. Beside it stands what its shoulder has to give: to hold, and on top of it to start. */
export class Lift {
  now = { quick: 5, time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.arm = svg("g", {}, svg("rect", { class: "arm-part", x: -18, y: -18, width: 372, height: 36, rx: 18 }), svg("path", { class: "arm-band", d: "M26 0H320" }), svg("g", { transform: "translate(336 0) scale(1.7)" }, parcel()), svg("circle", { class: "joint", r: 20 }));
    this.arrow = turning("hold", 66);
    this.bars = [svg("rect", { class: "bar-hold", x: 560, width: 86 }), svg("rect", { class: "bar-start", x: 560, width: 86 })];
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "lift-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "floor", d: "M-900 640H1700" }), svg("path", { class: "arm-motor", d: "M78 640V400H142V640Z" }), svg("g", { transform: "translate(110 390)" }, this.arm, this.arrow.node), this.bars, this.says);
  }

  open() {
    Object.assign(this.now, { quick: this.state.quick, time: 0 });
  }

  update(seconds) {
    const { now, state, words } = this;
    now.quick = follow(now.quick, state.quick, seconds * 7);
    now.time += seconds;
    const moves = 0.75; // rad, up and down
    const long = state.quick ? Math.sqrt((4 * moves) / state.quick) * 1.6 : 1; // s for one way, a little slower than really
    const round = now.time % (2 * long + 1.6);
    const t = Math.min(1, Math.max(0, round < long + 0.8 ? round / long : (2 * long + 0.8 - round) / long));
    const share = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
    const angle = state.quick ? share * moves : 0;
    this.arm.setAttribute("transform", `rotate(${(-angle * 180) / Math.PI})`);
    this.arrow.set(70, 160);
    const { hold, start } = lifts(now.quick, LIFT);
    const unit = 260; // for 1 N·m
    const foot = 638;
    this.bars[0].setAttribute("y", foot - hold * unit);
    this.bars[0].setAttribute("height", hold * unit);
    this.bars[1].setAttribute("y", foot - (hold + start) * unit);
    this.bars[1].setAttribute("height", start * unit);
    put(this.says[0], 660, foot - (hold * unit) / 2 + 10, words.hold, "start");
    put(this.says[1], 660, foot - (hold + start / 2) * unit + 10, start > 0.12 ? words.start : "", "start");
    put(this.says[2], 603, foot - (hold + start) * unit - 18, `${show(lifts(state.quick, LIFT).all)} N·m`);
  }
}

/** The robot from above. It turns by a quarter and waits, and a clock runs with it. */
export class Spot {
  now = { apart: 20, time: 0, from: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const cell = () => svg("g", {}, svg("rect", { class: "holder", x: -34, y: -58, width: 68, height: 116, rx: 8 }), svg("rect", { class: "copper", x: -12, y: -66, width: 24, height: 9, rx: 2 }));
    this.cells = [cell(), cell()];
    const wheels = [-126, 98].map((y) => svg("rect", { class: "above-wheel", x: -42, y, width: 84, height: 28, rx: 8 }));
    this.robot = svg("g", {}, wheels, svg("rect", { class: "robot-body", x: -232, y: -100, width: 464, height: 200, rx: 34 }), svg("path", { class: "robot-band", d: "M172 -100V100" }), [-46, 46].map((y) => [svg("circle", { class: "robot-eye", cx: 206, cy: y, r: 15 }), svg("circle", { class: "robot-pupil", cx: 212, cy: y, r: 7 })]), this.cells);
    this.far = distance();
    this.says = text(400, 664, "", { class: "pull-name" });
    this.clock = clock({ x: 720, y: 60 });
    this.node = svg("svg", { class: "spot-picture", viewBox: "0 0 800 700", role: "group" }, svg("g", { transform: "translate(400 350)" }, svg("circle", { class: "round-way", r: 262 }), (this.turns = svg("g", {}, this.robot, this.far.node))), this.says, this.clock.node);
  }

  open() {
    Object.assign(this.now, { apart: this.state.apart, time: 0, from: 0 });
  }

  update(seconds) {
    const { now, state, words } = this;
    if (now.goal !== state.apart) Object.assign(now, { goal: state.apart, time: 0 });
    now.apart = follow(now.apart, state.apart, seconds * 7);
    const { time } = quarter(state.apart, ROBOT);
    now.time += seconds;
    if (now.time > time + 0.9) Object.assign(now, { time: 0, from: (now.from + 90) % 360 });
    const t = Math.min(1, now.time / time);
    const share = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
    this.turns.setAttribute("transform", `rotate(${-(now.from + share * 90)})`);
    const out = now.apart * 8;
    this.cells.forEach((one, n) => one.setAttribute("transform", `translate(${(n ? 1 : -1) * Math.max(35, out)} 0)`)); // in the middle they lie side by side
    this.clock.show(Math.min(time, now.time));
    put(this.says, 400, 664, words.quarter.replace("{n}", show(time, 1)));
  }
}

export const boxInertia = (cm) => inertia(REACH.load, cm / 100);
