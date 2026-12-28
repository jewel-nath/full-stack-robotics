// The numbers of this lesson: a matrix as a list of its columns, [[a, c], [b, d]], and what it does to a point. All of them are computed, none is measured.

import { radians, show } from "../angle-sine-cosine/turn.js";

export { show } from "../angle-sine-cosine/turn.js";

export const SAME = [[1, 0], [0, 1]];
export const WIDE = [[2, 0], [0, 1]];
export const DOUBLE = [[2, 0], [0, 2]];
export const QUARTER = [[0, 1], [-1, 0]];
export const KINDS = { wide: WIDE, flip: [[-1, 0], [0, 1]], lean: [[1, 0], [1, 1]], flat: [[1, 0], [0, 0]] };
export const SLANT = [[1, 0.5], [-1, 1]]; // for the point that is worked out step by step
export const POINT = [2, 1];

/** Turning by so many degrees: the first column is one step ahead of a robot that has turned so far, the second one step to its left. */
export const turning = (angle) => {
  const [c, s] = [Math.cos(radians(angle)), Math.sin(radians(angle))];
  return [[c, s], [-s, c]];
};

/** So many of the first column and so many of the second, and then the move, if there is one. */
export const applied = ([first, second, move = [0, 0]], [x, y]) => [first[0] * x + second[0] * y + move[0], first[1] * x + second[1] * y + move[1]];

/** Two into one: `last` after `first`. Each column of the first one goes through the last one. */
export const after = (last, first) => {
  const still = [last[0], last[1]];
  const both = [applied(still, first[0]), applied(still, first[1])];
  return last[2] || first[2] ? [...both, applied(last, first[2] ?? [0, 0])] : both;
};

/** What undoes a turn with a move: the turn back, and the move turned back with a minus. */
export const back = ([first, second, move = [0, 0]]) => {
  const turned = [[first[0], second[0]], [first[1], second[1]]];
  return [...turned, applied(turned, move).map((one) => -one || 0)];
};

/** The rows of a matrix as they are written. With a move it has the third row 0 0 1. */
export const rows = ([first, second, move], digits = 2) => [0, 1].map((n) => [first[n], second[n], ...(move ? [move[n]] : [])].map((one) => show(one, digits))).concat(move ? [["0", "0", "1"]] : []);

export const ROBOT = [...turning(90), [3, 1]]; // Practice: a robot at (3, 1) that looks up
export const SEEN = [2, 1];
export const EYE = [...SAME, [0.5, 0]]; // the camera, 0.5 m ahead of the middle of the robot
export const PLACED = [...turning(30), [1, 1]]; // the robot in the room, as in the lesson before
export const SPOTTED = [1.5, 0.5]; // what the camera sees
export const HAND = [[0, 0, -1], [0, 1, 0], [1, 0, 0], [0.3, 0.1, 0.4]]; // the hand of an arm: its x points down, its z ahead; m

export const PAPER = [[0.8, 0.6], [-0.6, 0.8]]; // Build: a turn by 36.9° with numbers that one can do in one's head
export const LETTER = [[0, 0], [0, 5], [3, 5], [0, 2.5], [2, 2.5]]; // cm: the corners of the F

const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= off;

/** Practice 1: x of the point (2, 1) under the matrix 3 1 / 0 2. */
export function judgeRow(value) {
  if (near(value, 7)) return "right";
  if (near(value, 2)) return "second";
  if (near(value, 6)) return "half";
  if (near(value, 5)) return "crossed";
  return "wrong";
}

/** Practice 4: x in the room of a ball 2 m ahead and 1 m to the left. */
export function judgePlace(value) {
  if (near(value, 2)) return "right";
  if (near(value, -1)) return "still";
  if (near(value, 3)) return "other";
  if (near(value, 4)) return "sign";
  return "wrong";
}

/** Build: x of the tip of the F, the point (3, 5), after the turn. */
export function judgeTip(value) {
  if (near(value, -0.6)) return "right";
  if (near(value, 0.6)) return "minus";
  if (near(value, 5.8)) return "other";
  if (near(value, 5.4)) return "sign";
  return "wrong";
}
