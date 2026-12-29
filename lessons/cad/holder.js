// The numbers of this lesson: a holder for the yellow gear motor, and what goes wrong when one of them changes. All in mm, measured from the middle of the shaft.
// The motor: Adafruit 3777, from its maker's drawing. OTHER is the same kind of motor from SunFounder's drawing: 31.1 − 11.0 = 20.1.
// The holder is our own design, so its sizes are assumed. Head, nut and hole of an M3: ../screws-and-inserts/screws.js.

import { HEAD, HOLE, NUT } from "../screws-and-inserts/screws.js";

export const MOTOR = { gap: 17.6, back: 19.85, hole: 3, shaft: 5.4, out: 8.7, bump: 4, bumpBack: 11.25, wide: 22.44, deep: 18.6 };
export const OTHER = { gap: 17.5, back: 20.1 };
export const BODY = { front: 11.6, box: 37, long: 50.6 }; // of the motor, measured in the picture of the drawing: how far its box goes to the front, how long the box is, and all behind the shaft

export const THICK = 3;
export const EDGE = 6; // from the middle of a screw hole to the edge of the plate
export const WIDE = 36;
export const FOOT = 16; // how far the foot goes under the motor
export const ROUND = 3; // of the rounded inner corner
export const HOLES = { screw: HOLE, shaft: 8, bump: 5 };
export const FLOOR = { x: [-19, 3], z: -9 }; // the two screws that hold the foot, and how far under the motor they sit
export const AIR = 1; // between the motor and the heads of these screws
export const TYPED = 18; // the height that somebody typed in as a number
const HALF = 11.2; // half the motor, as the formula has it
export const LIFT = HEAD.high + HALF + AIR;
export const SCREW = 25; // long

/** How high the shaft stands above the floor of the robot, as a formula. */
export const height = (thick) => thick + LIFT;
export const LEFT = -(MOTOR.back + EDGE);
export const RIGHT = LEFT + WIDE;
export const TOP = MOTOR.gap / 2 + EDGE;
/** How high the whole plate is. */
export const tall = (thick = THICK) => TOP + height(thick);

/** The holes of the plate: where, how wide, and which hole or part of the motor belongs there. */
export const holes = ({ gap, back, bumpBack } = MOTOR) => [
  { name: "upper", x: -back, y: gap / 2, wide: HOLES.screw }, { name: "lower", x: -back, y: -gap / 2, wide: HOLES.screw },
  { name: "bump", x: -bumpBack, y: 0, wide: HOLES.bump }, { name: "shaft", x: 0, y: 0, wide: HOLES.shaft },
];
/** How far the holes have left the motor when they are measured from the plate's left edge, and that edge goes `wider` to the left. */
export const leaves = (wide) => wide - WIDE;

/** Air between the motor and the heads of the foot's screws. Less than 0: they are in the same place. */
export const air = (thick, up = height(thick)) => up - thick - HEAD.high - MOTOR.wide / 2;
/** From under the head of a motor screw to the end of its nut. */
export const stack = (thick = THICK) => thick + MOTOR.deep + NUT.high;
/** What is left of a hole that is `deep` mm deep in a thicker plate. */
export const closed = (thick, deep = THICK) => Math.max(0, thick - deep);
/** How far a circle with so many straight sides is off a true one, in mm. */
export const flat = (sides, wide = HOLES.shaft) => (wide / 2) * (1 - Math.cos(Math.PI / sides));

// ---- the sketch of the plate: four corners, from the lower left one on, and what can be said about them ----

export const LOOSE = [2, -1.5, 33, 2.5, 38.5, 30, -2.5, 34.5]; // somebody has drawn it by hand
export const SAID = {
  level: [{ name: "bottom", kind: "level", a: 0, b: 1 }, { name: "top", kind: "level", a: 3, b: 2 }],
  upright: [{ name: "left", kind: "upright", a: 0, b: 3 }, { name: "right", kind: "upright", a: 1, b: 2 }],
  corner: [{ name: "corner", kind: "pinned", a: 0, x: 0, y: 0 }],
  width: [{ name: "width", kind: "across", a: 0, b: 1, mm: WIDE }],
  height: [{ name: "height", kind: "up", a: 0, b: 3, mm: 33 }],
};
export const again = (mm) => ({ name: "again", kind: "across", a: 3, b: 2, mm }); // the top gets a width of its own
export const said = (...names) => names.flatMap((name) => SAID[name]);
export const ALL = said(...Object.keys(SAID));

// ---- the wrong edge: the corners of the L seen from its side, z to the right and y up ----

const SLANT = { long: 5, deep: 2 }; // mm: what is cut off the end of the foot

/** The corners of the L, one after the other. With a `bevel` the foot's upper end is cut off at a slant, which makes two corners of one. */
export function profile({ thick = THICK, up = height(THICK), bevel = false } = {}) {
  const end = bevel ? [[-FOOT, thick - up - SLANT.deep], [-FOOT + SLANT.long, thick - up]] : [[-FOOT, thick - up]];
  return [[thick, -up], [-FOOT, -up], ...end, [0, thick - up], [0, TOP], [thick, TOP]];
}
/** The number of the inner corner in such a list, counted from 1. */
export const inner = (corners) => corners.findIndex(([z, y]) => z === 0 && y < 0) + 1;

/** 0.78, 24 or −0.2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off = 0.05) => Math.abs(value - goal) <= off;

/** Practice 1: six corners, three level sides and three upright ones. */
export function judgeFree(value) {
  if (near(value, 6)) return "right";
  if (near(value, 12)) return "none";
  if (near(value, 0)) return "all";
  if (near(value, 9)) return "half";
  if (near(value, 4)) return "pinned";
  if (near(value, 2) || near(value, 18)) return "corners";
  return "wrong";
}
/** Practice 3: how long the screw has to be for a plate of 5 mm. */
export function judgeScrew(value) {
  if (near(value, stack(5))) return "right";
  if (near(value, stack(THICK))) return "old";
  if (near(value, 5 + MOTOR.deep)) return "nut";
  if (near(value, stack(5) + HEAD.high)) return "head";
  if (near(value, 30) || near(value, 25)) return "shop";
  return "wrong";
}
/** Build: the distance of the two holes, as somebody measured it. */
export function judgeGap(value) {
  if (value >= 17 && value <= 18.2) return "right";
  if (value >= 1.7 && value <= 1.82) return "cm";
  if (value > 18.2 && value <= 21.5) return "outer";
  if (value >= 13.5 && value < 17) return "inner";
  return "wrong";
}
/** Build: what the rectangle tool leaves free. */
export function judgeTool(value) {
  if (near(value, 4)) return "right";
  if (near(value, 8)) return "none";
  if (near(value, 2)) return "sizes";
  if (near(value, 0)) return "all";
  return "wrong";
}
/** Build: how far each hole goes when their distance grows by 2 mm. */
export function judgeMove(value) {
  if (near(value, 1)) return "right";
  if (near(value, 2)) return "both";
  return "wrong";
}
