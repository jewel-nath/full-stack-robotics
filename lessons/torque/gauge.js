// How much a motor has to hold, beside what it can: a tube for one motor, and bars for several.

import { follow, plain, say, svg, text } from "../drawing/draw.js";

/** A tube that fills up with what is asked of the motor. The teal mark is what the motor holds all day; above it the tube turns red. */
export function gauge({ x, bottom, high, most, left = x - 21 }) { // `left` is where the words over it begin
  const [wide, top] = [42, bottom - high];
  const id = `tube-${(tubes += 1)}`;
  const at = (value) => bottom - (Math.min(value, most) / most) * high;
  const [load, over] = [svg("rect", { class: "gauge-load", x: x - wide / 2, width: wide }), svg("rect", { class: "gauge-over", x: x - wide / 2, width: wide })];
  const mark = svg("path", { class: "gauge-mark" });
  const line = (name, at) => text(at, 0, "", { class: name, "text-anchor": "start" });
  const [limit, under, value, unit] = [line("gauge-limit", x + 36), line("gauge-under", x + 36), line("gauge-value", left), line("gauge-under", left)];
  value.setAttribute("y", top - 58);
  unit.setAttribute("y", top - 17);
  const tube = { x: x - wide / 2, y: top, width: wide, height: high, rx: 14 };
  let level = 0;
  return {
    node: svg("g", { class: "gauge" }, svg("clipPath", { id }, svg("rect", tube)), svg("rect", { class: "gauge-back", ...tube }),
      svg("g", { "clip-path": `url(#${id})` }, load, over), svg("rect", { class: "gauge-tube", ...tube }), mark, limit, under, value, unit),
    /** `asked` and `rated` in kg·cm, two lines of words over the tube, and two beside the mark. */
    show(asked, rated, above, beside, seconds) {
      level = follow(level, asked, seconds * 5);
      const [y, line] = [at(level), at(rated)];
      for (const [one, from, to] of [[load, Math.max(y, line), bottom], [over, y, line]]) {
        one.setAttribute("y", from);
        one.setAttribute("height", Math.max(0, to - from));
      }
      mark.setAttribute("d", `M${x - 30} ${line}H${x + 30}`);
      limit.setAttribute("y", line - 6);
      under.setAttribute("y", line + 34);
      [[value, above[0]], [unit, above[1]], [limit, beside[0]], [under, beside[1]]].forEach(([node, words]) => say(node, words));
      value.classList.toggle("over", asked > rated * 1.0001);
    },
  };
}
let tubes = 0;

/**
 * A bar for each motor, as long as what it holds all day. Two lines show what is needed to hold the arm, and one and a half times that. With `stall`
 * the large number of the shop stands beside each name.
 */
export function motors(servos, { x, y, step, scale, words, stall: both = false }) {
  const edge = 740; // of the picture
  const rows = Object.entries(servos).map(([key, { name, rated, stall }], n) => {
    const top = y + n * step;
    return [key, svg("g", { class: "motor-row" }, text(x, top - 8, name, { class: "motor-name", "text-anchor": "start" }), both ? text(edge, top - 8, String(stall), { class: "motor-most", "text-anchor": "end" }) : [],
      svg("rect", { class: "motor-rated", x, y: top, width: rated * scale, height: 26, rx: 5 }), text(x + rated * scale - 9, top + 21, String(rated), { class: "motor-number", "text-anchor": "end" }))];
  });
  const heads = [text(x, y - 46, words.rated, { class: "motor-head", "text-anchor": "start" }), both ? text(edge, y - 46, words.stall, { class: "motor-head", "text-anchor": "end" }) : []];
  const last = y + (rows.length - 1) * step + 26;
  const lines = ["need-line", "need-line more"].map((name) => svg("path", { class: name }));
  const said = [text(0, last + 40, "", { class: "need-words" }), text(0, last + 76, "", { class: "need-words" })];
  const places = [x, x];
  return {
    node: svg("g", { class: "motors" }, heads, rows.map(([, row]) => row), lines, said),
    /** `hold` and `need` in kg·cm. `good(servo, key)` says which rows stand out. */
    show(hold, need, good, seconds) {
      [hold, need].forEach((asked, n) => {
        places[n] = follow(places[n], x + asked * scale, seconds * 6);
        const seen = Math.min(edge + 30, places[n]);
        lines[n].setAttribute("d", `M${seen} ${y - 30}V${last + 12 + n * 36}`);
        said[n].setAttribute("x", Math.max(x + 110, Math.min(edge - 120, seen)));
        say(said[n], (n ? words.needs : words.holds).replace("{n}", plain(asked)));
      });
      for (const [key, row] of rows) row.classList.toggle("pale", !good(servos[key], key));
    },
  };
}
