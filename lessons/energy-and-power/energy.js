// The numbers of this lesson: work, energy and power. All of them are computed from assumed weights, ways and speeds. Only what the battery holds is a maker's figure.

export const G = 9.8; // N for each kg
export const ROBOT = { weight: 20, mass: 2 }; // N, and kg: about 2 kg
export const RAMPS = { high: 1, slopes: [30, 10] }; // m, degrees: the two ways up of the first screen
export const MOVER = { mass: 2, brake: 4 }; // kg, N: the robot that brakes
export const HILL = { high: 0.5, mass: 2 }; // m and kg: a cart that rolls down from there
export const HOIST = { weight: 20, high: 1 }; // N, m: what a winch lifts
export const LOSSES = { motor: 0.6, gears: 0.8 }; // the share that is passed on. Assumed, in the range of small motors and gearboxes
export const CLIMB = { slope: 10, speed: 0.5 }; // degrees, m/s: the climb whose losses are looked at
export const MOTOR = { watts: 5 }; // W at the wheels
export const CELL = { volts: 3.7, hours: 2 }; // V, and A for an hour: a lithium cell of 2000 mAh, the maker's figures, as in the Robotics Wiki
export const HALF = 0.48; // of the battery's energy that reaches the wheels, 0.6 × 0.8
export const LIFTED = { mass: 3, high: 2 }; // Practice 1
export const DRAWN = { pull: 10, speed: 0.5, share: 0.5 }; // Practice 2

const radians = (angle) => (angle * Math.PI) / 180;

/** The work of a force along its way, in J. */
export const work = (force, way) => force * way;

/** Up a ramp to a height: what pulls back along it, how long it is, and the work of the two. */
export function ramp(slope, high = RAMPS.high, weight = ROBOT.weight) {
  const [back, long] = [weight * Math.sin(radians(slope)), high / Math.sin(radians(slope))];
  return { back, long, work: back * long };
}

/** The energy of moving, in J, and the speed that a fall from a height gives, in m/s. */
export const moving = (mass, speed) => (mass * speed ** 2) / 2;
export const reached = (high) => Math.sqrt(2 * G * high);

/** The robot that brakes: how far and how long, and the work of its brake, which is the energy that it had. */
export function stopping(speed, { mass, brake } = MOVER) {
  const slows = brake / mass;
  const way = speed ** 2 / 2 / slows;
  return { way, time: speed / slows, energy: work(brake, way) };
}

/** The power that lifts something in so many seconds, and the one that pushes at a speed, in W. */
export const lifting = (seconds, { weight, high } = HOIST) => (weight * high) / seconds;
export const pushing = (force, speed) => force * speed;

/** From the wheels back to the battery: what each stage takes in, in W, and what the battery gives. */
export function chain(watts, { motor, gears } = LOSSES) {
  const shaft = watts / gears;
  const battery = shaft / motor;
  return { wheels: watts, shaft, battery, heat: battery - watts };
}

/** What the cell holds, in J, and how high that lifts the robot. */
export const stored = ({ volts, hours } = CELL) => volts * hours * 3600;
export const lifts = (share = 1) => (stored() * share) / ROBOT.weight;

/** Build: the learner's own power, in W, from kg, m and s. */
export const own = (mass, high, seconds) => (mass * G * high) / seconds;

/** 14.7, 5 or 0.05: two digits after the point, or as many as are asked for. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: what it takes to lift a box. */
export function judgeLift(value) {
  const { mass, high } = LIFTED;
  if (near(value, mass * G * high, 1.3)) return "right";
  if (near(value, mass * high, 0.05)) return "kilos";
  if (near(value, mass * G, 0.7)) return "force";
  return "wrong";
}

/** Practice 2: what the battery gives. */
export function judgePower(value) {
  const { pull, speed, share } = DRAWN;
  const wheels = pull * speed;
  if (near(value, wheels / share, 0.05)) return "right";
  if (near(value, wheels, 0.05)) return "wheels";
  if (near(value, wheels * share, 0.05)) return "less";
  if (near(value, pull / speed, 0.05)) return "divided";
  return "wrong";
}

/** Build: the watts that the learner worked out. */
export function judgeOwn(value, mass, high, seconds) {
  const goal = own(mass, high, seconds);
  if (near(value, goal, Math.max(0.3, goal * 0.03))) return "right";
  if (near(value, goal / G, Math.max(0.05, (goal / G) * 0.03))) return "kilos";
  if (near(value, goal * seconds, goal * seconds * 0.03)) return "work";
  return "wrong";
}

/** Build: the power on the slow way up, compared with the quick one. */
export function judgeSlow(value, quick) {
  if (value <= 0) return "wrong";
  return value < quick * 0.85 ? "right" : "same";
}
