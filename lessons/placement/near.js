// A capacitor beside its pin: how much L the way there and back has, and how far the volts at the pin dip. Computed for the worst case: a chip with no charge of its own
// inside, and without the nH of the capacitor itself.

export const CHIP = { volts: 5, amps: 0.05, nano: 3 }; // one output of a fast chip switches: Texas Instruments, SCBA007A
export const PER_MM = 1; // nH for each mm of distance, there and back: a rule of thumb, checked below
export const TRACES = { wide: 0.5, thick: 0.035, apart: 1.5 }; // mm: the two traces, assumed. 1.5 is from middle to middle
export const REACH = [2, 30]; // mm that the capacitor can be moved from the pin

const MU = 1.2566; // nH/mm, of air
/** nH of two flat traces side by side, there and back, so many mm long. The current in a flat trace runs as in a round wire with a radius of 0.2235 × (width + thickness). */
export const pairOf = (long, { wide, thick, apart } = TRACES) => (MU / Math.PI) * long * Math.log(apart / (0.2235 * (wide + thick)));
/** nH of one trace with a sheet of ground so many mm below it, in which the current comes back: the formula for a microstrip. */
export const overSheet = (long, high = 1.6, wide = TRACES.wide) => (MU / (2 * Math.PI)) * long * Math.log((8 * high) / wide + wide / (4 * high));

/** V that are missing at the pin. In nH ÷ ns the two n cancel. */
export const dip = (mm, { amps, nano } = CHIP) => (PER_MM * mm * amps) / nano;

const [STARTS, HOLDS] = [6, 5]; // ns: when the gulp begins, and how long it lasts
export const SPAN = 24; // ns that the picture shows
/** V at the pin at a time in ns: less while the current grows, more while it falls. */
export function atPin(ns, mm) {
  const t = ns - STARTS;
  const { volts, nano } = CHIP;
  if (t >= 0 && t < nano) return volts - dip(mm);
  return t >= nano + HOLDS && t < 2 * nano + HOLDS ? volts + dip(mm) : volts;
}

export const judgeCrossings = (value) => (value === 6 ? "right" : value === 3 ? "three" : value === 4 ? "lines" : value === 12 ? "twice" : value === 0 ? "none" : "wrong");
