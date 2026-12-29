// The numbers of this lesson: how much of a wave gets through a resistor and a capacitor, and how late it comes. All of them are computed. The arm, its
// motor and its sensor are assumed. What the motion chip does is a maker's figure.

import { tau, volts } from "../capacitor/fill.js";

export const PAIR = { kilo: 10, micro: 4.7 }; // kΩ, µF: a cut-off of 3.4 Hz
export const ARM = { hertz: 1, tall: 0.5 }; // Hz, V: what the sensor is to tell
export const MOTOR = { hertz: 40, tall: 0.2 }; // Hz, V: the trembling
export const MIDDLE = 1.5; // V, the arm in its middle
export const TRIES = [0.5, 1, 2, 4, 8, 16, 32, 64]; // Hz
export const SIZES = [1, 2.2, 4.7, 10, 22]; // µF, as they are sold
export const TIDE = { tau: 0.6, slow: [{ hertz: 0.14, tall: 2 }], fast: [{ hertz: 1.5, tall: 2 }], both: [{ hertz: 0.14, tall: 1.5 }, { hertz: 1.5, tall: 0.8 }] }; // the water on the left goes up and down, s, Hz and V. Chosen so that an eye can follow it
export const CODE = { step: 0.001 }; // s between two readings
export const SELDOM = { hertz: 99, readings: 100, tall: 0.2 }; // the motor of the last screen of Learn, read too seldom
export const CHIP = [[184, 2], [44, 4.9], [5, 19]]; // cut-off in Hz and delay in ms of an MPU-6050 (its accelerometer), register map RM-MPU-6000A, page 13
export const ASKED = { kilo: 1.5, micro: 10 }; // Practice 1
export const HUM = { hertz: 60, tall: 0.5, left: 0.05 }; // Hz, V, V: Practice 2
export const NEAR = { moves: 5, shakes: 8 }; // Hz, Practice 3
export const LOADED = { volts: 2.2, ohms: 1000 }; // V, Ω: Practice 4
export const METER = 10e6; // Ω inside a usual multimeter
export const BENCH = { farads: 1000e-6, slow: 10000, quick: 330, full: 6 }; // Build: τ = 10 s, and 0.33 s

/** τ in s of so many kΩ and µF. */
export const tauOf = ({ kilo, micro }) => tau(kilo * 1000, micro * 1e-6);
/** The cut-off in Hz of a τ in s. */
export const cutoff = (long) => 1 / (2 * Math.PI * long);
/** How much of a wave gets through, from 0 to 1. */
export const passes = (hertz, cut) => 1 / Math.hypot(1, hertz / cut);
/** By how many seconds it comes later. */
export const late = (hertz, cut) => Math.atan(hertz / cut) / (2 * Math.PI * hertz);

/** A sum of waves at a moment, before the filter, and behind it when `cut` is given. */
export function signal(t, waves, cut = Infinity) {
  return waves.reduce((all, { hertz, tall }) => all + tall * passes(hertz, cut) * Math.sin(2 * Math.PI * hertz * (t - (cut === Infinity ? 0 : late(hertz, cut)))), 0);
}

/** What the one line of code makes of the same: [time, out] of the last `long` seconds, when it has forgotten how it began. */
export function coded(waves, share, long = 1, before = 2) {
  let out = 0;
  const all = [];
  for (let n = Math.round(-before / CODE.step); n <= Math.round(long / CODE.step); n++) {
    out += (signal(n * CODE.step, waves) - out) * share;
    if (n >= 0) all.push([n * CODE.step, out]);
  }
  return all;
}

/** The share that gives code the same τ. */
export const shareFor = (long) => CODE.step / long;
/** Volts between two resistors: how much is left when something hangs behind the filter. */
export const loaded = (height, ohms, load) => (height * load) / (ohms + load);

/** Between which volts the meter goes in the end, when the wire is `hold` seconds in + and as long in −. */
export function between(hold, long, full = BENCH.full) {
  const high = full / (1 + Math.exp(-hold / long));
  return [volts(hold, long, 0, high), high];
}

/** 3.4, 0.72 or −0.2: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** A frequency with two digits that count: 0.72, 3.4 or 16. */
export const hertz = (value) => show(value, value < 1 ? 2 : value < 10 ? 1 : 0);
export const percent = (part) => show(100 * part, 0);
const near = (value, goal, share = 0.05) => Math.abs(value - goal) <= goal * share;

/** Practice 1: the cut-off of 1.5 kΩ and 10 µF. */
export function judgeCutoff(value) {
  if (near(value, 10.65, 0.07)) return "right";
  if (near(value, 15) || near(value, 0.015)) return "tau";
  if (near(value, 66.7)) return "turn";
  if ([0.0107, 0.107, 1.07, 107, 10700].some((one) => near(value, one, 0.07))) return "zeros";
  return "wrong";
}
/** Practice 2: from 0.5 V to 0.05 V at 60 Hz. */
export function judgeHum(value) {
  if (near(value, 6, 0.06)) return "right";
  if (value >= 2 && value < 6) return "low";
  if (near(value, 60)) return "same";
  if (near(value, 600)) return "above";
  if (value > 0 && value < 2) return "late";
  return "wrong";
}
/** Build: by how much it sinks from 3 V in 2 s, when τ is 10 s. */
export function judgeSink(value) {
  if (value >= 0.5 && value <= 0.7) return "right";
  if (near(value, 3) || near(value, 6)) return "all";
  if (near(value, 1.2)) return "whole";
  if (near(value, 2.4) || near(value, 2.45)) return "left";
  if (near(value, 0.2) || near(value, 2)) return "share";
  return "wrong";
}
