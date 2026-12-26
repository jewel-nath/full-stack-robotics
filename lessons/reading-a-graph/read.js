// What one reads from a line of the way: a dot and its two numbers (Learn 4), how steep it is (Learn 5), and how steep a piece is that does not
// begin at zero (Learn 6 and Practice 2).

import { follow, put, svg, text } from "../drawing/draw.js";
import { sheet } from "../drawing/sheet.js";
import { STEEP, TIMES, TRIP, at, short } from "./graph.js";

const path = (name) => svg("path", { class: name });
const dot = (name = "") => svg("circle", { class: `chart-dot ${name}`, r: 11 });
const range = (last) => Array.from({ length: last + 1 }, (_, n) => n);
const PAPER = { left: 130, right: 750, top: 104, foot: 560 };
const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);
const placed = (one, x, y) => {
  one.setAttribute("cx", x);
  one.setAttribute("cy", y);
};

/** The sheet with the trip: out, stand, back. */
const trip = (words) => sheet({ ...PAPER, across: { to: 10, marks: range(10), name: words.time }, up: { to: 3, marks: range(3), name: words.far } });

/** The triangle under a piece of a line: how long it took, and how much it changed, with words at both. A line that falls has it above its foot. */
function step(own) {
  const [face, wide, high] = [path("step-face"), text(0, 0, "", { class: "step-word" }), text(0, 0, "", { class: "step-word" })];
  return {
    node: svg("g", { class: "step-drawing" }, face, wide, high),
    show(from, to, across, up) {
      const [[x0, y0], [x1, y1]] = [from, to].map(([t, y]) => [own.x(t), own.y(y)]);
      const falls = y1 > y0;
      const [cx, foot] = [falls ? x0 : x1, Math.max(y0, y1)]; // where its two sides meet
      face.setAttribute("d", `M${x0} ${y0}L${falls ? `${cx} ${foot}` : `${cx} ${foot}L${x1} ${y1}`}${falls ? `L${x1} ${y1}` : ""}Z`);
      const low = foot > own.y(0) - 4; // on the scale itself there are numbers below it, so the words stand above
      put(wide, falls ? x0 + (x1 - x0) * 0.36 : x0 + (x1 - x0) * (low ? 0.66 : 0.5), falls || low ? foot - 13 : foot + 32, across);
      put(high, falls ? cx - 14 : cx + 14, (y0 + y1) / 2 + 9, up, falls ? "end" : "start");
    },
  };
}

/** Learn 4: from a time to a place, and from a place to all its times. */
export class Reading {
  constructor(words, state) {
    this.state = state;
    this.sheet = trip(words);
    [this.whole, this.lit, this.guide, this.dots] = [path("drawn"), path("lit-piece"), path("read-way"), [dot(), dot()]];
    this.whole.setAttribute("d", this.sheet.line(TRIP));
    this.node = picture("reading-picture", this.sheet.node, this.lit, this.guide, this.whole, this.dots);
  }

  open() {
    this.now = this.state.time;
  }

  update(seconds) {
    const { state, sheet: own, dots } = this;
    const { left, foot } = PAPER;
    this.now = follow(this.now, state.time, seconds * 9);
    if (Math.abs(this.now - state.time) < 0.01) this.now = state.time;
    const times = state.place === null ? [this.now] : state.place === 1 ? [2, 8] : [4, 7];
    const y = own.y(state.place ?? at(TRIP, this.now));
    this.lit.setAttribute("d", state.place === 2 ? own.line([[4, 2], [7, 2]]) : "");
    this.guide.setAttribute("d", state.place === null ? `M${own.x(this.now)} ${foot}V${y}H${left}` : `M${left} ${y}H${own.x(times[1])}${times.map((time) => `M${own.x(time)} ${y}V${foot}`).join("")}`);
    dots.forEach((one, n) => {
      one.style.opacity = n < times.length ? 1 : 0;
      if (n < times.length) placed(one, own.x(times[n]), y);
    });
    own.tell([{ value: state.place ?? at(TRIP, this.now), words: `${short(state.place ?? at(TRIP, this.now))} m` }, ...times.map((time) => ({ time, words: `${short(Math.round(time * 10) / 10)} s` }))]);
  }
}

/** Learn 5: three trips that take equally long. Below the line that was chosen stand its steps, each one second wide. */
export class Stairs {
  constructor(words, state) {
    this.state = state;
    this.sheet = sheet({ ...PAPER, right: 700, across: { to: 5, marks: range(5), name: words.time }, up: { to: 3, marks: range(3), name: words.far } });
    this.lines = [1, 2, 3].map(() => path("drawn"));
    this.lines.forEach((one, n) => one.setAttribute("d", this.sheet.line([[0, 0], [TIMES, n + 1]])));
    [this.steps, this.wide, this.high, this.end] = [path("step-face"), text(0, 0, "1 s", { class: "step-word" }), text(0, 0, "", { class: "step-word" }), dot()];
    this.node = picture("stairs-picture", this.sheet.node, this.steps, this.lines, this.wide, this.high, this.end);
  }

  open() {
    this.now = this.state.far;
  }

  update(seconds) {
    const { state: { far }, sheet: own } = this;
    this.now = follow(this.now, far, seconds * 8);
    const each = this.now / TIMES;
    this.lines.forEach((one, n) => one.classList.toggle("faint", n + 1 !== far));
    this.steps.setAttribute("d", range(TIMES - 1).map((n) => `M${own.x(n)} ${own.y(n * each)}H${own.x(n + 1)}V${own.y((n + 1) * each)}Z`).join(""));
    put(this.wide, own.x(TIMES - 0.5), own.y((TIMES - 1) * each) + 32, "1 s");
    put(this.high, own.x(TIMES) + 26, own.y((TIMES - 0.5) * each) + 9, `${short(far / TIMES)} m`, "start");
    placed(this.end, own.x(TIMES), own.y(this.now));
  }
}

/** Learn 6: how fast on the way back? A wrong speed is drawn too, from where the way back begins. */
export class Back {
  static WRONG = { 0: 0.5, 2: 2 / 9 }; // m/s of the answers

  constructor(words, state) {
    this.state = state;
    this.sheet = trip(words);
    [this.out, this.back] = [step(this.sheet), step(this.sheet)];
    [this.whole, this.other] = [path("drawn"), path("drawn supposed")];
    [this.ask, this.told, this.slip] = [text(0, 0, "?", { class: "ask-word" }), text(0, 0, "", { class: "speed-word" }), text(0, 0, "", { class: "supposed-word" })];
    const { x, y, line } = this.sheet;
    this.whole.setAttribute("d", line(TRIP));
    this.out.show(TRIP[0], TRIP[1], "4 s", "2 m");
    this.back.show(TRIP[2], TRIP[3], "2 s", "−2 m");
    put(this.ask, x(8.9), y(1.25), "?");
    put(this.told, x(9.95), y(2.17), words.slope, "end");
    this.node = picture("back-picture", this.sheet.node, this.out.node, this.back.node, this.whole, this.other, this.ask, this.told, this.slip);
  }

  open() {}

  update() {
    const { state: { guess }, sheet: { line, x, y } } = this;
    const guessed = guess !== null;
    this.out.node.style.opacity = guessed ? 0 : 1;
    this.back.node.style.opacity = this.told.style.opacity = guessed ? 1 : 0;
    this.ask.style.opacity = guessed ? 0 : 1;
    const wrong = Back.WRONG[guess];
    this.other.setAttribute("d", wrong ? line([[7, 2], [10, 2 - 3 * wrong]]) : "");
    put(this.slip, x(9.95), y(2 - 3 * wrong || 0) - (wrong > 0.3 ? 152 : 76), wrong ? `${short(Math.round(wrong * 10) / 10)} m/s` : "", "end");
  }
}

/** Practice 2: how fast in the steep part? The speed that was typed is drawn from the same dot. */
export class Steep {
  constructor(words, state) {
    this.state = state;
    this.sheet = sheet({ ...PAPER, right: 730, across: { to: 8, marks: range(8), name: words.time }, up: { to: 6, marks: range(6), name: words.far } });
    [this.whole, this.other, this.says, this.under] = [path("drawn"), path("drawn supposed"), text(0, 0, "", { class: "speed-word" }), step(this.sheet)];
    this.whole.setAttribute("d", this.sheet.line(STEEP));
    this.under.show(STEEP[1], STEEP[2], "2 s", "3 m");
    this.node = picture("steep-picture", this.sheet.node, this.under.node, this.other, this.whole, this.says);
  }

  open() {}

  update() {
    const { state: { typed, told }, sheet: own } = this;
    const [, [from, low], [to]] = STEEP;
    this.under.node.style.opacity = told ? 1 : 0;
    const drawn = typed !== null && !told && typed > 0;
    const end = drawn ? Math.min(8, from + (6 - low) / typed) : 0; // where it leaves the paper
    this.other.setAttribute("d", drawn ? own.line([[from, low], [end, low + typed * (end - from)]]) : "");
    const high = drawn ? low + typed * (end - from) : 0;
    const up = end < 8; // it leaves the paper at the top, and else at the right
    const steep = ((own.y(0) - own.y(1)) * typed) / (own.x(1) - own.x(0)); // on the paper
    if (told) put(this.says, own.x((from + to) / 2) - 26, own.y(4), "1.5 m/s", "end");
    else put(this.says, up ? own.x(end) - 12 - 46 / steep : own.x(8) - 8, up ? own.y(high) + 34 : own.y(high) - 22, drawn ? `${short(typed)} m/s` : "", "end");
  }
}
