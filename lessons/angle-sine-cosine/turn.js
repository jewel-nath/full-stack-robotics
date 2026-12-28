// The numbers of this lesson: where the end of an arm is, and which angle leads to a place. All of them are computed, none is measured.

export const ARM = 40; // cm, the arm of most screens
export const PARTS = [25, 20]; // cm, the two parts of the arm on the last screen of Learn
export const LINE = 20; // cm, what is drawn on paper in Build
export const DOT = [15, 10]; // cm along and up: the dot of the last experiment
export const LOAD = 0.5; // kg, in the last question of Practice: the same as in the lesson on torque

export const radians = (degrees) => (degrees * Math.PI) / 180;
export const degrees = (angle) => (angle * 180) / Math.PI;
export const RADIAN = degrees(1); // 57.3°

/** How far along the floor and how high the end of an arm is. */
export const along = (long, angle) => long * Math.cos(radians(angle));
export const high = (long, angle) => long * Math.sin(radians(angle));

/** The angle that leads to a place, from −180° to 180°. */
export const towards = (x, y) => degrees(Math.atan2(y, x));

/** What atan makes of the same place: it knows only the slope, so what lies behind seems to lie in front. */
export const bySlope = (x, y) => (x || y ? degrees(Math.atan(y / x)) : 0);

/** What a program gets that hands degrees to a function that wants radians. */
export const mistaken = (long, angle) => long * Math.sin(angle);
/** Where an arm would stand that has turned by so many radians: whole turns, and the degrees that are left. */
export const turned = (angle) => ({ whole: Math.floor(angle / (2 * Math.PI)), rest: degrees(angle % (2 * Math.PI)) });

/** 34.6, 20 or −0.5: one digit after the point at most, two for the shadows of an arm of 1 m, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");

const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 2: an arm of 30 cm at 30°. How high? */
export function judgeHigh(value) {
  if (near(value, high(30, 30), 0.05)) return "right";
  if (near(value, along(30, 30), 0.3)) return "along";
  if (near(value, 0.5, 0.01)) return "bare";
  if (near(value, mistaken(30, 30), 0.4)) return "radians";
  return "wrong";
}

/** Practice 4: a load at the end of an arm of 40 cm that is raised by 60°. How many kg·cm? */
export function judgeTorque(value) {
  if (near(value, LOAD * along(ARM, 60), 0.05)) return "right";
  if (near(value, LOAD * ARM, 0.05)) return "level";
  if (near(value, LOAD * high(ARM, 60), 0.2)) return "sine";
  if (near(value, along(ARM, 60), 0.05)) return "place";
  return "wrong";
}

/** Build: how high the end of the line is at 30°, and how far along at 60°. Both are 10 cm, and a hand draws to within half a centimetre. */
export function judgeDrawn(value) {
  if (near(value, LINE / 2, 0.6)) return "right";
  if (near(value, along(LINE, 30), 0.8)) return "other";
  if (near(value, LINE, 0.5)) return "line";
  if (near(value, LINE * 5, 6)) return "millimetres";
  return "off";
}

/** Build: the angle of the dot, out of the calculator. */
export function judgeAngle(value) {
  const goal = towards(...DOT);
  if (near(value, goal, 0.75)) return "right";
  if (near(value, radians(goal), 0.012)) return "radians";
  if (near(value, 90 - goal, 0.75)) return "swapped";
  if (near(value, DOT[1] / DOT[0], 0.01)) return "slope";
  return "wrong";
}
