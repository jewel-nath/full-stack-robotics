// The numbers of this lesson: what a motor makes of a voltage that is switched on and off, how hot the MOSFET gets that does it, and the small clock of Build. The motor is the yellow one
// of the lessons on the H-bridge and the DC motor. Everything here is computed; what is assumed or a maker's figure says so.

import { BATTERY, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS, VOLTS_PER_RPM } from "../h-bridge/circuit.js";

export { BATTERY, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS };
export const CELL = 1.5; // V
const HENRY = 0.001; // of the motor's coil, assumed: no maker of this motor gives it
const SETTLING = 0.35; // s, assumed: how fast the wheel follows, as in the lesson on the H-bridge
const INERTIA = (SETTLING * VOLTS_PER_RPM) / MOTOR_OHMS; // A·s for each rpm
const STEP = 2e-5; // s between two moments of a motor that is computed step by step
export const LOAD = 0.34; // A on top of the free current, assumed: a robot that drives up a slope, 0.5 A for each motor
export const FAST = 20000; // Hz: no ear hears it

/** The mean of a voltage that is on for the share `duty` of the time. */
export const mean = (duty, volts = BATTERY) => volts * duty;

/** V that the coil needs, so that enough current flows for the motor to turn at all. */
export const FIRST = FREE_CURRENT * MOTOR_OHMS;

/** rpm on a voltage that does not change, or on a mean while the current never stops. */
export const speed = (volts, load = 0) => Math.max(0, (volts - (FREE_CURRENT + load) * MOTOR_OHMS) / VOLTS_PER_RPM);

/** The motor, moment by moment: on the battery, or with its current going round through the diode, whose own volts are left out. */
export class Spin {
  amps = 0;
  rpm = 0;

  constructor(load = 0) {
    this.need = FREE_CURRENT + load;
  }

  step(on, seconds) {
    const count = Math.max(1, Math.round(seconds / STEP));
    const each = seconds / count;
    for (let n = 0; n < count; n++) {
      const volts = (on ? BATTERY : 0) - VOLTS_PER_RPM * this.rpm - MOTOR_OHMS * this.amps;
      this.amps = Math.max(0, this.amps + (each * volts) / HENRY); // the diode lets nothing back
      this.rpm = Math.max(0, this.rpm + (each * (this.amps - this.need)) / INERTIA);
    }
  }
}

/** One round of the current, when the wheel is so heavy that its speed does not change in it: A at so many moments from 0 to 1. */
function round(hertz, duty, rpm, count = 200) {
  const own = VOLTS_PER_RPM * rpm;
  const [high, low] = [(BATTERY - own) / MOTOR_OHMS, -own / MOTOR_OHMS];
  const fades = (share) => Math.exp((-share * MOTOR_OHMS) / (HENRY * hertz));
  const up = (from, share) => high + (from - high) * fades(share);
  const down = (from, share) => Math.max(0, low + (from - low) * fades(share));
  let begins = 0;
  for (let n = 0; n < 400; n++) begins = down(up(begins, duty), 1 - duty);
  const top = up(begins, duty);
  return Array.from({ length: count + 1 }, (_, n) => (n / count <= duty ? up(begins, n / count) : down(top, n / count - duty)));
}

const average = (all) => all.slice(1).reduce((sum, one, n) => sum + (one + all[n]) / 2, 0) / (all.length - 1);
const known = new Map();
const once = (key, make) => known.get(key) ?? known.set(key, make()).get(key);

/** The current of a motor that is switched so many times a second, and its speed: { amps, rpm }. The speed is the one at which the mean of the current is what the load asks for. */
export const settled = (hertz, duty = 0.5, load = LOAD) => once(`${hertz} ${duty} ${load}`, () => {
  let [slow, quick] = [0, FREE_SPEED * 1.2];
  for (let n = 0; n < 40; n++) {
    const rpm = (slow + quick) / 2;
    if (average(round(hertz, duty, rpm)) > FREE_CURRENT + load) slow = rpm;
    else quick = rpm;
  }
  return { rpm: slow, amps: round(hertz, duty, slow) };
});

/** The volts on that motor through one round, moment by moment, and their mean. While the diode carries its current it stands at 0 V. Once no current flows, the volts show that the rolling motor makes itself. */
export function across(hertz, duty = 0.5, load = LOAD) {
  const { rpm, amps } = settled(hertz, duty, load);
  const volts = amps.map((one, n) => (n / (amps.length - 1) < duty ? BATTERY : one > 0 ? 0 : VOLTS_PER_RPM * rpm));
  return { rpm, volts, own: VOLTS_PER_RPM * rpm, mean: VOLTS_PER_RPM * rpm + (FREE_CURRENT + load) * MOTOR_OHMS }; // the coil's own volts are 0 on average
}

/** Its speed while it is switched slowly: [s, rpm] from a moment on when each round is like the one before. */
export const jerks = (hertz, long, duty = 0.5, load = LOAD) => once(`${hertz} ${long} ${duty} ${load} slow`, () => {
  const spin = Object.assign(new Spin(load), { rpm: settled(hertz, duty, load).rpm });
  const each = Math.min(0.01, 1 / hertz / 40);
  const before = Math.round((Math.ceil(3 * hertz) / hertz) / each);
  const points = [];
  for (let n = 0; n < before + long / each; n++) {
    const time = n * each;
    spin.step((time * hertz + 1e-9) % 1 < duty, each);
    if (n >= before) points.push([(n - before) * each, spin.rpm]);
  }
  return points;
});

// ---- the MOSFET, from the data sheet of the IRLZ44N ----

export const GATE = { charge: 48e-9, amps: 0.02 }; // C that the gate takes, at most, and A from a brain's pin, taken as the same all the while
export const CHANGE = GATE.charge / GATE.amps; // s for one change, on or off, in which it is half on
export const WARMS = 62; // °C for each W, in the open air
export const HOTTEST = 175; // °C inside
export const ROOM = 25; // °C
export const MOTORS = 1; // A: two motors of the robot, 0.5 A each
export const ON = 0.025; // Ω at most, with 5 V at the gate

/** Half on: half of the volts stand on it, and all of the current goes through. W. */
export const HALF = (BATTERY / 2) * MOTORS;

/** What the changes cost at so many times a second: { share of the time that it is half on, watts, warmer in °C }. */
export function changes(hertz, change = CHANGE, half = HALF) {
  const share = Math.min(1, 2 * change * hertz);
  return { share, watts: half * share, warmer: half * share * WARMS };
}

// ---- a brain's number ----

export const TOP = 255; // eight bits
export const UNO = 490; // Hz at pin 9 of an Arduino Uno
export const written = (value) => value / TOP;

// ---- eye and ear ----

export const STEADY = 80; // Hz: up to here an eye may see a light tremble
export const HEARD = [20, 20000]; // Hz
const SWING = 2; // m/s of the LED that is moved, assumed
/** mm from one dash of light to the next. */
export const dash = (hertz) => (SWING * 1000) / hertz;

// ---- Build: a 555 with a capacitor, a knob and two diodes ----

export const KIT = { first: 1000, wiper: 330, knob: 10000, slow: 1e-3, fast: 1e-7, led: 330, leak: 10000 }; // Ω and F
const STEPS = 0.6; // V on each small diode, assumed
const GIVES = 1.4; // V that the output stays below its supply, typical at 8 mA: a graph of Texas Instruments
export const HIGH = BATTERY - GIVES;

/** `turned`, from 0 to 1, is how far the knob is turned: { on, off, round } in s and the duty. It fills from a third of the battery to two thirds, and empties back. */
export function clock(turned, farad = KIT.slow, battery = BATTERY) {
  const [low, high] = [battery / 3, (2 * battery) / 3];
  const on = (KIT.first + KIT.wiper + KIT.knob * turned) * farad * Math.log((battery - STEPS - low) / (battery - STEPS - high));
  const off = (KIT.wiper + KIT.knob * (1 - turned)) * farad * Math.log((high - STEPS) / (low - STEPS));
  return { on, off, round: on + off, duty: on / (on + off) };
}
/** While it fills (`on`) or empties, with `volts` on the capacitor: A, and `at`, V at leg 7, at the two ends of the knob and at its finger. */
export function currents(turned, volts, on) {
  const { first, wiper, knob } = KIT;
  const amps = on ? (BATTERY - STEPS - volts) / (first + wiper + knob * turned) : (volts - STEPS) / (wiper + knob * (1 - turned));
  const seven = on ? BATTERY - amps * first : 0;
  const finger = volts + (on ? 1 : -1) * amps * wiper;
  return { amps, at: { seven, left: on ? seven - STEPS : finger, right: on ? finger : STEPS, finger } };
}
export const QUARTER = 0.25; // of its way: there the knob stands in the picture

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** 0.48, 9.6 or 48 %: a small one gets more digits. */
export const percent = (share) => show(share * 100, share < 0.01 ? 2 : share < 0.0995 ? 1 : 0);
/** 0.014 or 1.44 W. */
export const inWatts = (watts) => show(watts, watts < 0.1 ? 3 : 2);

const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";
/** Practice 1: 5 V for 2 ms out of every 5 ms. */
export const ASKED = { volts: 5, on: 2, round: 5 };
export const judgeMean = kinds([["right", 1.95, 2.05], ["duty", 0.39, 0.41], ["duty", 39, 41], ["half", 2.45, 2.55], ["pause", 3.3, 3.36], ["sum", 9.9, 10.1]]);

/** Build: what the learner foretells for the fast clock, from their own times and volts. */
export function judgeForetold({ on, round, high }) {
  const right = (high * on) / round;
  return (value) => (Math.abs(value - right) <= Math.max(0.06, right * 0.05) ? "right" : Math.abs(value - on / round) < 0.03 || Math.abs(value - (100 * on) / round) < 3 ? "duty" : Math.abs(value - high) < 0.1 ? "high" : Math.abs(value - (BATTERY * on) / round) < 0.06 ? "battery" : "wrong");
}
/** And what their meter then shows. */
export const judgeMeter = (foretold) => (value) => (Math.abs(value) < 0.1 ? "none" : value > 7 ? "wrong" : value > 3.9 && foretold < 3.4 ? "stays" : Math.abs(value - foretold) <= Math.max(0.35, foretold * 0.2) ? "right" : "off");
