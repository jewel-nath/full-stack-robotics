// A circuit board seen from above, flat: its tracks and pads, its pour, and what is printed on it. One can turn it over, take one layer alone, and light up a net.
// The board itself, in mm, comes from motor-switch.js or from a lesson. In 3D, with its layers apart: layers.js

import { closed, outline } from "./copper.js";
import { svg } from "./draw.js";
import { LINE, strokes } from "./printed.js";

const EVEN = { "fill-rule": "evenodd" };
export const OPEN = 0.05; // mm that an opening in the mask is larger than its pad
export const LAYERS = ["silk", "mask", "copper", "core", "copper_below", "mask_below", "silk_below"]; // of a board with two layers of copper, from the top down
const CORNER = 1; // mm: the corners of the board are round
export const onSide = (shape, side) => shape.side === "both" || shape.side === side;
/** The board as a shape, or what is left of it inside a rim of so many mm. */
export function sheetOf({ wide, high }, rim = 0) {
  const [x, y] = [rim + CORNER, rim + CORNER];
  return { points: [[x, y], [wide - x, y], [wide - x, high - y], [x, high - y]], r: CORNER };
}
const sheet = (size, rim) => outline(sheetOf(size, rim));
const lines = (all) => all.map((line) => `M${line.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}`).join("");

export const drilled = ({ shapes, screws = [] }) => [...shapes.filter((one) => one.hole).map(({ middle, hole }) => ({ points: [middle], r: hole / 2 })), ...screws];
/** The four pieces of a ring round a leg that the pour leaves free between its spokes, each as a row of places. */
export function between({ at: [x, y], from, to, wide }) {
  const arc = (r, quarter) => { // from one spoke to the next
    const edge = Math.asin(wide / 2 / r);
    return Array.from({ length: 13 }, (_, n) => (quarter * Math.PI) / 2 + edge + ((Math.PI / 2 - 2 * edge) * n) / 12).map((a) => [x + r * Math.cos(a), y + r * Math.sin(a)]);
  };
  return [0, 1, 2, 3].map((quarter) => [...arc(to, quarter), ...arc(from, quarter).reverse()]);
}

export const PATHS = {
  core: (design) => sheet(design.size) + drilled(design).map((one) => outline(one)).join(""),
  mask: (design, side) => sheet(design.size) + [...design.shapes.filter((one) => one.kind === "pad" && onSide(one, side)).map((one) => outline({ ...one, r: one.r + OPEN })), ...drilled(design).filter((one) => !design.shapes.some((shape) => shape.kind === "pad" && shape.middle === one.points[0])).map((one) => outline(one))].join(""),
  pour: ({ size, pour }) => sheet(size, pour.rim) + pour.gaps.map((one) => outline(one)).join("") + (pour.spokes ? between(pour.spokes).map(closed).join("") : ""),
  print: ({ printed = [], frames = [], below = [] }, side) => lines(side === "top" ? [...printed.flatMap((one) => strokes(one)), ...frames] : below.flatMap((one) => strokes(one, true))),
};

/** The copper of one side: the pour first, then each net. */
function copper(design, side, kinds) {
  const own = design.shapes.filter((one) => onSide(one, side) && kinds.includes(one.kind));
  const pour = design.pour?.side === side && kinds.includes("track") ? [svg("path", { class: "copper-sheet", "data-net": design.pour.net, d: PATHS.pour(design), ...EVEN })] : [];
  return [...pour, ...own.map((one) => svg("path", { class: `copper-${one.kind}`, "data-net": one.net ?? "", d: outline(one) }))];
}
const holes = (design) => svg("path", { class: "board-hole", d: drilled(design).map((one) => outline(one)).join("") });

const LOOKS = { // a part from above, in mm round its body
  TERMINAL: ([x, y, wide, high]) => [svg("rect", { class: "part-block", x, y, width: wide, height: high, rx: 0.4 }), [0.25, 0.75].map((at) => [svg("circle", { class: "part-metal", cx: x + wide / 2, cy: y + high * at, r: 1.9 }), svg("path", { class: "part-slot", d: `M${x + wide / 2 - 1.3} ${y + high * at}h2.6` })])],
  JST_PH: ([x, y, wide, high]) => [svg("rect", { class: "part-white", x, y, width: wide, height: high, rx: 0.3 }), svg("rect", { class: "part-slot-white", x: x + 0.9, y, width: wide - 1.8, height: 4.4 })],
  D_SMA: ([x, y, wide, high]) => [svg("rect", { class: "part-dark", x, y, width: wide, height: high, rx: 0.2 }), svg("rect", { class: "part-white", x, y: y + 0.4, width: wide, height: 0.6 })],
  SOT_23: ([x, y, wide, high]) => [svg("rect", { class: "part-dark", x, y, width: wide, height: high, rx: 0.15 })],
  LED_0805: ([x, y, wide, high]) => [svg("rect", { class: "part-white", x, y, width: wide, height: high }), svg("circle", { class: "part-lamp", cx: x + wide / 2, cy: y + high / 2, r: 0.42 })],
  C_1206: ([x, y, wide, high]) => [svg("rect", { class: "part-metal", x, y, width: wide, height: high }), svg("rect", { class: "part-sand", x, y: y + 0.5, width: wide, height: high - 1 })],
};
LOOKS.R_0805 = ([x, y, wide, high]) => [svg("rect", { class: "part-metal", x, y, width: wide, height: high }), wide > high ? svg("rect", { class: "part-dark", x: x + 0.4, y, width: wide - 0.8, height: high }) : svg("rect", { class: "part-dark", x, y: y + 0.4, width: wide, height: high - 0.8 })];

/** One layer alone, in mm: "print", "mask", "copper" of a side, or "core". */
export function layer(design, name, side = "top") {
  if (name === "copper") return svg("g", { class: "board-layer" }, copper(design, side, ["track", "via", "pad"]), holes(design));
  if (name === "print") return svg("path", { class: "board-print", d: PATHS.print(design, side), "stroke-width": LINE });
  return svg("path", { class: `board-${name}`, d: PATHS[name](design, side), ...EVEN });
}

/** One side as one sees it: under the mask the copper is dull, and the pads are bare. */
function face(design, side, withParts) {
  return svg("g", { class: `board-face ${side}` },
    svg("path", { class: "board-mask", d: sheet(design.size) }), svg("g", { class: "covered" }, copper(design, side, ["track", "via"])), copper(design, side, ["pad"]), holes(design), layer(design, "print", side),
    withParts && side === "top" ? svg("g", { class: "board-parts" }, design.parts.map(({ kind, body }) => LOOKS[kind](body))) : []);
}

/** The whole board, `mm` units for each millimetre, with its upper left corner at (0, 0). `press(net)` hears which copper was pressed. */
export function board(design, { mm, parts = false, press } = {}) {
  const sides = { top: face(design, "top", parts), bottom: face(design, "bottom") };
  const turning = svg("g", {}, sides.bottom, sides.top);
  const node = svg("g", { class: "board" }, svg("g", { transform: `scale(${mm})` }, turning));
  const all = [...node.querySelectorAll("[data-net]")];
  if (press) for (const one of all) if (one.dataset.net) one.addEventListener("click", () => press(one.dataset.net));
  let lit;
  return {
    node,
    /** `turned` goes from 0, the top, to 1, the underside, round its upright middle line. `net` is the one that lights up. */
    show({ turned = 0, net = null }) {
      const flat = Math.cos(turned * Math.PI);
      const middle = design.size.wide / 2;
      turning.setAttribute("transform", `translate(${middle} 0) scale(${(Math.abs(flat) < 0.02 ? 0.02 : flat).toFixed(4)} 1) translate(${-middle} 0)`);
      sides.top.style.display = flat >= 0 ? "" : "none";
      sides.bottom.style.display = flat < 0 ? "" : "none";
      if (net === lit) return;
      lit = net;
      node.classList.toggle("one-net", Boolean(net));
      for (const one of all) one.classList.toggle("lit-net", net !== null && one.dataset.net === net);
    },
  };
}
