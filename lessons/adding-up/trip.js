// The robot whose speed grows along a bent line: below the line its way, first whole, then in strips that one can add up.

import { put, svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { sheet } from "../drawing/sheet.js";
import { TOP, TRIP, show, speed, strips, total, way } from "./sums.js";

const ROAD = { y: 156, from: 130, metre: 150 };
const REST = 1.8; // s
const times = Array.from({ length: 81 }, (_, n) => (n / 80) * TRIP);

export class Trip {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { names, state });
    this.lane = lane({ ...ROAD, marks: 4 });
    this.robot = rider({ ...ROAD, size: 0.62 });
    this.paper = sheet({ left: 130, right: 740, top: 320, foot: 594, across: { to: TRIP, marks: [0, 1, 2, 3, 4], name: names.time }, up: { to: TOP, marks: [0, 0.5, 1, 1.5, 2], at: 40, name: names.speed } });
    this.area = svg("path", { class: "below-line" });
    this.over = svg("path", { class: "too-much" });
    this.bars = svg("path", { class: "strip-bars" });
    this.even = svg("path", { class: "drawn supposed", d: this.paper.line([[0, 0], [TRIP, TOP]]) });
    this.line = svg("path", { class: "drawn", d: this.paper.line(times.map((t) => [t, speed(t)])) });
    this.dot = svg("circle", { class: "chart-dot", r: 10 });
    this.says = text(0, 0, "", { class: "sum-word" });
    this.node = svg("svg", { class: "trip-picture", viewBox: "0 0 800 700", role: "group" }, this.lane.node, this.robot.node, this.paper.node, this.area, this.over, this.bars, this.even, this.line, this.dot, this.says);
  }

  open(key) {
    this.key = key;
    this.now.time = 0;
    this.even.style.display = key === "learn-0" ? "" : "none";
  }

  update(seconds) {
    const { now, state, key, paper: { x, y, line } } = this;
    const asks = key === "learn-0";
    const runs = !asks || state.tried;
    now.time = runs ? now.time + seconds : 0;
    if (now.time > TRIP + REST) now.time = 0;
    const t = Math.min(TRIP, now.time);
    this.robot.to(way(t), asks && t === TRIP ? `${show(way(t))} m` : "");
    this.dot.setAttribute("transform", `translate(${x(t)} ${y(speed(t))})`);
    for (const one of [this.area, this.over, this.bars]) one.setAttribute("d", "");
    if (asks) {
      this.lane.strip(way(t));
      if (t > 0) this.area.setAttribute("d", `${line([...times.filter((one) => one < t).map((one) => [one, speed(one)]), [t, speed(t)]])}L${x(t)} ${y(0)}Z`);
      return put(this.says, 0, 0, "");
    }
    const high = key === "learn-2" && state.side === "high";
    const all = strips(state.count, high);
    const box = ({ from, to, tall }) => `M${x(from)} ${y(0)}V${y(tall)}H${x(to)}V${y(0)}`;
    const done = all.filter(({ from }) => from <= t);
    this.area.setAttribute("d", done.map((one) => `${box(one)}Z`).join(""));
    this.bars.setAttribute("d", done.map(box).join(""));
    if (key === "learn-2") this.stack(all, now.time);
    const sum = total(done);
    this.lane.strip(sum);
    put(this.says, 158, 366, this.names.sofar.replace("{n}", show(sum)), "start");
  }

  /** What is missing or too much at most: a dark part in each strip. They slide to the right and make one rectangle there, as high as the line gets. */
  stack(all, time) {
    const { x, y } = this.paper;
    const share = Math.min(1, Math.max(0, time - 1)) * Math.min(1, Math.max(0, TRIP + REST - time) * 3);
    const last = all.at(-1).from;
    this.over.setAttribute("d", all.map(({ from, to }) => {
      const aside = x(last) - x(from);
      return `M${x(from) + aside * share} ${y(speed(from))}H${x(to) + aside * share}V${y(speed(to))}H${x(from) + aside * share}Z`;
    }).join(""));
  }
}
