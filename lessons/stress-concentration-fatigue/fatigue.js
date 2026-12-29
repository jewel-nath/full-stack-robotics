// The numbers of this lesson: how many times the stress at a hole or in a corner is that of the rest, and how many cycles a print bears.
// Hole and slit: Inglis' solution for an ellipse in a wide plate, computed. Corner: the formula of Roark's book for a stepped flat bar that bends.
// Printed PLA: the cautious line of Ezeh and Susmel, 2020, from tests of others. Clips: six of each kind, bent by ReliaSoft. The crack's pace and the working day are assumed.

import { MADE } from "../stress-and-strain/stress.js";
import { outer } from "../bending/bend.js";

export const HOLE = 8; // mm: how wide the hole is across the pull
export const ARM = { newtons: 10, long: 200, wide: 20, high: 10, block: 20 }; // N and mm. The block is what the arm grows out of
export const PLAIN = outer(ARM.newtons, ARM.long, ARM.wide, ARM.high); // MPa at the arm's root, without its corner
export const BLUNT = 5; // mm: the round corner of the first screen, and
export const SHARP = 0.5; // the sharp one, for a printer makes none that is quite sharp
export const A_DAY = (8 * 3600) / 10; // cycles: one in 10 s, 8 hours a day
export const REF = { stress: 20, moves: 2e6, share: 0.1, power: 5.5 }; // MPa of the point that is read first; then the line of printed PLA
export const PLATE = 11; // MPa, Practice 1
export const PART = { bears: 60000, hourly: 200, hours: 10 }; // Practice 3
export const MANY = { steel: { once: 400, many: 200 }, alu: { once: 310, many: 97 }, pla: { once: 51, many: 5 } }; // MPa
export const CLIPS = { 45: [58, 63, 65, 72, 78, 86], 90: [16, 17, 18, 21, 22, 23], 180: [4, 4, 5, 6, 6, 8] }; // cycles until each broke

/** How many times the stress at the end of an elliptical hole is that of the plate. `high` is its size along the pull. */
export const peak = (high, wide = HOLE) => 1 + (2 * wide) / high;

/** The same at `far` mm beside the hole, on the cut through its middle. */
export function beside(far, high, wide = HOLE) {
  const [a, b] = [wide / 2, high / 2];
  const [size, m] = [(a + b) / 2, (a - b) / (a + b)];
  const x = (a + far) / size;
  const at = (x + Math.sqrt(x * x - 4 * m)) / 2; // the place on the circle that the ellipse is made from
  const slope = (of, step = 1e-5) => (of(at + step) - of(at - step)) / (2 * step);
  const place = (s) => size * (s + m / s);
  const stretch = (s) => size * (1 - m / s ** 2);
  const both = (s) => (size / 4) * (1 + (2 + m) / s ** 2) / stretch(s);
  const rest = (s) => (size / 2) * (s - ((1 + m + m * m) * s * s + 1) / (s * (s * s - m)));
  return 2 * both(at) + (place(at) * slope(both) + slope(rest)) / stretch(at);
}

const FITS = [ // of h ÷ r up to 2, and above
  [[1.007, 1, -0.031], [-0.27, -2.404, 0.749], [0.677, 1.133, -0.904], [-0.414, 0.271, 0.186]],
  [[1.042, 0.982, -0.036], [-3.599, 1.619, -0.431], [6.084, -5.607, 1.158], [-2.527, 3.006, -0.691]],
];
/** How many times the stress in the corner is that of the arm, for a corner with this radius in mm. To one digit: two books differ by more than the second. */
export const factor = (radius) => Number(corner(radius).toFixed(1));
export function corner(radius, { block, high } = ARM) {
  const step = (block - high) / 2;
  const ratio = step / radius;
  return FITS[ratio <= 2 ? 0 : 1].reduce((sum, [a, b, c], n) => sum + (a + b * Math.sqrt(ratio) + c * ratio) * ((2 * step) / block) ** n, 0);
}

/** How many cycles printed PLA bears at this stress, and the other way round. */
export const lasts = (mpa) => REF.moves * ((REF.share * MADE.pla.most) / mpa) ** REF.power;
export const bears = (cycles) => REF.share * MADE.pla.most * (REF.moves / cycles) ** (1 / REF.power);
/** What the lesson says of the arm with this corner: MPa, cycles with two digits that count, and days of work. */
export function arm(radius) {
  const mpa = PLAIN * factor(radius);
  const cycles = rounded(lasts(mpa));
  return { mpa, cycles, days: cycles / A_DAY };
}

/** How deep the crack is, in mm, after a share of all cycles. */
export const deep = (share) => (0.05 * share) / (1 - 0.99 * share);

/** To two digits that count: 6871 is 6900. */
export function rounded(value) {
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / unit) * unit;
}
export const about = (value) => rounded(value).toLocaleString("en-US"); // 6,900
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)));
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: a round hole in a plate that is pulled with 11 MPa. */
export function judgeHole(value) {
  if (near(value, 33, 0.5)) return "right";
  if (near(value, 11, 0.1)) return "plain";
  if (near(value, 3.67, 0.1)) return "upside";
  return "wrong";
}
/** Practice 3: 60,000 cycles, 200 an hour, 10 hours a day. */
export function judgeDays(value) {
  if (near(value, 30, 0.1)) return "right";
  if (near(value, 300, 1)) return "hours";
  if (near(value, 6000, 1)) return "hourly";
  return "wrong";
}
/** Build: how many bends of 45° the clip bore, after `first` of 90°. Clips differ, so only what cannot be is refused. */
export function judgeSmall(value, first) {
  if (value >= first * 2 && value <= first * 8) return "right";
  return value < first * 2 ? "few" : "many";
}
/** Build: what one foretells for 180°, from the first two counts. */
export function judgeLarge(value, first, second) {
  const goal = (first * first) / second;
  if (near(value, goal, Math.max(1.5, goal * 0.3))) return "right";
  if (value >= first) return "more";
  return near(value, first / 2, 1) ? "half" : "wrong";
}
