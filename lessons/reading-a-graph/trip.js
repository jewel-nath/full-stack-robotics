// The robot from the side on its floor, and below it the line that a pencil draws of the trip. Learn 1 asks for the story of a line, Learn 7 tells two
// of the same line, and Practice 1 sends the robot over a stage.

import { svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { HUMP, area, at, until } from "./graph.js";

const WHEELS = [-54, 50]; // units from the middle of the robot, at size 1
const NOSE = 92;
const REST = 1.4; // s at the end of a trip
const path = (name) => svg("path", { class: name });
const LAST = HUMP.at(-1)[0];

/** Drives a rider over uneven ground: `high(x)` is how many units the ground is raised at a place of the picture. Gives back how the whole of it stands. */
function leaning(nose, size, floor, high) {
  const middle = nose - NOSE * size;
  const [rear, front] = WHEELS.map((x) => high(middle + x * size));
  const long = (WHEELS[1] - WHEELS[0]) * size;
  return `translate(0 ${(-(rear + front) / 2).toFixed(1)}) rotate(${((-Math.atan2(front - rear, long) * 180) / Math.PI).toFixed(1)} ${middle.toFixed(1)} ${floor})`;
}

/** Learn 1: what did it do? A story that is wrong is played as well, and draws the line that it would really give. */
export class Guess {
  static AT = { y: 200, from: 150, metre: 215 };
  static SIZE = 0.56;
  static HILL = { from: 1, to: 2.05, high: 66 }; // m, m and units
  static WAY = 2.2; // m that the two other stories go
  time = 0;

  constructor(words, state) {
    this.state = state;
    const { AT, SIZE, HILL } = Guess;
    this.road = lane(AT);
    this.own = rider({ ...AT, size: SIZE });
    this.carrier = svg("g", {}, this.own.node);
    const [from, to] = [HILL.from, HILL.to].map(this.road.x);
    const points = Array.from({ length: 41 }, (_, n) => from + (n / 40) * (to - from));
    this.hill = svg("path", { class: "mound", d: `M${points.map((x) => `${x.toFixed(1)} ${(AT.y - this.raised(x)).toFixed(1)}`).join("L")}` });
    this.wall = svg("path", { class: "corridor-wall", d: `M${this.road.x(2) + 7} ${AT.y}v-112` });
    this.sheet = sheet({ left: 170, right: 690, top: 330, foot: 592, across: { to: LAST, marks: [], name: words.later }, up: { to: 2.4, marks: [], name: words.further } });
    [this.whole, this.done, this.other, this.pen] = [path("drawn"), path("drawn"), path("drawn supposed"), pencil()];
    this.whole.setAttribute("d", this.sheet.line(HUMP));
    this.node = svg("svg", { class: "guess-picture", viewBox: "0 0 800 700", role: "group" }, this.hill, this.road.node, this.wall, text(AT.from, AT.y + 40, words.start, { class: "metre-word" }), this.carrier, this.sheet.node, this.whole, this.other, this.done, this.pen.node);
  }

  raised = (x) => {
    const { from, to, high } = Guess.HILL;
    const [a, b] = [from, to].map(this.road.x);
    return x <= a || x >= b ? 0 : high * Math.sin((Math.PI * (x - a)) / (b - a)) ** 2;
  };

  open() {
    this.time = 0;
  }

  start() {
    this.time = 0;
  }

  /** How far the robot of a wrong story is after so many seconds. */
  supposed = (seconds) => (this.state.guess === 0 ? (Guess.WAY * seconds) / LAST : (Guess.WAY * area(HUMP, seconds)) / area(HUMP));

  update(seconds) {
    const { state: { guess }, sheet: own, pen, road } = this;
    const guessed = guess !== null;
    const wrong = guessed && guess !== 1;
    const long = LAST + REST;
    if (guessed) this.time = (this.time + seconds) % (wrong ? 2 * long : long);
    const first = wrong && this.time < long; // the wrong story comes first, and then what really was
    const now = Math.min(LAST, first ? this.time : wrong ? this.time - long : this.time);
    const way = !guessed ? 0 : first ? this.supposed(now) : at(HUMP, now);
    const hilly = first && guess === 0;
    this.own.to(way);
    this.carrier.setAttribute("transform", hilly ? leaning(road.x(way), Guess.SIZE, Guess.AT.y, this.raised) : "");
    this.hill.style.opacity = hilly ? 1 : 0;
    this.wall.style.opacity = guessed && !first ? 1 : 0;
    this.whole.classList.toggle("faint", guessed);
    const told = Array.from({ length: 61 }, (_, n) => (n / 60) * LAST).filter((time) => !first || time <= now).map((time) => [time, this.supposed(time)]);
    this.other.setAttribute("d", wrong ? own.line(told) : "");
    this.done.setAttribute("d", guessed && !first ? own.line(until(HUMP, now)) : "");
    if (guessed) pen.to(own.x(now), own.y(way));
    else pen.to();
  }
}

/** Learn 7: the same line. What stands at its side says what the robot does. */
export class Sides {
  static AT = { y: 176, from: 104, metre: 77 };
  static SIZE = 0.5;
  time = 0;

  constructor(words, state) {
    this.state = state;
    const { AT, SIZE } = Sides;
    this.road = lane(AT);
    this.own = rider({ ...AT, size: SIZE });
    this.wall = svg("path", { class: "corridor-wall", d: `M${this.road.x(2) + 7} ${AT.y}v-100` });
    this.sheet = sheet({ left: 170, right: 690, top: 338, foot: 592, across: { to: LAST, marks: [0, 1, 2, 3, 4, 5, 6], name: words.time }, up: { to: 2.4, marks: [0, 1, 2] } });
    this.names = { place: words.far, speed: words.speed };
    this.name = text(176, 300, "", { class: "sheet-name", "text-anchor": "start" });
    this.mark = svg("rect", { class: "chosen-name", y: 270, height: 44, rx: 9 });
    [this.whole, this.done, this.pen] = [path("drawn faint"), path("drawn"), pencil()];
    this.whole.setAttribute("d", this.sheet.line(HUMP));
    this.node = svg("svg", { class: "sides-picture", viewBox: "0 0 800 700", role: "group" }, this.road.node, text(AT.from, AT.y + 40, words.start, { class: "metre-word" }), this.wall, this.own.node, this.sheet.node, this.mark, this.name, this.whole, this.done, this.pen.node);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    const { state: { side }, sheet: own } = this;
    if (side !== this.was) {
      Object.assign(this, { was: side, time: 0 });
      this.name.textContent = this.names[side];
      const wide = this.name.getComputedTextLength?.() ?? 0;
      this.mark.setAttribute("x", 164);
      this.wide = wide;
    }
    if (!this.wide) this.wide = this.name.getComputedTextLength(); // it has no width before it is seen
    this.mark.setAttribute("width", this.wide + 24);
    this.time = (this.time + seconds) % (LAST + REST);
    const now = Math.min(LAST, this.time);
    this.own.to(side === "speed" ? area(HUMP, now) : at(HUMP, now));
    this.wall.style.opacity = side === "speed" ? 0 : 1;
    this.done.setAttribute("d", own.line(until(HUMP, now)));
    this.pen.to(own.x(now), own.y(at(HUMP, now)));
  }
}

/** Practice 1: up a ramp, over the stage and down again, always equally fast. Three lines stand below it to choose from. */
export class Stage {
  static AT = { y: 236, from: 60, metre: 1 }; // here a way is in units
  static SIZE = 0.5;
  static RAMPS = [190, 310, 520, 640]; // x: where it goes up, is up, goes down, and is down
  static HIGH = 74;
  static LONG = 7; // s for the whole way
  static END = 780; // x of its nose then
  static LINES = [[[0, 0], [2, 3], [4, 3], [6, 0]], [[0, 0], [6, 3.3]], [[0, 1.8], [6, 1.8]]];
  time = 0;

  constructor(words, state) {
    this.state = state;
    const { AT, SIZE, RAMPS: [a, b, c, d], HIGH, LINES } = Stage;
    this.own = rider({ ...AT, from: 0, size: SIZE });
    this.carrier = svg("g", {}, this.own.node);
    const ground = `M-900 ${AT.y}H${a}L${b} ${AT.y - HIGH}H${c}L${d} ${AT.y}H1700`;
    this.graphs = LINES.map((points, n) => {
      const own = sheet({ left: 50 + n * 250, right: 246 + n * 250, top: 424, foot: 580, across: { to: 6, marks: [], squares: [] }, up: { to: 4, marks: [], squares: [] } });
      const [line, real, ring] = [path("drawn"), path("drawn supposed"), svg("circle", { class: "number-ring", cx: 148 + n * 250, cy: 366, r: 25 })];
      line.setAttribute("d", own.line(points));
      return { own, line, real, ring, pen: pencil(0.8), node: svg("g", {}, own.node, line, real, ring, text(148 + n * 250, 377, String(n + 1), { class: "ring-number" })) };
    });
    this.node = svg("svg", { class: "stage-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "mound", d: `M${a} ${AT.y}L${b} ${AT.y - HIGH}H${c}L${d} ${AT.y}Z` }), svg("path", { class: "floor", d: ground }), text(76, AT.y + 38, words.start, { class: "metre-word" }), this.carrier,
      this.graphs.map((one) => one.node), this.graphs.map((one) => one.pen.node), text(400, 640, `${words.further.replace(" ↑", "")} ↑   ${words.later}`, { class: "sheet-name both-names" }));
  }

  raised = (x) => {
    const { RAMPS: [a, b, c, d], HIGH } = Stage;
    return HIGH * Math.max(0, Math.min(1, (x - a) / (b - a), (d - x) / (d - c)));
  };

  open() {
    this.time = 0;
  }

  start() {
    this.time = 0;
  }

  update(seconds) {
    const { state: { guess }, graphs } = this;
    const { AT, SIZE, LONG, END, LINES } = Stage;
    this.time = (this.time + seconds) % (LONG + REST);
    const share = Math.min(1, this.time / LONG);
    const nose = AT.from + 40 + share * (END - AT.from - 40);
    this.own.to(nose);
    this.carrier.setAttribute("transform", leaning(nose, SIZE, AT.y, this.raised));
    graphs.forEach(({ own, line, real, ring, pen }, n) => { // in the line that was chosen, the pencil draws what this trip really gives
      const chosen = guess === n;
      ring.classList.toggle("on", chosen);
      line.classList.toggle("faint", chosen);
      const now = 6 * share;
      real.setAttribute("class", `drawn ${n === 1 ? "" : "supposed"}`);
      real.setAttribute("d", chosen ? own.line(until(LINES[1], now)) : "");
      if (chosen) pen.to(own.x(now), own.y(at(LINES[1], now)));
      else pen.to();
    });
  }
}
