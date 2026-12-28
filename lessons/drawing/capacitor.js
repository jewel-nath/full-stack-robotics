// Capacitors as one holds them: the round can that has a + and a −, and the small ceramic one that has neither.

import { svg, text } from "./draw.js";

/**
 * The can from the side, its long leg (+) ending at (0, 0) and its short one (−) at (`apart`, -`shorter`). The body is `wide` and `high`, and stands
 * `leg` units above the end of the long leg. The pale stripe is on the side of the −. `ill(0 to 1)` lets it bulge and smoke.
 */
export function electrolytic({ wide = 120, high = 170, leg = 90, apart = 44, shorter = 26, printed = [] }) {
  const [x, y] = [apart / 2 - wide / 2, -leg - high];
  const middle = apart / 2;
  const way = Math.sign(apart); // the stripe lies on the side of the short leg
  const stripe = wide * 0.24;
  const edge = way > 0 ? x + wide - stripe : x;
  const top = svg("path", { class: "can-top" });
  const smoke = svg("g", { class: "can-smoke" }, [[-14, -30, 11], [8, -54, 16], [-8, -88, 22]].map(([cx, cy, r]) => svg("circle", { cx: middle + cx, cy: y + cy, r })));
  const node = svg("g", { class: "can" }, svg("path", { class: "can-leg", d: `M0 ${-leg}V0M${apart} ${-leg}V${-shorter}` }), top,
    svg("path", { class: "can-body", d: `M${x} ${y + 8}H${x + wide}V${-leg - 6}q0 6 -6 6H${x + 6}q-6 0 -6 -6Z` }), svg("rect", { class: "can-stripe", x: edge, y: y + 8, width: stripe, height: high - 10 }),
    [0.24, 0.5, 0.76].map((part) => svg("path", { class: "can-minus", d: `M${edge + stripe * 0.24} ${y + high * part}h${stripe * 0.52}` })),
    printed.map((words, n) => text(x + wide / 2 - (way * stripe) / 2, y + high * 0.42 + n * wide * 0.27, words, { class: "can-words", style: `font-size:${wide * 0.19}px` })), smoke);
  const ill = (part) => {
    top.setAttribute("d", `M${x} ${y + 10}Q${middle} ${y - 4 - 44 * part} ${x + wide} ${y + 10}Z`);
    node.style.setProperty("--ill", part);
  };
  ill(0);
  return { node, ill };
}

/** The ceramic one, a small disc with two legs that end at (-13, 0) and (13, 0). */
export const ceramic = (printed = "104") => svg("g", { class: "ceramic" }, svg("path", { class: "can-leg", d: "M-13 -70V0M13 -70V0" }), svg("circle", { class: "ceramic-body", cy: -98, r: 38 }), text(0, -88, printed, { class: "ceramic-word" }));
