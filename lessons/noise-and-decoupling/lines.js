// Volts over time on squared paper, as a scope would draw them: the line has the colour of its voltage, and a dot runs along it while the time runs.

import { Fade, svg, text } from "../drawing/draw.js";
import { sheet } from "../drawing/sheet.js";

/**
 * A paper at `place`, a { left, right, top, foot }, with the scales `across` and `up` as in sheet.js. `full` are the volts that are orange, and without them the line is in
 * ink, for a current. `draw(points)` lays the line down, `at(time, value)` puts the dot there, and `least` draws the red limit { value, words }, with the words below it or `above`.
 */
export function drawn({ place, across, up, full = null, least = null }) {
  const own = sheet({ ...place, across, up: { at: place.left - 10, ...up } });
  const fade = new Fade([0, own.y(0)], [0, own.y(full ?? 1)]);
  fade.set(0, 1);
  const line = svg("path", { class: "signal-line", stroke: full ? fade.paint : "var(--ink)" });
  const dot = svg("circle", { class: "signal-dot", r: 9 });
  const limit = least ? [svg("path", { class: "limit-line", d: `M${place.left} ${own.y(least.value)}H${place.right}` }), text(place.right - 8, own.y(least.value) + (least.above ? -12 : 30), least.words, { class: "limit-word", "text-anchor": "end" })] : [];
  let last = "";
  return {
    ...own,
    node: svg("g", {}, own.node, fade.node, limit, line, dot),
    draw(points) {
      const d = own.line(points);
      if (d !== last) line.setAttribute("d", (last = d));
    },
    at(time, value) {
      dot.setAttribute("cx", own.x(time));
      dot.setAttribute("cy", own.y(value));
    },
  };
}
