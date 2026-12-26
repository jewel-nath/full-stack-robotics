// Numbers and their units, without any drawing: five steps, each 1000 times smaller than the one before. stairs.js draws them.
// A value is kept as a whole number of millionths, so that no digit gets lost: 0.5 A is 500 000.

export const STEPS = ["M", "k", "", "m", "µ"]; // mega, kilo, the unit itself, milli, micro
const PLACES = 3; // digits on each step, because 1000 = 10 × 10 × 10
const ALL = STEPS.length * PLACES;
const MOST = 10 ** ALL - 1;

/** How many millionths one unit of this step has. */
const size = (step) => 10 ** (PLACES * (STEPS.length - 1 - STEPS.indexOf(step)));

/** A number with its unit as a value: value(2.2, "k"). */
export const value = (number, step) => Math.round(number * size(step));

/** The same number with the unit of another step: turned(20, "m", "") is 0.02. */
export const turned = (number, from, to) => (number * size(from)) / size(to);

/** Which digits of a value one writes when the point stands behind this step: from the first that counts to the last one, and at least one before the point. */
export function written(value, step) {
  const all = String(Math.max(0, Math.min(MOST, value))).padStart(ALL, "0");
  const point = (STEPS.indexOf(step) + 1) * PLACES;
  const counts = all.search(/[1-9]/);
  const first = Math.min(counts < 0 ? ALL : counts, point - 1);
  const last = Math.max(all.length - /0*$/.exec(all)[0].length, point);
  return { all, point, first, last };
}

/** The number that one reads there: read(500000, "m") is "500". Long ones have a gap after every three digits. */
export function read(value, step) {
  const { all, point, first, last } = written(value, step);
  const whole = all.slice(first, point);
  const spaced = whole.length < 5 ? whole : whole.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return last > point ? `${spaced}.${all.slice(point, last)}` : spaced;
}
