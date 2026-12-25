// The signs that engineers draw for parts, and that stand in every circuit diagram.

import { svg, text } from "./draw.js";

/** A battery, + on top, round (0, 0). Its wires join at (0, -57) and (0, 59). */
export function batterySign() {
  const plate = (y, half, name) => svg("path", { class: `plate ${name}`, d: `M${-half} ${y}H${half}` });
  return svg("g", {}, plate(-50, 44, "long"), plate(-24, 22, "thick"), svg("path", { class: "between", d: "M0 -16V16" }), plate(24, 44, "long"), plate(50, 22, "thick"),
    text(60, -55, "+"), text(60, 73, "−"));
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
