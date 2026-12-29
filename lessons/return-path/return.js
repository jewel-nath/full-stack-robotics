// The numbers of this lesson. What is worked out by plane.js stands in returns.js.

import { BRIDGED, CURVED, FOILS, LIFTED, SLOTTED } from "./returns.js";
import { BOARD, GRID, SLOT } from "./cases.js";

const [slow, fast] = [CURVED[0], CURVED.at(-1)];
/** The two ways back below a U-shaped trace: straight across, and along under it. `milli` is their R in mΩ, `nano` the L of the loop in nH. */
export const WAYS = { straight: { milli: slow.milli, nano: slow.nano }, under: { milli: fast.milli, nano: fast.nano } };
/** mV that 1 A takes on a way when it swings so many thousand times a second: those of its R, and at most those of its L. */
export const costs = ({ milli, nano }, kilo) => ({ byR: milli, byL: 2 * Math.PI * kilo * 1e3 * nano * 1e-9 * 1e3 });
/** The way whose longer bar is the shorter one. */
export const cheaper = (kilo) => {
  const longest = (way) => Math.max(...Object.values(costs(WAYS[way], kilo)));
  return longest("straight") < longest("under") ? "straight" : "under";
};

export const EDGE = { amps: 1.5, seconds: 50e-9 }; // assumed: how fast a MOSFET switches the current of a blocked motor
export const more = (long) => SLOTTED[long / SLOT.step].nano - SLOTTED[0].nano; // nH that a slot adds
export const jump = (nano, { amps, seconds } = EDGE) => (nano * 1e-9 * amps) / seconds; // V

export const ACROSS = jump(Number(more(60).toFixed(1))); // V between the two sides of the slot, from the 11.5 nH that the text says

export const OUNCE = 0.0172 / 0.035; // mΩ of a square of copper, 35 µm thick
export const fallen = (amps, squares) => amps * OUNCE * squares; // mV
export const SHUNT = 10; // mV: assumed, what a shunt of 10 mΩ gives at 1 A

/** mV between the ground below a place of the board, in mm, and the brain's ground while 1.5 A come back from the motor. */
export function lift([x, y]) {
  const across = BOARD.wide / GRID + 1;
  const [u, v] = [Math.min(across - 1.001, x / GRID), Math.min(BOARD.high / GRID - 0.001, y / GRID)];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const at = (di, dj) => LIFTED.map[(j + dj) * across + i + di];
  return (at(0, 0) * (1 - u + i) + at(1, 0) * (u - i)) * (1 - v + j) + (at(0, 1) * (1 - u + i) + at(1, 1) * (u - i)) * (v - j);
}

/** The foil on the table: 11 µm of aluminium, 0.029 Ω for 1 m of 1 mm², and ten resistors side by side at one cell. The 0.3 Ω of clips, leads and cell are assumed, and so is how thick it is. */
export const TABLE = { volts: 1.5, resistors: 10, each: 22, rest: 0.55, micro: 11, metal: 0.029 };
export const amps = TABLE.volts / (TABLE.each / TABLE.resistors + TABLE.rest);
export const square = (amps * TABLE.metal * 1000) / (TABLE.micro / 1000) / 1000; // mV in one square of it
/** What the page foretells between the probes, in mV, when one square of the learner's own foil takes so many mV. */
export const foretold = (state, pair, one = square) => FOILS[state].squares[pair] * one;
export const SQUARES = 10; // between the two marks of the strip

// ---- what is said to a number that somebody types ----

const near = (value, goal, share = 0.04) => Math.abs(value - goal) <= Math.abs(goal) * share;
export const ASKED = { amps: 3, squares: 5 };
export function judgeFallen(value) {
  const goal = fallen(ASKED.amps, ASKED.squares);
  if (near(value, goal)) return "right";
  if (near(value, goal / 1000)) return "volts";
  if (near(value, OUNCE * ASKED.squares)) return "ohms";
  return near(value, fallen(ASKED.amps, 1)) ? "one" : "wrong";
}
/** The mV of the strip on the table. */
export function judgeStrip(value) {
  if (value >= 4 && value <= 40) return "right";
  if (value > 0.003 && value < 0.05) return "volts";
  if (Math.abs(value) < 4) return "low";
  return value < 0 ? "turned" : value <= 200 ? "high" : "wrong";
}

export { BRIDGED, CURVED, FOILS, LIFTED, SLOTTED };
