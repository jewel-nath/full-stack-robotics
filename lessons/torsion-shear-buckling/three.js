// The numbers of this lesson: what cuts a bolt, how much a shaft twists, and when a thin post folds. All of them are computed.
// Bolts: ISO 898-1, class 8.8. That steel bears about 0.6 of its pull when it is cut is a usual rule. Spaghetti: measured by others, 3.8 GPa (see the last screen of Learn).

import { BOLT, MADE } from "../stress-and-strain/stress.js";

export const CUTS = 0.6; // of the pull that a steel bears, when it is cut across
export const PIN = { newtons: 600, area: Math.round(BOLT.area) }; // the bolt between two plates: 5 mm², as the lesson before rounds it
export const SHAFT = { torque: 1, long: 100 }; // N·m and mm: the steel shaft of this lesson
const GIVES = 79300; // MPa: how stiff steel is against a twist
export const POST = { long: 300, thick: 3 }; // mm: a round post of printed PLA
export const PASTA = { stiff: 3800, thick: 1.8 }; // MPa and mm
export const BORNE = { first: 40, times: 2 }; // Practice 3: N, and how much shorter
export const TWISTS = { torque: 2, from: 4, to: 8 }; // Practice 1: N·m and mm
const G = 9.81; // N for 1 kg

/** The stress in a bolt that is cut across in so many places. */
export const cut = (newtons, area, places = 1) => newtons / (area * places);
/** What a bolt bears across before it yields, in N. */
export const bears = (places = 1) => BOLT.gives * CUTS * PIN.area * places;

/** How hard a round shaft is to twist, in mm⁴. `hole` is the width of what is missing inside. */
export const polar = (thick, hole = 0) => (Math.PI / 32) * (thick ** 4 - hole ** 4);
/** The stress at the skin of a shaft in MPa: the torque in N·m, the width in mm. */
export const skin = (torque, thick, hole = 0) => (torque * 1000 * (thick / 2)) / polar(thick, hole);
/** By how many degrees one end turns against the other. */
export const twist = (torque, long, thick, hole = 0, gives = GIVES) => (((torque * 1000 * long) / (gives * polar(thick, hole))) * 180) / Math.PI;
/** How many times as easily a thin tube twists once a slit runs along it: `radius` to the middle of its wall. */
export const slit = (radius, wall) => 3 * (radius / wall) ** 2;

/** A round post: how hard it is to bend, in mm⁴. */
export const round = (thick) => (Math.PI * thick ** 4) / 64;
/** The push at which a post folds, in N. `held` is 1 when both ends may turn, 4 when neither may, a quarter when one end is free. */
export const folds = (long, thick, stiff, held = 1) => (held * Math.PI ** 2 * stiff * round(thick)) / long ** 2;
/** What a post of this material would bear if it stayed straight. */
export const crushes = (thick, gives = MADE.pla.gives) => (gives * Math.PI * thick ** 2) / 4;
export const grams = (newtons) => (newtons / G) * 1000;
export const pastaFolds = (cm) => grams(folds(cm * 10, PASTA.thick, PASTA.stiff));

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** The same with two or three digits that count. */
export const plain = (value) => String(Number(value.toPrecision(value >= 100 ? 3 : 2)));
/** A push as the weight that makes it, with two digits that count: 100 g, 1.6 kg. */
export const inGrams = (value) => (value >= 999 ? `${Number((value / 1000).toPrecision(2))} kg` : `${Number(value.toPrecision(2))} g`);
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: a shaft twice as thick bears eight times the torque. */
export function judgeShaft(value) {
  if (near(value, 16, 0.1)) return "right";
  if (near(value, 4, 0.05)) return "twice";
  if (near(value, 8, 0.05)) return "times";
  if (near(value, 32, 0.2)) return "stiff";
  return "wrong";
}
/** Practice 3: half as long bears four times as much. */
export function judgePost(value) {
  if (near(value, 160, 1)) return "right";
  if (near(value, 80, 0.5)) return "twice";
  if (near(value, 320, 2)) return "bend";
  if (near(value, 10, 0.2) || near(value, 20, 0.2)) return "less";
  return "wrong";
}
/** Build: the grams of the half piece, when the whole one folded at `first`. */
export function judgePasta(value, first) {
  if (near(value, first * 4, first * 1.4)) return "right";
  if (near(value, first * 2, first * 0.6)) return "twice";
  if (near(value, first, first * 0.4)) return "same";
  return "wrong";
}
