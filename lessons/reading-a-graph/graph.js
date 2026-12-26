// The numbers of this lesson. A line is a list of [time, height], with straight pieces in between. The robot's times are in s, its places in m and
// its speeds in m/s. The battery is measured in hours and volts, the water in s and cm.

// ---- lines ----

/** How high a line is at a time. Before its beginning and after its end it stays as it is there. */
export function at(line, time) {
  const n = line.findIndex(([t]) => t >= time);
  if (n < 0) return line.at(-1)[1];
  if (n === 0) return line[0][1];
  const [[t0, y0], [t1, y1]] = [line[n - 1], line[n]];
  return y0 + ((time - t0) / (t1 - t0)) * (y1 - y0);
}

/** A line up to a time, for a pencil that has come so far. */
export function until(line, time) {
  const end = Math.min(time, line.at(-1)[0]);
  return [...line.filter(([t]) => t < end), [end, at(line, end)]];
}

/** How much it changes in each unit of time, from one of its points to another. */
export const slope = ([t0, y0], [t1, y1]) => (y1 - y0) / (t1 - t0);

/** What lies below a line up to a time. Below a line of the speed that is the way. */
export function area(line, time = line.at(-1)[0]) {
  const part = until(line, time);
  return part.slice(1).reduce((all, [t, y], n) => all + ((part[n][1] + y) / 2) * (t - part[n][0]), 0);
}

/** The straight line that a ruler shows when it lies in the middle of all the dots: `slope`, and `at(time)`. */
export function ruler(dots) {
  const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
  const [t, y] = [mean(dots.map((one) => one[0])), mean(dots.map((one) => one[1]))];
  const steep = dots.reduce((all, one) => all + (one[0] - t) * (one[1] - y), 0) / dots.reduce((all, one) => all + (one[0] - t) ** 2, 0);
  return { slope: steep, at: (time) => y + steep * (time - t) };
}

/** 1.5, 0.25 or 12: at most two digits after the point. */
export const short = (number) => String(Math.round(number * 100) / 100);

// ---- the robot. All its trips are assumed, what follows from them is computed ----

export const TRIP = [[0, 0], [4, 2], [7, 2], [9, 0]]; // out, stand, back: Learn 2, 4 and 6
export const HUMP = [[0, 0], [2, 2], [4, 2], [6, 0]]; // one line, two stories: in m a trip to a wall and back, in m/s one of 8 m
export const PALE = [[0, 0], [1, 0], [4, 2], [6, 2], [8, 1], [10, 1]]; // to follow by hand
export const SHEET = 10; // s that a sheet lasts
export const FLOOR = 3; // m, from the start to the end of the floor at its side
export const TOP_SPEED = 1.5; // m/s: faster it does not follow a hand
export const EVEN = 0.5; // m/s, when it is driven by a word or a key
export const [SLOWLY, FAST] = [0.5, 1]; // m/s, with two pencils
export const CORRIDOR = 6; // m that it can go there
export const SHOWN = [[SLOWLY, 4], [0, 2], [FAST, 3]]; // what it does there by itself: a speed, and for how many s
export const TIMES = 4; // s, for each of three ways: 1, 2 and 3 m
export const STEEP = [[0, 2], [3, 2], [5, 5], [8, 5]]; // Practice 2: 1.5 m/s in the middle
export const RISES = [[0, 0], [3, 3], [5, 3]]; // Practice 3: a speed, and 10.5 m below it

/** How far a hand was from a line on average, in cm. */
export const off = (trace, line) => (trace.reduce((all, [t, y]) => all + Math.abs(y - at(line, t)), 0) / Math.max(1, trace.length)) * 100;

// ---- the battery ----

// One lithium-ion cell, Panasonic NCR18650B, emptied with 0.65 A at 25 °C. Read from the line in its maker's data sheet, within about 0.01 V.
export const CELL = [[0, 4.13], [0.1, 4.09], [0.25, 4.05], [0.5, 4], [0.75, 3.94], [1, 3.88], [1.5, 3.79], [2, 3.7], [2.5, 3.62], [3, 3.55], [3.5, 3.49], [4, 3.42], [4.25, 3.37], [4.5, 3.31], [4.75, 3.22], [5, 3.04], [5.1, 2.89], [5.15, 2.77], [5.2, 2.6], [5.23, 2.5]];
export const FULL = 4.2; // V, when it has just been charged: its maker
export const MORNING = 4; // hours that are over
export const DOTS = [1, 2, 3, 4].map((hour) => [hour, at(CELL, hour)]);
export const LEAST = 3; // V: where such a cell is usually taken to be empty
export const BATTERIES = [{ line: [[0, 4.1], [4, 3.9]], from: 3.88, to: 4.12, marks: [3.9, 4, 4.1] }, { line: [[0, 4.1], [4, 3.5]], from: 0, to: 4.5, marks: [0, 1, 2, 3, 4] }]; // Practice 4, made up

// ---- the water ----

export const TICK = 10; // s between two high knocks
export const MARKS = [0, 10, 20, 30, 40]; // s, when the learner makes a line
export const NEXT = 50; // s, what is to be foretold
export const START = 4; // cm of water at the first line, until the learner has measured it
export const RISE = 2; // cm in each 10 s, assumed: 0.6 litres a minute in a bottle 80 mm across
export const EXAMPLE = [4, 6.1, 7.9, 10.1, 12]; // cm, what somebody may measure: never quite on one line
export const BOTTLE = { wide: 8, neck: 2.6, straight: 17, shoulder: 23, high: 26 }; // cm. Across and high: a bottle of 1 litre, its maker. How far up it is straight: assumed
export const NEAR = 0.5; // cm: so near a forecast comes. Computed, with 0.25 s, 1.5 mm and 0.5 mm of error assumed: 95 of 100

/** How wide the bottle is so many cm above its foot. */
export function wideAt(high) {
  const { wide, neck, straight, shoulder } = BOTTLE;
  if (high <= straight) return wide;
  if (high >= shoulder) return neck;
  return neck + (wide - neck) * (0.5 + 0.5 * Math.cos((Math.PI * (high - straight)) / (shoulder - straight)));
}

/** The line of the water, when the same amount runs in every second, until the bottle is full. */
export function filling(start = START, rise = RISE) {
  const line = [[0, start]];
  const step = 0.25; // s
  for (let [time, high] = [0, start]; high < BOTTLE.high - 0.5 && time < 400; ) {
    time += step;
    high += ((rise * step) / TICK) * (BOTTLE.wide / wideAt(high)) ** 2; // half as wide: a quarter of the floor, so four times as fast
    line.push([time, Math.min(BOTTLE.high, high)]);
  }
  return line;
}

// ---- what was typed, and the name of the reply ----

const near = (value, goal) => Math.abs(value - goal) <= Math.abs(goal) * 0.02;
const slip = (value, slips) => Object.keys(slips).find((one) => [slips[one]].flat().some((goal) => near(value, goal)));

/** Practice 2: how fast in the steep part? */
export function judgeSpeed(value) {
  const [, from, to] = STEEP;
  const goal = slope(from, to);
  if (near(value, goal)) return "right";
  const [far, long] = [to[1] - from[1], to[0] - from[0]];
  return slip(value, { clock: to[1] / to[0], height: to[1] / long, late: far / to[0], upside: long / far, metres: [far, to[1]] }) ?? (value < goal ? "low" : "high");
}

/** Practice 3: how far? */
export function judgeWay(value) {
  const goal = area(RISES);
  if (near(value, goal)) return "right";
  const [, [bend, high], [end]] = RISES;
  const slanted = area(RISES, bend);
  return slip(value, { all: high * end, whole: goal - bend / 2, double: goal + bend / 2, part: [slanted, goal - slanted], height: high, slope: high / bend }) ?? (value < goal ? "low" : "high");
}

/** Build 5: the height of one line on the tape, after those before it. */
export function judgeMark(value, before) {
  if (!before.length) return value < 1.5 ? "low" : value > 12 ? "long" : "next";
  const last = before.at(-1);
  if (value > 26 && value / 10 > last) return "long";
  if (value <= last) return "down";
  const usual = before.length > 1 ? (last - before[0]) / (before.length - 1) : 2.5; // cm in one step
  if (value - last > 2.5 * usual) return "far";
  return before.length + 1 === MARKS.length ? "right" : "next";
}

/** Build 6: what the learner reads from the line, for 50 s. */
export function judgeForecast(value, marks) {
  if (marks.length < MARKS.length) return "alone"; // the picture does not know what was measured
  const goal = ruler(marks.map((high, n) => [MARKS[n], high])).at(NEXT);
  if (value <= marks.at(-1)) return "last";
  if (Math.abs(value - goal) <= NEAR) return "right";
  return value < goal ? "low" : "high";
}
