// The numbers of this lesson: the motor's holder of ../cad/holder.js made in five ways, what each way wants of its shape, and what a piece costs.
// Makers' figures: the rules for mill, sheet and mould from Protolabs Network, the two sheets of aluminium 5052 from SendCutSend's table, the kerf from Pololu.
// Published prices, each for another part and none for our holder: PCBWay, SendCutSend, RapidDirect, LA NPDT, read on 2026-12-29.
// Computed: flat lengths, distances, shares and where lines cross. Assumed: the pocket, the tab, that prices go on as straight lines, and the K of carton.

import { AIR, FLOOR, FOOT, HOLES, MOTOR, ROUND, THICK, WIDE, height, tall } from "../cad/holder.js";
import { MADE } from "../stress-and-strain/stress.js";

const QUARTER = Math.PI / 2; // the length of a quarter of a circle, for a radius of 1
const UP = height(THICK); // mm from the floor to the shaft. It stays when the sheet gets thinner
export const HOLDER = { wide: WIDE, tall: tall(), deep: FOOT + THICK, foot: FOOT, thick: THICK, round: ROUND, shaft: UP, under: AIR + 3 }; // `under` is the air between motor and foot

// ---- the mill ----

export const POCKET = { long: 40, wide: 30, deep: 12 }; // mm, for a box with square corners
const LEAST = 1 / 3; // of the depth: the least good radius of an upright inner corner
export const leastRadius = (deep) => deep * LEAST;
/** Which share of the block becomes chips when the L is cut out of it. */
export const chips = () => 1 - (HOLDER.tall * THICK + FOOT * THICK) / (HOLDER.tall * HOLDER.deep);

// ---- the laser ----

export const TAB = 10; // mm
/** A tab and its slot as they come out: the beam takes half its width from each edge of what stays. With `larger` they are drawn for it. */
export function joint(kerf, larger = false) {
  const drawn = { tab: TAB + (larger ? kerf : 0), slot: TAB - (larger ? kerf : 0) };
  const made = { tab: drawn.tab - kerf, slot: drawn.slot + kerf };
  return { drawn, made, loose: made.slot - made.tab };
}

// ---- bent sheet ----

export const SHEETS = { 2: { thick: 2.03, radius: 0.97, k: 0.48 }, 3: { thick: 3.18, radius: 3.18, k: 0.44 } }; // mm, and where the neutral axis lies
const FREE = 2; // times the thickness, between a hole and the beginning of the bend
/** Up to where the edge of a hole has to keep away, from the outside of the L. */
export const needs = ({ thick, radius }) => thick + radius + FREE * thick;
/** Where the edges of the two rows of holes are: those of the motor in the plate, those of the floor in the foot. */
export const starts = ({ thick }) => ({ plate: UP - MOTOR.gap / 2 - HOLES.screw / 2, foot: thick - FLOOR.z - HOLES.screw / 2 });
/** How long the neutral axis is in the bend: the bend allowance. */
export const allowance = ({ thick, radius, k }) => QUARTER * (radius + k * thick);
/** The flat piece of an L with these two sizes on its outside. */
export function flat(sheet, one = HOLDER.tall, two = FOOT + 2) {
  const straight = [one, two].map((size) => size - sheet.thick - sheet.radius);
  return { straight, bend: allowance(sheet), whole: straight[0] + straight[1] + allowance(sheet) };
}
/** How many times as stiff the sheet is as the printed plate, equally wide. */
export const stiffer = () => (MADE.alu.stiff / MADE.pla.stiff) * (SHEETS[2].thick / THICK) ** 3;

// ---- the mould ----

export const DRAFT = 2; // degrees
/** How far a wall that is `deep` mm deep leans on each side. */
export const leans = (degrees, deep = FOOT) => deep * Math.tan((degrees * Math.PI) / 180);
export const RIB = THICK / 2; // mm: at most half as thick as the wall

// ---- what it costs ----

/** A straight line through two published prices of one piece, at 1 and at 100 pieces. */
function line(one, hundred) {
  const each = (100 * hundred - one) / 99;
  return { start: one - each, each };
}
export const PRICES = { print: { start: 0, each: 5 }, sheet: line(38.04, 9.8), mill: line(180, 30), mould: { start: 3000, each: 0.6 }, dear: { start: 12000, each: 4 } }; // USD
export const total = (way, pieces) => PRICES[way].start + PRICES[way].each * pieces;
/** How many pieces two ways cost the same at. */
export const crossing = (one, two) => (one.start - two.start) / (two.each - one.each);
export const beats = (mould = "mould") => crossing(PRICES[mould], PRICES.print);

// ---- Build: a strip of carton ----

export const STRIP = 100; // mm
const CARTON = 0.45; // K, assumed: carton is crushed in the fold
export const folded = (thick) => ({ thick, radius: 0, k: CARTON }); // its inside is folded sharp
/** What the outer sizes of a folded strip add up to, more than it was long. */
export const grows = (thick) => 2 * thick - allowance(folded(thick));
/** How long to cut the holder, when a strip of 100 mm has added up to `outer`, and where its fold goes. */
export function cut(outer) {
  const more = outer - STRIP;
  return { more, flat: HOLDER.tall + 18 - more, fold: HOLDER.tall - more / 2 };
}

/** 3.05, 48 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** 3,409 */
export const dollars = (value) => Math.round(value).toLocaleString("en-US");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: 40 and 30 mm outside, 2 thick, inner radius 2, and K 0.42. */
export function judgeFlat(value) {
  if (near(value, 66.5, 0.1)) return "right";
  if (near(value, 70, 0.1)) return "outside";
  if (near(value, 62, 0.1)) return "straight";
  if (near(value, 65.1, 0.1)) return "inner";
  if (near(value, 74.5, 0.1)) return "added";
  if (near(value, 70.5, 0.1)) return "once";
  return "wrong";
}
/** Practice 4: 200 and 4 each, against 20 and 10 each. */
export function judgeCross(value) {
  if (near(value, 30, 0.1)) return "right";
  if (near(value, 33.3, 0.4)) return "start";
  if (near(value, 45, 0.1) || near(value, 50, 0.1)) return "four";
  if (near(value, 18, 0.1) || near(value, 20, 0.1)) return "ten";
  return "wrong";
}
/** Build: how high the plate of the folded holder came out. */
export function judgeTall(value) {
  if (near(value, HOLDER.tall, 1)) return "right";
  if (near(value, 3.3, 0.1)) return "cm";
  if (value > HOLDER.tall && value < 40) return "more";
  if (value < HOLDER.tall && value > 26) return "less";
  return "wrong";
}
