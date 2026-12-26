// How far a robot goes, from the line of its speed: the squares below it, metre by metre. Learn 9, and Practice 3 where the learner counts.

import { put, svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { below, pencil, sheet } from "../drawing/sheet.js";
import { HUMP, RISES, area, at, short } from "./graph.js";

const range = (last) => Array.from({ length: last + 1 }, (_, n) => n);
const path = (name) => svg("path", { class: name });

export class Under {
  static REST = 2.4; // s
  static TURN = 1.3; // s that a corner takes to turn round
  static LEARN = { line: HUMP, road: { y: 150, from: 104, metre: 77 }, size: 0.46, paper: { left: 128, right: 728, top: 360, foot: 592 }, last: 6, high: 2 };
  static COUNT = { line: RISES, road: { y: 160, from: 104, metre: 40 }, size: 0.46, paper: { left: 150, right: 690, top: 270, foot: 592 }, last: 5, high: 3 };
  static FAR = 15.4; // m: a flag for more than that stands there

  constructor(words, state, scene) {
    Object.assign(this, { words, state, scene, counts: scene === Under.COUNT });
    const { line, road, size, paper, last, high } = scene;
    const unit = (paper.right - paper.left) / (this.counts ? 5.4 : 6); // so that the squares are square
    this.road = lane(road);
    this.own = rider({ ...road, size });
    this.sheet = sheet({ ...paper, across: { to: (paper.right - paper.left) / unit, marks: range(last), name: words.time }, up: { to: (paper.foot - paper.top) / unit, marks: range(high), name: words.speed } });
    this.below = below(this.sheet, line, "1 m");
    [this.whole, this.pen] = [path("drawn"), pencil()];
    this.whole.setAttribute("d", this.sheet.line(line));
    this.flag = svg("g", { class: "answer-flag" }, svg("path", { class: "flag-pole", d: `M0 ${road.y}V${road.y - 100}` }), svg("path", { class: "flag-cloth", d: `M0 ${road.y - 100}h34l-10 12l10 12h-34Z` }));
    this.says = text(0, 0, "", { class: "flag-says" });
    this.node = svg("svg", { class: `under-picture ${this.counts ? "counts" : ""}`, viewBox: "0 0 800 700", role: "group" }, this.flag, this.road.node, this.own.node, this.sheet.node, this.below.node, this.whole, this.pen.node, this.says);
  }

  open() {
    Object.assign(this, { time: 0, share: 0 });
  }

  start() {
    this.time = 0;
  }

  update(seconds) {
    const { state, scene: { line, last, road }, below: squares, sheet: own, counts } = this;
    const { turn: turned, typed, told } = state;
    const moves = !counts || typed !== null;
    if (moves) this.time += seconds;
    if (!counts && !turned && this.time > last + Under.REST) this.time = 0;
    this.share = turned ? Math.min(1, this.share + seconds / Under.TURN) : 0;
    const now = !moves ? 0 : turned ? last : Math.min(last, this.time);
    const way = area(line, now);
    this.own.to(way);
    const hides = counts && !told; // the way is what is asked for
    this.road.strip(hides ? 0 : way, hides || way < 0.4 ? "" : `${short(Math.round(way * 10) / 10)} m`);
    squares.fill(now);
    squares.slice(now);
    if (!counts || told) squares.turn(this.share * this.share * (3 - 2 * this.share));
    squares.node.classList.toggle("bare", counts && !told);
    if (turned || !moves) this.pen.to();
    else this.pen.to(own.x(now), own.y(at(line, now)));
    const flagged = counts && typed !== null && !told;
    this.flag.style.opacity = flagged ? 1 : 0;
    const x = road.from + Math.min(Under.FAR, Math.max(0, typed ?? 0)) * road.metre;
    this.flag.setAttribute("transform", `translate(${x} 0) scale(${x > 640 ? -1 : 1} 1)`); // at the right its cloth would lie under the button there
    put(this.says, Math.max(130, Math.min(590, x)), road.y - 112, flagged ? `${this.words.yours}: ${short(typed)} m` : "");
  }
}
