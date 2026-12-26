// The calculations of this lesson: what flows into a junction and out of it, what goes up and comes down on a way round, and the circuit that needs both.

import { flows, settled } from "../drawing/middle.js";

export const CELL = 1.5; // V, what is printed on an AA cell
export const CELLS = 4;
export const FULL = CELL * CELLS; // V: orange in the pictures
export const sum = (all) => all.reduce((one, other) => one + other, 0);

// ---- junctions, in A ----

/** The robot whose battery is empty too soon: what its things take, and what goes through its frame. Assumed; 0.5 A for the motor as in "Series and parallel". */
export const TAKES = { left: 0.1, right: 0.1, motor: 0.5, hidden: 0.3 };
export const BEEPS = 50; // Ω: below that a meter beeps, says the manual of the DT830
/** The junction of "Series and parallel": 200 and 400 Ω side by side on 6 V. */
export const BRANCHES = [200, 400].map((ohms) => FULL / ohms);
/** A robot that drives about on a long charger lead. How much its motor takes is up to the learner. All assumed. */
export const STATION = { charger: 2, computer: 0.5, motor: [0, 3, 0.5] };
/** A robot in a field: what its solar panel gives, and what it takes. Assumed. */
export const FIELD = { panel: 0.9, motor: 1.2, computer: 0.5 };

/** What flows in the one wire that nobody has measured. More than 0: it brings that much to the junction. Less: it takes that much away. */
export const missing = (comes, goes) => Math.round((sum(goes) - sum(comes)) * 1e6) / 1e6;

// ---- ways round, in V ----

/** The heights on a way round: where it begins, and after each step. A step up is more than 0, a step down less. */
export const heights = (start, steps) => steps.reduce((all, step) => [...all, Math.round((all.at(-1) + step) * 1e6) / 1e6], [start]);

/** How many volts cells in a row lift, when so many of them are in backwards. */
export const lifted = (cells, backwards) => (cells - 2 * backwards) * CELL;

/** The robot that crawls: what falls in each of its things while it drives. The 1.5 V and the 0.5 A are assumed. */
export const CRAWLS = { lifts: FULL, falls: { switch: 0, fuse: 0, plug: 1.5, motor: 4.5, wire: 0 }, amps: 0.5 };
/** The same with the plug pushed in. */
export const MENDED = { lifts: FULL, falls: { switch: 0, fuse: 0, plug: 0, motor: 6, wire: 0 }, amps: 0.5 };
/** The robot with the dim light. Nobody has measured its wire back. Assumed. */
export const DIM = { lifts: FULL, falls: { switch: 0.1, plug: 0, light: 4, wire: 1.9 } };
/** How fast the wheel turns on so many volts, as a share of its speed on 6 V, at the same 0.5 A: the yellow motor of "DC motor" with its 4 Ω, computed. */
export const speed = (volts) => Math.max(0, (volts - CRAWLS.amps * 4) / (FULL - CRAWLS.amps * 4));

// ---- both laws: one resistor above the middle wire, two below it side by side ----

export const MIXED = { upper: 100, lower: 250, load: 1000 }; // Ω: so no number of the calculation comes up twice
export const BENT = 125; // Ω: each of them is one bend in the pictures of these three
export const PRETEND = 10; // V that one takes on paper to find one resistor for two
export const PULL = [1, 5, 1]; // V, how far and in which steps the middle wire can be pulled: each step gives whole mA
export const WORN = 2.2; // V that fall in the upper one of three resistors whose rings nobody can read

/** The ohms of things side by side. */
export const together = (...ohms) => 1 / sum(ohms.map((one) => 1 / one));

/** One thing, and behind it two side by side: the whole current, the volts of the first and of the two, and the current in each of the two. */
export function mixed(volts, { upper, lower, load }) {
  const pair = settled(volts, { upper, lower, load });
  const { comes, goes } = flows(volts, { upper, lower, load }, pair);
  return { ohms: upper + together(lower, load), amps: comes, first: volts - pair, pair, each: goes };
}

// ---- Build ----

export const SPARE = 330; // Ω, twice
export const LARGE = 1000; // Ω
export const BENCH = { upper: SPARE, lower: SPARE, load: LARGE };
export const LED = { keeps: 2, limit: 0.02 }; // V that it takes, and the A it bears for good: data sheet of Vishay's TLUR5400
export const METER = 10 + 1.23 + 0.2; // Ω on 20m: its own 10, its fuse and its leads
export const METER_FUSE = 0.2; // A

/** What the meter shows while it sits in one of the two ways, or in both: 0, 1 or "both". It holds back a little itself. */
export function reads(volts, way) {
  const [lower, load] = [BENCH.lower, BENCH.load].map((ohms, n) => (way === "both" || way !== n ? ohms : ohms + METER));
  if (way !== "both") return mixed(volts, { upper: BENCH.upper, lower, load }).each[way];
  return volts / (BENCH.upper + METER + together(lower, load));
}

/** An LED in the place of the 1000 Ω: what comes through the first resistor, what goes through the one beside it, and what is left for the LED. */
export function lit(volts, front = volts - LED.keeps) {
  const beside = volts - front;
  return { front, beside, comes: front / SPARE, goes: beside / SPARE, led: (front - beside) / SPARE };
}

// ---- the same as one does it on paper: each step with the rounded number of the step before ----

export const ALONGSIDE = Math.round(together(SPARE, LARGE)); // Ω: 248

export function onPaper(volts) {
  const amps = exact(volts / (SPARE + ALONGSIDE));
  const first = fine(amps * SPARE);
  const pair = fine(volts - first);
  const each = [SPARE, LARGE].map((ohms) => exact(pair / ohms, 2));
  return { amps, first, pair, each, milli: each.map((one) => short(one * 1000)) };
}

/** The three lines for the LED, from what was measured across the first resistor. */
export function ledOnPaper(volts, front) {
  const beside = fine(volts - front);
  const [comes, goes] = [front, beside].map((one) => (one / SPARE).toFixed(4));
  return { front: fine(front), beside, comes, goes, led: (comes - goes).toFixed(4) };
}

// ---- how numbers are written ----

/** At most one digit after the point: 0.5, 3 and 13.5. */
export const short = (value) => String(Number(value.toFixed(1)));
/** At most two: 3.43, 2.57 and 6. */
export const fine = (value) => String(Number(value.toFixed(2)));
/** A current in A with so many digits that count, 3 or 2: 0.0104 and 0.0078. */
export const exact = (value, digits = 3) => String(Number(value.toPrecision(digits)));
