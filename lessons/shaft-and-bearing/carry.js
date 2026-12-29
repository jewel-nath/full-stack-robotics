// The numbers of this lesson: what each of two bearings bears, how far a shaft wobbles in them, how it is bent as it turns, and what the names and sheets of bearings say.
// The forces, the swing, the stress, the gap and the life are computed. The robot, its sizes, the play and the warmth are assumed.

import { MADE } from "../stress-and-strain/stress.js";

export const KGF = 9.81; // N
export const MAKER = { from: 0.25 * KGF, to: 0.5 * KGF }; // N across the shaft of a small gear motor of metal: "probably around 0.25–0.5 kgf", Pololu
export const WHEEL = { newtons: 20, out: 20, apart: 10 }; // N on each of the two wheels of a robot of 40 N, and mm: how far it stands outside the outer bearing, and how far apart the bearings are at first
export const FIRST = { newtons: 8, out: 25, apart: 50 }; // Practice 1

/** What the bearings do to the shaft, in N: the outer one, beside the wheel, pushes it down, the inner one up. The floor pushes the wheel up. */
export function bear(apart, { newtons, out } = WHEEL) {
  const inner = (newtons * out) / apart;
  return { outer: newtons + inner, inner };
}

export const RUBS = { bushing: 0.1, ball: 0.0015 }; // µ of a dry plastic bushing (igus: 0.08 to 0.15) and of a ball bearing (Koyo: 0.0010 to 0.0015)

export const ARM = { long: 100, play: 0.1 }; // mm: how far a tip stands outside the outer bearing, and how much room a bearing has in its seat
/** How far the tip goes from its lowest to its highest place, in mm: the room itself, and what the lever makes of it. */
export const swing = (apart, long = ARM.long, play = ARM.play) => play * (1 + (2 * long) / apart);

export const GROWS = { steel: 12.5e-6, pla: 41e-6 }; // of its length for each °C: NMB, and a data sheet of PLA
export const FRAME = 80; // mm between the two bearings
/** How much more a printed frame grows than the shaft in it, in mm. */
export const gap = (warmer, long = FRAME) => long * warmer * (GROWS.pla - GROWS.steel);

export const HOLDS = MADE.steel.most / 2; // MPa: below half of its ultimate strength steel bears any number of cycles
export const STEP = 2; // times: what a sharp step in the shaft makes of the stress, assumed
export const TURNS = 100; // a minute, assumed
/** The stress at the outside of a round shaft beside the outer bearing, in MPa. */
export const bends = (thick, { newtons, out } = WHEEL) => (32 * newtons * out) / (Math.PI * thick ** 3);
/** How many hours so many turns take. */
export const hours = (turns, minute = TURNS) => turns / minute / 60;

/** Single-row ball bearings, in mm and N, from the catalogue of NMB: `load` is C, for which 9 of 10 last a million turns, and `rest` C₀, for one that stands still. */
export const BEARINGS = {
  n608: { name: "608", hole: 8, outside: 22, wide: 7, ball: 3.9688, balls: 7, load: 3297, rest: 1368 },
  n6800: { name: "6800", hole: 10, outside: 19, wide: 5, ball: 2.7781, balls: 9, load: 2123, rest: 985 },
  n623: { name: "623", hole: 3, outside: 10, wide: 4, ball: 1.5875, balls: 7, load: 641, rest: 226 },
};
const SPECIAL = ["10", "12", "15", "17"]; // mm, for 00 to 03
/** The hole of a bearing in mm, from the digits of its name: 608 ends in 8, and a name of four digits ends in two that stand for it. */
export const holeOf = (name) => (name.length === 3 ? Number(name.at(-1)) : Number(SPECIAL[Number(name.slice(2))] ?? 5 * Number(name.slice(2))));
/** How many million turns 9 of 10 bearings bear. */
export const life = (load, newtons) => (load / newtons) ** 3;

/** How a bearing's balls and their cage turn, when the ring inside turns once and the one outside stands still. */
export function rolling({ hole, outside, ball }) {
  const share = (2 * ball) / (hole + outside);
  return { cage: (1 - share) / 2, ball: -(1 - share ** 2) / (2 * share) };
}

export const LEVER = { out: 10, far: 10, near: 5 }; // cm on the ruler of Build: the thing, and the finger in both places
export const BOX = { out: 8, near: 4, far: 12 }; // cm: how far the stick stands out, and both distances of its holes
/** What the scale shows when a thing lies `out` from the pencil and a finger holds the ruler level on the other side. */
export const shows = (thing, finger, out = LEVER.out) => bear(finger, { newtons: thing, out }).outer;
export const boxSwing = (first) => (first * swing(BOX.far, BOX.out)) / swing(BOX.near, BOX.out);

/** 1.5, 0.07 or 60: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: the outer bearing. */
export function judgeOuter(value) {
  if (near(value, 12, 0.1)) return "right";
  if (near(value, 4, 0.1)) return "inner";
  if (near(value, 8, 0.1)) return "floor";
  if (near(value, 24, 0.1)) return "turned";
  return "wrong";
}
/** Build: the scale with the finger at half the distance, when the thing weighs `thing` g. */
export function judgeScale(value, thing) {
  if (near(value, 3 * thing, 0.36 * thing)) return "right";
  if (near(value, 2 * thing, 0.3 * thing)) return "twice";
  if (near(value, 1.5 * thing, 0.19 * thing)) return "less";
  if (near(value, thing, 0.2 * thing)) return "alone";
  return "wrong";
}
/** Build: how far the stick swings in holes three times as far apart. Holes in cardboard differ, so a wide range is right. */
export function judgeSwing(value, first) {
  const part = value / first;
  if (part >= 0.3 && part <= 0.68) return "right";
  if (part > 0.68 && part <= 1.1) return "same";
  if (part > 1.1) return "more";
  return "small";
}
