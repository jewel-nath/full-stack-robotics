// The camera on a robot in a room, with one matrix for each step, and the one that they make together.

import { follow, svg, text } from "../drawing/draw.js";
import { axes, plan, standing } from "../drawing/frame.js";
import { EYE, PLACED, ROBOT, SEEN, SPOTTED, after, applied, rows, turning } from "./grid.js";
import { brackets } from "./paper.js";

const FLOOR = { at: [170, 458], step: 98, across: [0, 5], up: [0, 4], numbers: true };
const PLACES = { "practice-0": null, "practice-3": { x: 3, y: 1, looks: 90 } };

export class Chain {
  now = { share: 0 };

  constructor(words, state) {
    this.state = state;
    const { names } = words;
    this.floor = plan(FLOOR);
    this.room = axes("room");
    this.own = axes("body");
    this.robot = standing(1.5);
    this.eye = svg("g", {}, svg("rect", { class: "camera", x: -13, y: -9, width: 26, height: 18, rx: 5 }));
    this.robot.node.append(this.eye);
    this.sight = svg("path", { class: "sight" });
    this.ball = svg("circle", { class: "ball", r: 15 });
    this.map = svg("g", {}, this.floor.node, this.room.node, this.sight, this.own.node, this.robot.node, this.ball);
    const cell = [70, 46];
    this.all = [0, 1, 2].map((n) => brackets({ x: [128, 400, 672][n], y: 586, shape: [3, 3], cell }));
    this.signs = [text(264, 598, "×", { class: "matrix-number" }), text(536, 598, "=", { class: "matrix-number" })];
    this.names = names.chain.map((one, n) => text([128, 400, 672][n], 692, one, { class: "order-word" }));
    this.equation = svg("g", { class: "equation" }, this.all.map((one) => one.node), this.signs, this.names);
    this.single = brackets({ x: 400, y: 590, shape: [3, 3], cell: [86, 48] });
    this.task = [brackets({ x: 300, y: 330, shape: [2, 2], cell: [110, 86] }), brackets({ x: 580, y: 330, shape: [2, 1], cell: [110, 86] })];
    this.node = svg("svg", { class: "chain-picture", viewBox: "0 0 800 700", role: "group" }, this.map, this.equation, this.single.node, this.task.map((one) => one.node));
  }

  open(key) {
    this.key = key;
    const alone = key === "practice-0";
    this.robotOnly = PLACES[key];
    this.map.style.display = alone ? "none" : "";
    this.equation.style.display = this.robotOnly || alone ? "none" : "";
    this.single.node.style.display = this.robotOnly ? "" : "none";
    for (const one of this.task) one.node.style.display = alone ? "" : "none";
    this.task[0].set([["3", "1"], ["0", "2"]]);
    this.task[1].set([["2"], ["1"]]);
    this.single.set(rows(ROBOT));
    const { x, y, looks } = this.robotOnly ?? { x: 1, y: 1, looks: 30 };
    const { spot } = this.floor;
    this.robot.set(spot([x, y]), looks);
    this.eye.style.opacity = this.robotOnly ? 0 : 1;
    this.eye.setAttribute("transform", "translate(0 -50)");
    this.room.set(spot([0, 0]), 0, 516, 406);
  }

  update(seconds) {
    const { state, key, robotOnly, now } = this;
    if (key === "practice-0") return;
    const { spot } = this.floor;
    const line = (a, b) => `M${spot(a).join(" ")}L${spot(b).join(" ")}`;
    if (robotOnly) {
      this.own.set(spot([3, 1]), 90, 100);
      this.ball.style.opacity = state.told ? 1 : 0;
      this.ball.setAttribute("transform", `translate(${spot(applied(ROBOT, SEEN)).join(" ")})`);
      return this.sight.setAttribute("d", state.told ? line([3, 1], applied(ROBOT, SEEN)) : "");
    }
    const asks = key === "practice-2";
    const picked = asks ? null : state.part;
    const ball = applied(after(PLACED, EYE), SPOTTED);
    const from = picked === "robot" ? [1, 1] : picked === "both" ? [0, 0] : applied(PLACED, [0.5, 0]);
    now.share = follow(now.share, 1, seconds * 5);
    this.ball.setAttribute("transform", `translate(${spot(ball).join(" ")})`);
    this.ball.style.opacity = 1;
    this.sight.setAttribute("d", line(from, ball));
    this.own.node.style.opacity = picked === "both" ? 0 : 1;
    this.own.set(spot(from), 30, 84);
    const whole = after(PLACED, EYE);
    const lit = { robot: 0, camera: 1, both: 2 }[picked];
    [[...turning(30), [1, 1]], EYE, whole].forEach((one, n) => this.all[n].set(asks && !state.told ? [["", "", ""], ["", "?", ""], ["", "", ""]] : rows(one), n === lit ? [0, 1, 2] : []));
    this.names.forEach((one) => (one.style.opacity = asks && !state.told ? 0 : 1));
  }
}
