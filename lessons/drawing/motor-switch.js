// The first board of the course: a motor switch of ten parts, 40 × 30 mm, with two layers. Every lesson on circuit boards takes this one. No drawing here: board.js and
// layers.js draw it, and motor-switch.test.js proves that each net is joined, that no two touch, and that a factory can make it.
//
// What it is for: a pin of 3.3 V switches one small yellow gear motor on and off, from four AA cells, 6 V. Such a motor takes 0.16 A when it runs free and 1.5 A when it is
// blocked: ../flyback-diode/ has the source. So V+, MOTOR− and the way from the MOSFET to ground are made for 1.5 A, and the other tracks for a few mA.
//
// How it is joined, and why:
//   V+       battery +, motor +, D1's cathode, C1, R3
//   GND      battery −, signal −, Q1's source, C1, R2. It is the pour on the underside
//   MOTOR−   motor −, Q1's drain, D1's anode, D2's cathode
//   SIGNAL   the plug, R1. It has to cross V+, so it goes below through two vias
//   GATE     R1, R2, Q1's gate
//   LED      R3, D2's anode
//   Q1  AO3400A. Its maker promises 48 mΩ at most with 2.5 V at the gate, so 3.3 V open it for sure: at 1.5 A it loses 0.07 V and gets 0.11 W. It bears 30 V, and ±12 V at its gate
//   D1  B340A, a Schottky of 3 A and 40 V. Its cathode, the end with the stripe, is at V+: it blocks while the motor runs, and takes the coil's current when Q1 opens
//   R1  100 Ω. The gate is a small capacitor. R1 holds the gulp that fills it at 33 mA, which a pin bears
//   R2  10 kΩ, from the gate to ground. It empties the gate when the signal's wire is loose or the brain still starts, so the motor stays off. It sits behind R1, and with it the gate still gets 3.27 V
//   R3  1 kΩ, D2 a red LED: (6 − 2) V ÷ 1 kΩ = 4 mA. It hangs beside the motor, so it shines when the motor has its volts
//   C1  10 µF, 25 V, ceramic: gives the first gulp when Q1 closes, near the place where it is needed
//   J1, J2 screw terminals for the battery and the motor. J3 is a plug of JST's PH series on the surface, which goes in only one way round

import { flatPad, legs, ring, track } from "./copper.js";
import { frame } from "./printed.js";

export const SIZE = { wide: 40, high: 30, thick: 1.6 }; // mm
export const NETS = ["V+", "GND", "MOTOR-", "SIGNAL", "GATE", "LED"];
export const AMPS = 1.5; // the most that flows, through a blocked motor
export const GAP = 0.3; // mm between the pour and all else
export const SPOKE = { wide: 0.5, gap: 0.5 }; // mm: what joins the pour to the battery's − leg, and how far the pour stays away from it between two of them
export const VIA = { wide: 0.7, hole: 0.3 };
export const LEG = { wide: 2.6, hole: 1.3 }; // of a screw terminal

// Pads by KiCad's own footprints, version 10: [its number, where from the middle of the part, how large]
const chip = (long, wide, high) => [[1, [-long, 0], [wide, high]], [2, [long, 0], [wide, high]]];
const PRINTS = {
  R_0805: { pads: chip(0.9125, 1.025, 1.4), body: [-1, -0.62, 1, 0.62] },
  LED_0805: { pads: chip(0.9375, 0.975, 1.4), body: [-1, -0.62, 1, 0.62] },
  C_1206: { pads: chip(1.475, 1.15, 1.8), body: [-1.6, -0.8, 1.6, 0.8] },
  D_SMA: { pads: chip(2, 2.5, 1.8), body: [-2.15, -1.3, 2.15, 1.3] },
  SOT_23: { pads: [[1, [-0.9375, -0.95], [1.475, 0.6]], [2, [-0.9375, 0.95], [1.475, 0.6]], [3, [0.9375, 0], [1.475, 0.6]]], body: [-0.65, -1.45, 0.65, 1.45] },
  JST_PH: { pads: [[1, [-1, -2.85], [1, 3.5]], [2, [1, -2.85], [1, 3.5]], ["hold", [-3.35, 2.9], [1.5, 3.4]], ["hold", [3.35, 2.9], [1.5, 3.4]]], body: [-3.95, -3.2, 3.95, 4.4] },
  TERMINAL: { legs: [[1, [0, 0]], [2, [5.08, 0]]], body: [-2.54, -5.2, 7.62, 4.6] },
};
/** The ten parts: where the middle of each stands, or the first leg of a terminal, how far it is turned clockwise, and the net of each of its pads. */
export const PARTS = [
  { name: "J1", kind: "TERMINAL", at: [5.4, 13], turn: 90, nets: { 1: "V+", 2: "GND" }, high: 10 },
  { name: "J2", kind: "TERMINAL", at: [34.6, 18.08], turn: 270, nets: { 1: "MOTOR-", 2: "V+" }, high: 10 },
  { name: "J3", kind: "JST_PH", at: [21, 5], turn: 180, nets: { 1: "GND", 2: "SIGNAL" }, high: 5.5 },
  { name: "Q1", kind: "SOT_23", at: [23, 20.06], turn: 0, nets: { 1: "GATE", 2: "GND", 3: "MOTOR-" }, high: 1.1 },
  { name: "D1", kind: "D_SMA", at: [27.7, 17], turn: 90, nets: { 1: "V+", 2: "MOTOR-" }, high: 2.3 },
  { name: "D2", kind: "LED_0805", at: [25.4, 17.1], turn: 270, nets: { 1: "MOTOR-", 2: "LED" }, high: 0.8 },
  { name: "R1", kind: "R_0805", at: [20, 18.2], turn: 90, nets: { 1: "SIGNAL", 2: "GATE" }, high: 0.5 },
  { name: "R2", kind: "R_0805", at: [20, 22.1], turn: 90, nets: { 1: "GATE", 2: "GND" }, high: 0.5 },
  { name: "R3", kind: "R_0805", at: [22.8, 16.2], turn: 0, nets: { 1: "V+", 2: "LED" }, high: 0.5 },
  { name: "C1", kind: "C_1206", at: [13, 16.1], turn: 90, nets: { 1: "V+", 2: "GND" }, high: 1.6 },
];

const pads = PARTS.flatMap(({ name, kind, at, turn, nets }) => {
  const print = PRINTS[kind];
  const own = (n, pad) => ({ ...pad, part: name, n });
  return [...(print.pads ?? []).map(([n, from, size]) => own(n, flatPad(nets[n] ?? null, at, turn, from, size))), ...(print.legs ?? []).map(([n, from]) => own(n, ring(nets[n], "pad", legs(at, from, turn), LEG.wide, LEG.hole)))];
});
/** The body of a part as [x, y, wide, high] in mm, seen from above. */
export function bodyOf({ kind, at, turn }) {
  const [x0, y0, x1, y1] = PRINTS[kind].body;
  const [[a, b], [c, d]] = [legs(at, [x0, y0], turn), legs(at, [x1, y1], turn)];
  return [Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)];
}

export const DIVE = { x: 20, from: 10.5, to: 16 }; // where SIGNAL goes down in front of V+ and comes up behind it
const via = (net, x, y) => ring(net, "via", [x, y], VIA.wide, VIA.hole);
export const SHAPES = [
  ...pads,
  ...track("V+", "top", 2, [5.4, 13], [34.6, 13]), ...track("V+", "top", 1.6, [13, 13], [13, 14.6]), ...track("V+", "top", 0.5, [21.89, 13], [21.89, 16.2]),
  ...track("MOTOR-", "top", 1.6, [34.6, 18.08], [29.6, 18.08], [27.62, 20.06], [24.4, 20.06]), ...track("MOTOR-", "top", 0.5, [25.4, 18.04], [25.4, 20.06]),
  ...track("SIGNAL", "top", 0.3, [20, 7.85], [DIVE.x, DIVE.from]), via("SIGNAL", DIVE.x, DIVE.from), ...track("SIGNAL", "bottom", 0.3, [DIVE.x, DIVE.from], [DIVE.x, DIVE.to]), via("SIGNAL", DIVE.x, DIVE.to), ...track("SIGNAL", "top", 0.3, [DIVE.x, DIVE.to], [20, 17.29]),
  ...track("GATE", "top", 0.3, [20, 19.11], [22.06, 19.11]), ...track("GATE", "top", 0.3, [20, 19.11], [20, 21.19]),
  ...track("LED", "top", 0.3, [23.71, 16.16], [25.4, 16.16]),
  ...track("GND", "top", 0.5, [22, 7.85], [22, 10.5]), via("GND", 22, 10.5), ...track("GND", "top", 0.8, [13, 17.57], [13, 19.8]), via("GND", 13, 19.8), ...track("GND", "top", 0.5, [20, 23.01], [20, 24.8]), via("GND", 20, 24.8),
  ...track("GND", "top", 1.2, [22.06, 21.01], [22.06, 23.4]), ...track("GND", "top", 1, [22.06, 23.4], [23.9, 23.4]), ...[22.06, 23, 23.94].map((x) => via("GND", x, 23.4)), // three, for the motor's whole current goes down here
];
export const SCREWS = [[3.2, 3.2], [36.8, 3.2], [3.2, 26.8], [36.8, 26.8]].map((middle) => ({ points: [middle], r: 1.6 })); // four holes for M3, without copper
export const BATTERY_MINUS = [5.4, 18.08];
/** The pour on the underside: all of the board but a rim, with a gap round what is not GND, and four spokes to the battery's − leg. */
export const POUR = {
  net: "GND", side: "bottom", rim: 0.5,
  gaps: [
    { points: [[DIVE.x, DIVE.from], [DIVE.x, DIVE.to]], r: VIA.wide / 2 + GAP },
    ...pads.filter((one) => one.hole && one.net !== "GND").map(({ points, r }) => ({ points, r: r + GAP })),
    ...SCREWS.map(({ points, r }) => ({ points, r: r + 0.5 })),
  ],
  spokes: { at: BATTERY_MINUS, from: LEG.wide / 2, to: LEG.wide / 2 + SPOKE.gap, wide: SPOKE.wide },
};
/** What is printed on its top: words with their middle and the height of a letter in mm, and frames of parts. Below stands only its name, seen from above and so in a mirror. */
export const PRINTED = [
  ["BATTERY", 6.2, 8.6, 1.3], ["+", 11.8, 11, 1.3], ["-", 11.8, 20.9, 1.3], ["MOTOR", 34.4, 8.6, 1.3], ["SIGNAL", 12.6, 5, 1.3], ["Q1", 23, 25.4, 1.2], ["D1", 27.9, 22.4, 1.2], ["D2", 25.3, 14.85, 1],
  ["R1", 17.8, 18.2, 1.2], ["R2", 17.8, 22.1, 1.2], ["R3", 22.9, 17.8, 1], ["C1", 15.4, 16.1, 1.2],
];
export const BELOW = [["MOTOR SWITCH 1", 20, 27.6, 1.3]];
/** Lines round the parts, none of them on a pad: solder does not stick to ink. The short bars stand at the cathodes of D1 and D2. */
export const FRAMES = [
  ...PARTS.filter(({ kind }) => kind === "TERMINAL").map((one) => frame(bodyOf(one))),
  [[17, 4.3], [17, 8.3], [19.1, 8.3]], [[22.9, 8.3], [25, 8.3], [25, 4.3]], // J3
  [[26.8, 13.5], [28.6, 13.5]], [[24.7, 18.78], [26.1, 18.78]],
];
export const DESIGN = { size: SIZE, shapes: SHAPES, screws: SCREWS, pour: POUR, printed: PRINTED, below: BELOW, frames: FRAMES, parts: PARTS.map((one) => ({ ...one, body: bodyOf(one) })) };
