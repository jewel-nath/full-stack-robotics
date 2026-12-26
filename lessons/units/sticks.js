// One arm, measured with three sticks: of a metre, a centimetre and a millimetre. The arm stays as it is. The smaller the stick, the more often it fits in.

import { CM, SHOULDER, arm } from "../drawing/arm.js";
import { say, svg, text } from "../drawing/draw.js";
import { read } from "../drawing/thousands.js";
import { ARM } from "./units.js";

export const PARTS = [9, 8.45, 11]; // cm: the lengths of an arm that is 30 cm long with its fingertips
const [X, METRE] = [84, 690]; // x of the shoulder, and units for 1 m
const LONG = (METRE * ARM) / 1e6;
const SIZE = LONG / (30 * CM); // of the arm
const ROWS = { m: { y: 312 }, cm: { y: 430, count: 30 }, mm: { y: 548, count: Number(read(ARM, "m")) } }; // where the sticks lie, and how often they fit in
const [HIGH, DOWN] = [40, 128]; // of a row, and y of the shoulder
const LENS = { x: 640, r: 96, zoom: 14 };
const LAY = 1.3; // s until the last stick lies there

/** So many sticks side by side, light and dark, as a pattern to fill a row with. */
const grain = (id, wide) => svg("pattern", { id, x: X, width: 2 * wide, height: HIGH, patternUnits: "userSpaceOnUse" }, svg("rect", { class: "piece", width: wide, height: HIGH }), svg("rect", { class: "piece pale-piece", x: wide, width: wide, height: HIGH }));

function lens(y) {
  const [middle, wide, { x, r }] = [y + HIGH / 2, (METRE / 1000) * LENS.zoom, LENS];
  return svg("g", { class: "lens" },
    svg("path", { class: "lens-cone", d: `M${X + LONG} ${y}L${x - 34} ${middle - r + 6}M${X + LONG} ${y + HIGH}L${x - 34} ${middle + r - 6}` }),
    svg("clipPath", { id: "lens-hole" }, svg("circle", { cx: x, cy: middle, r })), svg("circle", { class: "lens-back", cx: x, cy: middle, r }),
    svg("g", { "clip-path": "url(#lens-hole)" }, Array.from({ length: 21 }, (_, n) => svg("rect", { class: `piece${n % 2 ? " pale-piece" : ""}`, x: x - r + n * wide, y: middle - 46, width: wide, height: 92 }))),
    svg("circle", { class: "lens-ring", cx: x, cy: middle, r }));
}

export class Sticks {
  laid = { m: 1, cm: 0, mm: 0 }; // how far each row has been laid, 0 to 1

  constructor(state) {
    this.state = state;
    const robot = arm(PARTS);
    robot.pose([0, 0, 0]);
    robot.holds(false);
    const tenths = Array.from({ length: 11 }, (_, n) => `M${X + (n * METRE) / 10} ${ROWS.m.y}v${n % 10 ? 14 : HIGH}`).join("");
    this.rows = Object.fromEntries(Object.entries(ROWS).map(([name, { y }]) => [name, svg("rect", { class: "laid", x: X, y, width: METRE, height: HIGH, ...(name === "m" ? {} : { style: `fill: url(#${name}-sticks)` }) })]));
    this.numbers = Object.fromEntries(Object.entries(ROWS).map(([name, { y }]) => [name, text(X + LONG + 26, name === "m" ? y - 18 : y + 35, "", { class: "stick-number", "text-anchor": "start" })]));
    this.lens = lens(ROWS.mm.y);
    const down = `V${ROWS.mm.y + HIGH + 16}`;
    this.node = svg("svg", { class: "sticks-picture", viewBox: "0 0 800 700", role: "group" },
      svg("defs", {}, grain("cm-sticks", METRE / 100), grain("mm-sticks", METRE / 1000)),
      svg("rect", { class: "table-top", x: -900, y: DOWN + SHOULDER * SIZE, width: 2600, height: 14 }), svg("g", { transform: `translate(${X} ${DOWN}) scale(${SIZE})` }, robot.node),
      svg("path", { class: "plumb", d: `M${X} 150${down}M${X + LONG} 150${down}` }),
      Object.values(this.rows), svg("path", { class: "tenths", d: tenths }), text(X + METRE, ROWS.m.y + HIGH + 32, "1 m", { "text-anchor": "end" }), Object.values(this.numbers), this.lens);
  }

  open() {
    this.laid = { m: 1, cm: 0, mm: 0 };
  }

  update(seconds) {
    const { state: { stick }, laid } = this;
    laid[stick] = Math.min(1, laid[stick] + seconds / LAY);
    for (const [name, { count }] of Object.entries(ROWS)) {
      if (count) this.rows[name].setAttribute("width", (LONG * laid[name]).toFixed(1));
      say(this.numbers[name], !laid[name] ? "" : `${count ? Math.round(count * laid[name]) : read(ARM, "")} ${name}`);
      this.numbers[name].classList.toggle("on", name === stick);
    }
    this.lens.style.opacity = laid.mm;
  }
}
