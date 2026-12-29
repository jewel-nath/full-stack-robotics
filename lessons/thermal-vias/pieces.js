// What the pictures of this lesson are made of: a chip on its board, cut open, and the same chip from above.

import { svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { DRIVER, SPOTS } from "./vias.js";

export const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
export const line = (kind, d = "") => svg("path", { class: kind, d });
export const disc = (kind, cx, cy, r) => svg("circle", { class: kind, cx, cy, r });
export const said = (words = "", x = 0, y = 0, anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
export const see = (one, share) => (one.style.opacity = share);
export const BIG = "sum-word on-stage";
/** Puts a rectangle from `x` on, never narrower than nothing. */
export function lay(one, x, y, width, height) {
  for (const [name, value] of Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) })) one.setAttribute(name, value.toFixed(2));
}
export const degrees = (value) => `${Math.round(value)} °C`;

/** Waves of heat on their way down, or to where `turned` points: 180 is down. */
export function heat(x, y, { count = 4, gap = 26, turned = 180 } = {}) {
  const own = waves({ count, gap });
  return { node: svg("g", { class: "heat-way", transform: `translate(${x} ${y}) rotate(${turned})` }, own.node), move: own.move };
}

const SOLID = { legs: 3.2, case: 2.2, board: 1.6, copper: 0.25, solder: 0.22, high: 1.1 }; // mm: half of the chip with its legs, half of its case, and how thick each thing is. Copper and solder are drawn thicker than they are
/**
 * The chip on its board, cut through the middle. `x` is its middle, `top` the upper side of the core, `mm` units for a mm and `half` how many mm of the board are
 * seen to each side. `vias` are the mm from its middle at which one is cut open. `open` leaves the ground away, `loose` the solder, and `solders` draws it some other way.
 */
export function cutChip({ x, top, mm, half, vias = [], solder = true }) {
  const [c, s] = [SOLID.copper * mm, SOLID.solder * mm];
  const foot = top + SOLID.board * mm;
  const [land, pad] = [DRIVER.land[0] / 2, DRIVER.pad[0] / 2];
  const [hole, wall] = [0.17 * mm, 0.09 * mm];
  const under = top - c - s;
  const body = line("chip-case", `M${x - SOLID.case * mm} ${under}V${under - SOLID.high * mm}H${x + SOLID.case * mm}V${under}Z`);
  const leg = (n) => line("chip-leg", `M${x + n * SOLID.case * mm} ${under - 0.6 * mm}H${x + n * 2.6 * mm}V${top - c}H${x + n * SOLID.legs * mm}`);
  const traces = [-1, 1].map((n) => rect("cut-copper", n < 0 ? x - half * mm : x + 2.45 * mm, top - c, (half - 2.45) * mm, c));
  const tube = (at) => [rect("cut-hole", x + at * mm - hole, top - c - 1, 2 * hole, foot - top + 2 * c + 2), rect("cut-copper", x + at * mm - hole - wall, top - 1, wall, foot - top + 2), rect("cut-copper", x + at * mm + hole, top - 1, wall, foot - top + 2)];
  return {
    under, foot: foot + c, body,
    node: svg("g", {}, rect("cut-core", x - half * mm, top, 2 * half * mm, foot - top), traces, rect("cut-copper", x - land * mm, top - c, 2 * land * mm, c), rect("cut-copper", x - half * mm, foot, 2 * half * mm, c), vias.map(tube),
      solder ? rect("solder", x - pad * mm, under, 2 * pad * mm, s) : [], leg(-1), leg(1), body, rect("chip-pad", x - pad * mm, under - 0.16 * mm, 2 * pad * mm, 0.16 * mm)),
  };
}

/** The chip from above, its case like glass: the copper under it with the places for vias. `mm` units for a mm. `show(count)` sets so many vias. */
export function overChip({ x, y, mm }) {
  const [wide, high] = DRIVER.land;
  const legs = [-1, 1].flatMap((n) => Array.from({ length: 8 }, (_, i) => rect("copper-leg", x + n * 2.9 * mm - 0.75 * mm, y + (i - 3.5) * 0.65 * mm - 0.2 * mm, 1.5 * mm, 0.4 * mm)));
  const holes = SPOTS.map(([a, b]) => svg("g", {}, disc("via-ring", x + a * mm, y + b * mm, 0.28 * mm), disc("via-hole", x + a * mm, y + b * mm, 0.15 * mm)));
  const free = SPOTS.map(([a, b]) => svg("circle", { class: "via-place", cx: x + a * mm, cy: y + b * mm, r: 0.2 * mm, "stroke-width": 0.055 * mm, "stroke-dasharray": `${0.09 * mm}` }));
  return {
    node: svg("g", {}, legs, rect("copper-land", x - (wide / 2) * mm, y - (high / 2) * mm, wide * mm, high * mm, 4), rect("solder-edge", x - (DRIVER.pad[0] / 2) * mm, y - (DRIVER.pad[1] / 2) * mm, DRIVER.pad[0] * mm, DRIVER.pad[1] * mm, 3), free, holes, rect("case-edge", x - 2.2 * mm, y - 2.5 * mm, 4.4 * mm, 5 * mm, 5)),
    show(count) {
      holes.forEach((one, n) => see(one, n < count ? 1 : 0));
      free.forEach((one, n) => see(one, n < count ? 0 : 1));
    },
  };
}

