// 1000 = 10 × 10 × 10, seen as three bars. For milli one is cut into ten, one of these into ten again, and once more. For kilo it goes the other way:
// ten small ones make one, ten of these make the next, and once more.

import { say, svg, text } from "../drawing/draw.js";
import { place, resistor } from "../drawing/parts.js";
import { CARD, DRIVERS, PILL } from "./units.js";

const [X, LONG, HIGH] = [126, 630, 62]; // of each bar
const [TOP, APART] = [112, 180]; // y of the upper one, and from one to the next
const CELL = LONG / 10;
const TAKES = 0.45; // s for one bar
const y = (n) => TOP + n * APART;
const inCells = (value, whole) => (value / whole) * 10;

/** What is cut or put together: the names of the three bars and of the smallest piece, and for milli something that one knows, on one of the bars. */
const SCENES = {
  cm: { bars: ["1 m", "0.1 m", "0.01 m"], last: "0.001 m = 1 mm", mark: { bar: 2, from: 9, long: inCells(CARD, 1e4), name: "card" } },
  cg: { bars: ["1 g", "0.1 g", "0.01 g"], last: "0.001 g = 1 mg", mark: { bar: 0, from: 0, long: inCells(PILL, 1e6), name: "pill" } },
  cA: { bars: ["1 A", "0.1 A", "0.01 A"], last: "0.001 A = 1 mA", mark: { bar: 0, from: 0, long: inCells(DRIVERS[0], 1e6), name: "driver" } },
  kg: { bars: ["1 kg", "100 g", "10 g"], last: "1 g", up: true },
  km: { bars: ["1 km", "100 m", "10 m"], last: "1 m", up: true },
  kohm: { bars: ["1 kΩ", "100 Ω", "10 Ω"], last: "1 Ω", up: true, part: true },
};

export class Cut {
  done = 0; // bars, 0 to 3

  constructor(words, state) {
    this.words = words;
    this.state = state;
    this.bars = [0, 1, 2].map((n) => {
      const cells = Array.from({ length: 10 }, (_, i) => svg("rect", { class: "cell-piece", x: X + i * CELL, y: y(n), width: CELL, height: HIGH }));
      const [name, count] = [text(X - 14, y(n) + 42, "", { class: "cut-name", "text-anchor": "end" }), text(X + LONG, y(n) - 13, "", { class: "cut-count", "text-anchor": "end" })];
      return { cells, name, count, node: svg("g", {}, cells, name, count) };
    });
    this.cones = [0, 1].map((n) => svg("path", { class: "cone", d: `M${X + LONG - CELL} ${y(n) + HIGH}H${X + LONG}V${y(n + 1)}H${X}Z` }));
    this.last = text(X + LONG, y(2) + HIGH + 86, "", { class: "cut-name", "text-anchor": "end" });
    [this.mark, this.markWords] = [svg("rect", { class: "mark-thing", height: 14 }), text(0, 0, "", { class: "cut-mark" })];
    this.part = place(resistor(1000, 170, 46).node, X, y(2) + HIGH + 74);
    this.node = svg("svg", { class: "cut-picture", viewBox: "0 0 800 700", role: "group" }, this.cones, this.bars.map((one) => one.node), this.mark, this.last, this.markWords, this.part);
  }

  open() {
    this.done = 0;
  }

  update(seconds) {
    const { words } = this;
    const { bars, last, mark, up, part } = SCENES[this.state.cut];
    this.part.style.display = part ? "" : "none";
    this.done = Math.min(3, this.done + seconds / TAKES);
    this.bars.forEach(({ cells, name, count }, n) => {
      const now = Math.max(0, Math.min(1, this.done - (up ? 2 - n : n))); // how far this bar is: cut, or filled
      cells.forEach((one, i) => {
        const there = up ? (n === 2 ? i / 10 < now : (9 - i) / 10 < now) : n === 0 || now > 0; // the higher bars are filled from the cell that was just made
        one.classList.toggle("away", !there);
        one.classList.toggle("cut", up ? there : i / 10 < now);
        one.classList.toggle("opened-up", i === 9 && (up ? there && (n < 2 || now === 1) : now === 1));
      });
      say(name, up ? (now === 1 ? bars[n] : "") : n === 0 || now > 0 ? bars[n] : "");
      say(count, now === 1 ? (up ? words.many : words.pieces).replace("{n}", 10 ** (up ? 3 - n : n + 1)).replace("{whole}", bars[0]).replace("{least}", last) : "");
    });
    this.cones.forEach((one, n) => (one.style.opacity = Math.max(0, Math.min(1, (this.done - (up ? 2 - n : n + 1) + 0.3) * 3))));
    say(this.last, up || this.done === 3 ? last : "");
    for (const one of [this.mark, this.markWords]) one.style.opacity = mark && this.done === 3 ? 1 : 0;
    if (!mark) return;
    const from = X + mark.from * CELL;
    for (const [name, one] of Object.entries({ x: from, y: y(mark.bar) + HIGH + 10, width: mark.long * CELL })) this.mark.setAttribute(name, one);
    for (const [name, one] of Object.entries({ x: mark.from ? from - 14 : from, y: y(mark.bar) + HIGH + (mark.from ? 28 : 56), "text-anchor": mark.from ? "end" : "start" })) this.markWords.setAttribute(name, one);
    say(this.markWords, words[mark.name]);
  }
}
