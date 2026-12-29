// The numbers of this lesson: what four distance sensors say in a room that is only computed. How far each one sees, how wide and how often is its maker's figure.
// How sound and light come back is a simple model of ours: nothing here is measured.

import { ahead, box, fan, foot, near0, ray, towards } from "../drawing/rays.js";

export const SONAR = { cone: 15, near: 0.02, most: 4, wait: 60 }; // HC-SR04, its sheet: degrees, m, m, ms from call to call
export const LASER = { cone: 25, most: 1.2, dark: 0.7, day: 0.6, darkDay: 0.4 }; // VL53L0X, ST DS11555 rev. 6, table 12, at least: white 88% and grey 17%, indoors and at 5,000 lux
export const SHARP = { near: 10, most: 80 }; // GP2Y0A21YK0F, Sharp E4-A00201EN: cm, cm
export const LIDAR = { dots: 5000, turns: 10, near: 0.05, most: 12, dark: 6, sun: 40000 }; // RPLIDAR C1, Slamtec: a second, a second, m, m on white, m on black, lux
export const PRICES = { sonar: 3.95, laser: 19.95, sharp: 12.95, lidar: 69 }; // USD on 2026-12-29: Adafruit, Pololu, Pololu, DFRobot

// ---- how wide a cone is, and how far two dots lie apart ----

export const ROUND = 57; // a full turn has 360°, and round a circle it is 6.28 times its radius: 360 ÷ 6.28 = 57.3
/** How wide so many degrees are at a distance, in the unit of that distance. */
export const wide = (far, degrees) => (far * degrees) / ROUND;
export const DOOR = 0.8; // m, assumed
export const LEG = 3; // cm, the leg of a chair, assumed
export const EACH = LIDAR.dots / LIDAR.turns; // dots in one turn
export const STEP = 360 / EACH; // degrees from dot to dot

// ---- what each of them says ----

const HEAD_ON = 1; // degrees: only so straight does glass throw light back to a lidar. Foster and others, ICRA 2013: "near perpendicular". The number is assumed
const MIRRORS = 3; // so often one ray may be thrown on

/** Where the light of one ray comes back from: it goes through glass, and a mirror throws it on. `far` is its whole way. */
export function light(things, place, degrees) {
  let [from, way, gone] = [place, degrees, 0];
  for (let n = 0; n <= MIRRORS; n++) {
    const hit = ray(things, from, way);
    if (!hit) return null;
    gone += hit.far;
    const clear = hit.what === "glass" && hit.slant > HEAD_ON;
    if (!clear && hit.what !== "mirror") return { far: gone, what: hit.what };
    from = hit.at;
    if (hit.what === "mirror") way = hit.thrown;
  }
  return null;
}

/**
 * An ultrasonic sensor, in m, or null for no echo. To sound a smooth thing is a mirror: it answers only where it is hit straight on, and that has to lie in the cone.
 * An edge throws a little back to all sides. Cloth swallows it.
 */
export function sonar(things, place, looks) {
  const places = things.filter(({ what }) => what !== "cloth").flatMap((one) => [foot(one, place), one.from, one.to]).filter(Boolean);
  const heard = places.map((to) => towards(place, to)).filter(({ far, degrees }) => {
    if (far > SONAR.most || Math.abs(near0(degrees - looks)) > SONAR.cone / 2) return false;
    return !(ray(things, place, degrees)?.far < far - 0.01); // nothing stands before it
  });
  return heard.length ? Math.max(SONAR.near, Math.min(...heard.map(({ far }) => far))) : null;
}

/** A small laser sensor, in m, or null: the mean of all that its cone sees, where a near thing counts more because more of its light comes back. */
export function laser(things, place, looks, day = false) {
  const most = (what) => (what === "black" ? (day ? LASER.darkDay : LASER.dark) : day ? LASER.day : LASER.most);
  const seen = fan(looks, LASER.cone, 51).map((way) => light(things, place, way)).filter((one) => one && one.far <= most(one.what));
  const weight = ({ far }) => 1 / far ** 2;
  return seen.length ? seen.reduce((sum, one) => sum + one.far * weight(one), 0) / seen.reduce((sum, one) => sum + weight(one), 0) : null;
}

/** The volts of the Sharp sensor, [cm, V], read from the lines of figure 2 in its maker's PDF, for grey paper. */
export const CURVE = [[0.15, 0.02], [1.5, 0.82], [2.55, 1.55], [3.14, 1.94], [3.9, 2.46], [4.49, 2.82], [4.79, 3.04], [4.87, 3.09], [5.96, 3.13], [6.93, 2.98], [7.99, 2.74], [10.07, 2.3], [15.21, 1.65], [20.11, 1.31], [25.13, 1.08], [30.18, 0.93], [40.16, 0.74], [50.14, 0.61], [60.13, 0.51], [70.11, 0.44], [80.03, 0.4]];
export function volts(cm) {
  const n = Math.max(1, CURVE.findIndex(([at]) => at >= cm));
  const [[c0, v0], [c1, v1]] = [CURVE[n - 1], CURVE[n]];
  return v0 + ((cm - c0) / (c1 - c0)) * (v1 - v0);
}
const TOP = CURVE.reduce((best, one) => (one[1] > best[1] ? one : best)); // where the line turns round
/** What a program believes in cm that reads the curve only on its far side, from the top on. */
export function believed(cm) {
  const v = Math.min(TOP[1], volts(cm));
  let [low, high] = [TOP[0], SHARP.most];
  for (let n = 0; n < 40; n++) volts((low + high) / 2) > v ? (low = (low + high) / 2) : (high = (low + high) / 2);
  return low;
}
/** The Sharp sensor in a room, in m, or null: one thin ray. */
export function sharp(things, place, looks) {
  const hit = light(things, place, looks);
  return !hit || hit.far * 100 > SHARP.most ? null : hit.far * 100 < TOP[0] ? believed(hit.far * 100) / 100 : hit.far;
}

/** One turn of the lidar: a dot for each direction, { degrees, far, what, at }, where `at` is where the program puts it. While it turns the robot may drive (m/s) and turn (°/s), and the program does not know. */
export function scan(things, place, looks, { drives = 0, turns = 0 } = {}) {
  return Array.from({ length: EACH }, (_, n) => {
    const time = n / LIDAR.dots;
    const now = ahead(place, looks + (turns * time) / 2, drives * time);
    const hit = light(things, now, looks + turns * time + n * STEP);
    if (!hit || hit.far > (hit.what === "black" ? LIDAR.dark : LIDAR.most)) return null;
    return { degrees: n * STEP, far: hit.far, what: hit.what, at: ahead(place, looks + n * STEP, hit.far) };
  });
}

/** The hall in which a scan bends: 8 × 5.4 m, the lidar in its middle, and at the wall ahead a post that is looked at first. */
export const HALL = { wide: 8, deep: 5.4, place: [4, 2.7] };
export const POST = box([7.8, 2.74], 0.12, 0.12, "black");
export const IN_HALL = [...box([0, 0], HALL.wide, HALL.deep), ...POST];
/** Where the program puts the post at the beginning of a scan and, when the robot turns against the clock, once more at its end. Without that: the first and the last dot. */
export function twice(all) {
  const post = (part) => part.filter((one) => one?.what === "black").map(({ at }) => at);
  const mean = (places) => [0, 1].map((n) => places.reduce((sum, one) => sum + one[n], 0) / places.length);
  const [first, last] = [post(all.slice(0, EACH / 2)), post(all.slice(EACH / 2))];
  return first.length && last.length ? [mean(first), mean(last)] : [all[0].at, all.at(-1).at];
}

// ---- when nothing comes back ----

export const UNKNOWN = -1; // in our program
/** The middle one of three. In our program "I do not know" is −1, so it counts as the smallest. */
export const middle = (three) => [...three].sort((a, b) => a - b)[1];

// ---- the way to a stop ----

export const CODE = 10; // ms that the program itself needs, assumed
export const BRAKE = 1; // m/s², assumed
export const NEEDS = 2; // so many near readings it takes until the middle of three is near
export const blindFor = (gap = SONAR.wait, code = CODE) => (NEEDS * gap + code) / 1000; // s
/** How far a robot goes until it stands: before it knows, and while it brakes. */
export function stops(speed, { blind = blindFor(), brake = BRAKE } = {}) {
  const time = speed / brake;
  const [knows, brakes] = [speed * blind, (speed / 2) * time];
  return { knows, time, brakes, all: knows + brakes };
}

// ---- which pair ----

/** What each of them can do, in this order: a glass door, a wall aslant, a curtain or a cushion, full sun, 5 cm away, all round. */
export const CAN = { sonar: [1, 0, 0, 1, 1, 0], laser: [0, 1, 1, 0, 1, 0], sharp: [0, 1, 1, 0, 0, 0], lidar: [0, 1, 1, 0, 1, 1] };
export const covered = (names) => CAN.sonar.map((_, n) => names.some((name) => CAN[name][n]));

// ---- what is asked in Practice and Build ----

export const OTHER = { dots: 3600, turns: 10, far: 6 }; // Practice 1: another lidar, invented
export const GAP = wide(OTHER.far * 100, 360 / (OTHER.dots / OTHER.turns)); // cm
export const HALT = { speed: 0.6, blind: 0.1, brake: 1.5 }; // Practice 4
export const TAPED = 50; // cm, Build 3
export const EIGHTH = 45; // degrees from one direction to the next, Build 5

const about = (value, goal, share = 0.04) => Math.abs(value - goal) <= Math.abs(goal) * share + 1e-9;

export function judgeGap(value) {
  if (about(value, GAP, 0.06)) return "right";
  if (about(value, GAP / 100, 0.06)) return "metres";
  if (about(value, 1, 0.02)) return "degrees";
  return "wrong";
}
export function judgeHalt(value) {
  const { knows, brakes, all } = stops(HALT.speed, HALT);
  if (about(value, all * 100)) return "right";
  if (about(value, all, 0.05)) return "metres";
  if (about(value, brakes * 100)) return "brakes";
  if (about(value, knows * 100)) return "knows";
  if (about(value, (knows + 2 * brakes) * 100)) return "full";
  return "wrong";
}
/** Build 5: x of the learner's own dot, `far` m away in this direction. */
export function judgeX(value, far, degrees) {
  const [x] = ahead([0, 0], degrees, far);
  const near = (goal) => Math.abs(value - goal) <= 0.03;
  if (near(x)) return "right";
  if (near(-x)) return "sign";
  return "wrong";
}

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
