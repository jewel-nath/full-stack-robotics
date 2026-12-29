// A ball bearing, seen from its end and cut open lengthwise, and a wheel seen on its edge. The sizes of a bearing come in mm: hole, outside,
// wide, ball, and how many balls there are.

import { svg } from "./draw.js";

/** How far the balls run from the middle, and the edges of both rings between which they do, in mm. The balls sit in a groove of each ring, so they reach beyond its edge. */
export function rings({ hole, outside, ball }) {
  const middle = (hole + outside) / 4;
  return { middle, inner: middle - ball * 0.36, outer: middle + ball * 0.36 };
}

/** From its end, round (0, 0), `scale` units for a mm. `turn(inside, cage, ball)` in radians: the ring inside with its mark, the balls round the shaft, and each ball round itself. */
export function fromEnd(one, scale, { shaft = true } = {}) {
  const { hole, outside, ball, balls } = one;
  const { middle, inner, outer } = rings(one);
  const ring = svg("g", {}, svg("circle", { class: "bearing-ring", r: inner * scale }), svg("circle", { class: shaft ? "bearing-shaft" : "bearing-hole", r: (hole / 2) * scale }), svg("path", { class: "bearing-mark", d: `M0 ${(-hole / 2) * scale + 6}V${-inner * scale}` }));
  const rolls = Array.from({ length: balls }, () => svg("path", { class: "bearing-mark", d: `M${-ball * scale * 0.3} 0H${ball * scale * 0.3}` }));
  const places = rolls.map((mark) => svg("g", {}, svg("circle", { class: "bearing-ball", r: (ball / 2) * scale }), mark));
  return {
    node: svg("g", {}, svg("circle", { class: "bearing-ring", r: (outside / 2) * scale }), svg("circle", { class: "bearing-gap", r: outer * scale }), ring, places),
    turn(inside, cage, rolled) {
      ring.setAttribute("transform", `rotate(${((inside * 180) / Math.PI) % 360})`);
      places.forEach((one, n) => {
        const angle = cage + (n * 2 * Math.PI) / balls;
        one.setAttribute("transform", `translate(${(middle * scale * Math.sin(angle)).toFixed(1)} ${(-middle * scale * Math.cos(angle)).toFixed(1)})`);
        rolls[n].setAttribute("transform", `rotate(${((rolled * 180) / Math.PI) % 360})`);
      });
    },
  };
}

/** Cut open along its shaft, which lies level through (0, 0). `slide(units)` moves the outer rings along the shaft while the inner ones stay: then the balls are squeezed. */
export function cutOpen(one, scale) {
  const { hole, outside, wide, ball } = one;
  const { middle, inner, outer } = rings(one);
  const w = wide * scale;
  const strip = (from, to) => svg("rect", { class: "bearing-ring", x: -w / 2, y: from * scale, width: w, height: (to - from) * scale, rx: 2 });
  const outsides = svg("g", {}, strip(-outside / 2, -outer), strip(outer, outside / 2));
  const insides = svg("g", {}, strip(-inner, -hole / 2), strip(hole / 2, inner));
  const balls = svg("g", {}, [-middle, middle].map((y) => svg("circle", { class: "bearing-ball", cy: y * scale, r: (ball / 2) * scale })));
  const node = svg("g", { class: "bearing" }, svg("rect", { class: "bearing-gap", x: -w / 2 + 1, y: -outer * scale, width: w - 2, height: 2 * outer * scale }), insides, outsides, balls);
  return {
    node,
    slide(units) {
      outsides.setAttribute("transform", `translate(${units.toFixed(1)} 0)`);
      balls.setAttribute("transform", `translate(${(units / 2).toFixed(1)} 0)`);
    },
    squeezed: (much) => node.classList.toggle("squeezed", much),
  };
}

/** A wheel seen on its edge, round (0, 0). `turn(units)` lets its treads run by. */
export function onEdge(wide, high) {
  const [GAP, half] = [26, high / 2];
  const treads = svg("path", { class: "edge-treads" });
  const [tyre, rim] = [svg("rect", { class: "tyre", x: -wide / 2, y: -half, width: wide, height: high, rx: 16 }), svg("rect", { class: "rim", x: -wide / 2 - 8, y: -half * 0.42, width: wide + 16, height: half * 0.84, rx: 8 })];
  return {
    node: svg("g", {}, rim, tyre, treads),
    turn(units) {
      const from = ((units % GAP) + GAP) % GAP;
      treads.setAttribute("d", Array.from({ length: Math.ceil(high / GAP) }, (_, n) => from - half + n * GAP).filter((y) => Math.abs(y) < half - 12).map((y) => `M${-wide / 2 + 10} ${y.toFixed(1)}H${wide / 2 - 10}`).join(""));
    },
  };
}
