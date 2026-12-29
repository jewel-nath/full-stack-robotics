// The numbers of this lesson: what the two halves of an IMU say, and what becomes of it when it is added up or joined. The signals are computed, by a small
// chip that is made here: with an offset, a noise and a shaking, and with a chance that is the same each time. Angles are in degrees and count up when the nose goes up.

import { bell } from "../drawing/chance.js";

const DEGREES = 180 / Math.PI;
export const G = 9.8; // m/s²
export const DT = 0.01; // s between two readings
export const SHARE = 0.98; // how much the filter trusts the gyro in one step

/** Makers' figures. offset: °/s that a new gyro may say at rest. warm: °/s for each °C. noise: °/s for √Hz. zero: g that the accelerometer may be wrong. */
export const LSM = { offset: 1, warm: 0.01, noise: 0.0038, zero: 0.02 }; // ST, LSM6DSOX, DS12814, table 2, typical
export const MPU = { offset: 20, noise: 0.005, zero: 0.05 }; // InvenSense, MPU-6000 and MPU-6050, PS-MPU-6000A, 6.1 and 6.2
export const EARTH = [22, 67]; // µT, British Geological Survey
export const WIRE = { amps: 5, metres: 0.02, field: 38 }; // assumed: a wire to a motor, how far the compass is from it, and the level part of the earth's field, µT

export const SHAKE = 0.1; // g, the spread that motors shake it with. Assumed
export const PUSH = 2; // m/s², a robot that speeds up. Assumed

/** What a chip feels that leans by so much, while it is pushed ahead: along its board and up from it, m/s². */
export function feels(lean, push = 0) {
  const [c, s] = [Math.cos(lean / DEGREES), Math.sin(lean / DEGREES)];
  return { along: G * s + push * c, up: G * c - push * s };
}
/** The angle that these two numbers seem to say. */
export const tilt = ({ along, up }) => Math.atan2(along, up) * DEGREES;

/** ° after so many seconds when a rate is always wrong by `offset`. */
export const drift = (offset, seconds) => offset * seconds;
/** The spread of what noise adds up to: it grows like a root. */
export const wander = (noise, seconds) => noise * Math.sqrt(seconds / 2);

/** How long the filter remembers, s. */
export const memory = (share, dt = DT) => (share < 1 ? dt / (1 - share) : Infinity);
/** ° that the filter is wrong after a push of `push` m/s² for so many seconds. */
export const misled = (share, seconds, { dt = DT, push = PUSH } = {}) => tilt(feels(0, push)) * (1 - share ** (seconds / dt));
/** ° that stay wrong in the filter when the gyro has an offset. The text says offset × memory, which is hardly more. */
export const held = (share, offset, dt = DT) => (share < 1 ? (offset * dt * share) / (1 - share) : Infinity);

/** One step of the filter. `turned` is how far the gyro says that it has turned since the last one. */
export const join = (angle, turned, seen, share = SHARE) => share * (angle + turned) + (1 - share) * seen;

/**
 * What a chip says for so many seconds, one entry for each step: t, the true angle, `seen`, that of the accelerometer, and `rate`, that of the gyro. `real(t)` is
 * the movement, `push(t)` how hard it is pushed ahead. `shake` is in g, `offset` in °/s, and `noise` a density.
 */
export function record({ seconds, real, push = () => 0, offset = 0, shake = 0, noise = LSM.noise, seed = 5, dt = DT }) {
  const [a, b, c] = [bell(seed, 0, shake * G), bell(seed + 1, 0, shake * G), bell(seed + 2, 0, noise / Math.sqrt(2 * dt))]; // the noise of all frequencies up to half the readings
  return Array.from({ length: Math.round(seconds / dt) + 1 }, (_, n) => {
    const t = n * dt;
    const { along, up } = feels(real(t), push(t));
    return { t, real: real(t), seen: tilt({ along: along + a(), up: up + b() }), rate: (real(t) - real(t - dt)) / dt + offset + c() };
  });
}
/** The angle that the filter makes of a record: 1 trusts the gyro alone, 0 the accelerometer alone. `way` is −1 for a gyro that counts the wrong way round. */
export function joined(all, share, { dt = DT, way = 1 } = {}) {
  let angle = all[0].real;
  return all.map(({ t, seen, rate }, n) => [t, n ? (angle = join(angle, way * rate * dt, seen, share)) : angle]);
}
/** How far a line usually is from the true angle, °. */
export const miss = (all, line) => Math.sqrt(line.reduce((sum, [, angle], n) => sum + (angle - all[n].real) ** 2, 0) / line.length);

/** How far it is at the worst moment, °. */
export const worst = (all, line) => Math.max(...line.map(([, angle], n) => Math.abs(angle - all[n].real)));

/** What noise alone adds up to: [minutes, °], one for each second. */
export function stroll(noise, minutes, seed) {
  const step = bell(seed, 0, noise * Math.sqrt(0.5)); // of one second
  let angle = 0;
  return Array.from({ length: minutes * 60 + 1 }, (_, n) => [n / 60, n ? (angle += step()) : 0]);
}

// ---- the screens ----

export const SWAY = { seconds: 20, offset: 1, shake: SHAKE, real: (t) => 10 * Math.sin((2 * Math.PI * t) / 5) }; // Learn 8. The movement is assumed
export const SHOVED = { ...SWAY, push: (t) => (t % 5 > 2 && t % 5 <= 2.5 ? PUSH : 0) }; // Learn 10: the same with a shove of half a second every 5 s

const soft = (share) => (share <= 0 ? 0 : share >= 1 ? 1 : share * share * (3 - 2 * share)); // from 0 to 1 without a jerk
/** Learn 5: up to 20° in a second, a rest, and back in two. */
export const NOD = { seconds: 6, real: (t) => 20 * (soft(t - 1) - soft((t - 3) / 2)) };
/** Practice 1: up to 20° in a second, and there it stays. The gyro has an offset. */
export const RISE = { seconds: 8, offset: 1.5, shake: 0.04, real: (t) => 20 * soft(t - 1) };
/** Practice 4: a balancing robot is tipped by 12° in 0.3 s. Its gyro counts the wrong way round. */
export const TIPPED = { seconds: 4, shake: 0.02, real: (t) => 12 * soft((t - 0.5) / 0.3) };
export const ASKED = { rate: 0.04, minutes: 5, dt: 0.005, memory: 0.5 }; // Practice 2 and 3

// ---- Build ----

export const RAMP = { high: 4, far: 23 }; // cm, the book of the example
export const slope = (high, far) => Math.atan2(high, far) * DEGREES;
/** A chip that is computed, for whoever has none: what it says flat and on the example's ramp, the mean of 200 readings, and its gyro at rest, °/s. */
export const EXAMPLE = { zero: 0.031, rate: 0.35, seconds: 60 };
export const said = (lean) => {
  const { along, up } = feels(lean);
  return tilt({ along: along + EXAMPLE.zero * G, up });
};

/** What the program prints while somebody tilts the board by 25° and lays it down again. Computed too. */
export const PRINTED = { seconds: 8, offset: EXAMPLE.rate, shake: 0.004, real: (t) => 25 * (soft((t - 2) / 1.5) - soft((t - 5) / 1.5)) };

/** 11.5, 0.05 or −20: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: 0.04 °/s for 5 minutes. */
export function judgeDrift(value) {
  if (near(value, 12, 0.3)) return "right";
  if (near(value, 0.2, 0.01)) return "minutes";
  if (near(value, 0.04, 0.001)) return "rate";
  if (near(value, 2.4, 0.05)) return "one";
  return "wrong";
}
/** Build: how steep the ramp is for the example's chip, when what it said on the table is taken away. */
export function judgeRamp(value) {
  const [flat, steep] = [0, slope(RAMP.high, RAMP.far)].map((lean) => Number(said(lean).toFixed(1)));
  if (near(value, steep - flat, 0.15)) return "right";
  if (near(value, steep, 0.05)) return "whole";
  if (near(value, steep + flat, 0.05)) return "added";
  return "wrong";
}
/** Build: how far the example's gyro gets in a minute at rest. */
export function judgeMinute(value) {
  if (near(value, EXAMPLE.rate * EXAMPLE.seconds, 0.6)) return "right";
  if (near(value, EXAMPLE.rate, 0.001)) return "second";
  if (near(value, 0, 0.001)) return "none";
  return "wrong";
}
