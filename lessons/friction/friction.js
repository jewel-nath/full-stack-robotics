// The numbers of this lesson: how hard two surfaces can hold each other. The µ of the pairs come from a book's table, all forces are computed from assumed weights.

export const PAIRS = { concrete: { holds: 1, slides: 0.7 }, wet: { holds: 0.7, slides: 0.5 }, wood: { holds: 0.5, slides: 0.3 }, ice: { holds: 0.1, slides: 0.05 }, dry: { holds: 0.6, slides: 0.3 }, oil: { holds: 0.05, slides: 0.03 } }; // µ: rubber on dry and on wet concrete, wood on wood, shoes on ice, steel on steel dry and oiled. OpenStax, College Physics 2e, table 5.1
export const PADS = { plastic: 0.3, soft: 0.6 }; // µ of a gripper's fingers: bare printed plastic, and soft pads. Assumed, as in the Robotics Wiki
export const BOX = 20; // N: one crate. Assumed
export const ROBOT = 20; // N: the robot, about 2 kg
export const TOWED = { weight: 32, more: 10 }; // N: the crate that the robot has to pull, and what is put on the robot
export const BASE = 25; // cm between the front and the rear wheels
export const HELD = 6; // N: what the gripper holds
export const CLIMB = { slope: 20, middle: 12, high: 12 }; // degrees, and cm in front of the rear wheels and above the slope: Practice 1
export const DRIVEN = { weight: 30, mu: 0.6 }; // Practice 2
export const GRIPPED = { weight: 12, mu: 0.4 }; // N: Practice 3

const radians = (angle) => (angle * Math.PI) / 180;

/** The most that a surface can hold, in N. */
export const limit = (mu, press) => mu * press;

/** What the friction is while something pulls so hard at a thing that lies there. Beyond the limit it slides, and less is left. */
export function answers(pull, press, { holds, slides }) {
  const most = limit(holds, press);
  return pull > most + 1e-9 ? { friction: slides * press, slides: true, most } : { friction: pull, slides: false, most };
}

/** The slope at which something begins to slide, in degrees. */
export const slidesAt = (mu) => (Math.atan(mu) * 180) / Math.PI;

/** On a slope: what pulls the thing down along it, and what presses it on. */
export const sloped = (weight, slope) => ({ along: weight * Math.sin(radians(slope)), press: weight * Math.cos(radians(slope)) });

/** What the wheels carry, when the weight sits so many cm in front of the rear ones, on the level or on a slope that goes up. */
export function carried(middle, { weight = ROBOT, base = BASE, slope = 0, high = 0 } = {}) {
  const { along, press } = sloped(weight, slope);
  const front = (press * middle - along * high) / base;
  return { front, rear: press - front };
}

/** What two fingers hold up that each squeeze so hard, and how hard each has to squeeze for a weight. */
export const holdsUp = (squeeze, mu) => 2 * mu * squeeze;
export const squeezeFor = (weight, mu) => weight / (2 * mu);

/** µ from a board: how high its end is, and how far along the table that is. */
export const measured = (high, base) => high / base;

/** 14.7, 5 or 0.05: one digit after the point, or as many as are asked for. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: how hard the floor can push the robot at most. */
export function judgeDrive(value) {
  const { weight, mu } = DRIVEN;
  if (near(value, weight * mu, 0.1)) return "right";
  if (near(value, weight / mu, 0.5)) return "divided";
  if (near(value, weight, 0.1)) return "whole";
  return "wrong";
}

/** Practice 3: how hard each finger has to squeeze. */
export function judgeGrip(value) {
  const { weight, mu } = GRIPPED;
  if (near(value, squeezeFor(weight, mu), 0.1)) return "right";
  if (near(value, weight / mu, 0.1)) return "one";
  if (near(value, weight * mu, 0.05) || near(value, 2 * weight * mu, 0.05)) return "times";
  if (near(value, weight / 2, 0.05)) return "half";
  return "wrong";
}

/** Build: µ from what the learner measured. */
export function judgeMu(value, high, base) {
  const mu = measured(high, base);
  if (near(value, mu, Math.max(0.011, mu * 0.03))) return "right";
  if (near(value, base / high, 0.02 * (base / high))) return "turned";
  if (near(value, slidesAt(mu), 1)) return "angle";
  return "wrong";
}

/** Build: how high the board was with coins on the rubber, compared with how high it was without. */
export const judgeAgain = (value, before) => (value <= 0 ? "wrong" : near(value, before, before * 0.25) ? "right" : "other");
