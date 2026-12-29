// What a logic analyzer shows of its wires: a lane for each, on which the wire is only high or low.

import { say, svg, text } from "./draw.js";

const POINTS = 800;

/** One lane between `left` and `right`, its low line at y = `foot` and its high one `high` units above, with its name to the left. `show(at, from, to)` draws whether it is high, at(time), between two times. */
export function lane({ left, right, foot, high, name = "" }) {
  const [line, label] = [svg("path", { class: "lane-line" }), text(left - 14, foot - high / 2 + 9, name, { class: "lane-name", "text-anchor": "end" })];
  return {
    node: svg("g", { class: "lane" }, svg("path", { class: "lane-low", d: `M${left} ${foot}H${right}` }), line, label),
    call: (words) => say(label, words),
    show(at, from, to) {
      let was = null;
      const parts = [];
      for (let n = 0; n <= POINTS; n++) {
        const is = at(from + ((to - from) * n) / POINTS);
        const [x, y] = [(left + ((right - left) * n) / POINTS).toFixed(1), foot - (is ? high : 0)];
        if (was === null) parts.push(`M${x} ${y}`);
        else if (is !== was) parts.push(`H${x}V${y}`);
        was = is;
      }
      line.setAttribute("d", `${parts.join("")}H${right}`);
    },
  };
}
