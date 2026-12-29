// A heap of dots: each reading is one dot on its value, and dots of one column stand on each other.

import { svg, text } from "./draw.js";

/**
 * The scale goes from `from` to `to` between x = `left` and `right`, and lies at y = `foot`. A column is `bin` wide: with 5, all from 517.5 to 522.5 stands on 520.
 * `most` is how many dots the highest column has room for below `top`. `marks` are the values that are written under the scale, `show` how, and `name` stands below them.
 *
 * `put(values, count)` lays down the first `count` of them; with 7.3 the eighth and those before it are still falling. What lies outside the scale stands at its edge.
 * `bars(on)` draws a bar round each column. `x(value)` is the place of a value, and `dots` are the nodes in the order of the values.
 */
export function heap({ left = 60, right = 740, top = 90, foot = 580, from, to, bin, most = 22, marks = [], show = String, name = "", fall = 5 }) {
  const x = (value) => left + ((value - from) / (to - from)) * (right - left);
  const high = Math.min(((right - left) * bin) / (to - from), (foot - top) / most);
  const [pile, posts] = [svg("g"), svg("path", { class: "heap-bars" })];
  const edge = (value) => Math.min(to, Math.max(from, value));
  const column = (value) => Math.round(edge(value) / bin);
  const own = {
    x, high,
    dots: [],
    node: svg("g", { class: "heap" }, svg("path", { class: "chart-axes heap-scale", d: `M${left - 24} ${foot}H${right + 24}${marks.map((one) => `M${x(one)} ${foot}v12`).join("")}` }), marks.map((one) => text(x(one), foot + 42, show(one), { class: "chart-word" })), text((left + right) / 2, foot + 86, name, { class: "note-word" }), posts, pile),
    put(values, count = Infinity) {
      if (own.values !== values) {
        const levels = {};
        own.values = values;
        own.places = values.map((value) => ({ x: x(column(value) * bin), level: (levels[column(value)] = (levels[column(value)] ?? -1) + 1), column: column(value) }));
        own.dots = values.map(() => svg("circle", { class: "heap-dot", r: Math.max(3, high / 2 - 1).toFixed(1) }));
        pile.replaceChildren(...own.dots);
      }
      own.dots.forEach((dot, n) => {
        const share = Math.min(1, Math.max(0, (count - n) / fall));
        const rests = foot - high * (own.places[n].level + 0.5) - 2;
        dot.style.display = count > n ? "" : "none";
        dot.setAttribute("cx", own.places[n].x.toFixed(1));
        dot.setAttribute("cy", (top - 10 + (rests - top + 10) * share ** 2).toFixed(1));
      });
    },
    bars(on) {
      const heights = {};
      for (const { column: one } of own.places ?? []) heights[one] = (heights[one] ?? 0) + 1;
      const half = (x(bin) - x(0)) / 2;
      posts.setAttribute("d", on ? Object.entries(heights).map(([one, count]) => `M${(x(one * bin) - half).toFixed(1)} ${foot}V${(foot - high * count - 2).toFixed(1)}h${(2 * half).toFixed(1)}V${foot}`).join("") : "");
    },
  };
  return own;
}

/** The line of a bell over such a heap of `count` dots: as high at each place as the dots would stand there. */
export function bellLine(own, { middle, wide, count, bin, foot }) {
  const height = (value) => (count * bin * own.high * Math.exp(-((value - middle) ** 2) / (2 * wide ** 2))) / (wide * Math.sqrt(2 * Math.PI));
  return `M${Array.from({ length: 81 }, (_, n) => middle + wide * (-3.4 + n * 0.085)).map((value) => `${own.x(value).toFixed(1)} ${(foot - height(value)).toFixed(1)}`).join("L")}`;
}
