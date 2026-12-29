// The numbers of this lesson: how hard a field turns a magnet, what a stepper, a servo and a motor with three coils can do, and the clock of Build. No drawing.
// What is a maker's figure says whose, what is assumed says so, and all the rest is computed from them.

const RADIANS = Math.PI / 180;
export const KG_CM = 0.0980665; // N·m in 1 kg·cm

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");

/** 40,000 and not 40000. */
export const thousands = (number) => String(number).replace(/\B(?=(\d{3})+$)/g, ",");
/** So many steps, in the words of a picture. */
export const counted = (names, n) => `${show(n, 1)}${(Math.abs(n) === 1 ? names.step : names.steps).replace(/^(1|\{n\})/, "")}`;

// ---- a magnet in a field that something turns ----

/** The torque, as a part of the largest, when the field is so many degrees ahead of the magnet. A sine, assumed: real motors come near to it. */
export const pulls = (ahead) => Math.sin(ahead * RADIANS);
/** From −180 to 180: how many degrees the first is ahead of the second. */
export const ahead = (field, magnet) => ((((field - magnet + 180) % 360) + 360) % 360) - 180;

/** The field of some coils round a magnet: where it points, in degrees clockwise from the top, and how strong it is. `amps` are parts of the full current, and a coil at 0° pulls N upwards. */
export function field(places, amps) {
  const [x, y] = [Math.sin, Math.cos].map((one) => places.reduce((sum, at, n) => sum + amps[n] * one(at * RADIANS), 0));
  const strong = Math.hypot(x, y);
  return { strong, angle: strong < 1e-6 ? null : (((Math.atan2(x, y) / RADIANS) % 360) + 360) % 360 };
}

export const PAIRS = [0, 90]; // degrees: the two pairs of coils of a stepper, A and B
export const THREE = [0, 120, 240]; // the three of a motor without brushes
/** The four presses, one after the other: current in A, in B, in A turned round, in B turned round. */
export const ROUND = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** The same with a half step after each: both coils for a moment. */
export const HALVES = ROUND.flatMap((one, n) => [one, ROUND[(n + 1) % 4].map((amps, coil) => amps + one[coil])]);

const [SWING, LOSES, STICKS] = [32, 2.6, 0.03]; // how quickly the magnet of the picture turns, and what rubs: chosen so that an eye can follow it
/** The magnet of a picture, moment by moment. `angle` goes on over 360°. `load` is a part of the largest torque and pulls it back. */
export class Magnet {
  speed = 0; // rad/s
  constructor(angle = 0) {
    this.angle = angle;
  }
  /** Puts it somewhere, at rest. */
  set(angle) {
    Object.assign(this, { angle, speed: 0 });
  }
  step({ angle, strong = 1 }, seconds, load = 0) {
    const count = Math.max(1, Math.ceil(seconds / 0.004));
    for (let n = 0; n < count; n++) {
      const torque = angle === null ? 0 : strong * pulls(ahead(angle, this.angle));
      if (!load && Math.abs(this.speed) < 0.05 && Math.abs(torque) < STICKS) this.speed = 0;
      else this.speed += ((SWING * (torque - load) - LOSES * this.speed) * seconds) / count;
      this.angle += ((this.speed / RADIANS) * seconds) / count;
    }
  }
}

// ---- the stepper: SOYO SY42STH38-1684A, its data sheet at Pololu ----

export const STEPPER = { amps: 1.68, ohms: 1.65, henry: 0.0032, holds: 3.7, teeth: 50, warmer: 80, dollars: 35 }; // A and Ω of each coil, kg·cm with both coils on (Pololu; the sheet says 36 N·cm), °C at most above the room
export const STEPS = STEPPER.teeth * ROUND.length; // for one turn
export const STEP = 360 / STEPS; // degrees
export const LOST = STEP * ROUND.length; // degrees that it slips at once
export const HEAT = 2 * STEPPER.amps ** 2 * STEPPER.ohms; // W, both coils, at rest as well
export const TAU = STEPPER.henry / STEPPER.ohms; // s
export const RATED = 2.8; // V that drive the full current through a coil that rests
export const DRIVER = 24; // V of the driver in the maker's graph
/** How far the magnet hangs behind under a load in kg·cm: degrees of the picture, in which one tooth is a whole turn. */
export const lags = (load) => Math.asin(Math.min(1, load / STEPPER.holds)) / RADIANS;
/** The maker's graph at 24 V, read by eye: half steps in a second, and N·cm. */
const GRAPH = [[200, 26], [500, 29], [700, 30], [900, 28], [1200, 24], [1800, 24], [2400, 22.5], [3000, 22], [4000, 19.5], [5000, 18.5]];
export const CURVE = GRAPH.map(([half, newtons]) => [(half / (2 * STEPS)) * 60, newtons / 100 / KG_CM]); // rpm and kg·cm
/** kg·cm at so many rpm, between two points of that graph. */
export function torque(rpm) {
  const n = Math.min(CURVE.length - 1, Math.max(1, CURVE.findIndex(([at]) => at >= rpm)));
  const [[a, low], [b, high]] = [CURVE[n - 1], CURVE[n]];
  return low + ((high - low) * (rpm - a)) / (b - a);
}
/** s that one step lasts. */
export const lasts = (rpm) => 60 / rpm / STEPS;
/** s until the current of a coil has turned round, from full one way to full the other. Without end when the volts are too few. */
export const reverses = (volts) => {
  const most = volts / STEPPER.ohms;
  return most <= STEPPER.amps * 1.02 ? Infinity : TAU * Math.log((most + STEPPER.amps) / (most - STEPPER.amps));
};
/** The current of one coil through four steps, two one way and two the other: [steps, A]. The driver lets no more than the full current through. The volts that the turning motor makes itself are left out. */
export function current(volts, rpm, count = 240) {
  const each = lasts(rpm);
  const most = volts / STEPPER.ohms;
  const pass = (from, way, seconds) => Math.max(-STEPPER.amps, Math.min(STEPPER.amps, way * most + (from - way * most) * Math.exp(-seconds / TAU)));
  let begins = -STEPPER.amps;
  for (let n = 0; n < 200; n++) begins = -pass(begins, 1, 2 * each);
  const top = pass(begins, 1, 2 * each);
  return Array.from({ length: count + 1 }, (_, n) => {
    const at = (4 * n) / count;
    return [at, at < 2 ? pass(begins, 1, at * each) : pass(top, -1, (at - 2) * each)];
  });
}
/** The largest current that it reaches in it, A. */
export const reached = (volts, rpm) => Math.max(...current(volts, rpm).map(([, amps]) => amps));

// ---- servos ----

export const HOBBY = { short: 1, long: 2, sweep: 90, every: 20, torque: 1.8, sixty: 0.1, blocked: 0.7, dollars: 3 }; // ms and degrees between them, ms from pulse to pulse (Pololu); kg·cm and s for 60° (TowerPro, SG90); A when blocked (measured by a shop on an MG90S)
/** Degrees from its middle for a pulse of so many ms. */
export const turnsTo = (ms) => ((ms - (HOBBY.short + HOBBY.long) / 2) * HOBBY.sweep) / (HOBBY.long - HOBBY.short);
export const BUS = { stall: 30, rated: 10, amps: 2.7, sixty: 0.222, counts: 4096, letsGo: 2, dollars: 22 }; // Feetech, ST-3215-C018: kg·cm, A, s for 60°. s until it lets go: the data sheet of its sister C001
/** rpm of something that turns by 60° in so many seconds. */
export const rpmOf = (sixty) => 10 / sixty;

// ---- motors without brushes ----

export const DRONE = { kv: 10000, volts: 4, amps: 1.8, dollars: 20 }; // Bitcraze 08028
export const LARGE = { kv: 100, torque: 0.083 }; // ODrive M8325s: rpm for each volt, N·m for each ampere
export const freeSpeed = (kv, volts) => kv * volts;
/** kg·cm for each ampere: the volts that it makes at a speed and the torque that it makes of a current are the same number, seen from two sides. */
export const forEach = (kv) => 60 / (2 * Math.PI * kv) / KG_CM;
/** The three currents that put the field at an angle, as parts of the full one. */
export const three = (angle) => THREE.map((at) => (2 / 3) * Math.cos((angle - at) * RADIANS));
export const WHEEL = { torque: 0.8, rpm: 250, dollars: 3 }; // the yellow gear motor of the DC motor lesson, on 6 V: its stall torque and its free speed

// ---- Build: a clock for a servo, out of the 555 of the lesson on PWM ----

export const BATTERY = 6; // V
export const KIT = { first: 1000, fixed: 10000, knob: 10000, slow: 220000, quick: 100000, small: 1e-7, led: 330 }; // Ω and F
const DIODE = 0.6; // V on the small diode, assumed
export const HIGH = 4.6; // V at the output while it is on, as in the lesson on PWM: Texas Instruments, a typical graph
export const FILLS = Math.log((BATTERY - DIODE - BATTERY / 3) / (BATTERY - DIODE - (2 * BATTERY) / 3)); // how many τ it takes from a third of the battery to two thirds, through the diode
export const EMPTIES = Math.log(2); // and back
/** `turned` is how far the knob is turned, from 0 to 1. `rest` is the resistor through which it empties. { on, off, round } in ms, the mean in V, how many pulses a second. */
export function clock(turned, rest = KIT.slow) {
  const on = (KIT.first + KIT.fixed + KIT.knob * turned) * KIT.small * FILLS * 1000;
  const off = rest * KIT.small * EMPTIES * 1000;
  return { on, off, round: on + off, mean: (HIGH * on) / (on + off), hertz: 1000 / (on + off) };
}
/** Degrees between the two ends of the knob. */
export const REACH = turnsTo(clock(1).on) - turnsTo(clock(0).on);

// ---- Build: an old stepper and one AA cell ----

const CELL = { volts: 1.5, ohms: 0.146, touch: 0.1 }; // Ω inside a new AA (Energizer) and, assumed, where the wires touch
export const TOUCHED = CELL.volts / (STEPPER.ohms + CELL.ohms + CELL.touch); // A
export const TOUCHED_HEAT = TOUCHED ** 2 * STEPPER.ohms; // W
export const TOUCHED_WARMER = (STEPPER.warmer * TOUCHED_HEAT) / HEAT; // °C above the room, if it were forgotten for an hour
export const KICK = (STEPPER.henry * TOUCHED ** 2) / 2; // J that the coil holds when the cell is taken off
export const DOOR = (100e-12 * 10000 ** 2) / 2; // J of the spark from a door handle: a person of 100 pF at 10,000 V, both assumed
export const POINTER = 100; // mm
export const MOVES = POINTER * STEP * RADIANS; // mm of its tip for one step
/** V at the ends of one coil when the shaft is turned so many times a second. One coil alone holds 1 / √2 of what both do. */
export const makes = (turns) => (((STEPPER.holds * KG_CM) / Math.SQRT2 / STEPPER.amps) * 2 * Math.PI * turns);

// ---- what the learner writes ----

const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";
export const HEAD = { degrees: 45 }; // Practice 1: in half steps
export const judgeSteps = kinds([["right", 50, 50], ["full", 25, 25], ["quarter", 100, 100], ["degrees", 45, 45], ["turn", 400, 400], ["times", 80.9, 81.1]]);
export const judgeMean = kinds([["right", 0.35, 0.45], ["duty", 0.08, 0.09], ["duty", 8, 9], ["high", 4.5, 4.7], ["battery", 0.48, 0.55]]);
export const judgeReach = kinds([["right", 74, 84], ["one", 162, 172], ["one", 86, 91], ["milli", 0.86, 0.9]]);
