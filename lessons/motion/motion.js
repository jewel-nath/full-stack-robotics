// The numbers of this lesson: what a force does to a speed. All of them are computed from assumed masses and forces, none is measured.

export const G = 9.8; // N for each kg, and m/s² of whatever falls
export const FIRST = { speed: 1, brake: 4, masses: [2, 4] }; // m/s, N and kg: two robots with one brake
export const HOLDS = { wood: 0.3 * G, ice: 0.05 * G, space: 0 }; // m/s² that a kicked crate loses: the µ of what slides from the friction lesson, times 9.8
export const KICK = 2; // m/s
export const CART = 2; // kg: the cart that is pushed harder and harder
export const PUSH = 4; // N: the push that stays the same while the cart gets heavier
export const DRIVE = { mass: 2, holds: 2, speed: 1 }; // kg, N of floor and air, and the m/s with which it begins
export const DROP = { high: 1.25, masses: [1, 5] }; // m, kg
export const TYRES = { concrete: 1, wet: 0.7, ice: 0.1 }; // µ while the wheels roll. Rubber on concrete from the friction lesson, on ice assumed
export const START = { mass: 2, holds: 1, speed: 1, wheel: 3 }; // kg, N, m/s and cm: a robot whose motor is to be chosen
export const ASKED = { mass: 3, push: 9, holds: 3 }; // Practice 1
export const STOPPED = { mass: 2, speed: 3, brake: 12 }; // Practice 2

/** The acceleration in m/s² of so many kg, when so many N are left over. */
export const gains = (force, mass) => force / mass;

/** A robot that brakes: how quickly it gets slower, how long that takes, and how far it rolls on meanwhile. */
export function stops(speed, brake, mass) {
  const slows = gains(brake, mass);
  const time = speed / slows;
  return { slows, time, way: (speed / 2) * time };
}

/** How far something gets in so many seconds that gains speed evenly from 0, in m. */
export const covers = (gain, time) => (gain * time * time) / 2;

/** How long something falls from so high, in s, without air. */
export const falls = (high) => Math.sqrt((2 * high) / G);

/** The most acceleration that the floor allows, whatever the mass. */
export const grips = (mu) => mu * G;

/** What the motor has to give to reach its speed in so many seconds: N, and for all wheels together kg·cm. */
export function needs(secs, { mass, holds, speed, wheel } = START) {
  const gain = speed / secs;
  const push = mass * gain + holds;
  return { gain, push, torque: (push / G) * wheel };
}

/** Build: the acceleration of something that began at rest, in m/s², from cm and s. */
export const measured = (way, time) => (2 * (way / 100)) / time ** 2;

/** Build: what it should be, from the g that pull and the g of everything that moves. */
export const expected = (extra, all) => gains((extra / 1000) * G, all / 1000);

/** 14.7, 5 or 0.05: two digits after the point, or as many as are asked for. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: what is left of the push, for each kg. */
export function judgeGain(value) {
  const { mass, push, holds } = ASKED;
  if (near(value, (push - holds) / mass, 0.02)) return "right";
  if (near(value, push / mass, 0.02)) return "all";
  if (near(value, (push + holds) / mass, 0.02)) return "added";
  if (near(value, push - holds, 0.02)) return "force";
  return "wrong";
}

/** Practice 2: how far it rolls on. */
export function judgeWay(value) {
  const { mass, speed, brake } = STOPPED;
  const { slows, time, way } = stops(speed, brake, mass);
  if (near(value, way, 0.01)) return "right";
  if (near(value, 2 * way, 0.02)) return "whole";
  if (near(value, slows, 0.02)) return "slows";
  if (near(value, time, 0.01)) return "time";
  return "wrong";
}

/** Build: the acceleration that the learner worked out from their way and time. */
export function judgeMeasured(value, way, time) {
  const goal = measured(way, time);
  const off = (part) => Math.max(0.006, goal * part);
  if (near(value, goal, off(0.05))) return "right";
  if (near(value, goal * 100, goal * 5)) return "cm";
  if (near(value, goal / 2, off(0.03))) return "half";
  if (near(value, way / 100 / time, off(0.03))) return "speed";
  return "wrong";
}

/** Build: the time with twice the mass, compared with the time before. */
export function judgeHeavy(value, before) {
  if (value <= 0) return "wrong";
  const times = value / before;
  if (times >= 1.25 && times <= 1.65) return "right";
  return times < 1.25 ? "quick" : "slow";
}
