// The numbers of this lesson: how many ways a linkage can move, where its bars are, whether its crank goes right round, and how hard it presses.
// All are computed from assumed lengths, without friction. Only the torque of the servo is its maker's.

import { GRAVITY } from "../torque/torque.js";

const radians = (degrees) => (degrees * Math.PI) / 180;
export const degrees = (angle) => (angle * 180) / Math.PI;
const minus = ([x, y], [p, q]) => [x - p, y - q];
export const away = ([x, y], angle, long) => [x + long * Math.cos(angle), y + long * Math.sin(angle)];
export const far = (a, b) => Math.hypot(...minus(a, b));

export const [LOOSE, PINNED] = [3, 2]; // ways that a part on a table has, and how many of them a pin takes away
/** How many ways are left when so many parts can move and so many pins join them to each other and to the floor. */
export const ways = (parts, pins) => LOOSE * parts - PINNED * pins;

/** The place that is `r` from one point and `s` from another, or null where there is none. `side` says which of the two it is. */
export function meet(p, r, q, s, side = 1) {
  const between = far(p, q);
  if (between > r + s + 1e-9 || between < Math.abs(r - s) - 1e-9) return null;
  const along = (r * r - s * s + between * between) / (2 * between);
  const aside = Math.sqrt(Math.max(0, r * r - along * along)) * side;
  const [x, y] = minus(q, p).map((one) => one / between);
  return [p[0] + x * along - y * aside, p[1] + y * along + x * aside];
}

export const BARS = { crank: 5, between: 12, rocker: 8, floor: 10 }; // cm
export const [LONG_CRANK, TRY] = [7, { crank: 5, between: 14, rocker: 9, floor: 11 }]; // the crank that stops, and Practice 2
/** Four bars whose crank stands at an angle: its pin, and the pin of the rocker. The crank turns round `from`, the rocker round `to`, which lies in the direction `turn`. */
export function chain({ crank, between, rocker, floor }, angle, { from = [0, 0], turn = 0, side = 1 } = {}) {
  const to = away(from, turn, floor);
  const a = away(from, turn + angle, crank);
  const b = meet(a, between, to, rocker, side);
  return b && { from, to, a, b };
}

export const LONGER = { bars: { crank: 3, between: 9, rocker: 7, floor: 8 }, past: 1.4, over: 11, last: 9, far: 17 }; // cm: Practice 1, where the rocker goes on past its end and moves two more strips
/** Its seven pins, in the order of its strips. */
export function longer(angle) {
  const { from, to, a, b } = chain(LONGER.bars, angle);
  const [end, top] = [[LONGER.far, 0], away(to, Math.atan2(b[1] - to[1], b[0] - to[0]), LONGER.bars.rocker * LONGER.past)];
  return [from, a, b, to, top, meet(top, LONGER.over, end, LONGER.last), end];
}

/** The shortest and the longest bar together, against the other two. */
export function rule(bars) {
  const [least, one, two, most] = Object.values(bars).sort((a, b) => a - b);
  return { ends: least + most, others: one + two, round: least + most <= one + two };
}
/** The angle at which a crank that does not go right round has to stop, in radians. The other two bars then lie in one line, folded together. */
export const stop = ({ crank, between, rocker, floor }) => Math.acos((crank ** 2 + floor ** 2 - (between - rocker) ** 2) / (2 * crank * floor));
/** Between which directions the rocker swings, in radians. */
export function swings(bars) {
  const all = Array.from({ length: 1440 }, (_, n) => chain(bars, (n * Math.PI) / 720)).filter(Boolean).map(({ to, b }) => Math.atan2(b[1] - to[1], b[0] - to[0]));
  return [Math.min(...all), Math.max(...all)];
}

export const FINGER = { arm: 40, apart: 24, short: 28 }; // mm: the arms that carry the finger, how far apart their pins are, and a second arm that is too short
/** By how many degrees the finger tilts when its first arm leans by `lean` degrees and the second one is `second` long. It hangs upright at 0. */
export function tilts(lean, second) {
  const { arm, apart } = FINGER;
  const at = (angle) => {
    const [a, d] = [[arm * Math.sin(radians(angle)), -arm * Math.cos(radians(angle))], [apart, 0]];
    const b = meet(a, Math.hypot(apart, arm - second), d, second, -1);
    return b && { a, b, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  const now = at(lean);
  return now && { ...now, tilt: degrees(now.angle - at(0).angle) };
}

export const SCISSORS = { handle: 8, way: 4, push: 10 }; // cm from the pin to the hand and how far the hand closes them, and N
export const cuts = (at) => ({ newtons: (SCISSORS.push * SCISSORS.handle) / at, way: (SCISSORS.way * at) / SCISSORS.handle });

export const KNEE = 10; // N: the push at the knee
/** Two equal bars that lean by so many degrees: how hard their end pushes, and how far it goes while the knee goes 1 mm. */
export const knee = (lean, push = KNEE) => ({ newtons: push / (2 * Math.tan(radians(lean))), way: 2 * Math.tan(radians(lean)) });

export const TREADLE = { bars: { crank: 3, between: 22, rocker: 10, floor: Math.hypot(10, 22) }, turn: Math.atan2(-22, 10), side: -1 }; // cm: a wheel above, and the plate for the foot below
export const treadle = (angle) => chain(TREADLE.bars, angle, TREADLE);
/** How far beside the axis of the wheel its rod pushes, in cm. */
export function beside({ from, a, b }) {
  const [[x, y], [p, q]] = [minus(b, a), minus(from, a)];
  return Math.abs(x * q - y * p) / Math.hypot(x, y);
}
/** Where the crank has to stand so that it lies in one line with its rod, its pin above the axis. */
export function dead() {
  const { bars, turn, side } = TREADLE;
  const to = away([0, 0], turn, bars.floor);
  const [x, y] = meet([0, 0], bars.between - bars.crank, to, bars.rocker, side);
  return Math.atan2(-y, -x) - turn;
}

export const STALL = 1.8; // kg·cm: a small servo, TowerPro's MG90S at 4.8 V
export const SERVO = 60; // N·mm: a third of that is what it may hold for long, rounded
export const stallNewton = STALL * GRAVITY * 10; // the same in N·mm
export const SOFT = 0.6; // µ of soft pads, assumed, as in the lesson on friction
/** What the finger does when it stands so many mm open: how hard it presses, and how its arms lean. */
export function grips(open, torque = SERVO, arm = FINGER.arm) {
  const lean = Math.asin(open / arm);
  const newtons = torque / (arm * Math.cos(lean));
  return { newtons, lean: degrees(lean) };
}
/** What both fingers together can hold up, half of it, and about how many g that are, from numbers as the text shows them. */
export function lifts(open) {
  const most = Number(show(2 * SOFT * Number(show(grips(open).newtons))));
  return { most, half: most / 2, grams: Math.round((most / 2 / GRAVITY) * 100) * 10 };
}
export const OTHER = { torque: 120, arm: 30 }; // N·mm and mm: Practice 3

export const CARD = { crank: 4, between: 12, rocker: 8, floor: 10, near: 7 }; // cm between the holes of Build, and the second place of the pin
export const HANGS = { apart: 8, foot: 6, near: 2, far: 10 }; // cm: between the two arms, from the lower one down to the scale, and both places on the cross strip
/** What the scale shows when a bag hangs in the middle of an arm, or anywhere on the finger. */
export const shows = (thing, where) => (where === "arm" ? thing / 2 : thing);

export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: five strips and seven pins. */
export function judgeWays(value) {
  if (value === ways(5, 7)) return "right";
  if (value === ways(6, 7)) return "floor";
  if (value === ways(5, 0)) return "loose";
  return "wrong";
}
/** Practice 3: the force at the finger. */
export function judgeFinger(value) {
  const { torque, arm } = OTHER;
  if (near(value, torque / arm, 0.05)) return "right";
  if (near(value, torque / arm / 1000, 0.0001)) return "unit";
  if (near(value, torque * arm, 1) || near(value, (torque * arm) / 1000, 0.01) || near(value, (torque * arm) / 1e6, 0.0001)) return "times";
  return "wrong";
}
/** Build: the scale with the bag in the middle of an arm. Pins of card rub, so a wide range is right. */
export function judgeHalf(value, thing) {
  const part = value / thing;
  if (part >= 0.35 && part <= 0.68) return "right";
  if (part > 0.68 && part <= 1.15) return "whole";
  if (part >= 0 && part < 0.35) return "less";
  return "wrong";
}
