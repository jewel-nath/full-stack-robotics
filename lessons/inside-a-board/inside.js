// The numbers of this lesson: how thick each layer is, how near one looks, what a factory can make, and the small board of Practice.
// The board of the lesson is ../drawing/motor-switch.js. Where a number comes from stands beside it.

import { flatPad, groups, ring, track } from "../drawing/copper.js";
import { LEG, SPOKE } from "../drawing/motor-switch.js";

/** mm. JLCPCB, two layers, 1 oz, read on 2026-12-29: its boards of 1.6 mm, 35 µm of copper, mask from 10 µm on, and 18 µm on the wall of a hole on average. */
export const THICK = { board: 1.6, copper: 0.035, mask: 0.01, wall: 0.018 };
export const PAPER = 0.1; // mm, a sheet of 80 g: assumed
export const LIMITS = { track: 0.1, gap: 0.1, hole: 0.15, ring: 0.18, web: 0.1 }; // mm, the same maker and day
/** Its usual board of 1.6 mm with four layers, from the top down, in mm: copper, and what lies between. https://jlcpcb.com/impedance, JLC04161H-7628 */
export const FOUR = [0.035, 0.2104, 0.0152, 1.065, 0.0152, 0.2104, 0.035];

/** µm of copper when an ounce of it, 28.35 g, lies on a square foot. Copper has 8.96 g in 1 cm³. */
export const ounce = () => (28.35 / 30.48 ** 2 / 8.96) * 10000;

// ---- looking nearer and nearer at a cut through the board ----

const SPAN = [34, 2.4]; // mm that one sees at once, at first and at the nearest
export const NEAREST = 10; // of the slider
export const spanAt = (near) => SPAN[0] * (SPAN[1] / SPAN[0]) ** (near / NEAREST);

/** How much of a round pad's edge joins the pour: all round, and through four spokes. mm */
export const joined = { full: Math.PI * LEG.wide, spokes: 4 * SPOKE.wide };
export const ringOf = (pad, hole) => (pad - hole) / 2;

// ---- Practice: four pads, and which of them is joined to A ----

const pad = (part, net, x, y) => ({ ...flatPad(net, [x, y], 0, [0, 0], [2.4, 2.4]), part });
export const PUZZLE = {
  size: { wide: 30, high: 22 },
  shapes: [
    pad("A", "one", 5, 5), pad("B", "two", 25, 5), pad("C", "one", 25, 17), pad("D", "two", 5, 11),
    ...track("one", "top", 0.8, [5, 5], [11, 5]), ring("one", "via", [11, 5], 1.6, 0.7), ...track("one", "bottom", 0.8, [11, 5], [11, 17], [19, 17]), ring("one", "via", [19, 17], 1.6, 0.7), ...track("one", "top", 0.8, [19, 17], [25, 17]),
    ...track("two", "top", 0.8, [5, 11], [17, 11], [17, 5], [25, 5]),
  ],
};
export const sameNet = (a, b) => groups(PUZZLE.shapes).some((group) => [a, b].every((name) => group.some((one) => one.part === name)));

/** Practice 4: how many vias it takes at least to cross a track, between two pads on the surface. */
export function judgeVias(value) {
  if (value === 2) return "right";
  if (value === 1) return "one";
  if (value === 0) return "none";
  return value > 2 && Number.isInteger(value) ? "many" : "wrong";
}
