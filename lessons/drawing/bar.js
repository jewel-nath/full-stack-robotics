// A bar that is pulled, bent or folded, with lines along it and across it, so that one sees which side gets longer. What holds it, and the weight on it.

import { put, svg, text } from "./draw.js";

/** The middle line of a bar of `long` units from (x, y), whose `lean(share)` says in radians how it slopes down at each share of its length. It keeps its length. */
export function bent(long, lean, { x = 0, y = 0, turn = 0, count = 48 } = {}) {
  const points = [[x, y]];
  for (let n = 0; n < count; n++) {
    const angle = turn + lean((n + 0.5) / count);
    const [px, py] = points.at(-1);
    points.push([px + (Math.cos(angle) * long) / count, py + (Math.sin(angle) * long) / count]);
  }
  return points;
}

/** Held at its left end, with a weight at the other, which sinks by `sink` units. */
export const hanging = (long, sink, place) => bent(long, (s) => Math.atan(((sink / long) * (6 * s - 3 * s * s)) / 2), place);

/** Pressed at both ends until its middle stands `aside` units beside the line. It begins at (x, y) and goes down. */
export const folded = (long, aside, { x = 0, y = 0 } = {}) => bent(long, (s) => -((aside * Math.PI) / long) * Math.cos(Math.PI * s), { x, y, turn: Math.PI / 2 });

/** A bar `high` units thick. `along` lines run inside it, `across` cuts divide it. `set(points)` lays it along its middle line; `at(share, aside)` is a place on it, `aside` from −1 to 1. */
export function bar({ high, along = 0, across = 0, kind = "plastic" }) {
  const [body, fibres, cuts] = [svg("path", { class: `bar-body ${kind}` }), svg("path", { class: "bar-fibre" }), svg("path", { class: "bar-cut" })];
  let points = [];
  const at = (share, aside = 0) => {
    const place = Math.max(0, Math.min(1, share)) * (points.length - 1);
    const n = Math.min(points.length - 2, Math.floor(place));
    const [[x0, y0], [x1, y1]] = [points[n], points[n + 1]];
    const long = Math.hypot(x1 - x0, y1 - y0) || 1;
    const part = place - n;
    return [x0 + (x1 - x0) * part - (((y1 - y0) / long) * aside * high) / 2, y0 + (y1 - y0) * part + (((x1 - x0) / long) * aside * high) / 2];
  };
  const run = (aside, back = false) => {
    const all = points.map((_, n) => at(n / (points.length - 1), aside).map((one) => one.toFixed(1)).join(" "));
    return (back ? all.reverse() : all).join("L");
  };
  return {
    node: svg("g", {}, body, fibres, cuts), body, at,
    set(line) {
      points = line;
      body.setAttribute("d", `M${run(-1)}L${run(1, true)}Z`);
      fibres.setAttribute("d", Array.from({ length: along }, (_, n) => `M${run(-1 + (2 * (n + 1)) / (along + 1))}`).join(""));
      cuts.setAttribute("d", Array.from({ length: Math.max(0, across - 1) }, (_, n) => (n + 1) / across).map((s) => `M${at(s, -1).join(" ")}L${at(s, 1).join(" ")}`).join(""));
    },
  };
}

/** A wall to the left of x, from `top` to `foot`, that holds what is put into it. */
export const wall = (x, top, foot, wide = 46) => svg("g", {}, svg("rect", { class: "wood", x: x - wide, y: top, width: wide, height: foot - top }));

/** A weight that hangs from (0, 0) by its ring: `set(x, y, words, size)`. */
export function weight() {
  const [ring, face, says] = [svg("path", { class: "weight-ring" }), svg("path", { class: "weight-block" }), text(0, 0, "", { class: "weight-says" })];
  const node = svg("g", { class: "hung-weight" }, ring, face, says);
  return {
    node,
    set(x, y, words = "", size = 1) {
      const [wide, high] = [52 * size, 78 * size];
      ring.setAttribute("d", `M0 0V${16 * size}`);
      face.setAttribute("d", `M${-wide * 0.72} ${14 * size}H${wide * 0.72}L${wide} ${high + 14 * size}H${-wide}Z`);
      put(says, 0, 14 * size + high * 0.64, words);
      node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    },
  };
}
