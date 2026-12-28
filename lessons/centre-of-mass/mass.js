// The numbers of this lesson: where the centre of mass of a robot lies, and when the robot falls over. All of them are computed from assumed masses, none is measured.

export const FRAME = { mass: 1, high: 8 }; // kg, and cm above the floor: the body of the robot with its motors. Assumed
export const BATTERY = 1; // kg. Assumed
export const HALF = 10; // cm from the middle of the robot to its front wheels, and to its rear ones
export const WEIGHT = 20; // N: the whole robot, about 2 kg
export const [LOW, MIDDLE, HIGH] = [12, 24, 36]; // cm: the battery at the bottom, half way up and at the top
export const ROD = 20; // cm between the two things on the rod
export const REACHER = 4; // kg: the robot with the arm, without what it holds. Assumed
export const [RAMP, GENTLE] = [10, 8]; // degrees: the slope of the last screen of Learn, and how far the string swings when the robot brakes gently there
export const WHEELS = { four: [[-10, -9], [10, -9], [10, 9], [-10, 9]], three: [[-10, -9], [10, 0], [-10, 9]] }; // cm forwards and to the right of the middle
export const PARTS = { frame: [3, 6], battery: [1, 30] }; // kg and cm: Practice 2
export const LEANS = { far: 9, high: 12 }; // cm: Practice 3
export const BRAKE = 12; // N with which the floor holds back the robot of Practice 1

const degrees = (radians) => (radians * 180) / Math.PI;
const radians = (angle) => (angle * Math.PI) / 180;

/** The place where all of it is together: [mass, place] of each part. */
export function average(parts) {
  const all = parts.reduce((sum, [mass]) => sum + mass, 0);
  return parts.reduce((sum, [mass, place]) => sum + mass * place, 0) / all;
}

/** The centre of mass of the robot whose battery sits so many cm in front of the middle and so many above the floor. */
export const centreOf = (along, up) => ({ x: average([[FRAME.mass, 0], [BATTERY, along]]), high: average([[FRAME.mass, FRAME.high], [BATTERY, up]]) });

/** The tilt at which something falls whose centre of mass is so far from the wheel and so high. */
export const tips = (far, high) => degrees(Math.atan2(far, high));

/** How far the centre of mass is behind the front wheels, on the level, when the robot is tilted over them. Beyond them it is less than 0. */
export const behind = (tilt, far, high) => far * Math.cos(radians(tilt)) - high * Math.sin(radians(tilt));

/** The nearest edge of the band round the wheels: how far it is from the centre of mass, and the place on it. */
export function nearest([x, y], wheels) {
  const edges = wheels.map(([ax, ay], n) => {
    const [bx, by] = wheels[(n + 1) % wheels.length];
    const share = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
    const at = [ax + share * (bx - ax), ay + share * (by - ay)];
    return { at, far: Math.hypot(x - at[0], y - at[1]) };
  });
  return edges.reduce((best, one) => (one.far < best.far - 1e-9 ? one : best));
}

/** Where the centre of mass goes when the arm holds something so far in front of the robot's middle. */
export const reached = (load, reach) => average([[REACHER, 0], [load, reach]]);

/** A robot that brakes: so many degrees its string swings forwards, and whether that is past its front wheels. */
export function braked(newtons, high, far = HALF) {
  const swing = degrees(Math.atan2(newtons, WEIGHT));
  return { swing, falls: swing > tips(far, high) };
}

/** The centre of a flat shape that is equally thick everywhere: [x, y] of its corners, one after the other. */
export function middleOf(corners) {
  let [area, x, y] = [0, 0, 0];
  corners.forEach(([ax, ay], n) => {
    const [bx, by] = corners[(n + 1) % corners.length];
    const cross = ax * by - bx * ay;
    area += cross / 2;
    x += ((ax + bx) * cross) / 6;
    y += ((ay + by) * cross) / 6;
  });
  return [x / area, y / area];
}

/** 14.7, 5 or −3: one digit after the point at most, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: how high the centre of mass of two parts is. */
export function judgeHeight(value) {
  const { frame: [heavy, low], battery: [light, high] } = PARTS;
  if (near(value, average(Object.values(PARTS)), 0.05)) return "right";
  if (near(value, (low + high) / 2, 0.05)) return "plain";
  if (near(value, heavy * low + light * high, 0.05)) return "whole";
  return "wrong";
}

/** Practice 3: at which slope it falls. */
export function judgeTilt(value) {
  const { far, high } = LEANS;
  if (near(value, tips(far, high), 0.9)) return "right";
  if (near(value, tips(high, far), 0.9)) return "turned";
  if (near(value, far / high, 0.01)) return "ratio";
  if (near(value, Math.atan2(far, high), 0.02)) return "radians";
  return "wrong";
}

/** Build: how many mm the centre of mass went towards the coin. */
export const judgeCoin = (value) => (value < 1 ? "none" : value <= 60 ? "right" : "much");
