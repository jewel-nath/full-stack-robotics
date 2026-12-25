// The sums of this lesson: power, the heat of a current, what a resistor bears, and how warm a servo gets.
// The yellow motor is that of the H-bridge lesson: 6 V, and 4 Ω in its wire. The arm is that of the torque lesson.

import { ARM, BOX, POSES, SERVOS, reach } from "../torque/torque.js";

export const LAMP = 0.5; // A at 6 V, assumed: a small lamp of 3 W
export const PLUG = { volts: 12, ohms: 0.1, amps: 10 }; // assumed: a plug that has worked loose, and a robot that drives
export const STUCK = { volts: 12, amps: 3 }; // the stall current that Yahboom gives for its 520 motor

/** Watts: how much energy each charge brings, times how much charge comes in a second. */
export const power = (volts, amps) => volts * amps;

/** The watts that a current turns into heat in so many ohms. */
export const heat = (amps, ohms) => amps ** 2 * ohms;

// ---- a resistor on 6 V ----

/** What they give off all day in W, and the size of their body in mm: data sheets of Yageo's CFR-25 and SQP500. */
export const SMALL = { watts: 0.25, long: 6.3, thick: 2.4 };
export const LARGE = { watts: 5, long: 22, thick: 9.5 };
const WARMING = (155 - 70) / SMALL.watts; // °C for each W, at most: in air of 70 °C the small one may get as hot as 155 °C with its full 1/4 W

/** How hot the small one gets at most in a room of 25 °C. */
export const hottest = (watts) => ROOM + WARMING * watts;

/** What becomes of a resistor. */
export function fate(watts, { watts: limit }) {
  const part = watts / limit;
  if (part > 4) return "burnt";
  if (part > 1) return "over";
  return watts > 1 ? "hot" : part > 0.2 ? "warm" : "cold";
}

// ---- a servo that holds an arm ----

export const ROOM = 25; // °C
export const LIMIT = 70; // °C: above that a servo of the STS3215 family lets go, says Feetech
const RISE = 42; // °C above the room that the rated load ends at, assumed: a little below the limit
const SLOW = 5; // min, assumed: how slowly a servo gets warm. Its maker does not say

/** What the arm of the SO-101 asks of its shoulder when it is stretched out with a box of 100 g, as a share of the rated torque: 1.29. */
export const STRETCHED = reach(POSES.far, BOX).total / SERVOS.usual.rated;
export const LONGS = ARM.map(({ long }) => long);

/** Where the temperature ends when a load is held for good. The current grows in step with the load, and the heat with its square. */
export const ends = (load) => ROOM + RISE * load ** 2;

/**
 * How long something bears more heat than it can give off for good. All heat is a share of what it bears for good, `before` is what it had
 * until then, and `slow` its time constant. It is the formula of the Robotics Wiki's page on motor heat.
 */
export const lasts = (heat, before, slow) => (heat > 1 ? slow * Math.log((heat - before) / (heat - 1)) : Infinity);

/** For how many minutes a servo of the room's temperature holds a load. */
export const minutes = (load) => lasts((ends(load) - ROOM) / (LIMIT - ROOM), 0, SLOW);

/** A servo that gets warm while it holds, and cools while it rests. */
export class Servo {
  degrees = ROOM;

  /** Lets some minutes pass. Returns true when it has just become too hot. */
  hold(load, minutes) {
    const cool = this.degrees <= LIMIT;
    this.degrees = ends(load) + (this.degrees - ends(load)) * Math.exp(-minutes / SLOW);
    return cool && this.degrees > LIMIT;
  }
}
