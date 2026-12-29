// The numbers of this lesson: sizes that scatter, zones that lie apart or overlap, a row of parts whose errors add up, and a hole that may be a little beside its place.
// Zones in µm: ISO 286-2 as Wevolver and Simply Bearings print it. The bearing's outside: JTEKT, table 7-3. Rings and printed holes: measured by others, see the last screen of Learn.
// Assumed: that sizes make a bell, that ± 0.2 mm is three spreads, the parts of 30 mm, the holder, and the examples of Build.
// What looks random comes from a generator that begins at a fixed number, so the picture and the text always say the same.

import { mean, spread } from "../mean-and-spread/spread.js";

/** Random numbers from 0 to 1 that are the same each time (mulberry32). */
function generator(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** Random numbers that gather round `middle` as a bell does. */
function bell(seed, middle, wide) {
  const random = generator(seed);
  return () => middle + wide * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}
const many = (count, one) => Array.from({ length: count }, (_, n) => one(n));
const sum = (values) => values.reduce((all, one) => all + one, 0);
const to = (value, digits) => Number(value.toFixed(digits));

// ---- one size, many parts ----

export const RING = { drawn: 10, mean: 9.88, spread: 0.035, holes: [9.71, 9.87] }; // mm: measured at 100 printed rings, and the means of holes that were printed in twelve ways
export const RINGS = many(100, bell(20, RING.mean, RING.spread)).map((one) => to(one, 2));
export const LIMITS = [0.02, 0.12]; // mm: the narrowest and the widest ± that one can choose
/** How many of the rings lie in the zone from the mean − `limit` to the mean + `limit`. */
export const kept = (limit) => RINGS.filter((one) => Math.abs(one - RING.mean) <= limit + 1e-9).length;
/** So many have to be printed for 100 good ones. */
export const printed = (limit) => Math.round((100 * RINGS.length) / kept(limit));

// ---- zones of holes and shafts, in µm above the size that is written: [from, to] ----

export const TEN = { H7: [0, 15], g6: [-14, -5], h6: [-9, 0], k6: [1, 10], p6: [15, 24] };
export const TWENTY = { H7: [0, 21], k6: [2, 15] };
export const BEARING = { hole: [0, 21], ring: [-9, 0] }; // 22 mm: a seat H7, and the outer ring as its maker promises it

/** The least and the most air between a hole and a shaft. Below 0 the shaft is too thick. */
export const air = (hole, shaft) => ({ least: hole[0] - shaft[1], most: hole[1] - shaft[0] });
export function fit(hole, shaft) {
  const { least, most } = air(hole, shaft);
  return least >= 0 ? "clearance" : most <= 0 ? "press" : "transition";
}
export const WIDE = 9; // µm: the shaft's zone that one slides up and down is as wide as that of g6
export const SHIFT = { from: -26, to: 21 }; // µm: where its lower edge may lie
/** Pairs taken blindly from two boxes: each a hole and a shaft from its zone, as a share of the zone. */
const blind = generator(11);
export const PAIRS = many(10, () => [blind(), blind()]);
export const inZone = ([from, end], share) => from + share * (end - from);

export const JOBS = {
  axle: { hole: TEN.H7, shaft: TEN.g6, words: "10 H7/g6" }, hub: { hole: TEN.H7, shaft: TEN.h6, words: "10 H7/h6" }, pin: { hole: TEN.H7, shaft: TEN.p6, words: "10 H7/p6" },
  seat: { hole: BEARING.hole, shaft: BEARING.ring, words: "22 H7" }, lid: { words: "0.2 mm" },
};

/** How widely each way of making scatters, in µm: the narrowest and the widest zone that somebody names. */
export const MAKERS = { printer: [200, 600], laser: [70, null], mill: [40, 200], h7: [15, 15] };
export const HAIR = 70; // µm, about

// ---- parts in a row ----

export const ROW = { count: 5, long: 30, limit: 0.2, most: 8, robots: 200, offset: -0.12, calm: 0.035 }; // mm; `offset` and `calm` are those of the printed rings
export const worst = (count, limit = ROW.limit) => count * limit;
export const usual = (count, limit = ROW.limit) => Math.sqrt(count) * limit;
/** How far off robots are that are made of parts whose errors `next` draws. A part beyond its limit is sorted out. */
function robots(next) {
  const part = () => {
    let one = next();
    while (Math.abs(one) > ROW.limit) one = next();
    return one;
  };
  return many(ROW.robots, () => sum(many(ROW.count, part)));
}
export const ROBOTS = { centred: robots(bell(5, 0, ROW.limit / 3)), shifted: robots(bell(6, ROW.offset, ROW.calm)) };

export const HOLES = { count: 5, apart: 30, limit: 0.2 };
/** How far hole `n`, counted from 1, may be off: measured from the hole before it, or from the datum. */
export const off = (n, from) => (from === "chain" ? n : 1) * HOLES.limit;

// ---- a face and a hole ----

export const FACE = { zone: 0.1, most: 0.3 }; // mm
export const PLACE = { hole: 3.4, screw: 3 };
PLACE.zone = to(PLACE.hole - PLACE.screw, 2); // how wide the circle is in which the middle of the hole may lie
export const beside = (x, y) => Math.hypot(x, y);
export const goesIn = (x, y) => beside(x, y) <= PLACE.zone / 2 + 1e-9;

// ---- Practice ----

export const THREE = [{ long: 40, limit: 0.1 }, { long: 12, limit: 0.3 }, { long: 25, limit: 0.1 }]; // mm

// ---- Build: a wedge between a ruler and a line, strips of card, and a row of five ----

export const WEDGE = { near: 25, far: 33, long: 240 }; // mm: how wide it is at 0 and at the end of the ruler's stretch
export const wide = (at) => WEDGE.near + (at * (WEDGE.far - WEDGE.near)) / WEDGE.long;
export const place = (size) => ((size - WEDGE.near) * WEDGE.long) / (WEDGE.far - WEDGE.near);
export const COINS = { pound: 28.4, euro: 25.75 }; // mm: from the Royal Mint and the European Central Bank
export const STRIPS = { count: 10, long: 30, row: 5, ruler: 0.5 }; // how many of each kind, mm, how many lie in the row, and what a ruler shows
/** Where ten strips stopped in the wedge, in mm along the ruler: an example for whoever has none. By eye they scatter, with a stop they lie close together but beside 30. */
export const EXAMPLE = { eye: many(STRIPS.count, bell(8, 30.2, 0.45)).map((one) => Math.round(place(one))), stop: many(STRIPS.count, bell(3, 30.3, 0.12)).map((one) => Math.round(place(one))) };
/** A row of five foretold from the heap: its middle, and how far to each side it may well be. */
export const row = (sizes) => ({ middle: STRIPS.row * mean(sizes), aside: 2 * Math.sqrt(STRIPS.row) * spread(sizes) });

// ---- what somebody types, and the name of the reply ----

const near = (value, goal, away = 0.005) => Math.abs(value - goal) <= away;
export function judgeThree(value) {
  const limits = THREE.map((one) => one.limit);
  if (near(value, sum(limits))) return "right";
  if (near(value, Math.sqrt(sum(limits.map((one) => one ** 2))), 0.015)) return "usual";
  if (near(value, Math.max(...limits))) return "largest";
  if (near(value, 2 * sum(limits))) return "both";
  return near(value, sum(THREE.map((one) => one.long)), 1) ? "long" : "wrong";
}
/** The row as it was measured, in mm or in cm, beside what was foretold. */
export function judgeRow(typed, sizes) {
  const { middle, aside } = row(sizes);
  const value = typed > 12 && typed < 18 ? typed * 10 : typed;
  if (!(value > 120 && value < 180)) return "wrong";
  if (near(value, middle, Math.max(aside, STRIPS.ruler))) return aside < STRIPS.ruler ? "calm" : "right";
  return value > middle ? "longer" : "shorter";
}

/** 0.45, 1 or −5: as few digits as it needs. */
export const show = (value, digits = 2) => String(to(value, digits) || 0).replace("-", "−");
