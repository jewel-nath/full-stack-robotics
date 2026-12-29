// A line among scattered dots: the dots, the line, what is left over from it to each dot as a stick, and the square on each stick. Two handles let a hand lay the line.

import { draggable } from "./drag.js";
import { svg } from "./draw.js";

/** A line { start, slope } on a sheet from x = `from` to `to`, cut off where it leaves the paper between y = `low` and `high`. */
export function straight(sheet, { start, slope }, from, to, [low, high]) {
  const ends = [from, to].map((x) => (slope && start + slope * x < low ? (low - start) / slope : slope && start + slope * x > high ? (high - start) / slope : x));
  const inside = ends.every((x) => x > from - 1e-6 && x < to + 1e-6) && start + slope * ends[0] >= low - 1e-6 && start + slope * ends[0] <= high + 1e-6;
  return inside ? sheet.line(ends.map((x) => [x, start + slope * x])) : "";
}

/**
 * Dots on a `sheet` with their sticks and squares, at most so many. `show(dots, { line, sticks, squares })` puts them there: a dot is [x, y], and sticks and
 * squares grow with a share from 0 to 1. A square stands on the side of its stick that is away from the line, and inside of `edges`, [left, right].
 */
export function scatter(sheet, { most, r = 12, edges = [0, 800] }) {
  const all = Array.from({ length: most }, () => ({ dot: svg("circle", { class: "heap-dot", r }), stick: svg("path", { class: "fit-stick" }), square: svg("rect", { class: "fit-square" }) }));
  return {
    dots: all.map((one) => one.dot),
    node: svg("g", {}, all.map((one) => one.square), all.map((one) => one.stick), all.map((one) => one.dot)),
    show(dots, { line = null, sticks = 0, squares = 0 } = {}) {
      all.forEach(({ dot, stick, square }, n) => {
        const own = dots[n];
        for (const one of [dot, stick, square]) one.style.display = own ? "" : "none";
        if (!own) return;
        const [x, y] = [sheet.x(own[0]), sheet.y(own[1])];
        dot.setAttribute("cx", x.toFixed(1));
        dot.setAttribute("cy", y.toFixed(1));
        const foot = line ? sheet.y(line.start + line.slope * own[0]) : y;
        const reached = y + (foot - y) * sticks;
        stick.setAttribute("d", sticks > 0.01 ? `M${x.toFixed(1)} ${y.toFixed(1)}V${reached.toFixed(1)}` : "");
        const side = Math.abs(foot - y) * squares;
        const left = (foot > y) === ((line?.slope ?? 0) >= 0); // above a line that rises there is room on the left
        const at = left ? (x - side < edges[0] ? x : x - side) : x + side > edges[1] ? x - side : x;
        for (const [name, value] of Object.entries({ x: at, y: foot > y ? foot - side : foot, width: side, height: side })) square.setAttribute(name, value.toFixed(1));
      });
    },
  };
}

/**
 * Two yellow handles on a line, at the places `at` of the scale below. `range` is how far up and down they go, `step` how much a key moves one, and
 * `changed([left, right])` is told how high both are now. `put([left, right])` draws them, and `free(false)` takes them away.
 */
export function handles(sheet, { at, range: [low, high], step = 1, names, changed }) {
  const node = svg("g");
  let ends = [low, high];
  const all = at.map((x, n) => {
    const place = { cx: sheet.x(x).toFixed(1) };
    const knob = svg("circle", { class: "fit-handle", r: 17, ...place });
    const grip = svg("circle", { class: "pull-grip fit-grip", r: 46, role: "button", "aria-label": names[n], ...place });
    const move = (value) => changed(ends.map((one, k) => (k === n ? Math.max(low, Math.min(high, Math.round(value / step) * step)) : one)));
    const value = (y) => low + ((sheet.y(low) - y) / (sheet.y(low) - sheet.y(high))) * (high - low);
    draggable({ node, grip, to: (_, y) => move(value(y)), by: (_, down) => move(ends[n] - down * step) });
    return { knob, grip };
  });
  node.append(...all.flatMap(({ knob, grip }) => [knob, grip]));
  return {
    node,
    put(both) {
      ends = both;
      all.forEach((one, n) => [one.knob, one.grip].forEach((part) => part.setAttribute("cy", sheet.y(both[n]).toFixed(1))));
    },
    free: (on) => (node.style.display = on ? "" : "none"),
  };
}
