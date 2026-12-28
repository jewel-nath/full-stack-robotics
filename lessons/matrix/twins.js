// Two changes in two orders, side by side: first wide and then turned, or first turned and then wide. And how the two matrices become one.

import { svg, text } from "../drawing/draw.js";
import { QUARTER, SAME, WIDE, after, rows, turning } from "./grid.js";
import { brackets, paper } from "./paper.js";

const wide = (t) => [[1 + t, 0], [0, 1]];
const turn = (t) => turning(90 * t);
const ORDERS = [{ steps: [wide, turn], whole: after(QUARTER, WIDE) }, { steps: [turn, wide], whole: after(WIDE, QUARTER) }];
const share = (time, n) => Math.min(1, Math.max(0, (time - 0.6 - n * 1.6) / 1.1));
const [LONG, SIZE] = [5.4, [82, 54]];

export class Twins {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.papers = [0, 1].map((n) => paper({ at: [n ? 640 : 226, 330], step: 65, across: [-3, 2], up: [-1, 3] }));
    this.wholes = [0, 1].map((n) => brackets({ x: n ? 607 : 193, y: 510, shape: [2, 2], cell: SIZE }));
    this.titles = [0, 1].map((n) => names.orders[n].map((words, line) => text(n ? 607 : 193, 60 + line * 36, words, { class: "order-word" })));
    this.node = svg("svg", { class: "twins-picture", viewBox: "0 0 800 700", role: "group" }, this.papers.map((one) => one.node), this.wholes.map((one) => one.node), this.titles);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state: { tried } } = this;
    now.time = tried ? (now.time + seconds) % LONG : 0;
    ORDERS.forEach(({ steps, whole }, n) => {
      this.papers[n].set(steps.reduce((sum, one, at) => after(one(share(now.time, at)), sum), SAME));
      this.wholes[n].set(tried ? rows(whole) : [["?", "?"], ["?", "?"]]);
      this.titles[n].forEach((one, line) => one.classList.toggle("now", tried && now.time > 0.6 + line * 1.6 && now.time < 2.2 + line * 1.6));
    });
  }
}

/** Turn × wide = both: a column of the right one goes through the left one, and what comes out is a column of the result. */
export class Product {
  constructor(words, state) {
    this.state = state;
    this.paper = paper({ at: [400, 300], step: 62, across: [-4, 4], up: [-1, 3] });
    const at = (x) => brackets({ x, y: 590, shape: [2, 2], cell: [84, 56], marks: false });
    this.all = [at(130), at(400), at(670)];
    this.passing = svg("circle", { class: "point", r: 13 });
    this.node = svg("svg", { class: "product-picture", viewBox: "0 0 800 700", role: "group" }, this.paper.node, this.passing, this.all.map((one) => one.node), text(265, 602, "×", { class: "matrix-number" }), text(535, 602, "=", { class: "matrix-number" }), words.names.product.map((one, n) => text([130, 400, 670][n], 684, one, { class: "order-word" })));
  }

  now = { time: 0 };

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state: { column } } = this;
    if (now.column !== column) Object.assign(now, { column, time: 0 });
    now.time = (now.time + seconds) % 3.4;
    const share = Math.min(1, Math.max(0, (now.time - 0.7) / 1.2));
    const shown = after(turning(90 * share), WIDE);
    this.paper.set(shown);
    const [x, y] = this.paper.spot(shown[column]);
    this.passing.setAttribute("transform", `translate(${x} ${y})`);
    const [left, right, both] = this.all;
    left.set(rows(QUARTER));
    right.set(rows(WIDE), [column]);
    both.set(rows(after(QUARTER, WIDE)), [column]);
  }
}
