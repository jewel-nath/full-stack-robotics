// The numbers of this lesson: how hard a magnet pushes a wire, which way, what voltage a wire gets that is moved, and how warm the two
// experiments of Build get. What a maker or a page gives says so. All the rest is computed, or assumed where it says assumed.

import { pushed } from "../dc-motor/motor.js";

export const GRAVITY = 9.81; // N for 1 kg

/** Where a magnet pushes charge that goes by [right, down], seen from above: the clock rule of the DC motor's lesson, and the other way round when S faces us. */
export const aside = (goes, pole) => pushed(goes).map((one) => (pole === "N" ? one : -one) || 0);

/** The push on a wire, in N: the field in T, the current in A, the length in m. */
export const push = (tesla, amps, metres) => tesla * amps * metres;
/** The voltage of a wire that is moved across a field, in V. The speed is in m/s. */
export const moved = (tesla, metres, speed) => tesla * metres * speed;
/** As many g weigh as much as this push. */
export const grams = (newtons) => (newtons / GRAVITY) * 1000;

export const EARTH = 0.00005; // T: between 0.00003 at the equator and 0.00006 farther north, Wikipedia
export const NEAR = 0.1; // T: the field of the lesson, about what a small neodymium magnet has 5 mm above it
export const HAND = { tesla: NEAR, metres: 0.1 }; // the wire that is moved by hand
export const WIRES = 100; // in the coil that they add up in

export const FIRST = { tesla: 0.3, amps: 2, metres: 0.05 }; // Practice 1
export const DOUBLE = { slow: { tesla: 0.2, metres: 0.1, speed: 1 }, fast: { tesla: 0.1, metres: 0.1, speed: 2 } }; // Practice 4

// ---- the magnets of Build ----

export const NEODYMIUM = { remanence: 1.3, across: 15, high: 3 }; // T and mm: N42 has 1.28 to 1.35 T, Arnold's data sheet
export const FERRITE = { remanence: 0.38, across: 20, high: 5 }; // Y30 has 0.380 to 0.385 T, EarthMag's data sheet

/** The field above the middle of a round magnet, in T, so many mm from it. */
export function above({ remanence, across, high }, far) {
  const part = (z) => z / Math.hypot(across / 2, z);
  return (remanence / 2) * (part(far + high) - part(far));
}

// ---- how much current, how warm ----

const CELL = { volts: 1.5, ohms: 0.146 }; // Energizer's data sheet of the E91, a fresh one
const ALUMINIUM = { ohm: 2.7e-8, heavy: 2700, heat: 900 }; // Ω·m, kg/m³, J/kg for 1 °C: usual figures
const COPPER = { ohm: 1.72e-8, heavy: 8960, heat: 385 };

/** A strip or a wire straight on a cell: `area` in m², `long` in m, `touch` in Ω for its contacts, which is assumed. */
function shorted({ ohm, heavy, heat }, area, long, touch) {
  const ohms = (ohm * long) / area;
  const amps = CELL.volts / (ohms + CELL.ohms + touch);
  const mass = heavy * area * long;
  return { ohms, amps, mass, warms: (amps ** 2 * ohms) / (mass * heat) }; // °C in a second, as if no warmth got away
}

const FOIL = { wide: 0.02, thick: 0.000016, long: 0.8, hangs: 0.2, pushed: 0.02 }; // m: 0.016 mm is usual for the kitchen, Wikipedia. 2 cm of it lie in the field: assumed
export const foil = shorted(ALUMINIUM, FOIL.wide * FOIL.thick, FOIL.long, 0.05);
/** How many times the weight of its hanging part the foil is pushed with, 5 mm above a magnet. */
export const foilTimes = (magnet) => push(above(magnet, 5), foil.amps, FOIL.pushed) / (foil.mass * (FOIL.hangs / FOIL.long) * GRAVITY);

export const COIL = { turns: 15, wire: 0.0004, round: Math.PI * 0.0145, ends: 0.14 }; // m: wound on an AA cell, 14.5 mm thick
export const coil = shorted(COPPER, Math.PI * (COIL.wire / 2) ** 2, COIL.turns * COIL.round + COIL.ends, 0.1);

// ---- the loop that turns, for the picture: how fast it is drawn to turn is chosen so that one can follow it ----

const [STRONG, DRAG] = [13, 1.9];
/** One step of the loop. `angle` is 0 while it lies flat, in rad, and `way` is 1 or −1: the current in the wire that was behind at first. */
export function swing({ angle, speed }, way, seconds) {
  const steps = Math.max(1, Math.ceil(seconds / 0.01));
  const dt = seconds / steps;
  for (let n = 0; n < steps; n++) {
    speed += (STRONG * way * Math.cos(angle) - DRAG * speed) * dt;
    angle += speed * dt;
  }
  return { angle, speed };
}
/** Which way the current has to flow in that wire so that the loop goes on: a commutator turns it round when the loop stands upright. */
export const turned = (angle) => (Math.cos(angle) >= 0 ? 1 : -1);

// ---- answers and words ----

/** With two digits that count: 0.02, 0.15 and 2. */
export const plain = (value) => String(Number(value.toPrecision(2)));
const near = (value, goal) => Math.abs(value - goal) <= Math.abs(goal) * 0.02;

/** Practice 1. */
export function judgePush(value) {
  const { tesla, amps, metres } = FIRST;
  const right = push(tesla, amps, metres);
  if (near(value, right)) return "right";
  if (near(value, right * 100)) return "cm";
  if (near(value, tesla * amps)) return "short";
  return "wrong";
}
