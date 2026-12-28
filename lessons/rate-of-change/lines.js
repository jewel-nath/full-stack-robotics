// Lines under each other that belong to one trip: how far and how fast, and below that how the speed changes. And what a program makes of the counts of a wheel.

import { put, svg, text } from "../drawing/draw.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { ENCODER, TRIP, WALL, coarse, place, reckoned, show, speed, trip } from "./rate.js";

const REST = 1.6;
const LATE = [38, 104, 170]; // the rounds of the loop that come too late
const [LEFT, RIGHT] = [130, 740];
const path = (name) => svg("path", { class: name });
const times = (to, step = 0.05) => Array.from({ length: Math.round(to / step) + 1 }, (_, n) => n * step);

/** The slope of the upper line, moment by moment, is the height of the lower one. */
export class Pair {
  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state, slope: names.slope });
    const across = { to: WALL, marks: [0, 1, 2, 3, 4] };
    this.far = sheet({ left: LEFT, right: RIGHT, top: 76, foot: 300, across: { ...across, marks: [], squares: across.marks }, up: { to: 4, marks: [0, 1, 2, 3, 4], at: 40, name: names.far } });
    this.fast = sheet({ left: LEFT, right: RIGHT, top: 404, foot: 596, across: { ...across, name: names.time }, up: { to: 2, marks: [0, 1, 2], at: 40, name: names.speed } });
    this.place = svg("path", { class: "drawn", d: this.far.line(times(WALL).map((t) => [t, place(t)])) });
    [this.touch, this.speed, this.level] = [path("chord-line"), path("drawn"), path("level-with")];
    this.dots = [0, 1].map(() => svg("circle", { class: "chart-dot", r: 10 }));
    this.says = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "pair-picture", viewBox: "0 0 800 700", role: "group" }, this.far.node, this.fast.node, this.level, this.place, this.touch, this.speed, this.dots, this.says);
    this.most = 0;
  }

  open() {
    this.most = this.state.time;
  }

  update() {
    const { state: { time }, far, fast } = this;
    this.most = Math.max(this.most, time); // so far it has been drawn
    const [px, py, qy] = [far.x(time), far.y(place(time)), fast.y(speed(time))];
    const lean = Math.atan2((far.y(0) - far.y(1)) * speed(time), far.x(1) - far.x(0));
    this.touch.setAttribute("d", `M${px - 96 * Math.cos(lean)} ${py + 96 * Math.sin(lean)}L${px + 96 * Math.cos(lean)} ${py - 96 * Math.sin(lean)}`);
    this.speed.setAttribute("d", fast.line([[0, 0], [this.most, speed(this.most)]]));
    this.level.setAttribute("d", `M${px} ${py}V${qy}`);
    this.dots[0].setAttribute("transform", `translate(${px} ${py})`);
    this.dots[1].setAttribute("transform", `translate(${px} ${qy})`);
    put(this.says[0], LEFT + 20, 122, `${this.slope} ${show(speed(time), 2)} m/s`, "start");
    put(this.says[1], LEFT + 20, 448, `${show(speed(time), 2)} m/s`, "start");
  }
}

/** Three lines of one trip, drawn by one clock. */
export class Three {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state });
    const squares = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const paper = (top, foot, up, name) => sheet({ left: LEFT, right: RIGHT, top, foot, across: { to: 8, marks: name ? [0, 2, 4, 6, 8] : [], squares, name }, up: { ...up, at: 150 } });
    this.papers = [paper(62, 196, { to: 10, marks: [0, 5, 10], name: names.far }), paper(266, 376, { to: 2, marks: [0, 1, 2], name: names.speed }), paper(446, 600, { from: -2, to: 2, marks: [-2, 0, 2], show: (one) => show(one, 0), name: names.change }, names.time)];
    this.band = svg("rect", { class: "part-band", y: 40, height: 566 });
    this.zero = svg("path", { class: "zero-line", d: `M${LEFT} ${this.papers[2].y(0)}H${RIGHT}` });
    this.lines = this.papers.map(() => path("drawn"));
    this.pens = this.papers.map(() => pencil(0.62));
    this.node = svg("svg", { class: "three-picture", viewBox: "0 0 800 700", role: "group" }, this.papers.map((one) => one.node), this.band, this.zero, this.lines, this.pens.map((one) => one.node));
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state, papers } = this;
    const n = state.piece;
    const [from, to] = n === null ? [0, 8] : [n ? TRIP[n - 1].until : 0, TRIP[n].until];
    now.time += seconds;
    const time = Math.min(8, now.time % (8 + REST));
    this.band.style.opacity = n === null ? 0 : 1;
    this.band.setAttribute("x", papers[0].x(from));
    this.band.setAttribute("width", papers[0].x(to) - papers[0].x(from));
    const until = n === null ? time : 8;
    const all = times(until, 0.04);
    const lines = [all.map((t) => [t, trip(t).far]), all.map((t) => [t, trip(t).fast]), TRIP.flatMap(({ until: end, change }, k) => [[k ? TRIP[k - 1].until : 0, change], [end, change]]).filter(([t]) => t < until).concat([[until, trip(Math.max(0.001, until)).change]])];
    lines.forEach((one, k) => {
      this.lines[k].setAttribute("d", papers[k].line(one));
      if (n === null) this.pens[k].to(papers[k].x(until), papers[k].y(one.at(-1)[1]));
      else this.pens[k].to();
    });
  }
}

/** The speed that a program reckons from whole counts, within a short or a long window. */
export class Counts {
  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state });
    this.paper = sheet({ left: LEFT, right: RIGHT, top: 100, foot: 580, across: { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.time }, up: { to: 0.5, marks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], at: 40, name: names.speed } });
    this.real = path("drawn supposed");
    this.reckoned = path("drawn thin");
    this.says = text(LEFT + 20, 150, "", { class: "pull-name", "text-anchor": "start" });
    this.words = names;
    this.node = svg("svg", { class: "counts-picture", viewBox: "0 0 800 700", role: "group" }, this.paper.node, this.reckoned, this.real, this.says);
  }

  open(key) {
    this.shown = null;
    this.late = key === "practice-3";
    const { slow, quick, jump } = ENCODER;
    this.real.setAttribute("d", this.paper.line(this.late ? [[0, slow], [2, slow]] : [[0, slow], [jump, slow], [jump, quick], [2, quick]]));
  }

  /** Practice: the robot drives evenly, but three times the loop runs a step late, with twice the counts. */
  stumble() {
    const { slow } = ENCODER;
    const once = 0.01;
    const all = Array.from({ length: 200 }, (_, n) => [n * once, reckoned(((n % 90) + 5) * once, once) * (LATE.includes(n) ? 2 : 1)]);
    this.reckoned.setAttribute("d", this.paper.line(all.flatMap(([t, value]) => [[t, value], [t + once, value]])));
    put(this.says, LEFT + 20, 150, `2 × ${show(slow, 1)} m/s?`, "start");
  }

  update() {
    if (this.late) return this.shown ?? this.stumble((this.shown = "late"));
    const { window } = this.state;
    if (window === this.shown) return;
    this.shown = window;
    const width = window / 1000;
    const all = Array.from({ length: 200 }, (_, n) => (n + 1) * 0.01).filter((t) => t >= width - 1e-9); // the loop runs a hundred times a second
    this.reckoned.setAttribute("d", this.paper.line(all.flatMap((t) => [[t - 0.01, reckoned(t, width)], [t, reckoned(t, width)]]).filter(([t]) => t >= 0)));
    put(this.says, LEFT + 20, 150, this.words.worth.replace("{n}", show(coarse(width), 4)), "start");
  }
}
