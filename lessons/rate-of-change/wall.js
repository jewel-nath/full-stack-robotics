// A robot on a floor, and the line of its speed below: it hits a wall, it starts more or less quickly, or it slows down until it comes back.

import { put, svg, text } from "../drawing/draw.js";
import { clock, lane, rider } from "../drawing/lane.js";
import { sheet } from "../drawing/sheet.js";
import { SIGNS, START, WALL, place, show, slowed, speed } from "./rate.js";

const REST = 1.6; // s that it stands still at the end, before it begins again
const PAPER = { left: 130, right: 740, top: 350, foot: 596 };

/** A floor with its robot, and one more that is only there to compare with. */
function road(own, pale) {
  const [floor, robot, other] = [lane(own), rider({ ...own, size: 0.56 }), rider({ ...own, size: 0.56, pale: true })];
  other.node.style.display = pale ? "" : "none";
  return { node: svg("g", {}, floor.node, other.node, robot.node), floor, robot, other };
}

/** The first screen. On average it did 1 m/s, but how fast was it at the wall? */
export class Wall {
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.road = road({ y: 400, from: 90, metre: 155, marks: WALL, walls: true }, true);
    this.clock = clock({ x: 700, y: 110 });
    this.says = text(400, 560, "", { class: "speed-words" });
    this.node = svg("svg", { class: "wall-picture", viewBox: "0 0 800 700", role: "group" }, this.road.node, this.clock.node, this.says);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    const { state, words, road: { robot, other } } = this;
    this.time = (this.time + seconds) % (WALL + REST);
    const time = Math.min(WALL, this.time);
    this.clock.show(time);
    robot.to(place(time));
    other.node.style.display = state.tried ? "" : "none";
    other.to(time);
    put(this.says, 400, 560, state.tried ? `${words.now} ${show(speed(time))} m/s` : "");
  }
}

/** The robot gets to 1.5 m/s, sooner or later. */
export class Begin {
  now = { time: 0, secs: 1 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.road = road({ y: 200, from: 90, metre: 104, marks: 6 });
    this.sheet = sheet({ ...PAPER, across: { to: 4, marks: [0, 1, 2, 3, 4], name: words.names.time }, up: { to: 2, marks: [0, 0.5, 1, 1.5, 2], at: 40, name: words.names.speed } });
    [this.all, this.done, this.step] = ["drawn faint", "drawn", "step-line"].map((name) => svg("path", { class: name }));
    this.says = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "begin-picture", viewBox: "0 0 800 700", role: "group" }, this.road.node, this.sheet.node, this.all, this.done, this.step, this.says);
  }

  open() {
    Object.assign(this.now, { time: 0, secs: this.state.secs });
  }

  update(seconds) {
    const { now, state, sheet: { x, y, line } } = this;
    if (now.secs !== state.secs) Object.assign(now, { time: 0, secs: state.secs });
    now.time = (now.time + seconds) % (4 + REST);
    const time = Math.min(4, now.time);
    const { secs } = state;
    const fast = (t) => Math.min(START, (START / secs) * t);
    const far = time < secs ? (START / secs) * time ** 2 / 2 : (START * secs) / 2 + START * (time - secs);
    this.road.robot.to(far);
    this.all.setAttribute("d", line([[0, 0], [secs, START], [4, START]]));
    this.done.setAttribute("d", line([[0, 0], [Math.min(time, secs), fast(time)], [Math.max(secs, time), fast(time)]].filter(([t]) => t <= time)));
    this.step.setAttribute("d", `M${x(0)} ${y(0)}H${x(secs)}V${y(START)}`);
    put(this.says[0], (x(0) + x(secs)) / 2, y(0) - 12, `${show(secs)} s`);
    put(this.says[1], x(secs) + 14, y(START / 2) + 10, `${START} m/s`, "start");
  }
}

/** Its speed is 2 m/s, and its acceleration −1. */
export class Signs {
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.road = road({ y: 200, from: 90, metre: 155, marks: 4 });
    this.sheet = sheet({ ...PAPER, across: { to: SIGNS.last, marks: [0, 1, 2, 3], name: words.names.time }, up: { from: -1, to: 2, marks: [-1, 0, 1, 2], show: (value) => show(value, 0), at: 40, name: words.names.speed } });
    this.zero = svg("path", { class: "zero-line", d: `M${PAPER.left} ${this.sheet.y(0)}H${PAPER.right}` });
    this.done = svg("path", { class: "drawn" });
    this.says = text(420, 56, "", { class: "pull-name" });
    this.node = svg("svg", { class: "signs-picture", viewBox: "0 0 800 700", role: "group" }, this.road.node, this.sheet.node, this.zero, this.done, this.says);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    const { state, words, sheet: { line } } = this;
    this.time = state.tried ? (this.time + seconds * 0.7) % (SIGNS.last + REST) : 0;
    const time = Math.min(SIGNS.last, this.time);
    const { far, fast } = slowed(time);
    this.road.robot.to(far);
    this.done.setAttribute("d", line([[0, SIGNS.speed], [Math.max(0.02, time), slowed(Math.max(0.02, time)).fast]]));
    put(this.says, 420, 56, !state.tried ? "" : fast > 0.03 ? words.slower : fast < -0.03 ? words.returns : words.stands);
  }
}
