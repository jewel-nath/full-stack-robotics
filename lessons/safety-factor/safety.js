// The numbers of this lesson: how often what is asked of an arm fits into what it bears, and what a knock, a poor print and a forgotten weight take of it.
// Stress, corner and sag: computed by the lessons before. PLA's 51 ± 3 MPa: the data sheet of Prusament. The servo's 55 g and 10 kg·cm: Feetech's data sheet.
// Assumed: the gripper's weight, the 1.5 of a load that a program lays down, that a motor's weight grows with its torque, that ± 3 is the usual spread of a heap, how fast a swing dies down.

import { inertia, outer, sinks } from "../bending/bend.js";
import { MADE } from "../stress-and-strain/stress.js";
import { ARM as SAME, BLUNT, REF, SHARP, bears, corner } from "../stress-concentration-fatigue/fatigue.js";

const G = 9.81; // m/s²
export const ARM = { ...SAME, kilo: 1 }; // 200 × 20 × 10 mm with 10 N, about 1 kg, at its tip
export const BORNE = { worst: MADE.pla.most, daily: Number(bears(REF.moves).toFixed(1)) }; // MPa: once, and 2 million times
export { BLUNT, SHARP };
export const FALL = 10; // mm, the knock that is planned for
export const GRIPPER = 300; // g, forgotten in the sum
export const PRINT = 1.2; // what a poor print takes
export const SPREAD = 3; // MPa, the ± of the data sheet
export const HOOK = { bears: 90, holds: 15 }; // N, Practice 1
export const PART = { bears: 60, factor: 4 }; // N, Practice 2
export const LATE = { worst: 20, daily: 6.4 }; // MPa, Practice 3
export const MOTOR = { asked: 12.9, spare: 1.5, rated: 20, stall: 60 }; // kg·cm. The first two are those of the lesson on torque
export const BATTERY = { label: 2000, share: 0.85 }; // mAh
export const PIECES = { old: 10, fresh: 5 }; // Build

/** To one digit after the point, as the lesson writes it and goes on with it. */
export const one = (value) => Number(value.toFixed(1));

/** MPa in the corner of an arm that is `high` mm high, for each kg at its tip. The block it grows out of is twice as high. */
export const stress = ({ high = ARM.high, radius = BLUNT, kilo = ARM.kilo } = {}) => outer(ARM.newtons * kilo, ARM.long, ARM.wide, high) * one(corner(radius, { block: 2 * high, high }));
/** How far its tip sinks under 1 kg that lies still, in mm. */
export const sag = (high = ARM.high) => sinks(ARM.newtons, ARM.long, MADE.pla.stiff, inertia(ARM.wide, high));
/** How many times as deep the arm goes when the load falls on it from `fall` mm: the energy of the fall goes into the bent arm. */
export const knock = (fall = FALL, high = ARM.high) => 1 + Math.sqrt(1 + (2 * fall) / sag(high));
export const forgot = (grams = GRIPPER) => 1 + grams / 1000 / ARM.kilo;
/** All that is not known, multiplied: for the worst moment, and for every day, which has no knock. */
export const needs = ({ fall = FALL, high = ARM.high, grams = GRIPPER } = {}) => ({ worst: one(one(knock(fall, high)) * one(forgot(grams)) * PRINT), daily: one(one(forgot(grams)) * PRINT) });
/** MPa that are asked with all that is not known. */
export function asked(high = ARM.high, radius = BLUNT) {
  const [plain, need] = [stress({ high, radius }), needs({ high })];
  return { plain, worst: plain * need.worst, daily: plain * need.daily };
}
/** The arm weighs that many g, in PLA of 1.24 g/cm³. */
export const weighs = (high) => (ARM.long * ARM.wide * high * 1.24) / 1000;

const SLOWER = 12; // times as slowly as in truth runs the time of a swing
/** What a swing is made of: the sag in m, how fast it turns, when the load touches the arm in s, how far it swings in sags, and where in its turn it begins. */
function swing(fall) {
  const still = sag() / 1000;
  const high = knock(fall) - 1;
  return { still, pace: Math.sqrt(G / still), lands: Math.sqrt((2 * fall) / 1000 / G), high, phase: Math.asin(1 / high) };
}
/** When the arm is deepest, in s of the slow time. */
export function deepest(fall) {
  const { pace, lands, phase } = swing(fall);
  return SLOWER * (lands + (phase + Math.PI / 2) / pace);
}
/** How deep the arm is at a time, in sags. Below 0 the load is still in the air. */
export function dip(time, fall) {
  const { still, pace, lands, high, phase } = swing(fall);
  const real = time / SLOWER;
  if (real < lands) return ((G * real ** 2) / 2 - fall / 1000) / still;
  const turned = pace * (real - lands) - phase;
  return 1 + high * Math.sin(turned) * Math.exp(-0.12 * Math.max(0, turned - Math.PI / 2));
}

/** When the arm with the sharp corner breaks under a load that falls on it, in s of the same slow time, or never. */
export function snaps(fall) {
  const most = BORNE.worst / stress({ radius: SHARP });
  if (knock(fall) < most) return Infinity;
  let time = 0;
  while (dip(time, fall) < most) time += 0.01;
  return time;
}

/** 100 equal prints, from the weakest to the strongest, in MPa: a heap round the average. */
export const HEAP = Array.from({ length: 100 }, (_, n) => MADE.pla.most + SPREAD * quantile((n + 0.5) / 100));
function quantile(share) { // the place on the bell curve below which this share lies, by halving
  let [from, to] = [-5, 5];
  const below = (z) => {
    let sum = 0;
    for (let at = -5; at < z; at += 0.01) sum += Math.exp((-at * at) / 2) * 0.01;
    return sum / Math.sqrt(2 * Math.PI);
  };
  for (let n = 0; n < 18; n++) {
    const middle = (from + to) / 2;
    if (below(middle) < share) from = middle;
    else to = middle;
  }
  return (from + to) / 2;
}
export const broken = (load) => HEAP.filter((one) => one < load).length;

/** Two joints, 20 cm from each other, with 1 kg 20 cm beyond: kg·cm that each holds, and g that its motor weighs. */
export function motors(factor) {
  const each = 55 / 10; // g for 1 kg·cm
  const elbow = 20 * ARM.kilo * factor * each;
  const shoulder = (40 * ARM.kilo + (20 * elbow) / 1000) * factor * each;
  return { elbow, shoulder, both: elbow + shoulder };
}

/** 7.1, 34 or 1,100: as many digits as the lesson uses. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)));
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: bears 90 N, holds 15 N. */
export function judgeFactor(value) {
  if (near(value, 6, 0.05)) return "right";
  if (near(value, 75, 0.5)) return "minus";
  if (near(value, 1 / 6, 0.01)) return "upside";
  return "wrong";
}
/** Practice 2: bears 60 N and needs a factor of 4. */
export function judgeLoad(value) {
  if (near(value, 15, 0.1)) return "right";
  if (near(value, 240, 1)) return "times";
  if (near(value, 56, 0.1)) return "minus";
  return "wrong";
}
/** Build: how many of the five new pieces bore half the average. */
export function judgeHeld(value) {
  if (value < 0 || value > PIECES.fresh || !Number.isInteger(value)) return "wrong";
  return value === PIECES.fresh ? "right" : "few";
}
