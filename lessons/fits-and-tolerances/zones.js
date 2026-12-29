// Two zones on one scale of µm: the hole's on the left, in slate, and its shaft's on the right, in teal. 0 is the size that is written on the drawing.

import { put, svg, text } from "../drawing/draw.js";
import { show } from "./fits.js";

export const path = (kind, d = "") => svg("path", { class: kind, d });
export const said = (words = "", kind = "beside-word", anchor = "middle") => text(0, 0, words, { class: kind, "text-anchor": anchor });
export const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);
export const seen = (node, yes) => (node.style.display = yes ? "" : "none");
export const moved = (node, x, y) => svg("g", { transform: `translate(${x} ${y})` }, node);
export const signed = (value) => (value > 0 ? `+${show(value)}` : show(value));

const box = (kind) => svg("rect", { class: `zone-box ${kind}`, rx: 3 });

/** `x` is the middle, y = `zero` the written size, `unit` units are 1 µm, and `marks` are the steps of the scale. Each box is `wide` units wide. */
export function zones(names, { x = 400, zero = 300, unit = 8, marks = [-20, -10, 0, 10, 20], wide = 170, size = "10 mm" }) {
  const y = (um) => zero - um * unit;
  const [left, right] = [x - wide - 26, x + 26];
  const [hole, shaft] = [box("of-hole"), box("of-shaft")];
  const [words, other] = [said(names.hole_zone, "zone-word"), said(names.shaft_zone, "zone-word")];
  const scale = marks.map((um) => text(left - 34, y(um) + 9, signed(um), { class: "chart-word", "text-anchor": "end" }));
  const lay = (node, [from, to]) => Object.entries({ x: node === hole ? left : right, y: y(to), width: wide, height: (to - from) * unit }).forEach(([name, value]) => node.setAttribute(name, value));
  return {
    x, y, left, right, wide, hole, shaft,
    node: svg("g", {}, path("chart-axes", `M${left - 14} ${y(marks[0])}V${y(marks.at(-1))}${marks.map((um) => `M${left - 24} ${y(um)}h10`).join("")}`), scale, hole, shaft, path("goal-line", `M${left - 14} ${zero}H${right + wide + 8}`), said(), text(right + wide + 16, zero + 9, size, { class: "chart-word", "text-anchor": "start" }), words, other),
    set(ofHole, ofShaft, thing = names.shaft_zone) {
      lay(hole, ofHole);
      lay(shaft, ofShaft);
      put(words, left + wide / 2, (y(ofHole[0]) + y(ofHole[1])) / 2 + 10, names.hole_zone);
      put(other, right + wide / 2, (y(ofShaft[0]) + y(ofShaft[1])) / 2 + 10, thing);
    },
  };
}

/** “5 µm of air” or “15 µm too thick”. */
export const room = (names, um) => fill(um < 0 ? names.thick : names.air, { n: show(Math.abs(um), 0) });
