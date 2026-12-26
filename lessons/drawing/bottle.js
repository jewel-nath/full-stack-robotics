// A bottle that fills, with a strip of paper tape on which one marks how high the water stands.

import { svg } from "./draw.js";

const TAPE = 24; // units

/**
 * It stands on (0, 0). `cm` units are 1 cm, `high` is its height in cm, and `wideAt(cm)` says how wide it is at a height.
 * `fill(cm)` puts so much water into it, `mark(all)` draws a line on its tape at each of these heights, and `tape(on)` takes the tape off.
 */
export function bottle({ cm, high, wideAt }) {
  const heights = Array.from({ length: high * 4 + 1 }, (_, n) => n / 4);
  const outline = (top) => {
    const all = [...heights.filter((one) => one < top), top].map((one) => [(wideAt(one) / 2) * cm, -one * cm]);
    const side = (way) => all.map(([x, y]) => `${(way * x).toFixed(1)} ${y.toFixed(1)}`);
    return `M${side(-1).join("L")}L${side(1).reverse().join("L")}Z`;
  };
  const [water, top, marks] = [svg("path", { class: "bottle-water" }), svg("path", { class: "bottle-top" }), svg("path", { class: "bottle-marks" })];
  const strip = svg("g", {}, svg("rect", { class: "bottle-tape", x: -TAPE / 2, y: -(high - 0.6) * cm, width: TAPE, height: (high - 1) * cm }), marks);
  return {
    node: svg("g", { class: "bottle-drawing" }, svg("path", { class: "bottle-inside", d: outline(high) }), water, top, svg("path", { class: "bottle-glass", d: outline(high) }), strip),
    fill(up) {
      water.setAttribute("d", outline(up));
      top.setAttribute("d", up > 0 ? `M${(-wideAt(up) / 2) * cm} ${-up * cm}H${(wideAt(up) / 2) * cm}` : "");
    },
    mark: (all) => marks.setAttribute("d", all.map((one) => `M${-TAPE / 2} ${(-one * cm).toFixed(1)}h${TAPE}`).join("")),
    tape: (on) => (strip.style.opacity = on ? 1 : 0),
  };
}
