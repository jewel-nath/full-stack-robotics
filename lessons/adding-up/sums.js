// The numbers of this lesson: a changing speed added up in strips, and what a small mistake becomes. All of them are computed, and the speeds and mistakes are assumed.

export const TRIP = 4; // s
export const TOP = 2; // m/s at its end
export const TREMBLE = [0.12, -0.2, 0.26, -0.07, -0.24, 0.18, 0.05, -0.28, 0.22, 0.1, -0.15, 0.15, -0.22, 0.04, 0.2, -0.26, 0.13, -0.1, 0.24, -0.2, 0.08, -0.04, 0.16, -0.23, 0.21, -0.12, 0.06, 0.05, -0.27, 0.11, -0.06, 0.19, -0.18, 0.02, -0.14, 0.23, -0.25, 0.09, 0.15, -0.03]; // m/s: what a cheap sensor adds, forty times in 4 s
export const ERROR = 0.05; // m/s²: an acceleration sensor that is not quite level or not quite zero
export const LOOP = { believed: 0.1, speed: 0.5, time: 10 }; // s, m/s, s
export const USES = { // how much in each unit of time, for how long: [rate, span]
  battery: { parts: [[0.5, 2], [2, 1]], total: 3 }, // A, h
  tank: { parts: [[3, 2], [1, 4]], total: 10 }, // L/min, min
  energy: { parts: [[5, 20], [20, 10]], total: 300 }, // W, s
};
export const ASKED = [[0.5, 2], [2, 0.5]]; // A, h: Practice 1
export const READ = [1, 2, 3, 2]; // m/s, each for 0.5 s: Practice 3
export const EVERY = 10; // s between two readings in Build

/** The robot of the first screens: slow at first, then ever faster. And how far it is by then. */
export const speed = (t) => (t * t) / 8;
export const way = (t) => t ** 3 / 24;

/** The same trip in so many strips, each as high as the speed at its beginning, or with `high` at its end. */
export function strips(count, high = false) {
  const wide = TRIP / count;
  return Array.from({ length: count }, (_, n) => ({ from: n * wide, to: (n + 1) * wide, tall: speed((n + (high ? 1 : 0)) * wide) }));
}
export const total = (all) => all.reduce((sum, { from, to, tall }) => sum + (to - from) * tall, 0);
export const summed = (parts) => parts.reduce((sum, [rate, span]) => sum + rate * span, 0);

/** A loop that takes longer than its program believes: how often it runs, and how far it believes to have come. */
export function counted(real) {
  const times = Math.floor(LOOP.time / real + 1e-9);
  return { times, believes: times * LOOP.believed * LOOP.speed, drove: LOOP.time * LOOP.speed };
}

/** What a sensor that is never quite 0 makes of a robot that stands still: once added up, and twice. */
export const strays = (off, seconds) => off * seconds;
export const straysTwice = (off, seconds) => (off * seconds * seconds) / 2;

/** The trembling speed, its change from one reading to the next, and the way that comes out of it. */
export function trembling() {
  const step = TRIP / TREMBLE.length;
  const reads = TREMBLE.map((one) => 1 + one);
  let far = 0;
  return { step, reads, changes: reads.slice(1).map((one, n) => (one - reads[n]) / step), ways: reads.map((one) => (far += one * step)) };
}

/** Six readings in km/h, each for 10 s: how many metres. */
export const metres = (readings) => (readings.reduce((sum, one) => sum + one, 0) / 3.6) * EVERY;

/** 2.67, 1.8 or −0.5: as few digits as it needs, with a real minus. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");

const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= off;

/** Practice 1: 0.5 A for 2 h, then 2 A for half an hour. How many Ah? */
export function judgeBattery(value) {
  if (near(value, 2)) return "right";
  if (near(value, 2000, 1)) return "milli";
  if (near(value, 2.5)) return "added";
  if (near(value, 6.25)) return "product";
  if (near(value, 1)) return "first";
  return "wrong";
}

/** Practice 3: 1, 2, 3 and 2 m/s, one reading every half second. */
export function judgeReadings(value) {
  if (near(value, 4)) return "right";
  if (near(value, 8)) return "sum";
  if (near(value, 2)) return "mean";
  if (near(value, 16)) return "divided";
  return "wrong";
}

/** Build: the metres of one minute. */
export function judgeMinute(value, readings) {
  const goal = metres(readings);
  const off = Math.max(2, goal * 0.02);
  if (near(value, goal, off)) return "right";
  if (near(value, goal * 3.6, off * 3.6)) return "kmh";
  if (near(value, goal / EVERY, off / EVERY)) return "seconds";
  if (near(value, (goal / EVERY) * 3.6, 1)) return "only";
  if (near(value, goal / 1000, off / 1000)) return "kilometres";
  return "wrong";
}
