// The numbers of this lesson: how far a screw goes, how hard it pulls, what that pull holds, and how it is lost.
// Bolts: ISO 898-1, class 8.8. K = 0.2 is the usual value for dry steel (NASA RP-1228). What was shaken: W. Eccles, thesis 2010, M8 nuts, read from his graphs by eye.
// Threads in plastic: CNC Kitchen, M3 in printed PETG, three tries each for the straight pull. The µ of the plates and of card, and how far the parts settle, are assumed.

import { BOLT, MADE } from "../stress-and-strain/stress.js";

export const M3 = { thick: 3, pitch: 0.5, middle: 2.675, area: BOLT.area }; // mm and mm²; `middle` is halfway up its thread
export const HEAD = { wide: 5.5, high: 3 }; // mm: a cap head of M3
export const HOLE = 3.4; // mm, that M3 goes through freely
export const NUT = { wide: 5.5, high: 2.4 }; // mm
export const JOINT = { pull: 1000, long: 20, mu: 0.2 }; // N and mm: the joint of this lesson
export const KEY = { arm: 50, newtons: 12 }; // mm and N: the hand on a hex key
export const K = 0.2;
export const RUBS = { dry: 0.14, oil: 0.1 }; // µ in the thread and under the head; 0.14 is the one that gives K = 0.2
export const SETTLES = 0.005; // mm
export const WASHER = 7; // mm wide
export const TESTED = { cut: { out: 118, turn: 1 }, insert: { out: 119, turn: 3 }, side: { out: 86, turn: 2 }, below: { out: 166, turn: 2 } }; // kg and N·m
export const LEFT = { // what is left of the pull after so many shakes, as a share of it
  plain: [[0, 1], [50, 0.62], [100, 0.32], [150, 0.15], [200, 0.09], [300, 0.03], [450, 0], [1000, 0]],
  spring: [[0, 1], [50, 0.4], [100, 0.14], [150, 0.06], [250, 0.01], [350, 0], [1000, 0]],
  nylon: [[0, 1], [50, 0.42], [100, 0.21], [200, 0.09], [400, 0.06], [1000, 0.05]],
  lock: [[0, 1], [60, 0.97], [1000, 0.95]], // another machine: Pearce 1973, 80 s, which is as long as 1000 of the shakes above
  more: [[0, 1], [1000, 1]],
};
export const M4 = { thick: 4, pitch: 0.7, turns: 10, torque: 1.2 }; // Practice 1 and 2
export const CARD = 0.3; // µ of card on card and on steel
const G = 9.81; // N for 1 kg

/** How far it goes, in mm. */
export const goes = (turns, pitch = M3.pitch) => turns * pitch;
/** How steep the slope of a thread is, in degrees. */
export const steep = ({ pitch, middle } = M3) => (Math.atan(pitch / (Math.PI * middle)) * 180) / Math.PI;
/** By how much a steel bolt gets longer, in mm. */
export const stretched = (newtons, long, area = M3.area) => (newtons * long) / (area * MADE.steel.stiff);
/** The side load that pressed plates hold. */
export const holds = (pull, mu = JOINT.mu) => pull * mu;
/** N·m from a push in N on a key of `arm` mm. */
export const torque = (newtons, arm = KEY.arm) => (newtons * arm) / 1000;
/** The pull in N from a torque in N·m on a bolt `thick` mm thick. */
export const pullOf = (turning, k = K, thick = M3.thick) => turning / (k * (thick / 1000));
/** The pull if nothing rubbed: one turn of the hand's work goes into one pitch. */
export const frictionless = (turning, pitch = M3.pitch) => (turning * 2 * Math.PI) / (pitch / 1000);

/** Where the hand's work goes: under the head, in the thread, and into the pull. And the K that comes out of it. */
export function shares(mu) {
  const slope = M3.pitch / (2 * Math.PI);
  const thread = (mu * M3.middle) / 2 / Math.cos(Math.PI / 6);
  const head = (mu * (HEAD.wide + HOLE)) / 4;
  const all = slope + thread + head;
  return { head: head / all, thread: thread / all, pull: slope / all, k: all / M3.thick };
}

/** What is left of the pull when the parts give way by so many mm. */
export const left = (long, pull = JOINT.pull, gives = SETTLES) => Math.max(0, pull * (1 - gives / stretched(pull, long)));
/** MPa under a head or a washer. */
export const presses = (newtons, wide = HEAD.wide) => newtons / ((Math.PI / 4) * (wide ** 2 - HOLE ** 2));
/** What a line of LEFT says after so many shakes. */
export function after(points, shakes) {
  const n = Math.max(1, points.findIndex(([at]) => at >= shakes));
  const [[a, from], [b, to]] = [points[n - 1], points[n]];
  return from + ((shakes - a) / (b - a)) * (to - from);
}
/** Build: the pull of the bolt when a strip of card between two faces slips under so many grams. */
export const pullFrom = (grams, mu = CARD) => ((grams / 1000) * G) / (2 * mu);

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** To the next ten, as no such pull is known better. */
export const tens = (value) => String(Math.round(value / 10) * 10);
const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: ten turns of an M4. */
export function judgeWay(value) {
  if (near(value, 7, 0.05)) return "right";
  if (near(value, 0.7, 0.01) || near(value, 0.07, 0.001)) return "one";
  if (near(value, 14.3, 0.2)) return "divided";
  if (near(value, 5, 0.05)) return "three";
  return "wrong";
}
/** Practice 2: 1.2 N·m on an M4. */
export function judgePull(value) {
  if (near(value, 1500, 5)) return "right";
  if (near(value, 1.5, 0.01)) return "metres";
  if (near(value, 300, 2)) return "friction";
  if (near(value, 2000, 5)) return "three";
  return "wrong";
}
/** Build: how far the nut went in ten turns. */
export function judgeNut(value) {
  if (near(value, 10, 1)) return "right";
  if (near(value, 1, 0.3)) return "one";
  if (near(value, 8, 0.99)) return "five";
  if (near(value, 12.5, 1.4)) return "eight";
  return "wrong";
}
