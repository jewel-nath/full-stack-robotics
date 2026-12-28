// How far something gets that gains speed evenly: the area under the line of its speed. In twice the time it is twice as wide and twice as high.

import { svg } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { sheet } from "../drawing/sheet.js";
import { covers, show } from "./motion.js";

const ROAD = { y: 170, from: 110, metre: 38 };
const REST = 1.4;

export class Spread {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.lane = lane(ROAD);
    this.rider = rider({ ...ROAD, size: 0.55 });
    this.paper = sheet({ left: 130, right: 740, top: 330, foot: 592, across: { to: 4, marks: [0, 1, 2, 3, 4], name: names.time }, up: { to: 4, marks: [0, 1, 2, 3, 4], at: 40, name: names.speed } });
    this.area = svg("path", { class: "below-line" });
    this.line = svg("path", { class: "drawn" });
    this.dot = svg("circle", { class: "chart-dot", r: 10 });
    this.node = svg("svg", { class: "spread-picture", viewBox: "0 0 800 700", role: "group" }, this.lane.node, this.rider.node, this.paper.node, this.area, this.line, this.dot);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state, paper: { x, y, line } } = this;
    const { steady, span } = state;
    if (now.steady !== steady || now.span !== span) Object.assign(now, { steady, span, time: 0 });
    now.time += seconds;
    if (now.time > span + REST) now.time = 0;
    const t = Math.min(span, now.time);
    const gone = covers(steady, t);
    this.rider.to(gone);
    this.lane.strip(gone, t === span ? `${show(gone)} m` : "");
    this.area.setAttribute("d", `${line([[0, 0], [t, steady * t], [t, 0]])}Z`);
    this.line.setAttribute("d", line([[0, 0], [t, steady * t]]));
    this.dot.setAttribute("transform", `translate(${x(t)} ${y(steady * t)})`);
  }
}
