// A graph for somebody who has not read one for years: two scales with their names and numbers, for some a third one on the right, and what helps
// to read a dot: straight down from it, and straight to the side.

import { say, svg, text } from "./draw.js";

const ROOM = 58; // units: a number below that is nearer than this to the plate gives way to it

/**
 * The scales of a graph between `left` and `right`, `top` and `foot`. `across` is the one below, `up` the one on the left, `beside` the one on the right.
 * Each has a `name`, `to`, the value at its end, `marks`, the values that are written there, and `show(value)`, how one is written. `from` is the value at
 * its beginning, when that is not 0. The one below may have a second row of numbers, `second: { unit, show }`, and then `unit` stands behind each row.
 *
 * x(value), y(value) and z(value) are the places of a value on the three. `plate(value, words)` hangs a plate with words over the place of a value below,
 * and takes it away without words. `guide(value, height)` is a dashed way from the lower scale up to y = `height` and from there to the left, or with
 * `right` to the right.
 */
export function chart({ left, right, top, foot, across, up, beside }) {
  const share = ({ from = 0, to }, value) => (value - from) / (to - from); // how far along its scale a value stands, from 0 to 1
  const x = (value) => left + share(across, value) * (right - left);
  const along = (scale) => (value) => foot - share(scale, value) * (foot - top);
  const [y, z] = [along(up), beside && along(beside)];
  const row = ({ show = String }, down) => across.marks.map((value) => text(x(value), foot + down, show(value), { class: "chart-word" }));
  const numbers = row(across, 40);
  const edge = (scale, at, from, way) => scale.marks.map((value) => text(from + way * 20, at(value) + 9, (scale.show ?? String)(value), { class: "chart-word", "text-anchor": way < 0 ? "end" : "start" }));
  const name = (px, py, words, anchor = "middle") => text(px, py, words, { class: "chart-name", "text-anchor": anchor });
  const unit = (words, down) => text(right + 40, foot + down, words, { class: "chart-word", "text-anchor": "start" });
  const [face, says] = [svg("rect", { class: "plate-face", y: foot + 10, height: 42, rx: 8 }), text(0, foot + 40, "", { class: "plate-word" })];
  const hanging = svg("g", { class: "plate-here" }, face, says);
  const two = Boolean(across.second);
  return {
    x, y, z,
    node: svg("g", {},
      svg("path", { class: "chart-axes", d: `M${left} ${top - 22}V${foot}H${beside ? right : right + 22}${beside ? `V${top - 22}` : ""}${across.marks.map((value) => `M${x(value)} ${foot}v9`).join("")}${up.marks.map((value) => `M${left} ${y(value)}h-11`).join("")}${(beside?.marks ?? []).map((value) => `M${right} ${z(value)}h11`).join("")}` }),
      edge(up, y, left, -1), beside ? edge(beside, z, right, 1) : [], numbers, two ? [row(across.second, 84), unit(across.unit, 40), unit(across.second.unit, 84)] : [], name((left + right) / 2, foot + (two ? 128 : 88), across.name), name(left - 6, top - 54, up.name), beside ? name(right + 6, top - 54, beside.name) : [], hanging),
    plate(value, words = "") {
      hanging.style.opacity = words ? 1 : 0;
      say(says, words);
      const wide = Math.max(74, words.length * 17 + 22);
      face.setAttribute("x", x(value) - wide / 2);
      face.setAttribute("width", wide);
      says.setAttribute("x", x(value));
      numbers.forEach((one, n) => (one.style.opacity = words && Math.abs(x(across.marks[n]) - x(value)) < ROOM ? 0 : 1));
    },
    guide: (value, height, { right: other = false } = {}) => `M${x(value)} ${foot}V${height}H${other ? right : left}`,
  };
}
