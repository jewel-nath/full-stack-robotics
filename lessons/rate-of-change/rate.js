// The numbers of this lesson: how fast something changes, over a while and at one moment. All trips are assumed, and what comes of them is computed.

export const WALL = 4; // s and m: the robot of the first screens hits a wall then and there
export const WATCHED = 2; // s: the moment at which the step is made smaller
export const CHANGES = { water: { change: 12, span: 60, unit: "cm", per: "s" }, robot: { change: 2, span: 4, unit: "m", per: "s" }, tea: { change: -6, span: 2, unit: "°C", per: "min" } }; // assumed
export const START = 1.5; // m/s that the robot gets to
export const GRAVITY = 9.8; // m/s²; NIST: 9.80665
export const SIGNS = { from: 1, speed: 2, change: -1, last: 3 }; // m, m/s, m/s² and s
export const TRIP = [{ until: 2, change: 1 }, { until: 5, change: 0 }, { until: 6, change: -2 }, { until: 8, change: 0 }]; // s and m/s²: it starts, drives evenly, brakes and stands
export const ENCODER = { count: 0.0005, slow: 0.217, quick: 0.333, jump: 1 }; // m for each count of the wheel, m/s before and after so many s. Assumed
export const HOT = { from: 30, to: 42, span: 4 }; // °C and minutes: Practice 1
export const DOTS = [1, 2.6, 4, 5.4]; // s: the four places on the line of Practice 2
export const BRAKED = { from: 2, to: 0.5, span: 0.5 }; // m/s and s: Practice 3

/** The robot that gets faster and faster: how far it is after so many seconds, and how fast. */
export const place = (time) => time ** 2 / 4;
export const speed = (time) => time / 2;

/** The average over a step: what changed, divided by how long that took. */
export const mean = (step, from = WATCHED) => (place(from + step) - place(from)) / step;

/** A trip made of pieces: its place, its speed and its acceleration at a time. */
export function trip(time, pieces = TRIP) {
  let [now, far, fast] = [0, 0, 0];
  for (const { until, change } of pieces) {
    const long = Math.min(time, until) - now;
    far += fast * long + (change * long ** 2) / 2;
    fast += change * long;
    if (time <= until) return { far, fast, change };
    now = until;
  }
  return { far, fast, change: 0 };
}

/** The robot whose speed is 2 m/s and changes by −1 m/s each second. */
export const slowed = (time) => ({ far: SIGNS.from + SIGNS.speed * time + (SIGNS.change * time ** 2) / 2, fast: SIGNS.speed + SIGNS.change * time });

/** The line of the second question of Practice: slow, then fast, then slow again. */
export const bent = (time) => 4 / (1 + Math.exp(-1.7 * (time - 2.6)));

const { count, slow, quick, jump } = ENCODER;
export const driven = (time) => (time < jump ? slow * time : slow * jump + quick * (time - jump)); // m
/** What a program reckons from whole counts: how many came within the window, times the way of one, divided by the window. */
export const reckoned = (time, window) => ((Math.floor(driven(time) / count + 1e-9) - Math.floor(driven(time - window) / count + 1e-9)) * count) / window;
export const coarse = (window) => count / window; // m/s that one count more or less makes

/** 0, 1, 4, 9: the places of the marble, and what changes from one second to the next. */
export const SQUARES = [0, 1, 4, 9, 16];
export const steps = (all) => all.slice(1).map((one, n) => one - all[n]);

export const SPILLS = (Math.atan(1 / 4) * 180) / Math.PI; // degrees: a cup 8 cm wide, filled to 1 cm below its rim
export const steep = (change) => (Math.atan(change / GRAVITY) * 180) / Math.PI; // degrees that the tea in a cup leans

/** 14.7, 5 or −3: one digit after the point, or as many as are asked for, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: how fast a motor gets hot. */
export function judgeHeat(value) {
  const { from, to, span } = HOT;
  if (near(value, (to - from) / span, 0.05)) return "right";
  if (near(value, to / span, 0.05)) return "whole";
  if (near(value, to - from, 0.05)) return "change";
  if (near(value, span / (to - from), 0.02)) return "turned";
  return "wrong";
}

/** Practice 3: the acceleration of a robot that brakes. */
export function judgeBrake(value) {
  const { from, to, span } = BRAKED;
  const right = (to - from) / span;
  if (near(value, right, 0.05)) return "right";
  if (near(value, -right, 0.05)) return "sign";
  if (near(value, to - from, 0.02) || near(value, from - to, 0.02)) return "change";
  if (near(value, (to - from) * span, 0.02) || near(value, (from - to) * span, 0.02)) return "times";
  return "wrong";
}

/** Build: how fast the marble was in the last second, and by how much it got faster, from its places in cm after 1, 2 and 3 s. */
export function judgeLast(value, [, second, third]) {
  if (!(third > second)) return "order";
  if (near(value, third - second, 0.6)) return "right";
  if (near(value, third / 3, 0.6)) return "mean";
  if (near(value, third, 0.6)) return "place";
  return "wrong";
}
export function judgeFaster(value, [first, second, third]) {
  const right = third - second - (second - first);
  if (near(value, right, 0.6)) return right > 0 ? "right" : "none";
  if (near(value, third - second, 0.6)) return "speed";
  return "wrong";
}
