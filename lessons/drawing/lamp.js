// A small lamp of 6 V and 3 W, the one of the lesson on power and heat, whose light can be soft too.

import { svg } from "./draw.js";

let lamps = 0;

/** It looks to the right, 170 units long, joined at (0, 0) and (0, 44). `shine(0 to 1)` lights it. */
export function lamp() {
  const id = `lamp-light-${(lamps += 1)}`;
  const light = svg("radialGradient", { id }, [[0.2, 0.95], [0.55, 0.4], [1, 0]].map(([offset, opacity]) => svg("stop", { offset, "stop-color": "var(--lit)", "stop-opacity": opacity })));
  const node = svg("g", { class: "lamp-6v" }, light, svg("circle", { class: "lamp-light", cx: 112, cy: 22, r: 128, fill: `url(#${id})` }), svg("circle", { class: "lamp-glass", cx: 112, cy: 22, r: 58 }),
    svg("path", { class: "lamp-wire", d: "M0 0H84L92 12L104 -6L112 50L122 -6L130 32L120 44H0" }), svg("rect", { class: "lamp-base", x: 18, y: -10, width: 46, height: 64, rx: 7 }), svg("path", { class: "lamp-ridges", d: "M28 -10V54M41 -10V54M54 -10V54" }));
  return { node, way: "h84v44h-84", shine: (part) => node.style.setProperty("--shine", Math.max(0, Math.min(1, part)).toFixed(3)) }; // `way` is that of the current, from its upper wire to its lower one
}
