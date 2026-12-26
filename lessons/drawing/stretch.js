// A resistor that can be as long as one wants, between any two places: as tall as the volts that fall in it, or drawn at a slant.
// One sees the way inside. More ohms have more bends.

import { Fade, svg } from "./draw.js";

const [WIDE, SLIM, SWING] = [42, 34, 23]; // half of what the body measures across, at its ends and between them, and how far the way inside swings
const CAP = 40; // how long each end is
const ROUND = 10; // of its corners
const EDGE = 7; // between a place and the body
export const BEND = 100; // Ω: each of them is one bend

/** The corners of the way inside, from one place to another. */
export function bends([x1, y1], [x2, y2], ohms, size = 1) {
  const count = Math.max(1, Math.round(ohms / BEND));
  const long = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [right, down] = [(x2 - x1) / long, (y2 - y1) / long];
  const at = (along, aside) => [x1 + right * along + down * aside, y1 + down * along - right * aside];
  return [[x1, y1], ...Array.from({ length: count }, (_, n) => at((long * (2 * n + 1)) / (2 * count), (n % 2 ? -SWING : SWING) * size)), [x2, y2]];
}

/** The outline of a body that stands upright from y = 0 to y = `long`, round x = 0: thick at both ends, slim between. */
function outline(long, size) {
  const [wide, slim] = [WIDE * size, SLIM * size];
  const [top, foot] = [EDGE * size, long - EDGE * size];
  const cap = Math.max(0, Math.min(CAP * size, (foot - top) * 0.3));
  const r = Math.min(ROUND * size, cap / 2); // a short one has small corners
  const side = (way) => { // one side of it, from above for the right one and from below for the left
    const [from, to, step] = way > 0 ? [top, foot, 1] : [foot, top, -1];
    const [x, inner] = [way * wide, way * slim];
    const end = (a, b) => `Q${x} ${a} ${x} ${a + step * r}V${b - step * r}Q${x} ${b} ${x - way * r} ${b}`;
    return `${end(from, from + step * cap)}H${inner}V${to - step * cap}H${x - way * r}${end(to - step * cap, to)}`;
  };
  return `M${r - wide} ${top}H${wide - r}${side(1)}H${r - wide}${side(-1)}Z`;
}

/**
 * `lay(from, to, ohms)` puts it between two places and gives back the corners of the way inside. `shade(high, low)` gives it the colours of the voltage at
 * its two ends, as parts of the full one; without them it is grey. `size` makes it slimmer.
 */
export function stretched(size = 1) {
  const fade = new Fade([0, 0], [0, 1]);
  const [body, inner] = [svg("path", { class: "stretched-body" }), svg("path", { class: "inner" })];
  return {
    node: svg("g", { class: "stretched" }, fade.node, body, inner),
    lay(from, to, ohms) {
      const [[x1, y1], [x2, y2]] = [from, to];
      const corners = bends(from, to, ohms, size);
      body.setAttribute("d", outline(Math.hypot(x2 - x1, y2 - y1), size));
      body.setAttribute("transform", `translate(${x1} ${y1}) rotate(${(Math.atan2(x1 - x2, y2 - y1) * 180) / Math.PI})`);
      inner.setAttribute("d", `M${corners.map((one) => one.join(" ")).join("L")}`);
      for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) fade.node.setAttribute(name, value);
      return corners;
    },
    shade(high = null, low = null) {
      if (high !== null) fade.set(high, low);
      inner.style.stroke = high === null ? "var(--loose)" : fade.paint;
    },
  };
}
