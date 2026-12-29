// The picture of this lesson: a strip as high as a number can be. White is promised, on grey nobody promises anything, and red breaks the part. It serves for volts, for ohms and for amperes.

import { put, svg, text } from "../drawing/draw.js";

const [ZONES, NOTES, MARKS, GIVEN] = [4, 5, 10, 2];

/**
 * A strip from x on, `wide` units wide, between `top` and `foot`. `show({ name, most, zones, notes, typical, here, dots })`: `most` is the value at its top, `zones` are [from, to, "works" | "grey" | "breaks" | "none"],
 * `notes` words beside it, [value, words, whether a tick marks the place of a limit], `typical` a dashed line, `here` = [[value, words]] what one gives it, with its words on the left, and `dots` the single parts of a bag, [value, whether it is out].
 */
export function strip({ x, wide = 110, top = 96, foot = 600, room = 10 }) {
  const zones = Array.from({ length: ZONES }, () => svg("rect", { x, width: wide }));
  const notes = Array.from({ length: NOTES }, () => text(0, 0, "", { class: "strip-note" }));
  const ends = Array.from({ length: NOTES }, () => svg("path", { class: "strip-tick" }));
  const dots = Array.from({ length: MARKS }, () => svg("circle", { class: "strip-dot", r: 9 }));
  const given = Array.from({ length: GIVEN }, () => ({ level: svg("path", { class: "strip-here" }), says: text(0, 0, "", { class: "strip-says" }) }));
  const [name, usual] = [text(x + wide / 2, top - 26, "", { class: "strip-name" }), svg("path", { class: "strip-usual" })];
  const own = { most: 1 };
  const y = (value) => foot - (Math.min(value, own.most) / own.most) * (foot - top);
  return {
    y,
    node: svg("g", { class: "strip-of" }, zones, svg("rect", { class: "strip-edge", x, y: top, width: wide, height: foot - top }), usual, dots, ends, notes, given.map(({ level, says }) => [level, says]), name),
    show({ name: words = "", most, zones: all = [], notes: said = [], typical = null, here = [], dots: bag = [] }) {
      own.most = most;
      zones.forEach((one, n) => {
        const [from, to, kind] = all[n] ?? [0, 0, "none"];
        one.setAttribute("class", `strip-${kind}`);
        one.setAttribute("y", y(to));
        one.setAttribute("height", Math.max(0, y(from) - y(to)));
      });
      put(name, x + wide / 2, top - 26, words);
      notes.forEach((one, n) => {
        const [value, words = "", limit] = said[n] ?? [];
        put(one, x + wide + room + 8, value === undefined ? 0 : y(value) + 9, words, "start");
        ends[n].setAttribute("d", limit ? `M${x + wide} ${y(value)}h${room}` : "");
      });
      usual.setAttribute("d", typical === null ? "" : `M${x} ${y(typical)}h${wide}`);
      given.forEach(({ level, says }, n) => {
        const [value, words = ""] = here[n] ?? [];
        level.setAttribute("d", value === undefined ? "" : `M${x - 26} ${y(value)}h${wide + 26}`);
        put(says, x - 36, value === undefined ? 0 : y(value) + 11, words, "end");
      });
      dots.forEach((one, n) => {
        const [value, out] = bag[n] ?? [];
        one.style.display = value === undefined ? "none" : "";
        if (value === undefined) return;
        one.setAttribute("cx", x + wide * (0.2 + 0.2 * ((n * 2) % 4) + (n % 4 > 1 ? 0.1 : 0)));
        one.setAttribute("cy", y(value));
        one.classList.toggle("out", Boolean(out));
      });
    },
  };
}
