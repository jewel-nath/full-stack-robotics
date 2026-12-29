// The numbers of this lesson: a sensor's zero and scale, how one finds them, and what is left over when it is bent, warm or not at rest.
// Assumed: the load cell of the gripper, its wrong program, its bend, the shapes on the screen "Up is not down", Practice, the chip of Build, the jar of the example and how well one reads it.
// The dots of the ESP32 are read off its maker's graph, in the lesson on the ADC. The rest is computed.

import { DOTS } from "../adc/adc.js";
import { bell } from "../drawing/chance.js";

/** A line { zero, scale }: what a sensor says at a truth, and back from what it says to the truth. */
export const says = ({ zero, scale }, truth) => zero + scale * truth;
export const truly = ({ zero, scale }, reading) => (reading - zero) / scale;
/** The line through two known points, each [truth, reading]. */
export function through([t1, r1], [t2, r2]) {
  const scale = (r2 - r1) / (t2 - t1);
  return { zero: r1 - scale * t1, scale };
}
export const show = (value, digits = 0) => (Math.round(value * 10 ** digits) / 10 ** digits || 0).toFixed(digits).replace("-", "−");
/** With no more digits than it needs: 6 and 0.2, not 6.0 and 0.200. */
export const short = (value, digits) => show(value, digits).replace(/\.?0+$/, "") || "0";
/** The same with a + before what is more than 0. */
export const signed = (value, digits = 0) => (Number(value.toFixed(digits)) > 0 ? "+" : "") + show(value, digits);

/** How much larger a sensor's error gets by a reference that is so many times better: the two add up by the root. */
export const larger = (times) => Math.sqrt(1 + 1 / times ** 2);

// ---- the gripper ----

export const CELL = { zero: 120, scale: 2.5 }; // what its load cell says when it is empty, and how much more for each g
export const APPLE = 250; // g
export const KNOWN = [[0, 120], [500, 1370]];
export const BADLY = { zero: 40, scale: 1.2 }; // what its first program makes of true grams
export const TARED = { zero: 0, scale: BADLY.scale }; // the same when only the empty gripper was set to 0
export const BOW = 60; // g that a bent sensor is off in the middle between two points that are right
export const bowed = (truth) => truth + 4 * BOW * (truth / 500) * (1 - truth / 500);
export const FIVE = [0, 125, 250, 375, 500];

/** A load cell for 5 kg. Its maker allows 0.05% of the full load for each: up and down differ, it creeps for 3 minutes, its zero moves with 10 °C. HT Sensor, TAL220. */
export const MAKER = { full: 5, part: 0.0005 };
export const SLIP = MAKER.full * 1000 * MAKER.part; // g
/** How far off it is on the way down, at a load in kg, in g. Only the largest difference is the maker's, the shape is assumed. */
export const unloaded = (kg) => SLIP * 4 * (kg / MAKER.full) * (1 - kg / MAKER.full);

// ---- the bent ADC of an ESP32 ----

export const CHIP = DOTS.filter(({ mv }) => mv >= 100 && mv <= 1800).map(({ mv, number }) => [mv, number]); // [truth in mV, reading]
export const TABLES = { 2: [100, 1800], 3: [100, 950, 1800], 5: [100, 500, 950, 1400, 1800], 7: [100, 300, 600, 900, 1200, 1500, 1800] };
export const pointsOf = (count) => CHIP.filter(([mv]) => TABLES[count].includes(mv));
/** The truth of a reading out of a table, on the straight piece between the two points round it. */
export function between(points, reading) {
  const n = Math.max(1, Math.min(points.length - 1, points.findIndex(([, one]) => one >= reading)));
  return truly(through(points[n - 1], points[n]), reading);
}
/** What is left over at each dot, in mV: table − truth. */
export const missed = (count) => CHIP.map(([mv, number]) => [mv, between(pointsOf(count), number) - mv]);
export const worst = (count) => Math.max(...missed(count).map(([, one]) => Math.abs(one)));
export const EYE = 10; // numbers by which we may have read a dot wrongly
export const ASKED = 1493; // the reading that is looked up by hand

// ---- the chip in six positions ----

export const AXIS = { zero: 0.04, scale: 1.01 }; // g, and what it says for 1 g
export const AXES = { X: AXIS, Y: { zero: -0.03, scale: 0.99 }, Z: { zero: 0.06, scale: 1.02 } };
export const MPU = { scale: 0.03, zero: [0.05, 0.05, 0.08], warm: 0.035 }; // InvenSense, PS-MPU-6000A, 6.2: part of the scale, g for X, Y, Z, and g for X and Y between 0 and 70 °C
/** Zero and scale out of what an axis says when its arrow looks up, and when it looks down. */
export const fromTurning = (up, down) => ({ zero: (up + down) / 2, scale: (up - down) / 2 });
export const SLANT = { X: 0.48, Y: 0.6, Z: 0.64 }; // how the push of 1 g falls on the three axes
export const together = (all) => Math.hypot(...all);

// ---- what calibration does not mend ----

const tremble = bell(12, 0, 45);
export const NOISY = Array.from({ length: 16 }, () => [250, 250 + tremble()]);
export const LOADS = [100, 200, 300, 400, 100, 200, 300, 400];

// ---- Practice ----

export const OTHER = { zero: 300, scale: 3, known: [200, 900], reading: 1350 };
export const TURNED = { up: 0.96, down: -1.02 };
const shaky = bell(4, 0, 60);
export const FOUR = [ // four sensors at the same five weights: [truth, what it says], in g
  FIVE.map((g) => [g, g + 90]),
  FIVE.map((g) => [g, g * 0.72]),
  FIVE.flatMap((g) => [g, g, g].map((one) => [one, one + shaky()])),
  FIVE.map((g) => [g, g + 1.6 * (bowed(g) - g)]),
];
export const MENDS_NOT = 2;

// ---- Build: water in a jar, g and mm ----

export const POURED = [100, 400]; // g, the two known points
export const READS = 0.5; // mm by which an eye is usually off at the ruler. Assumed
export const KITCHEN = 1; // g by which a kitchen scale is usually off. Assumed
export const JAR = { foot: 6, wide: 80, neck: 58, begins: 105, ends: 113, high: 135 }; // mm: how thick its bottom is, how wide it is inside and in its neck, from where to where it gets narrower, and its height
/** How wide a jar is inside at a height, mm. */
export const wideAt = ({ wide, neck, begins, ends }, mm) => wide + (neck - wide) * Math.max(0, Math.min(1, (mm - begins) / (ends - begins)));
/** g of water in it up to a height: thin slices, one above the other. */
export function holds(jar, mm, slice = 0.05) {
  let grams = 0;
  for (let at = jar.foot; at < mm; at += slice) grams += (Math.PI / 4) * wideAt(jar, at + slice / 2) ** 2 * slice / 1000;
  return grams;
}
/** For whoever has no jar: what that one says, in whole mm. `unknown` and `neck` are [mm, g on the kitchen scale]. */
export const EXAMPLE = { heights: [26, 86], unknown: [71, 327], neck: [125, 559] };
/** How far off the g usually are that a jar foretells: two readings and two weights made its line, one more of each is the test. */
export function usual({ scale }, grams, eye = READS, kitchen = KITCHEN) {
  const share = (grams - POURED[0]) / (POURED[1] - POURED[0]);
  return Math.hypot(eye / scale, kitchen) * Math.sqrt(1 + (1 - share) ** 2 + share ** 2);
}

// What somebody types, and the name of the reply

const near = (value, goal, by = 1e-6) => Math.abs(value - goal) <= by;
export function judgeGrams(value) {
  const { zero, scale, reading, known: [grams, says] } = OTHER;
  if (near(value, truly(OTHER, reading), 0.5)) return "right";
  if (near(value, reading / scale, 0.5)) return "zero";
  if (near(value, reading - zero, 0.5)) return "above";
  if (near(value, (reading * grams) / says, 0.5)) return "share";
  return "wrong";
}
export function judgeZero(value) {
  const { zero, scale } = fromTurning(TURNED.up, TURNED.down);
  if (near(value, zero, 0.001)) return "right";
  if (near(value, -zero, 0.001)) return "sign";
  if (near(value, 2 * zero, 0.001)) return "sum";
  return near(Math.abs(value), scale, 0.001) ? "scale" : "wrong";
}
/** The two heights at 100 and 400 g, in mm. `before` holds those that are there already. */
export function judgeHeight(value, before = []) {
  if (value > 0 && value < (before.length ? before[0] / 5 : 5)) return "low";
  if (value <= 0 || value > 300) return "far";
  if (!before.length) return "next";
  return value > before[0] + 5 ? "right" : "down";
}
/** How many mm the water rises for 1 g. */
export function judgeRise(value, [low, high]) {
  const own = (high - low) / (POURED[1] - POURED[0]);
  if (near(value, own, Math.max(0.0051, own * 0.03))) return "right";
  if (near(value, 1 / own, 0.03 / own)) return "upside";
  if (near(value, high - low, 0.5)) return "rise";
  return near(value, high / POURED[1], 0.005) ? "whole" : "wrong";
}
/** The unknown amount: first its height, then its g on the kitchen scale. */
export function judgeUnknown(value, { before, heights, line }) {
  if (!before.length) return value > heights[0] && value < heights[1] ? "next" : "outside";
  const off = Math.abs(value - truly(line, before[0]));
  if (off <= 2 * usual(line, value)) return "right";
  return off < 60 ? "off" : "far";
}
/** The jar filled into its neck: first its height, then its g. */
export function judgeNeck(value, { before, heights, line }) {
  if (!before.length) return value > heights[1] && value < 400 ? "next" : "low";
  const less = truly(line, before[0]) - value;
  if (value <= POURED[1]) return "light";
  return less > 2 * usual(line, value) ? "right" : "straight";
}
/** X of the chip in the picture, with its zero and its scale taken away. */
export function judgeAxis(value) {
  const reading = Number(says(AXES.X, SLANT.X).toFixed(3));
  if (near(value, SLANT.X, 0.003)) return "right";
  if (near(value, reading - AXES.X.zero, 0.0015)) return "zero";
  if (near(value, reading / AXES.X.scale, 0.003)) return "scale";
  return "wrong";
}
