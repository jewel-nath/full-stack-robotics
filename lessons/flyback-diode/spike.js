// The numbers of this lesson: where the current of a coil goes on when its switch opens, how many volts then stand at the drain, and how soon it is over. All of it is
// computed. The coil is the assumed one of the lesson on the inductor, what the parts bear is from their makers.

import { keeps } from "../diode-and-led/diode.js";
import { MOTOR_OHMS } from "../h-bridge/circuit.js";
import { BENCH as FLASHER, COIL, FULL, bench } from "../inductor/jump.js";
import { WARMS } from "../mosfet/mosfet.js";

export { COIL, FULL, FLASHER, MOTOR_OHMS };
export const AMPS = FULL / COIL.ohms; // A in the coil while the switch is on
export const STEP = 0.9; // V on the 1N4007 at that current: 0.86 by its maker's graph
export const MOSFET = { bears: 55, once: 0.21, warms: WARMS }; // V where it breaks through, at the least, J that it bears once, °C for each W: Infineon's IRLZ44N
export const LETS_GO = 0.1; // of its volts, and so of its current: there a relay has let go for sure, Omron's MY
export const TURNS = { free: 0.16, held: 1.5 }; // A of the yellow gear motor at 6 V, turning freely and stuck: measured by Adafruit
export const MOTOR_HENRY = 0.001; // assumed: nobody gives it for this motor
export const SHORT = { cells: 0.6, mosfet: 0.025, step: 1.1 }; // Ω inside four cells and in the MOSFET, V on the diode: at most at 1 A, Vishay
export const LEADS = { henry: 1e-6, seconds: 1e-7 }; // assumed: a metre of wire, and how fast a MOSFET that is driven well cuts a current
export const RELAY = { ohms: 55, henry: 0.28, amps: 0.218, until: 0.022, plain: [0.7, 9.8], zener: [24.7, 1.9] }; // a relay for 12 V: [V that catch it, ms until it let go], measured by its maker

/** s until a current that `volts` work against is down to `end` A. The coil's own ohms help. */
export const dies = (volts, { henry, ohms } = COIL, amps = AMPS, end = 0) => (henry / ohms) * Math.log((amps + volts / ohms) / (end + volts / ohms));
/** The current after so many seconds on that way. */
export const left = (seconds, volts, { henry, ohms } = COIL, amps = AMPS) => Math.max(0, (amps + volts / ohms) * Math.exp((-seconds * ohms) / henry) - volts / ohms);

/** V at the drain while a diode catches the current, with a zener of so many volts in its way. */
export const drain = (zener = 0, step = STEP, battery = FULL) => battery + step + zener;
/** V that work against the coil when nothing catches its current but the MOSFET that breaks through. */
export const BREAKS = MOSFET.bears - FULL;

/** J that become heat in the MOSFET each time: its volts times all the charge that still comes. */
export const spike = (coil = COIL, amps = AMPS) => MOSFET.bears * ((coil.henry * amps) / coil.ohms - (BREAKS / coil.ohms) * dies(BREAKS, coil, amps));

/** How many times as much energy one current leaves in the same field as another. */
export const times = (amps, than) => (amps / than) ** 2;
/** A when the diode is in backwards and the switch is on. */
export const shorted = (FULL - SHORT.step) / (SHORT.cells + SHORT.mosfet);

// ---- Build ----

export const TEST = 330; // Ω in the battery's lead while one finds out which way round the diode is
export const LIT = 3; // V that a white LED needs
/** V on the 1N4007 while it catches the current of the small coil, whose wire has so many Ω. */
export const caught = (coil = FLASHER.coil) => keeps("rect", bench(coil).amps * 1000);

// ---- answers and words ----

/** 6.9, 0.19 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";

export const ASKED = { battery: 9, step: 0.8 }; // Practice 2
export const judgeDrain = kinds([["right", 9.75, 9.85], ["diode", 0.75, 0.85], ["battery", 8.95, 9.05], ["minus", 8.15, 8.25], ["breaks", 50, 60]]);
/** Build: V on the diode, with the learner's own battery of 4.8 to 6.5 V. A minus sign only means that the probes have changed places. */
const direction = kinds([["none", 0, 0.2], ["backwards", 0.4, 0.95], ["right", 4.4, 6.9]]);
export const judgeDirection = (value) => direction(Math.abs(value));
