// The calculations of this lesson: things that stand one after the other or side by side on a battery of four AA cells.

export const CELL = 1.5; // V, what is printed on an AA cell
export const CELLS = 4;
export const FULL = CELL * CELLS; // V: orange in the pictures
export const OHMS = [200, 400]; // of the two resistors. Side by side the smaller one makes 0.18 W, so a small one of 1/4 W bears it
export const SPARE = 330; // Ω: each LED has one of its own, and three of them stand in for 1000 Ω
export const LARGE = 1000; // Ω
export const LED = { keeps: 2, limit: 0.02 }; // V that it takes, and the A it bears for good: data sheet of Vishay's TLUR5400
export const DRIVES = 0.5; // A that a motor takes while its robot drives, assumed
export const BLOCKED = 1.5; // A when it is blocked at 6 V, measured by Adafruit on its yellow motor
export const BEADS = 100; // beads a second at 1 A, as in the first lesson: 20 mA are two of them

export const sum = (all) => all.reduce((one, other) => one + other, 0);

/** One after the other: all have the same current, and in each a part of the voltage falls. */
export function series(volts, ohms) {
  const all = sum(ohms);
  const amps = volts / all;
  return { ohms: all, amps, volts: ohms.map((one) => one * amps) };
}

/** Side by side: each has the whole voltage, and the currents add up. */
export function parallel(volts, ohms) {
  const each = ohms.map((one) => volts / one);
  return { ohms: volts / sum(each), amps: sum(each), each };
}

/** The current through so many LEDs in a row, with so many ohms before them in all: they take their volts, and the resistors get the rest. */
export const lit = (volts, ohms, leds = 1) => Math.max(0, volts - leds * LED.keeps) / ohms;

/** A number with two digits that count, as in the first lesson: 0.0045 and 1.5. */
export const two = (value) => String(Number(value.toPrecision(2)));

/** Whole numbers that say how a current divides: [200, 400] gives [2, 1], so of three beads two take the first way. */
export function shares(ohms) {
  const divisor = (a, b) => (b ? divisor(b, a % b) : a);
  const parts = ohms.map((_, n) => ohms.reduce((all, one, other) => (other === n ? all : all * one), 1)); // what all the others make together
  const common = parts.reduce(divisor);
  return parts.map((one) => one / common);
}
