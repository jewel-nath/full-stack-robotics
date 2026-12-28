// The numbers of this lesson: how hard something is to turn. All of them are computed from assumed masses and lengths, none is measured.

export const G = 9.8; // N for each kg
export const WEIGHT = 0.5; // kg: each of the two weights on a stick
export const PLACES = [10, 20]; // cm: where they sit on the two sticks of the first screen
export const TWIST = 0.2; // N·m: the torque that turns the sticks
export const BAR = { mass: 1, gain: 5 }; // kg, and rad/s² that is wanted, where the force on one weight is worked out
export const SHAPES = { ring: 1, disc: 1 / 2 }; // the share of m × r² that counts for a wheel with its mass at the rim, and for an even disc
export const RAMP = { slope: 10, long: 1.5 }; // degrees and m: the race of ring and disc
export const REACH = { load: 0.5, speed: 2, time: 0.5 }; // kg in the hand, rad/s and s: an arm that turns level on its base
export const LIFT = { load: 0.25, far: 0.4, gain: 5 }; // kg, m, rad/s²: an arm that lifts, stretched out
export const ROBOT = { battery: 0.5, body: 0.01, turn: Math.PI / 2, torque: 0.1 }; // kg each, kg·m² of the rest, a quarter turn, N·m of the wheels together
export const ASKED = { mass: 0.4, far: 0.3, count: 2 }; // Practice 1
export const SPUN = { inertia: 0.02, speed: 10, time: 0.5 }; // Practice 2
export const MOVED = { from: 30, to: 10 }; // cm: Practice 3
export const STICK = { mass: 24, near: 7, far: 14, long: 5, own: 2, length: 30, gap: 4, high: 50 }; // Build: g of an AA cell, cm out and cm long; g and cm of the skewer; cm of each thread from the middle, and how long it is

/** The moment of inertia of something small, in kg·m²: so many kg, so many metres from the axis. */
export const inertia = (mass, far) => mass * far ** 2;

/** How quickly it begins to turn, in rad/s², and the torque for that, in N·m. */
export const spins = (torque, own) => torque / own;
export const twists = (own, gain) => own * gain;

/** What rolls down a slope without slipping: its acceleration in m/s². `share` is how much of m × r² counts. Mass and size drop out. */
export const rolls = (share, slope = RAMP.slope) => (G * Math.sin((slope * Math.PI) / 180)) / (1 + share);
export const arrives = (share) => Math.sqrt((2 * RAMP.long) / rolls(share));

/** The torque that turns the arm's load up to its speed in the time, when it is so many cm out. */
export const swing = (cm, { load, speed, time } = REACH) => inertia(load, cm / 100) * (speed / time);

/** The arm that lifts: what it takes to hold the load, and what to set it moving. */
export function lifts(gain, { load, far } = LIFT) {
  const hold = load * G * far;
  const start = twists(inertia(load, far), gain);
  return { hold, start, all: hold + start };
}

/** The robot with two batteries so many cm from its middle: how hard it is to turn, and the s for a quarter turn, half of it speeding up and half braking. */
export function quarter(cm, { battery, body, turn, torque } = ROBOT) {
  const own = body + 2 * inertia(battery, cm / 100);
  return { own, time: 2 * Math.sqrt(turn / spins(torque, own)) };
}

/** Build: how many s ten swings take, of a skewer with two cells that hangs from two threads. */
export function tenSwings(cm, { mass, long, own, length, gap, high } = STICK) {
  const all = 2 * mass + own;
  const turning = 2 * mass * (cm ** 2 + long ** 2 / 12) + (own * length ** 2) / 12; // g·cm²
  return 10 * 2 * Math.PI * Math.sqrt((turning * high) / (all * G * 100 * gap ** 2));
}

/** 14.7, 5 or 0.05: two digits after the point, or as many as are asked for. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: two weights on a stick. */
export function judgeInertia(value) {
  const { mass, far, count } = ASKED;
  const right = count * inertia(mass, far);
  if (near(value, right, 0.0005)) return "right";
  if (near(value, right / count, 0.0005)) return "one";
  if (near(value, count * mass * far, 0.002)) return "plain";
  if (near(value, right * 10000, 5)) return "cm";
  return "wrong";
}

/** Practice 2: the torque that brings a wheel to its speed. */
export function judgeTorque(value) {
  const { inertia: own, speed, time } = SPUN;
  if (near(value, (own * speed) / time, 0.005)) return "right";
  if (near(value, speed / time, 0.05)) return "gain";
  if (near(value, own * speed, 0.005)) return "speed";
  if (near(value, own * speed * time, 0.002)) return "times";
  return "wrong";
}

/** Practice 3: how many times easier it is with the motor nearer. */
export function judgeTimes(value) {
  const times = MOVED.from / MOVED.to;
  if (near(value, times ** 2, 0.05)) return "right";
  if (near(value, times, 0.05)) return "plain";
  if (near(value, 2 * times, 0.05)) return "twice";
  if (near(value, 1 / times ** 2, 0.01)) return "part";
  return "wrong";
}

/** Build: how many times as hard it was to turn, from the two times. */
export function judgeHarder(value, near1, far1) {
  const goal = (far1 / near1) ** 2;
  if (near(value, goal, Math.max(0.06, goal * 0.03))) return "right";
  if (near(value, far1 / near1, 0.05)) return "plain";
  if (near(value, 1 / goal, 0.02)) return "turned";
  return "wrong";
}
