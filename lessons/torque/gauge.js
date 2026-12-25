// How much a motor has to hold, beside what it can: a tube for one motor, and bars for several.

import { follow, say, svg, text } from "../drawing/draw.js";
import { plain } from "./torque.js";

/** A tube that fills up with what is asked of the motor. The blue mark is what the motor holds all day; above it the tube turns red. */
export function gauge({ x, bottom, high, most }) {
  const [wide, top] = [42, bottom - high];
  const id = `tube-${(tubes += 1)}`;
  const at = (value) => bottom - (Math.min(value, most) / most) * high;
  const [load, over] = [svg("rect", { class: "gauge-load", x: x - wide / 2, width: wide }), svg("rect", { class: "gauge-over", x: x - wide / 2, width: wide })];
  const [mark, limit, value] = [svg("path", { class: "gauge-mark" }), text(x + 36, 0, "", { class: "cool", "text-anchor": "start" }), text(x, top - 24, "", { class: "gauge-value" })];
  const tube = { x: x - wide / 2, y: top, width: wide, height: high, rx: 14 };
  let level = 0;
  return {
    node: svg("g", { class: "gauge" }, svg("clipPath", { id }, svg("rect", tube)), svg("rect", { class: "gauge-back", ...tube }),
      svg("g", { "clip-path": `url(#${id})` }, load, over), svg("rect", { class: "gauge-tube", ...tube }), mark, limit, value),
    /** `asked` and `rated` in kg·cm, and the words over the tube and beside the mark. */
    show(asked, rated, words, beside, seconds) {
      level = follow(level, asked, seconds * 5);
      const [y, line] = [at(level), at(rated)];
      for (const [one, from, to] of [[load, Math.max(y, line), bottom], [over, y, line]]) {
        one.setAttribute("y", from);
        one.setAttribute("height", Math.max(0, to - from));
      }
      mark.setAttribute("d", `M${x - 30} ${line}H${x + 30}`);
      limit.setAttribute("y", line + 9);
      say(limit, beside);
      say(value, words);
      value.classList.toggle("over", asked > rated * 1.0001);
    },
  };
}
let tubes = 0;

/**
 * A bar for each motor: what it holds all day in blue and, with `stall`, what it gives for a moment in pale blue. A line shows what is needed.
 * `share` writes beside each name how much of its rated torque that is.
 */
export function motors(servos, { x, y, step, scale, words, stall: both = false, share = false }) {
  const edge = 716; // bars that are longer are cut there
  const rows = Object.entries(servos).map(([key, { name, rated, stall }], n) => {
    const [top, end] = [y + n * step, Math.min(edge, x + stall * scale)];
    const cut = end < x + stall * scale;
    const moment = [svg("rect", { class: "motor-stall", x, y: top, width: end - x, height: 26, rx: 5 }), text(end + 10, top + 21, String(stall), { class: "motor-most", "text-anchor": "start" }),
      cut ? svg("path", { class: "motor-cut", d: `M${end - 34} ${top - 4}l-10 17l10 17M${end - 22} ${top - 4}l-10 17l10 17` }) : []];
    const percent = text(edge, top - 8, "", { class: "motor-share", "text-anchor": "end" });
    return [key, svg("g", { class: "motor-row" }, text(x, top - 8, name, { class: "motor-name", "text-anchor": "start" }), percent, both ? moment : [],
      svg("rect", { class: "motor-rated", x, y: top, width: rated * scale, height: 26, rx: 5 }), text(x + rated * scale - 9, top + 21, String(rated), { class: "motor-number", "text-anchor": "end" })), percent];
  });
  const last = y + (rows.length - 1) * step + 26;
  const [line, need] = [svg("path", { class: "need-line" }), text(0, last + 44, "", { class: "warm need-words" })];
  const legend = svg("g", { class: "legend" }, svg("rect", { class: "motor-rated", x: 430, y: last + 24, width: 24, height: 20, rx: 4 }), text(464, last + 41, words.allDay, { "text-anchor": "start" }),
    svg("rect", { class: "motor-stall", x: 430, y: last + 54, width: 24, height: 20, rx: 4 }), text(464, last + 71, words.moment, { "text-anchor": "start" }));
  let place = x;
  return {
    node: svg("g", { class: "motors" }, rows.map(([, row]) => row), line, need, both ? legend : []),
    /** `asked` in kg·cm. `good(servo, key)` says which rows stand out. */
    show(asked, good, seconds) {
      place = follow(place, x + asked * scale, seconds * 6);
      const seen = Math.min(edge + 30, place);
      line.setAttribute("d", `M${seen} ${y - 34}V${last + 14}`);
      need.setAttribute("x", Math.max(x + 60, Math.min(both ? 340 : 690, seen))); // beside the legend, if there is one
      say(need, words.needs.replace("{n}", plain(asked)));
      for (const [key, row, percent] of rows) {
        row.classList.toggle("pale", !good(servos[key], key));
        if (share) say(percent, `${Math.round((asked / servos[key].rated) * 100)}%`);
        percent.classList.toggle("over", asked > servos[key].rated);
      }
    },
  };
}
