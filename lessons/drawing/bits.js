// A row of bits: a box for each, 1 on yellow and 0 on grey. As switches each box has a lever that stands up for a 1. As a mask a 1 is a hole and a 0 is shut. Its styles are in bits.css.

import { pressable, say, svg, text } from "./draw.js";

const LEVER = 46; // units that a switch stands out above its box

/**
 * Eight boxes from x on, or as many as `count` says, each `each` units wide and `high` high, with a gap after every four. `kind` is "", "switch" or "mask". With `press` each box can be pressed, and it is
 * called with the number of the box, counted from the left.
 *
 * at(n) is the middle of a box, and `right` where the row ends. show(bits, { above, below, lit, pale }) writes the bits, 0, 1 or null for none, what stands above and below each, which boxes are spoken of,
 * and which are not.
 */
export function bitRow({ x, y, count = 8, each = 70, high = 74, gap = 6, split = 18, kind = "", press = null }) {
  const left = (n) => x + n * (each + gap) + Math.floor(n / 4) * split;
  const at = (n) => left(n) + each / 2;
  const cells = Array.from({ length: count }, (_, n) => {
    const [box, bit] = [svg("rect", { class: "bits-box", x: left(n), y, width: each, height: high, rx: Math.min(9, each / 6) }), text(at(n), y + high / 2 + high * 0.18, "", { class: "bits-word", style: `font-size: ${Math.min(high * 0.58, each * 0.8)}px` })];
    const [above, below] = [-14 - (kind === "switch" ? LEVER : 0), high + 31].map((down) => text(at(n), y + down, "", { class: "bits-worth" }));
    const lever = kind === "switch" ? [svg("rect", { class: "bits-slot", x: at(n) - 13, y: y - LEVER, width: 26, height: LEVER - 6, rx: 13 }), svg("circle", { class: "bits-knob", cx: at(n), cy: y - LEVER + 13, r: 12 })] : [];
    const hit = press ? [svg("rect", { class: "hit", x: left(n) - gap / 2, y: y - (kind === "switch" ? LEVER + 4 : 4), width: each + gap, height: high + (kind === "switch" ? LEVER : 0) + 8, rx: 10 })] : [];
    const node = svg("g", { class: `bits-cell ${kind}` }, box, lever, bit, above, below, hit);
    if (press) pressable(node, () => press(n));
    return { node, bit, above, below };
  });
  return {
    node: svg("g", { class: "bits-row" }, cells.map((one) => one.node)),
    at, x, y, high,
    foot: y + high,
    right: left(count - 1) + each,
    show(bits, { above = [], below = [], lit = [], pale = [] } = {}) {
      cells.forEach((own, n) => {
        own.node.dataset.bit = bits[n] ?? "none";
        own.node.classList.toggle("lit", lit.includes(n));
        own.node.classList.toggle("pale", pale.includes(n));
        say(own.bit, String(bits[n] ?? ""));
        say(own.above, String(above[n] ?? ""));
        say(own.below, String(below[n] ?? ""));
      });
    },
  };
}
