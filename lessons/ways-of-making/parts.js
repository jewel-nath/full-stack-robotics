// What several pictures of this lesson are made of: lines, words, a cutter from its side, the pocket that a round cutter clears, and an L of sheet in a cut.

import { svg, text } from "../drawing/draw.js";
import { bent, drawn } from "./bent.js";
import { POCKET, leastRadius } from "./ways.js";

export const line = (kind, d = "") => svg("path", { class: kind, d });
export const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
export const said = (kind = "beside-word", anchor = "middle") => text(0, 0, "", { class: kind, "text-anchor": anchor });
export const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "beside-word", "text-anchor": anchor });
export const note = (x, y, words, anchor = "middle") => text(x, y, words, { class: "note-word", "text-anchor": anchor });
export const block = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}Z`;
export const part = (time, from, to) => Math.max(0, Math.min(1, (time - from) / (to - from)));
export const soft = (share) => share * share * (3 - 2 * share);
export const see = (node, on) => (node.style.opacity = on ? 1 : 0);
export const fill = (words, n) => words.replace("{n}", n);

/** A cutter from its side with its tip at (0, 0), `wide` and `long` units large. `set(aside)` bends its tip that far to the side. */
export function cutter(wide, long) {
  const [body, turns] = [line("cutter-body"), line("cutter-turns")];
  const edge = (from, aside) => Array.from({ length: 13 }, (_, n) => [from + aside * (1 - n / 12) ** 2, (-long * n) / 12]);
  return {
    node: svg("g", {}, body, turns, rect("cutter-holder", -wide / 2 - 22, -long - 62, wide + 44, 62, 6)),
    set(aside = 0, time = 0) {
      const path = (points) => points.map((one) => one.map((value) => value.toFixed(1)).join(" ")).join("L");
      body.setAttribute("d", `M${path(edge(-wide / 2, aside))}L${path(edge(wide / 2, aside).reverse())}Z`);
      const step = 34;
      turns.setAttribute("d", Array.from({ length: Math.floor(long / step) }, (_, n) => {
        const low = (n + (time * 3) % 1) * step;
        const at = (up) => aside * (1 - up / long) ** 2;
        return low + step * 0.7 > long ? "" : `M${-wide / 2 + at(low)} ${-low}L${wide / 2 + at(low + step * 0.7)} ${-low - step * 0.7}`;
      }).join(""));
    },
  };
}

const STILL = { x: 180, y: 130, mm: 11 };
const ROUND_TRIP = 3; // s

/**
 * The pocket from above. The cutter first runs round it by itself, then a hand may take it. `set` wants the width of the cutter in mm, whether it runs past
 * the corners (`ear`), whether the box is in, and the seconds since the last time.
 */
export function pocket(names, inside) {
  const { x: X, y: Y, mm: MM } = STILL;
  const [WIDE, HIGH] = [POCKET.long * MM, POCKET.wide * MM];
  const id = `cleared-${inside ? "motor" : "box"}`;
  const [cleared, middle, model, stuck] = [line("cleared-way"), rect("cleared", 0, 0, 0, 0), line("goal-line", block(X, Y, WIDE, HIGH)), line("in-the-way")];
  const [tool, radius] = [svg("circle", { class: "cutter-end" }), line("cutter-radius")];
  const [thing, thingWord] = [rect("box-in", X + 3, Y + 3, WIDE - 6, HIGH - 6, 2), text(X + WIDE / 2, Y + HIGH / 2 + 10, inside ?? "", { class: "beside-word on-paper" })];
  const grip = svg("circle", { class: "pull-grip hit", r: 60 });
  let [is, time, free, way, place] = ["", 0, false, [], [0, 0]];
  const corners = (r, ear) => [[0, 0], [1, 0], [1, 1], [0, 1]].map(([right, down]) => {
    const inset = ear ? r * Math.SQRT1_2 : r;
    return [right ? WIDE - inset : inset, down ? HIGH - inset : inset];
  });
  /** The way round the pocket: into each corner, and with ears a little further. */
  function trip(r, ear) {
    const [plain, far] = [corners(r, false), corners(r, ear)];
    return [[WIDE / 2, HIGH / 2], [WIDE / 2, r], ...[1, 2, 3, 0].flatMap((n) => [plain[n], far[n], plain[n]]), [WIDE / 2, r]];
  }
  function sofar(points, share) {
    const lengths = points.slice(1).map(([x, y], n) => Math.hypot(x - points[n][0], y - points[n][1]));
    let left = share * lengths.reduce((sum, one) => sum + one, 0);
    const done = [points[0]];
    for (const [n, long] of lengths.entries()) {
      const part = long ? Math.min(1, left / long) : 1;
      done.push(points[n].map((from, k) => from + (points[n + 1][k] - from) * part));
      left -= long;
      if (left <= 0) break;
    }
    return done;
  }
  const own = {
    grip,
    node: svg("g", {}, rect("raw", X - 70, Y - 70, WIDE + 140, HIGH + 140, 6), svg("clipPath", { id }, rect("", X - 40, Y - 40, WIDE + 80, HIGH + 80)), svg("g", { "clip-path": `url(#${id})` }, middle, cleared), model, thing, thingWord, stuck, tool, radius, grip),
    /** Where a hand wants the cutter, in units of the picture. */
    to(x, y, r, ear) {
      const [a, b] = [x - X, y - Y];
      const at = [Math.max(r, Math.min(WIDE - r, a)), Math.max(r, Math.min(HIGH - r, b))];
      const corner = corners(r, false).findIndex(([right, down]) => Math.hypot(right - at[0], down - at[1]) < 3);
      way = way.length > 900 ? way.slice(-700) : way;
      way.push(at);
      place = ear && corner >= 0 ? corners(r, true)[corner] : at;
      if (place !== at) way.push(place, at);
      free = true;
    },
    by: (right, down, r, ear) => own.to(X + place[0] + right * MM, Y + place[1] + down * MM, r, ear),
    again: () => (is = ""),
    set({ cutter: wide, ear, box }, passed) {
      const r = (wide / 2) * MM;
      if (is !== `${wide} ${ear}`) [is, time, free] = [`${wide} ${ear}`, 0, false];
      time += passed;
      if (box && !free) time = Math.max(time, ROUND_TRIP);
      if (!free) {
        way = sofar(trip(r, ear), Math.min(1, time / ROUND_TRIP));
        place = way.at(-1);
      } else if (box) way = [...trip(r, ear), place];
      const inset = Math.min(HIGH / 2, r * 1.6);
      for (const [name, value] of Object.entries({ x: X + inset, y: Y + inset, width: WIDE - 2 * inset, height: HIGH - 2 * inset })) middle.setAttribute(name, value);
      cleared.setAttribute("d", `M${way.map(([x, y]) => `${(X + x).toFixed(1)} ${(Y + y).toFixed(1)}`).join("L")}`);
      cleared.style.strokeWidth = `${2 * r}px`;
      const [cx, cy] = [X + place[0], Y + place[1]];
      for (const one of [tool, grip]) for (const [name, value] of Object.entries({ cx, cy })) one.setAttribute(name, value);
      tool.setAttribute("r", r);
      grip.setAttribute("r", Math.max(44, r));
      radius.setAttribute("d", `M${cx} ${cy}h${r}`);
      for (const one of [tool, radius]) see(one, !box);
      for (const one of [thing, thingWord]) see(one, box);
      const left = [[X, Y, 1, 1], [X + WIDE, Y, -1, 1], [X + WIDE, Y + HIGH, -1, -1], [X, Y + HIGH, 1, -1]].map(([a, b, sx, sy]) => `M${a} ${b}h${sx * r}A${r} ${r} 0 0 ${sx * sy > 0 ? 0 : 1} ${a} ${b + sy * r}Z`).join("");
      stuck.setAttribute("d", box && !ear ? left : "");
    },
  };
  return own;
}
export const wide = (radius) => radius >= leastRadius(POCKET.deep);

/** An L of sheet in a cut. `set` wants the sheet, its outer sizes and its angle, and gives the shape back. */
export function sheetL(place) {
  const [body, axis] = [line("sheet-body"), line("axis-line")];
  return {
    node: svg("g", {}, body, axis),
    set(sheet, up, deep, degrees, { neutral = false } = {}) {
      const shape = bent(sheet, up, deep, degrees);
      body.setAttribute("d", drawn(shape.piece(), place));
      axis.setAttribute("d", neutral ? drawn(shape.along(0, shape.whole, sheet.k * sheet.thick), place, false) : "");
      return shape;
    },
  };
}
