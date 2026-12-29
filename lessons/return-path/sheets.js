// A sheet of copper from above with a trace over it, and the current that comes back in the sheet: ten lines with beads, each a tenth of all.

import { svg, text } from "../drawing/draw.js";

const GAP = 40; // units between two beads
const MOST = 26; // beads on one line

/** Ten lines that beads run along. `draw(lines)` takes them as in returns.js, `unit` picture units for each of theirs, and goes there from the lines before. */
export class Returning {
  gone = 0;

  constructor(unit, count = 10) {
    this.unit = unit;
    this.ways = Array.from({ length: count }, () => svg("path", { class: "return-line" }));
    this.beads = this.ways.map(() => Array.from({ length: MOST }, () => svg("circle", { class: "return-bead", r: 4 })));
    this.node = svg("g", { class: "returning" }, this.ways, this.beads);
  }

  /** `share` is how much of the way to the new lines it goes now: 1 is all of it. */
  draw(lines, share = 1) {
    if (this.goal === lines && this.there) return;
    if (this.goal !== lines) [this.goal, this.there] = [lines, false];
    this.now = this.now ? this.now.map((one, n) => one.map((at, i) => at + (lines[n][i] - at) * Math.min(1, share))) : lines.map((one) => [...one]);
    this.there = share >= 1 || this.now.every((one, n) => one.every((at, i) => Math.abs(at - lines[n][i]) < 0.5));
    this.long = this.now.map((one) => {
      let sum = 0;
      for (let i = 2; i < one.length; i += 2) sum += Math.hypot(one[i] - one[i - 2], one[i + 1] - one[i - 1]);
      return sum * this.unit;
    });
    this.now.forEach((one, n) => {
      let d = "";
      for (let i = 0; i < one.length; i += 2) d += `${i ? "L" : "M"}${(one[i] * this.unit).toFixed(1)} ${(one[i + 1] * this.unit).toFixed(1)}`;
      this.ways[n].setAttribute("d", d);
    });
  }

  /** Moves the beads on by so many units. */
  move(units) {
    this.gone += units;
    this.beads.forEach((own, n) => {
      const [line, long] = [this.now[n], this.long[n]];
      const count = Math.max(1, Math.min(MOST, Math.round(long / GAP)));
      const last = line.length / 2 - 1;
      own.forEach((bead, k) => {
        bead.style.display = k < count ? "" : "none";
        if (k >= count) return;
        const part = ((((k + n * 0.37) / count + this.gone / long) % 1) + 1) % 1;
        const [i, rest] = [Math.min(last - 1, Math.floor(part * last)), part * last];
        const at = (axis) => (line[2 * i + axis] + (line[2 * i + 2 + axis] - line[2 * i + axis]) * (rest - i)) * this.unit;
        bead.setAttribute("transform", `translate(${at(0).toFixed(1)} ${at(1).toFixed(1)})`);
      });
    });
  }
}

/** A sheet of `wide` × `high` mm, `mm` units for each of them, as a group with its corner at (0, 0). */
export const copper = (wide, high, mm) => svg("rect", { class: "sheet-copper", width: wide * mm, height: high * mm, rx: 6 });
/** A trace through these places in mm. */
export function trace(places, mm, name = "") {
  const d = `M${places.map((one) => one.map((at) => at * mm).join(" ")).join("L")}`;
  return { d, node: svg("g", { class: `trace ${name}` }, svg("path", { class: "trace-edge", d }), svg("path", { class: "trace-line", d })) };
}
/** Something that sits on the board, with its name in it, its middle at (x, y). */
export const part = (x, y, words, wide = 116, high = 46) => svg("g", { class: "board-part", transform: `translate(${x} ${y})` }, svg("rect", { x: -wide / 2, y: -high / 2, width: wide, height: high, rx: 8 }), text(0, 9, words, { class: "part-word" }));
/** A place without copper, from (x, y), in units. `size(high)` makes it so long. */
export function gap(x, y, wide) {
  const node = svg("rect", { class: "sheet-gap", x, y, width: wide, height: 0 });
  return { node, size: (high) => node.setAttribute("height", Math.max(0, high).toFixed(1)) };
}

/** The board seen from its edge, so that one sees what lies above what. Its left end at (x, y). */
export function edge(x, y, wide, names) {
  return svg("g", { class: "edge-on", transform: `translate(${x} ${y})` },
    svg("rect", { class: "edge-core", y: 9, width: wide, height: 26 }), svg("rect", { class: "edge-copper", y: 35, width: wide, height: 9 }), svg("rect", { class: "edge-copper bright", x: wide * 0.42, width: 44, height: 9 }),
    text(wide * 0.42 + 56, 6, names.trace, { "text-anchor": "start", class: "edge-word" }), text(wide + 14, 48, names.ground, { "text-anchor": "start", class: "edge-word" }), text(-14, 31, "1.6 mm", { "text-anchor": "end", class: "edge-word" }));
}
