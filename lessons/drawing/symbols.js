// The signs that engineers draw for parts, and that stand in every circuit diagram.

import { svg, text } from "./draw.js";

/**
 * A battery, + on top, round (0, 0). Its wires join at (0, -57) and (0, 59). With `many: false` it is one pair of plates alone, without the dots that
 * stand for more of them, and its wires join at (0, -14) and (0, 14).
 */
export function batterySign({ many = true } = {}) {
  const plate = (y, half, name) => svg("path", { class: `plate ${name}`, d: `M${-half} ${y}H${half}` });
  const pair = (y) => [plate(y - 13, 44, "long"), plate(y + 13, 22, "thick")];
  if (!many) return svg("g", {}, pair(0), text(66, -22, "+"), text(66, 46, "−"));
  return svg("g", {}, pair(-37), svg("path", { class: "between", d: "M0 -16V16" }), pair(37), text(60, -55, "+"), text(60, 73, "−"));
}

/**
 * The zigzag of a resistor, from where the pen of a path stands: `long` units on, and `high` units to both sides.
 * It is the sign, and also the way that the current takes inside.
 */
export function zigzag(long, high, { down = false, teeth = 6 } = {}) {
  const half = long / (2 * teeth);
  const step = (on, aside) => `l${down ? `${aside} ${on}` : `${on} ${aside}`}`;
  const middle = Array.from({ length: teeth - 1 }, (_, n) => step(2 * half, n % 2 ? 2 * high : -2 * high));
  return step(half, high) + middle.join("") + step(half, teeth % 2 ? -high : high);
}

/** A switch that lies in a wire from (0, 0) to (long, 0). Its lever turns round the left contact. */
export function switchSign(long, label) {
  return svg("g", { class: "switch", role: "switch", "aria-checked": "true", "aria-label": label },
    svg("rect", { class: "hit", x: -22, y: -62, width: long + 44, height: 92, rx: 14 }),
    svg("path", { class: "lever", d: `M0 0H${long}`, style: "transform-origin:0px 0px;--open:-30deg" }),
    svg("circle", { class: "contact", r: 9 }), svg("circle", { class: "contact", cx: long, r: 9 }));
}

/** The sign for ground: three lines below each other, each shorter than the one above. Its wire joins it at (0, 0). */
export const groundSign = () => svg("g", { class: "ground-sign" }, svg("path", { d: "M0 0V26M-34 26H34M-22 40H22M-10 54H10" }));
