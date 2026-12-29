// The numbers of this lesson: what a resistor, a linear regulator and a buck converter make of a battery, what each turns into heat, and the LM317 of Build.
// Everything here is computed; what is assumed or a maker's figure says so.

import { FREE_CURRENT, MOTOR_OHMS, VOLTS_PER_RPM } from "../h-bridge/circuit.js";

export const BATTERY = 12; // V, of a larger robot
export const BRAIN = { volts: 5, works: 1, sleeps: 0.2, bears: 5.5 }; // V and A, assumed: a small computer; and the V that it bears
export const ROOM = 25; // °C

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");

// ---- a resistor, and one that turns itself ----

/** Ω that take what is too much, at one current. At any other current they are wrong. */
export const needed = (amps, from = BATTERY, to = BRAIN.volts) => (from - to) / amps;
export const behind = (amps, ohms = needed(BRAIN.works), from = BATTERY) => from - amps * ohms;
/** W that a linear regulator turns into heat. */
export const heat = (from, to, amps) => (from - to) * amps;

/** Advanced Monolithic Systems, AMS1117: at most 15 V, 125 °C inside, and 90 °C for each W in its small case SOT-223. */
export const SMALL = { most: 15, hottest: 125, warms: 90 };
export const BEARS = (SMALL.hottest - ROOM) / SMALL.warms; // W

// ---- dropout: four AA cells, and a brain that wants 3.3 V ----

export const LITTLE = { volts: 3.3, restarts: 3, cells: 4 }; // V, and how many AA cells
/** V that each keeps at least for itself. Typical figures: LM317 at 0.2 A, read from TI's figure 6-18; AMS1117; MCP1700 at 250 mA. */
export const DROPOUT = { lm317: 1.65, ams1117: 1.1, mcp1700: 0.18 };
export const regulated = (from, dropout, to = LITTLE.volts) => Math.max(0, Math.min(to, from - dropout));
/** The V of the battery down to which the little brain gets its 3.3 V. */
export const holdsTo = (dropout) => LITTLE.volts + dropout;

// ---- the buck converter: the example in the data sheet of TI's LM2596-5.0 ----

export const BUCK = { hertz: 150e3, henry: 33e-6, ohms: 0.1, least: 7, efficiency: 0.8, own: 0.005 }; // `ohms` is what its capacitor has itself, `least` the V that it needs, `own` the A that it takes itself
const KEEPS = { switch: 0.9, diode: 0.5 }; // V at 1 A: the switch read from TI's figure 7-4, the diode assumed

export const duty = (from, to = BRAIN.volts) => to / from;
/** The duty with the V that switch and diode keep. */
export const realDuty = (from, to = BRAIN.volts) => (to + KEEPS.diode) / (from - KEEPS.switch + KEEPS.diode);

/** A by which the coil's current swings, from its lowest to its highest. */
export const swing = (from = BATTERY, { henry, hertz } = BUCK, to = BRAIN.volts) => ((from - to) * duty(from, to)) / (henry * hertz);
/** V by which the output trembles, from its lowest to its highest: only the resistance of the capacitor counts here. */
export const ripple = (amps) => amps * BUCK.ohms;

/** The coil's current through one round, `part` from 0 to 1. The switch is on first. */
export function coil(part, from = BATTERY, own = BUCK, load = BRAIN.works) {
  const [on, all] = [duty(from), swing(from, own)];
  const now = ((part % 1) + 1) % 1;
  return load + all * (now < on ? now / on - 0.5 : 0.5 - (now - on) / (1 - on));
}

/** V on the brain without a capacitor, through one round. The brain counts as a resistor of 5 Ω here, so that its volts follow the coil's current. */
export function bare(count = 120) {
  const ohms = BRAIN.volts / BRAIN.works;
  const [round, on] = [1 / BUCK.hertz, duty(BATTERY)];
  const fades = (share) => Math.exp((-share * round * ohms) / BUCK.henry);
  const low = (BATTERY * (fades(1 - on) - fades(1))) / (1 - fades(1));
  const top = BATTERY + (low - BATTERY) * fades(on);
  return Array.from({ length: count + 1 }, (_, n) => (n / count < on ? BATTERY + (low - BATTERY) * fades(n / count) : top * fades(n / count - on)));
}

const CHANGING = 0.3; // W in the switch at 150 kHz, while it is half on: assumed
/** W in the switch that come from its changes: twice as often, twice as much. */
export const changing = (hertz) => (CHANGING * hertz) / BUCK.hertz;

/** A that the battery gives to a buck converter: the brain's power and what is lost, divided by its volts. */
export const taken = (from, { efficiency } = BUCK, to = BRAIN.volts, amps = BRAIN.works) => (to * amps) / efficiency / from;
/** W: where the loss goes at 12 V and 1 A. `rest` is the changing, the coil, the capacitor. */
export function losses() {
  const [on, all] = [realDuty(BATTERY), heat(BRAIN.volts / BUCK.efficiency, BRAIN.volts, BRAIN.works)];
  const [through, back, own] = [KEEPS.switch * on, KEEPS.diode * (1 - on), BUCK.own * BATTERY];
  return { all, through, back, own, rest: all - through - back - own };
}

// ---- which one when ----

/** V in, V out and A of four tasks. */
export const TASKS = { sensor: [5, 3.3, 0.01], computer: [12, 5, 3], quiet: [12, 3.3, 0.2], up: [1.5, 3.3, 0.1] };

// ---- Practice ----

export const ASKED = { from: 8, to: 5, amps: 0.4 }; // heat of a linear regulator
const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeHeat = kinds([["right", 1.19, 1.21], ["whole", 3.19, 3.21], ["brain", 1.99, 2.01], ["volts", 2.99, 3.01]]);
export const WEAK = { from: 4, ...LITTLE }; // the battery at which a brain restarts
export const BIG = { from: 24, to: 5, amps: 2 };

// ---- Build: an LM317 on four AA cells (Texas Instruments, SLVS044Z) ----

export const CELLS = 6; // V of four AA
export const KIT = { ohms: 330, hold: 1.25, adjust: 50e-6, warms: 37.9 }; // Ω of all three resistors, V between OUT and ADJ, A out of ADJ, °C for each W
export const DIODE = 0.8; // V on a 1N4007 at 0.17 A, assumed
export const MOTOR = FREE_CURRENT;

/** V at ADJ with so many Ω from there to 0 V, without the little current out of ADJ itself. */
export const lifted = (ohms) => (KIT.hold * ohms) / KIT.ohms;
/** V at OUT, with it. */
export const made = (ohms) => KIT.hold + lifted(ohms) + KIT.adjust * ohms;
/** The regulator on `from` V with a dropout of its own: { out, amps through the chip, watts, warmer }. */
export function works(from, ohms, motor = false, dropout = DROPOUT.lm317) {
  const out = regulated(from, dropout, made(ohms));
  const amps = out / KIT.ohms + (out / (KIT.ohms + ohms)) + (motor ? MOTOR : 0);
  const watts = heat(from, out, amps);
  return { out, amps, watts, warmer: watts * KIT.warms };
}
/** rpm of the yellow motor on so many volts, without a load. */
export const speed = (volts) => Math.max(0, (volts - FREE_CURRENT * MOTOR_OHMS) / VOLTS_PER_RPM);

/** V that are left for the chip behind so many diodes. */
export const after = (battery, diodes) => battery - diodes * DIODE;
/** V at IN that it needs, so that 2.5 V stay. */
export const NEEDS = made(KIT.ohms) + DROPOUT.lm317;
/** The first diode that is one too many, or 0 when none of the three is. */
export const breaks = (battery) => [1, 2, 3].find((count) => after(battery, count) < NEEDS) ?? 0;

const near = (goal, off) => (value) => Math.abs(value - goal) <= off;
/** What the meter shows between OUT and ADJ, or between OUT and 0 V in the first step. */
export const judgeFirst = (value) => (value >= 1.15 && value <= 1.4 ? "right" : value > 4 ? "whole" : value < 0.3 ? "none" : "wrong");
/** The A that the learner measures at the battery, with a motor of about 0.16 A. */
export const judgeTaken = kinds([["right", 0.13, 0.3], ["none", -0.02, 0.02], ["half", 0.05, 0.13], ["stuck", 0.3, 2]]);
/** Ω for the second resistor, so that 3.3 V come out. */
export const judgeOhms = kinds([["right", 520, 560], ["one", 860, 880], ["same", 325, 335]]);
/** What the learner foretells for two resistors. */
export const judgeTwo = (value) => (near(2.5, 0.06)(value) ? "right" : near(1.25, 0.05)(value) ? "same" : near(0.625, 0.02)(value) ? "half" : near(6, 0.5)(value) ? "whole" : "wrong");
