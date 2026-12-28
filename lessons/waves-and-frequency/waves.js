// The numbers of this lesson: waves, what becomes of them when they are added, and what a program sees that reads too seldom. All of them are computed.
// The shaking robot is made up of two waves that are assumed.

export const SHAKES = [{ hertz: 2, tall: 1 }, { hertz: 9, tall: 0.45 }]; // the wheel with a bump, and the motor: what is hidden in the crooked line
export const SEEN = 9; // Hz: the wave that is read too seldom
export const HEARD = { low: 220, high: 440 }; // Hz, two tones an octave apart
export const BUMP = { turns: 3, time: 2 }; // Practice 1
export const DRONE = 5400; // turns a minute, Practice 2
export const MOST = 40; // Hz, Practice 3
export const HUM = 10; // Hz, and as many readings a second: Practice 4
export const SWINGS = 10; // counted in Build
const G = 9.81; // m/s²

/** A wave at a moment: `tall` is its amplitude, `phase` in degrees where it begins. */
export const wave = (t, { hertz, tall = 1, phase = 0 }) => tall * Math.sin(2 * Math.PI * hertz * t + (phase * Math.PI) / 180);
export const sum = (t, waves) => waves.reduce((all, one) => all + wave(t, one), 0);
export const period = (hertz) => 1 / hertz;

/** What makes a square: each odd wave, as much lower as it is faster. */
export const square = (count) => Array.from({ length: count }, (_, n) => ({ hertz: 2 * n + 1, tall: 4 / Math.PI / (2 * n + 1) }));

/** How much of one frequency is in a line of `long` seconds: lay a wave of it beside the line, multiply, and take the mean. The better of two waves a quarter of a turn apart counts. */
export function share(hertz, line, long = 1, steps = 400) {
  let [a, b] = [0, 0];
  for (let n = 0; n < steps; n++) {
    const t = (n / steps) * long;
    a += line(t) * Math.sin(2 * Math.PI * hertz * t);
    b += line(t) * Math.cos(2 * Math.PI * hertz * t);
  }
  return (2 * Math.hypot(a, b)) / steps;
}
export const shaking = (t) => sum(t, SHAKES);

/** The line after the program of the lesson before: each reading moves the old value by a share. */
export function smooth(line, long, every, part) {
  let out = 0;
  return Array.from({ length: Math.round(long / every) + 1 }, (_, n) => [n * every, (out += (line(n * every) - out) * part)]);
}

/** What a wave looks like that is read so many times a second: the slowest wave that goes through all the dots. */
export function looksLike(hertz, readings) {
  const rest = hertz % readings;
  return Math.min(rest, readings - rest);
}
export const reads = (hertz, readings, long) => Array.from({ length: Math.floor(long * readings + 1e-9) + 1 }, (_, n) => [n / readings, wave(n / readings, { hertz, phase: 40 })]);

/** Seconds of one swing of a nut on a string of so many cm. */
export const swing = (cm) => 2 * Math.PI * Math.sqrt(cm / 100 / G);

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: three turns in two seconds. */
export function judgeBump(value) {
  if (near(value, 1.5, 0.01)) return "right";
  if (near(value, 0.67, 0.01)) return "period";
  if (near(value, 6, 0.01)) return "times";
  if (near(value, 3, 0.01)) return "count";
  return "wrong";
}
/** Practice 3: how often to read what shakes with up to 40 Hz. */
export function judgeReadings(value) {
  if (value > 80 && value <= 4000) return "right";
  if (near(value, 80, 0.01)) return "edge";
  if (near(value, 40, 0.01)) return "same";
  if (value < 80) return "few";
  return "wrong";
}
/** Build: the seconds of ten swings on 25 cm. */
export function judgeSwings(value) {
  if (near(value, 10, 0.8)) return "right";
  if (near(value, 1, 0.12)) return "one";
  if (near(value, 5, 0.5)) return "half";
  if (near(value, 20, 1.8)) return "double";
  return "wrong";
}
