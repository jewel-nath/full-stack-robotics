// The numbers of this lesson: the line through scattered dots whose leftovers have the smallest sum of squares, and what it can foretell.
// Assumed: how fast the robot was and how much that trembles, the wild dot, the dots of Practice, and the rubber band of the example.
// The dots of the ESP32 are read off its maker's graph, in the lesson on the ADC. All lines, sums and fans are computed.

import { DOTS } from "../adc/adc.js";
import { bell } from "../drawing/chance.js";

const many = (count, one) => Array.from({ length: count }, (_, n) => one(n));
const sum = (values) => values.reduce((all, value) => all + value, 0);
export const mean = (values) => sum(values) / values.length;

/** How high a line { start, slope } is at x. */
export const at = ({ start, slope }, x) => start + slope * x;
/** What is left over: measured − line, for each dot [x, y]. */
export const leftovers = (line, dots) => dots.map(([x, y]) => y - at(line, x));
export const squares = (line, dots) => sum(leftovers(line, dots).map((one) => one ** 2));

/** The best line through these dots, with every step that one does by hand. */
export function best(dots) {
  const [x, y] = [0, 1].map((n) => mean(dots.map((dot) => dot[n])));
  const steps = dots.map((dot) => ({ right: dot[0] - x, up: dot[1] - y })).map(({ right, up }) => ({ right, up, product: right * up, square: right ** 2 }));
  const [product, square] = ["product", "square"].map((name) => sum(steps.map((one) => one[name])));
  const slope = product / square;
  return { x, y, steps, product, square, slope, start: y - slope * x };
}
/** How far the dots usually lie from their line. The line has two numbers of its own, so two dots fewer count. */
export const usual = (line, dots) => Math.sqrt(squares(line, dots) / (dots.length - 2));

// ---- a robot that drives on 2 to 6 V, in cm/s ----

export const TRUTH = { start: -4, slope: 10, tremble: 4 };
export const VOLTS = [2, 3, 4, 5, 6];
export const ROBOT = [[2, 13], [3, 31], [4, 36], [5, 43], [6, 57]];
export const LINE = best(ROBOT);
/** So many dots of the same robot, each measured anew. */
const driven = (next, volts = VOLTS) => volts.map((one) => [one, at(TRUTH, one) + next()]);
/** The same five once more. The seed was picked so that they look as they do most often. */
export const AGAIN = driven(bell(261, 0, TRUTH.tremble)).map(([x, y]) => [x, Math.round(y)]);
const away = (a, b) => mean(a.map((one, n) => Math.abs(one - b[n][1])));
/** How far off new dots are on average: from the line through the old ones, and from the old ones themselves, where the zigzag is. */
export const off = (old, fresh) => ({ line: away(old.map(([x]) => at(best(old), x)), fresh), zigzag: away(old.map(([, y]) => y), fresh) });
/** Of so many robots that drive twice, for how many the line is nearer than the zigzag. */
export function nearer(count) {
  const next = bell(7, 0, TRUTH.tremble);
  return many(count, () => off(driven(next), driven(next))).filter(({ line, zigzag }) => line < zigzag).length;
}

export const LEVEL = { start: LINE.y, slope: 0 }; // a bad line whose leftovers cancel all the same
export const WILD = { middle: 2, end: 4, low: -30 }; // which dot, and by how many cm/s it is too low
export const withWild = (which, low) => ROBOT.map(([x, y], n) => [x, n === WILD[which] ? y + low : y]);

export const RANGES = { far: [2, 6], near: [3.5, 4.5] }; // V
export const COUNTS = [2, 5, 15];
export const places = (count, range) => many(count, (n) => RANGES[range][0] + ((RANGES[range][1] - RANGES[range][0]) * n) / (count - 1));
/** How much the slope trembles from one try to the next, in cm/s for each volt. */
export const trembles = (volts) => TRUTH.tremble / Math.sqrt(best(volts.map((one) => [one, 0])).square);
/** A hundred tries: each time new dots, and their best line. */
export const fan = (count, range) => {
  const next = bell(40 + count, 0, TRUTH.tremble);
  return many(100, () => best(driven(next, places(count, range))));
};

/** The numbers of an ESP32 at 0.1 to 1.8 V. Below and above that it says 0 or its largest number. */
export const CHIP = DOTS.filter(({ mv }) => mv >= 100 && mv <= 1800).map(({ mv, number }) => [mv / 1000, number]);

// ---- Practice ----

export const LIFT = { line: { start: 6, slope: 5 }, dot: [3, 18] }; // cm after so many turns
export const SAG = [[1, 4], [2, 10], [4, 12], [5, 18]]; // mm under so many times 100 g
export const SHAPES = [[2, -3, 1, 2, -2, -1, -1, 2], [1, 2, 0, 1, -9, 1, 2, 2], [-5, -1, 2, 4, 4, 2, -1, -5]]; // leftovers: trembling, one wild dot, a bow
export const TAPE = [20, 40, 60, 80, 100].map((cm, n) => [cm, 2 + cm + [1, -2, 1, 1, -1][n]]); // cm: a distance sensor beside a tape

// ---- Build: a rubber band, g and mm ----

export const LOADS = [50, 100, 150, 200, 250, 300];
export const INSIDE = 225;
export const OUTSIDE = [500, 0];
const BAND = { long: 80, wide: 4, stiff: 0.4 }; // mm, mm² of both strands, N/mm²: assumed
/** How long that band is with so many g: force = stiffness × area × (stretch − 1 ÷ stretch²), the simplest rule for rubber. */
export function stretched(grams) {
  let [low, high] = [1, 12];
  for (let n = 0; n < 60; n++) {
    const middle = (low + high) / 2;
    [low, high] = BAND.stiff * BAND.wide * (middle - 1 / middle ** 2) < grams * 0.00981 ? [middle, high] : [low, middle];
  }
  return BAND.long * low;
}
/** For whoever has not measured: what that band says, read off to 1 mm by a hand that errs by as much. */
export const EXAMPLE = { lengths: [89, 101, 113, 128, 147, 166], inside: 138, outside: [253, 80] };

// What somebody types, and the name of the reply

const near = (value, goal, by = 0.005) => Math.abs(value - goal) <= by;
export function judgeSlope(value) {
  const own = best(SAG);
  if (near(value, own.slope)) return "right";
  if (near(value, own.product)) return "products";
  if (near(value, own.square)) return "squares";
  if (near(value, own.start)) return "start";
  if (near(value, 3.5)) return "ends"; // from the first dot to the last
  return near(value, 0.33, 0.01) ? "upside" : "wrong";
}
/** The spread of what is left over, worked out from the rounded sum of the squares that the page shows. */
export function judgeSpread(value, line, dots) {
  const sum = squares(line, dots);
  const own = Math.sqrt(sum / (dots.length - 2));
  if (near(value, own, Math.max(0.15, own * 0.04))) return "right";
  if (near(value, sum / (dots.length - 2), Math.max(0.3, sum * 0.03))) return "square";
  return near(value, Math.sqrt(sum / dots.length), Math.max(0.1, own * 0.04)) ? "all" : "wrong";
}
/** A length that somebody read off, in mm, after those that they have already. */
export function judgeLength(value, before = [], count = LOADS.length) {
  const last = before.at(-1) ?? 0;
  if (value < 20 && value >= 3) return "cm";
  if (value < 20) return "low";
  if (value <= last) return "down";
  if (value > 900 || (before.length > 1 && value - last > 5 * (last - before.at(-2)) + 10)) return "far";
  return before.length === count - 1 ? "right" : "next";
}
/** The length at 225 g has to lie between those at 200 and 250 g. */
export function judgeInside(value, lengths) {
  if (value < 20) return value >= 3 ? "cm" : "low";
  if (value <= lengths[3]) return "less";
  return value >= lengths[4] ? "more" : "right";
}
/** The length at 500 g is more than that at 300 g, and the one without a load less than that at 50 g. */
export function judgeOutside(value, lengths, before) {
  if (value < 20) return value >= 3 ? "cm" : "low";
  if (before.length % OUTSIDE.length === 0) return value > lengths.at(-1) && value <= 900 ? "next" : "full";
  return value < lengths[0] ? "right" : "bare";
}
