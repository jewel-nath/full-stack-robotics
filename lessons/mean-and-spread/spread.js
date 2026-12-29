// The numbers of this lesson: readings of one thing that differ, where they gather, how far they lie from there, and what a mean of several does.
// Assumed: that the sensor's readings make a bell, its spread of 10 mm, its offset of 20 mm, the wild reading, and the example of an inner clock.
// ST's data sheet of the VL53L0X: 33 ms for a reading. The robot's 0.5 m/s is that of the lessons before.
// What looks random comes from a generator that begins at a fixed number, so the picture and the text always say the same. Those numbers were picked so that the heaps look as they do most often.

/** Random numbers from 0 to 1 that are the same each time (mulberry32). */
function generator(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** Random numbers that gather round `middle` as a bell does. */
function bell(seed, middle, wide) {
  const random = generator(seed);
  return () => middle + wide * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}
const many = (count, one) => Array.from({ length: count }, (_, n) => one(n));

export const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
export const median = (values) => {
  const [sorted, half] = [[...values].sort((a, b) => a - b), values.length / 2];
  return (sorted[Math.ceil(half) - 1] + sorted[Math.floor(half)]) / 2;
};
/** The standard deviation: the root of the mean square of what each value is away from the mean. */
export const spread = (values) => Math.sqrt(mean(values.map((value) => (value - mean(values)) ** 2)));
/** How many of them lie no further than `times` spreads from their mean. */
export const within = (values, times) => values.filter((value) => Math.abs(value - mean(values)) <= times * spread(values) + 1e-9).length;

export const SENSOR = { mean: 520, spread: 10, truth: 500, seconds: 0.033, speed: 0.5 }; // mm, s and m/s
export const READINGS = many(100, bell(37018, SENSOR.mean, SENSOR.spread)).map(Math.round);
/** 100 readings of a sensor that is loose, and lies now in one place, now in another. */
export const LOOSE = many(100, bell(3, 0, 7)).map((value, n) => Math.round(value + (n % 2 ? 542 : 500)));
export const FIVE = [505, 535, 525, 515, 520];
export const NINE = [505, 510, 515, 520, 520, 520, 525, 530, 535]; // and a tenth that is wild
export const GROUPS = [1, 4, 16, 100];
/** 100 means, each of so many new readings. */
export const MEANS = Object.fromEntries(GROUPS.map((size) => {
  const next = bell(368 + size, SENSOR.mean, SENSOR.spread);
  return [size, many(100, () => mean(many(size, next)))];
}));

export const calmer = (wide, size) => wide / Math.sqrt(size);
export const enough = (wide, wanted) => (wide / wanted) ** 2;
/** How long so many readings take, in s, and how far the robot drives meanwhile, in m. */
export const cost = (count) => ({ seconds: count * SENSOR.seconds, way: count * SENSOR.seconds * SENSOR.speed });

export const SCALE = [101, 107, 99, 93]; // g, Practice 1
export const WISH = { spread: 12, wanted: 3 }; // mm, Practice 2
export const SHEETS = { limit: 15, sigma: 10 }; // mm, Practice 3
export const TWENTY = many(20, bell(126, 800, 6)).map((value, n) => (n === 12 ? 1010 : Math.round(value))); // mm, Practice 4

// Build: stops of a watch at 5 s, in hundredths of a second, so that one computes with whole numbers

export const CLOCK = { goal: 500, first: 20, all: 40, more: 4, size: 4 };
/** Somebody who stops a little late: an example for whoever has no stops of their own. */
export const EXAMPLE = many(CLOCK.all + CLOCK.more, bell(54342, 518, 30)).map(Math.round);
export const inGroups = (values, size = CLOCK.size) => many(Math.floor(values.length / size), (n) => mean(values.slice(n * size, (n + 1) * size)));
/** The first five with what one works out by hand: their mean, how far each is from it, the squares, and the spread. */
export function byHand(values) {
  const five = values.slice(0, 5);
  const middle = Math.round(mean(five));
  const away = five.map((value) => value - middle);
  const squares = away.map((one) => one ** 2);
  return { five, middle, away, squares, square: mean(squares), spread: Math.sqrt(mean(squares)) };
}

// What somebody types, and the name of the reply

const near = (value, goal, off) => Math.abs(value - goal) <= off;
export function judgeSpread(value) {
  if (near(value, spread(SCALE), 0.05)) return "right";
  if (near(value, 25, 0.05)) return "square";
  if (near(value, 100, 0.05)) return "sum"; // 1 + 49 + 1 + 49, which is the mean too
  if (near(value, 4, 0.05)) return "plain";
  return near(value, 14, 0.05) || near(value, 7, 0.05) ? "far" : "wrong";
}
export function judgeCount(value) {
  if (near(value, enough(WISH.spread, WISH.wanted), 0.05)) return "right";
  if (near(value, WISH.spread / WISH.wanted, 0.05)) return "root";
  return value > 16 ? "more" : "wrong";
}
/** In hundredths of a second or in seconds, as one likes. */
export function judgeByHand(typed, values) {
  const own = byHand(values);
  const value = typed < 2 && own.spread > 2 ? typed * 100 : typed;
  if (near(value, own.spread, Math.max(1, own.spread * 0.06))) return "right";
  if (near(value, own.middle, 2)) return "mean";
  return near(value, own.square, Math.max(1, own.square * 0.06)) ? "square" : "wrong";
}
