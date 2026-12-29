// A diode: the real part with its stripe, and its sign. With `light` the sign is that of an LED, with `zener` that of a zener.

import { svg } from "./draw.js";

/** The black part lying on y = 0, its body `long` units long, with a wire at each end. The current goes in at (0, 0) and comes out at the stripe. */
export function diode(long, lead) {
  const high = long * 0.46;
  return {
    node: svg("g", { class: "diode" },
      svg("path", { class: "resistor-lead", d: `M0 0H${2 * lead + long}`, "stroke-width": Math.max(3, long * 0.05) }),
      svg("rect", { class: "diode-body", x: lead, y: -high / 2, width: long, height: high, rx: long * 0.05 }),
      svg("rect", { class: "diode-stripe", x: lead + long * 0.74, y: -high / 2, width: long * 0.13, height: high })),
    long: 2 * lead + long,
  };
}

/** Its sign, round (0, 0): the arrow says which way the current may go, here to the right. Its wires join at (-size, 0) and (size, 0). */
export function diodeSign(size, { light = false, zener = false } = {}) {
  const ray = (x) => `M${x} ${-size * 1.25}l${size * 0.6} ${-size * 0.6}m${-size * 0.32} 0h${size * 0.32}v${size * 0.32}`;
  return svg("g", { class: `diode-sign ${light ? "light" : ""}` },
    svg("path", { class: "diode-arrow", d: `M${-size} ${-size}L${size * 0.8} 0L${-size} ${size}Z` }),
    svg("path", { class: "diode-bar", d: zener ? `M${size * 0.55} ${-size * 1.25}L${size} ${-size}V${size}L${size * 1.45} ${size * 1.25}` : `M${size} ${-size}V${size}` }), light ? svg("path", { class: "diode-rays", d: ray(-size * 0.4) + ray(size * 0.35) }) : []);
}
