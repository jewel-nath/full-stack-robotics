// The matrix of a hand in space, as a robot prints it: three columns for the ways in which its axes point, and the last one for where it is.

import { put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { HAND, show } from "./grid.js";
import { brackets } from "./paper.js";

const [X, Y, M] = [130, 470, 760]; // where the foot of the arm is, and units for 1 m
const spot = ([x, y, z]) => [X + (x + y * 0.62) * M, Y - (z + y * 0.5) * M]; // x to the right, z up, and y away from us
const line = (...points) => `M${points.map((one) => spot(one).join(" ")).join("L")}`;
const NAMES = ["x", "y", "z"];
const COLUMNS = { first: 0, second: 1, third: 2, place: 3 };

export class Hand {
  constructor(words, state) {
    this.state = state;
    const [x, y, z] = HAND[3];
    const ways = (kind, zero, long, axis) => NAMES.map((name, n) => {
      const one = arrow(`axis ${kind}`);
      const [a, b] = [spot(zero), spot(zero.map((from, i) => from + axis[n][i] * long))];
      one.set(...a, b[0] - a[0], b[1] - a[1]);
      const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return svg("g", {}, one.node, text(b[0] + ((b[0] - a[0]) / far) * 22, b[1] + ((b[1] - a[1]) / far) * 22 + 9, name, { class: `axis-name ${kind}` }));
    });
    this.base = ways("room", [0, 0, 0], 0.16, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    this.own = ways("body", HAND[3], 0.15, HAND);
    this.floor = svg("path", { class: "arm-floor", d: `${line([-0.05, -0.08, 0], [0.62, -0.08, 0], [0.62, 0.3, 0], [-0.05, 0.3, 0])}Z` });
    this.way = svg("path", { class: "legs", d: line([0, 0, 0], [x, 0, 0], [x, y, 0], [x, y, z]) });
    this.words = [[[x * 0.78, 0, 0], 0, 42], [[x, y / 2, 0], 46, 16], [[x, y, z / 2.4], 44, 0]].map(([at, dx, dy], n) => {
      const [px, py] = spot(at);
      return put1(px + dx, py + dy, show(HAND[3][n]));
    });
    const elbow = [0.06, 0.02, 0.36];
    this.arm = svg("g", {}, svg("path", { class: "arm-link", d: line([0, 0, 0.02], elbow, HAND[3]) }), [[0, 0, 0.02], elbow].map((one) => svg("circle", { class: "joint", cx: spot(one)[0], cy: spot(one)[1], r: 17 })));
    this.matrix = brackets({ x: 620, y: 566, shape: [4, 4], cell: [78, 46] });
    this.node = svg("svg", { class: "hand-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.arm, this.way, this.base, this.own, this.words, this.matrix.node);
  }

  open() {}

  update() {
    const lit = COLUMNS[this.state.reads];
    this.own.forEach((one, n) => (one.style.opacity = lit === 3 || lit === n ? 1 : 0.25));
    for (const one of [this.way, ...this.words]) one.style.opacity = lit === 3 ? 1 : 0;
    this.matrix.set([0, 1, 2].map((n) => HAND.map((column) => show(column[n]))).concat([["0", "0", "0", "1"]]), [lit]);
  }
}

const put1 = (x, y, words) => {
  const one = text(0, 0, "", { class: "leg-word" });
  put(one, x, y, words);
  return one;
};
