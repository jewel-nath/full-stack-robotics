// A part as its triangles, moved as the FEA says, and coloured by its stress in six steps from white to nearly black. Beyond what it bears it is red with stripes.
// Of a part that was solved as a half, the lower half is drawn as the picture of the upper one in a mirror.

import { say, svg, text } from "../drawing/draw.js";

export const TONES = 6;
const line = (kind, d = "") => svg("path", { class: kind, d });

/** What is left of a triangle where its value, which runs evenly between its corners, is at least `least`. Corners are [x, y, value]. */
function above(corners, least) {
  return corners.flatMap((a, n) => {
    const b = corners[(n + 1) % 3];
    const kept = a[2] >= least ? [a] : [];
    if ((a[2] >= least) === (b[2] >= least)) return kept;
    const share = (least - a[2]) / (b[2] - a[2]);
    return [...kept, [a[0] + share * (b[0] - a[0]), a[1] + share * (b[1] - a[1])]];
  });
}
const written = (points) => (points.length > 2 ? `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z` : "");

let made = 0; // so that each pattern has a name of its own
/** Red with stripes, for what is too much: it is seen without its colour too. Use `paint` as a fill. */
function stripes() {
  const id = `too-much-${(made += 1)}`;
  return { paint: `url(#${id})`, node: svg("pattern", { id, width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, svg("rect", { class: "stripe-ground", width: 9, height: 9 }), svg("rect", { class: "stripe", width: 3, height: 9 })) };
}

/**
 * `set(part, look)` draws it anew only when something changed. `look`: where its (0, 0) lies as `x` and `y`, `mm` units for a mm, `newtons` on it, how many times as far as it
 * moves it is drawn (`times`), and what is shown: `mesh` for the sides of the triangles, `top` in MPa for the end of the scale (without it all is white), and `limit` in MPa.
 */
export function field() {
  const red = stripes();
  const tones = Array.from({ length: TONES }, (_, n) => line(`tone tone-${n}`));
  const [over, sides, edge] = [line("tone"), line("mesh-line"), line("part-edge")];
  over.setAttribute("fill", red.paint);
  let drawn = "";
  return {
    node: svg("g", { class: "meshed" }, red.node, tones, over, sides, edge),
    set(part, { x, y, mm, newtons = 0, times = 1, mesh = false, top = null, limit = Infinity, way = part.way, stamp = 0 }) {
      const now = [part.nodes.length, part.sinks, x, y, mm, newtons, times, mesh, top, limit, stamp].join(" ");
      if (now === drawn) return;
      drawn = now;
      const far = newtons * times;
      const place = (side) => part.nodes.map(([px, py], n) => [x + (px + side * way[2 * n] * far) * mm, y - (side * py + way[2 * n + 1] * far) * mm, top ? part.mises[n] * newtons : 0]);
      const halves = (part.half ? [1, -1] : [1]).map(place);
      const all = halves.flatMap((nodes) => part.triangles.map((corners) => corners.map((node) => nodes[node])));
      tones.forEach((one, n) => one.setAttribute("d", n && !top ? "" : all.map((corners) => written(n ? above(corners, (top * n) / TONES) : corners)).join("")));
      over.setAttribute("d", top ? all.map((corners) => written(above(corners, limit))).join("") : "");
      sides.setAttribute("d", mesh ? all.map(written).join("") : "");
      edge.setAttribute("d", outline(part).map(([a, b]) => halves.map((nodes) => (part.half && [a, b].every((node) => Math.abs(part.nodes[node][1]) < 1e-6) ? "" : `M${nodes[a][0].toFixed(1)} ${nodes[a][1].toFixed(1)}L${nodes[b][0].toFixed(1)} ${nodes[b][1].toFixed(1)}`)).join("")).join(""));
    },
  };
}

const outlines = new WeakMap();
/** The sides that belong to one triangle only: the edge of the part. */
function outline({ triangles }) {
  if (!outlines.has(triangles)) {
    const sides = new Map();
    for (const corners of triangles) corners.forEach((a, n) => {
      const pair = [a, corners[(n + 1) % 3]];
      const name = [...pair].sort((one, other) => one - other).join(" ");
      sides.set(name, sides.has(name) ? null : pair);
    });
    outlines.set(triangles, [...sides.values()].filter(Boolean));
  }
  return outlines.get(triangles);
}

/** The scale of the six colours, `wide` units long, with its two ends and its name. `set(words)` writes what stands at its end. */
export function legend(x, y, wide, name) {
  const each = wide / TONES;
  const end = text(x + wide, y + 58, "", { class: "beside-word" });
  return {
    node: svg("g", {}, Array.from({ length: TONES }, (_, n) => svg("rect", { class: `tone tone-${n}`, x: x + n * each, y, width: each, height: 26 })), svg("rect", { class: "part-edge", x, y, width: wide, height: 26 }), text(x, y - 14, name, { class: "chart-word", "text-anchor": "start" }), text(x, y + 58, "0", { class: "chart-word" }), end),
    set: (words) => say(end, words),
  };
}
