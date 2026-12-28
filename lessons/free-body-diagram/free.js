// The numbers of this lesson: what pushes and pulls at a thing that was cut free. All of them are computed from assumed weights, none is measured.

export const GRAVITY = 9.8; // N that the earth pulls 1 kg with; NIST: 9.80665
export const ROBOT = 20; // N: the robot of this lesson, about 2 kg
export const FOAM = GRAVITY; // N that press it in by 1 cm, so 1 cm for each kg. Assumed
export const PLANK = { long: 0.6, wide: 0.4, thick: 0.02, stiff: 8.55e9 }; // m, and Pa: a table top of white pine, held at both ends. Assumed, its stiffness from wood-database.com
export const SHOVE = 6; // N with which the robot pushes the wall. Assumed
export const DRIVE = { mass: 2, steady: 2, more: 3, drag: 2 }; // kg, N of the floor's push, and N of the air for each m/s: far more than real, so that one sees it. Assumed
export const PULL = 10; // N in the rope of the hand
export const TRAIN = { robot: 1, cart: 3 }; // N that hold back each of them at an even speed. Assumed
export const HANDS = 5; // N: each of two hands
export const BASE = 25; // cm between the front and the rear wheels
export const CRATE = { weight: 30, lift: 12 }; // N: Practice 2
export const LOADED = { weight: 30, base: 20, middle: 5 }; // N and cm: Practice 3
export const SHAPE = { rear: -54, front: 50, middle: -2, high: 75, hook: [92, 50] }; // units of the drawn robot: its wheels, its centre of mass, and where the rope is tied, along and high

const radians = (degrees) => (degrees * Math.PI) / 180;
export const along = (newtons, angle) => newtons * Math.cos(radians(angle));
export const up = (newtons, angle) => newtons * Math.sin(radians(angle));

/** How far a floor gives way under so many newtons, in cm: soft foam, or a wooden table top that is loaded in its middle. */
export function sinks(newtons, floor) {
  if (floor === "foam") return newtons / FOAM;
  const { long, wide, thick, stiff } = PLANK;
  return (100 * newtons * long ** 3) / (48 * stiff * ((wide * thick ** 3) / 12));
}

/** The robot stands with its brakes on, and a rope pulls at its front, so many degrees above the level. What the floor does then. */
export function held(angle, pull = PULL) {
  const floor = ROBOT - up(pull, angle);
  const [x, high] = SHAPE.hook;
  const front = (ROBOT * (SHAPE.middle - SHAPE.rear) + along(pull, angle) * high - up(pull, angle) * (x - SHAPE.rear)) / (SHAPE.front - SHAPE.rear);
  return { floor, front, rear: floor - front, friction: along(pull, angle) };
}

/** The same robot, parked on a slope with its nose uphill. */
export function parked(slope) {
  const [floor, friction] = [along(ROBOT, slope), up(ROBOT, slope)];
  const front = (floor * (SHAPE.middle - SHAPE.rear) - friction * SHAPE.high) / (SHAPE.front - SHAPE.rear);
  return { floor, front, rear: floor - front, friction };
}

/** What the front and the rear wheels carry, when the weight sits so many cm in front of the rear ones. */
export function carried(middle, weight = ROBOT, base = BASE) {
  const front = (weight * middle) / base;
  return { front, rear: weight - front };
}

/** N·m of two equal pushes against each other whose lines are so many cm apart. */
export const turns = (apart) => (HANDS * apart) / 100;

/** Grams on a kitchen scale as newtons. */
export const newtons = (grams) => (grams / 1000) * GRAVITY;

/** 14.7, 5 or −3: one digit after the point at most, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: how hard the floor still pushes at a crate at which a drone pulls in vain. */
export function judgeCrate(value) {
  const { weight, lift } = CRATE;
  if (near(value, weight - lift, 0.1)) return "right";
  if (near(value, weight + lift, 0.1)) return "added";
  if (near(value, weight, 0.1)) return "whole";
  if (near(value, lift, 0.1)) return "lift";
  if (near(value, 0, 0.1)) return "none";
  return "wrong";
}

/** Practice 3: what the front wheels carry. */
export function judgeWheels(value) {
  const { front, rear } = carried(LOADED.middle, LOADED.weight, LOADED.base);
  if (near(value, front, 0.1)) return "right";
  if (near(value, rear, 0.1)) return "rear";
  if (near(value, LOADED.weight / 2, 0.1)) return "half";
  if (near(value, LOADED.weight * LOADED.middle, 1)) return "torque";
  return "wrong";
}

/** Build: how hard the thread pulls, from the two numbers of the scale in g. */
export function judgeThread(value, before, now) {
  const [right, grams] = [newtons(before - now), before - now];
  if (near(value, right, Math.max(0.06, right * 0.04))) return "right"; // with 10 instead of 9.8 it is right too
  if (near(value, grams, 1)) return "grams";
  if (near(value, newtons(now), 0.06)) return "scale";
  return "wrong";
}

/** Build: by how many g the scale went up when the finger was in the water. */
export const judgeFinger = (value) => (value < 0 ? "less" : value < 2 ? "none" : value <= 40 ? "right" : "much");
