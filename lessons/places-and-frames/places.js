// The numbers of this lesson: one place in two frames, and the way from one to the other. All of them are computed, none is measured.

import { along, high, towards } from "../angle-sine-cosine/turn.js";

export { along, high, show, towards } from "../angle-sine-cosine/turn.js";

export const BALL = [4, 3]; // m, in the room
export const TURNER = { x: 2, y: 1.5 }; // where the robot turns on the spot
export const SEEN = [2, 1]; // m ahead and to the left: what the robot sees on several screens
export const QUARTER = { x: 2, y: 1, looks: 90 };
export const SLANTED = { x: 1, y: 1 };
export const CHARGER = [4, 3];
export const COMING = { x: 1, y: 1 };
export const CAMERA = 0.5; // m ahead of the middle of a robot of 1 m
export const SPOTTED = [1.5, 0.5]; // m from the camera
export const CARRIER = { x: 1, y: 1, looks: 30 };
export const LONG = { from: 170, to: -170 }; // degrees: where it looks, and where the charger lies
export const ASKED = { from: 350, to: 10 };
export const P1 = { x: 3, y: 1, looks: 90, seen: [2, 0.5] };
export const P2 = { x: 1, y: 1, looks: 30, seen: [2, 0] };
export const PAPER = { x: 10, y: 8, looks: 30, ball: [6, 4], charger: [16, 4] }; // cm, in Build

/** Where a thing is in the room that lies so many m ahead of the robot and to its left. */
export const toRoom = ({ x, y, looks }, [ahead, left]) => [x + along(ahead, looks) - high(left, looks), y + high(ahead, looks) + along(left, looks)];

/** And the way back: how far ahead and to the left of the robot a place in the room is. */
export function toRobot({ x, y, looks }, [px, py]) {
  const [dx, dy] = [px - x, py - y];
  return [along(dx, looks) + high(dy, looks), along(dy, looks) - high(dx, looks)];
}

/** The same turn without a whole round too many: from −180° to 180°. */
export const shorter = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180;

/** How far to turn and to drive to a place in the room. */
export function goTo({ x, y, looks }, [px, py]) {
  const lies = towards(px - x, py - y);
  return { lies, turn: shorter(lies - looks), far: Math.hypot(px - x, py - y) };
}

/** How far beside the thing one looks when the angle is wrong, in m. */
export const misses = (far, off) => high(far, off);

const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= off;

/** Practice 1: x in the room, for a robot that has turned by 90°. */
export function judgeQuarter(value) {
  if (near(value, 2.5)) return "right";
  if (near(value, 5)) return "added";
  if (near(value, 3.5)) return "sign";
  if (near(value, 3)) return "other";
  return "wrong";
}

/** Practice 2: y in the room, for a robot that has turned by 30°. */
export function judgeSlanted(value) {
  if (near(value, 2)) return "right";
  if (near(value, 2.73)) return "cosine";
  if (near(value, 1)) return "start";
  if (near(value, 3)) return "added";
  return "wrong";
}

/** Practice 4: from 350° to 10°. */
export function judgeTurn(value) {
  if (near(value, 20)) return "right";
  if (near(Math.abs(value), 340)) return "long";
  if (near(value, -20)) return "sign";
  if (near(value, 360)) return "sum";
  return "wrong";
}

/** Build: x of the ball on the paper, in cm. A hand draws to within half a centimetre. */
export function judgePaper(value) {
  const [x, y] = toRoom(PAPER, PAPER.ball);
  if (near(value, x, 0.6)) return "right";
  if (near(value, y, 0.5)) return "other";
  if (near(value, PAPER.x + PAPER.ball[0], 0.4)) return "added";
  if (near(value, x * 10, 6)) return "millimetres";
  return "off";
}
