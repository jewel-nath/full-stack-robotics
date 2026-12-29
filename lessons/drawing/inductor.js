// An inductor: its sign in a circuit, a row of humps, and the part as one holds it, wire on a small dark drum with two legs.

import { svg } from "./draw.js";

/**
 * The humps of a coil, from where the pen of a path stands: `long` units on, each hump as high as half its length times `high`. `down` lets it run downwards,
 * its humps to the right. It is the sign, and also the way that the current takes.
 */
export function humps(long, { count = 5, high = 1, down = false } = {}) {
  const wide = long / count;
  const arc = `a${down ? `${(wide / 2) * high} ${wide / 2}` : `${wide / 2} ${(wide / 2) * high}`} 0 0 1 ${down ? `0 ${wide}` : `${wide} 0`}`;
  return arc.repeat(count);
}

/** The part from the side, its legs ending at (0, 0) and (`apart`, `shorter`). The body is `wide` and `high`, and stands `leg` units above the first end. */
export function drum({ wide = 110, high = 96, leg = 60, apart = 58, shorter = 0 }) {
  const [x, y] = [apart / 2 - wide / 2, -leg - high];
  const rim = high * 0.17;
  const wound = Array.from({ length: 6 }, (_, n) => y + rim + ((high - 2 * rim) * (n + 0.5)) / 6);
  return svg("g", { class: "drum-coil" }, svg("path", { class: "can-leg", d: `M0 ${-leg}V0M${apart} ${-leg}V${shorter}` }), svg("rect", { class: "drum-wire", x: x + wide * 0.09, y: y + rim, width: wide * 0.82, height: high - 2 * rim }),
    svg("path", { class: "drum-turns", d: wound.map((at) => `M${x + wide * 0.09} ${at}h${wide * 0.82}`).join("") }), [y, y + high - rim].map((top) => svg("rect", { class: "drum-rim", x, y: top, width: wide, height: rim, rx: 5 })));
}
