// The numbers of this lesson: how far a bar sinks that is held at one end, and how hard its outer fibres are pulled. All of them are computed.
// The stiffness of the materials is in ../stress-and-strain/stress.js. The ruler of Build is assumed until it has been measured.

import { MADE } from "../stress-and-strain/stress.js";

export const ARM = { newtons: 5, long: 200, wide: 20, high: 10 }; // N and mm: the printed arm of this lesson
export const RULER = { wide: 30, high: 2.5 }; // mm, lying flat
export const SOLID = 10; // mm, the side of the square rod that becomes a tube
export const FIRST = { long: 100, sinks: 2, twice: 200 }; // Practice 1
export const THICKER = { from: 3, to: 6, sinks: 8 }; // Practice 2

/** How hard a rectangle is to bend, in mm⁴: twice the width twice as hard, twice the height eight times. */
export const inertia = (wide, high) => (wide * high ** 3) / 12;
/** The same for a square tube: the full square without the hole. */
export const tube = (side, hole) => inertia(side, side) - inertia(hole, hole);
/** How large the hole is when a square of `side` weighs as much as a solid one of SOLID mm. */
export const holeOf = (side) => Math.sqrt(side ** 2 - SOLID ** 2);

/** How far the tip sinks, in mm: N, mm, MPa and mm⁴. */
export const sinks = (newtons, long, stiff, second) => (newtons * long ** 3) / (3 * stiff * second);
/** A bar that lies on both its ends, with the weight in its middle. */
export const between = (newtons, long, stiff, second) => (newtons * long ** 3) / (48 * stiff * second);
/** The stress in the outer fibre at the wall, in MPa. `at` mm from the wall it is less. */
export const outer = (newtons, long, wide, high, at = 0) => (newtons * (long - at) * (high / 2)) / inertia(wide, high);

export const armSinks = ({ newtons, long, wide, high }, stiff = MADE.pla.stiff) => sinks(newtons, long, stiff, inertia(wide, high));

export const PLATE = { wide: 40, high: 3 }; // mm
export const RIBS = { count: 2, wide: 3, high: 9 }; // mm, on the back of the plate
/** A plate with ribs on its back: its weight as an area in mm², and how hard it is to bend. */
export function ribbed(plate, { count, wide, high }) {
  const [a, b] = [plate.wide * plate.high, count * wide * high];
  const [ya, yb] = [plate.high / 2, plate.high + high / 2];
  const middle = (a * ya + b * yb) / (a + b);
  return { area: a + b, second: inertia(plate.wide, plate.high) + a * (middle - ya) ** 2 + count * inertia(wide, high) + b * (yb - middle) ** 2 };
}

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** The same with two or three digits that count: 0.043, 1.7 and 140. */
export const plain = (value) => String(Number(value.toPrecision(value >= 100 ? 3 : 2)));
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: twice as long. */
export function judgeLong(value) {
  if (near(value, 16, 0.1)) return "right";
  if (near(value, 4, 0.05)) return "twice";
  if (near(value, 8, 0.05)) return "times";
  return "wrong";
}
/** Practice 2: twice as thick. */
export function judgeThick(value) {
  if (near(value, 1, 0.02)) return "right";
  if (near(value, 4, 0.05)) return "half";
  if (near(value, 2, 0.05)) return "quarter";
  if (near(value, 64, 0.5)) return "more";
  return "wrong";
}
/** Build: how far the ruler sinks at 20 cm, when it sank by `first` mm at 10. */
export function judgeSag(value, first) {
  const said = first * 8;
  if (near(value, said, said * 0.3)) return "right";
  if (near(value, first * 2, first * 0.6)) return "twice";
  if (near(value, first * 4, first * 0.9)) return "four";
  return "wrong";
}
