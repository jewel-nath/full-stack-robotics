// A chip with four legs on each side that fits a breadboard: a DIP-8, flat and from above. Leg 1 is at the lower left when its notch looks to the left,
// and one counts on against the clock.

import { svg, text } from "./draw.js";

/**
 * Its legs stand `pitch` units apart, and the two rows `apart` units. Leg 1 ends at (0, 0). `names` are written beside the legs, from 1 to 8, and `name` on its back.
 */
export function dip({ pitch, apart, name = "", names = [] }) {
  const legs = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => (n < 4 ? [n * pitch, 0] : [(7 - n) * pitch, -apart]));
  const [wide, inset] = [pitch * 0.44, apart * 0.17];
  const [left, long, high] = [-pitch * 0.62, pitch * 4.24, apart - 2 * inset];
  const notch = high * 0.17;
  return {
    legs,
    node: svg("g", { class: "dip" }, legs.map(([x, y]) => svg("rect", { class: "dip-leg", x: x - wide / 2, y: y ? y - wide / 4 : -inset - 1, width: wide, height: inset + wide / 4 + 1 })),
      svg("path", { class: "dip-body", d: `M${left} ${-inset}V${-apart / 2 + notch}A${notch} ${notch} 0 0 0 ${left} ${-apart / 2 - notch}V${inset - apart}h${long}v${high}Z` }),
      svg("circle", { class: "dip-mark", cx: 0, cy: -inset - high * 0.2, r: high * 0.075 }),
      name ? text(left + long / 2, -apart / 2 + 10, name, { class: "dip-name" }) : [],
      names.map((one, n) => text(legs[n][0], n < 4 ? 32 : -apart - 14, one, { class: "dip-word" }))),
  };
}
