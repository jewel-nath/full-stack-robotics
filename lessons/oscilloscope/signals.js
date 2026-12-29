// The numbers of this lesson: the signals that its scope and its logic analyzer look at, and what the learner is asked. All of it is computed; what it is computed from stands beside it.

import { BURST, sinks } from "../capacitor/fill.js";
import { BEFORE, HIGH, WIDE } from "../drawing/trigger.js";

export const BRAIN = { volts: BURST.volts, least: BURST.least, micro: 1000, back: 0.001 }; // V, V, µF as in the lesson on the capacitor, and s to come back by 63 %, assumed
export const DROP = sinks(BURST.amps, BURST.long, BRAIN.micro * 1e-6); // V: 0.7 A for 1 ms out of 1000 µF
export const EVERY = 3; // s between two dips, assumed. On a real robot it may be hours
export const FIRST = 1.4; // s after one has begun to wait: nobody shall wait long here
export const METER = 2.8; // new numbers a second on the display of a multimeter: a maker's figure
export const LOOKS = 24e6; // a second, of a cheap logic analyzer: a maker's figure
export const LIMITS = { high: 2, most: 5.25 }; // V: from there on it is high for sure, and more it does not bear: a maker's figures
export const MOTOR = { volts: 6, low: 3.5, long: 0.005, back: 0.002 }; // V, V, s, s: a battery when a motor starts, assumed

/** The volts of something that dips again and again: down in a straight line for `long`, and back as a capacitor fills. The first dip comes at `first`. */
export function dips({ volts, drop, long, back, every = EVERY, first = FIRST }) {
  return (time) => {
    if (time < first) return volts;
    const since = (time - first) % every;
    return volts - (since < long ? (drop * since) / long : drop * Math.exp(-(since - long) / back));
  };
}
export const brain = (first) => dips({ volts: BRAIN.volts, drop: DROP, long: BURST.long, back: BRAIN.back, first });
export const starting = (first) => dips({ volts: MOTOR.volts, drop: MOTOR.volts - MOTOR.low, long: MOTOR.long, back: MOTOR.back, first });

/** A wire that is high for `on` seconds of each `every`. */
export const pulses = ({ volts, every, on }) => (time) => (((time % every) + every) % every < on ? volts : 0);
export const SENSOR = { volts: 3, every: 0.004, on: 0.001 }; // V, s, s, assumed
export const sensor = pulses(SENSOR);
export const ASKED = { volts: 3, every: 0.0025, on: 0.001, seconds: 0.0005 }; // Practice 1: five squares of 0.5 ms

export const FILLS = { volts: 6, every: 0.02, long: 0.001 }; // V, s, s: a capacitor behind a resistor that is joined to + and to − in turn, assumed
/** The volts of that capacitor. */
export function filling(time) {
  const { volts, every, long } = FILLS;
  const since = ((time % every) + every) % every;
  return since < every / 2 ? volts * (1 - Math.exp(-since / long)) : volts * Math.exp(-(since - every / 2) / long);
}

/** What a multimeter shows: the mean over the time from one number to the next. */
export function mean(signal, from, long = 1 / METER, count = 20000) {
  let sum = 0;
  for (let n = 0; n < count; n++) sum += signal(from + ((n + 0.5) * long) / count);
  return sum / count;
}

export const perSecond = (seconds) => 1 / seconds; // Hz

// ---- the messages of the logic analyzer ----

export const BIT = { long: 0.0005, volts: 3.3, row: "1011001110100101" }; // s, V, and sixteen bits. All invented
/** A row of bits as volts, again and again. */
export const bits = ({ row, long, volts }) => (time) => (row[(((Math.floor(time / long) % row.length) + row.length) % row.length)] === "1" ? volts : 0);
export const SAG = { from: 0.0036, to: 0.0041, volts: 2.6 }; // s and V: for a moment it is less high, but still high
export const WEAK = { from: 0.005, to: 0.0055, volts: 1.5 }; // s and V: one bit that does not get up
/** A wire with bits on which two things are not as they should be. */
export function poor(time) {
  const spoilt = [SAG, WEAK].find(({ from, to }) => time >= from && time < to);
  return spoilt ? spoilt.volts : bits(BIT)(time);
}
export const EIGHT = ["1010101010101010", "1011001110100101", "1111000011110000", "0000001111111100", "1101101101101101", "1111111100000000", "1001100110011001", "1111101111111111"]; // what eight wires do, invented
export const FLAT = 4.4; // V: a battery of 6 V that is nearly empty, assumed

// ---- what the microphone gives when there is none ----

export const TONE = 500; // Hz
/** A voice: a deep tone with some higher ones, a little louder and softer all the time. Computed, not a real one. */
export const voice = (time) => 0.3 * (0.85 + 0.15 * Math.sin(2 * Math.PI * 1.7 * time)) * [1, 0.6, 0.35, 0.2].reduce((sum, part, n) => sum + part * Math.sin(2 * Math.PI * 140 * (n + 1) * time + n), 0);
export const tone = (time) => 0.4 * Math.sin(2 * Math.PI * TONE * time);
/** Knocks on a table: at once loud, then dying away. Computed. */
export const knocks = (first, every = EVERY) => (time) => {
  const since = time < first ? -1 : (time - first) % every;
  return 0.004 * Math.sin(2 * Math.PI * 97 * time) + (since < 0 ? 0 : 0.8 * Math.exp(-since / 0.006) * Math.sin(2 * Math.PI * 420 * since));
};

// ---- a button's contact ----

export const BOUNCE = { mean: 1.6, most: 6.2, worst: 157 }; // ms: J. Ganssle measured 18 switches. The first two are those of 16 of them
const JOINED = [[0, 0.2], [0.5, 0.7], [0.9, 1.3], [1.6, Infinity]]; // ms: when this one touches, invented
export const bounces = (time) => JOINED.some(([from, to]) => time * 1000 >= from && time * 1000 < to);

// ---- judging ----

const near = (value, goal, share = 0.02) => Math.abs(value - goal) <= goal * share;

/** Practice 1: a signal that comes again every five squares of 0.5 ms. How many times a second? */
export function judgeOften(value) {
  if (near(value, 400)) return "right";
  if (near(value, 2.5) || near(value, 0.0025)) return "period";
  if (near(value, 0.4)) return "milli";
  if (near(value, 2000)) return "one";
  if (near(value, 200) || near(value, 5) || near(value, 0.2)) return "squares";
  return "wrong";
}

/** Build: how many waves of 500 a second stand on ten squares of 1 ms. */
export function judgeWaves(value) {
  if (near(value, 5)) return "right";
  if (near(value, 10)) return "ten";
  if (near(value, 2)) return "period";
  if (near(value, 20) || near(value, 2.5)) return "over";
  return "wrong";
}

/** Practice 2: what is still wrong with the knobs of a scope that has to catch the battery's dip, one after the other. `state` is that of its sweep. */
export function judgeKnobs({ volts, seconds, level, rising, single }, state, zero) {
  if (MOTOR.volts / volts > HIGH - zero) return "cut";
  if ((MOTOR.volts - MOTOR.low) / volts < 1) return "flat";
  if (MOTOR.long / seconds > WIDE - BEFORE) return "narrow";
  if (MOTOR.long / seconds < 1) return "thin";
  if (level >= MOTOR.volts) return "above";
  if (level <= MOTOR.low) return "below";
  if (!single) return "auto";
  if (state !== "stopped") return "waiting";
  return rising ? "late" : "caught";
}
