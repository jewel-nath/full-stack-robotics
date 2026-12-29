// The numbers of this lesson: how far the volts at a chip dip when it takes its current in gulps. All dips are computed, for a chip without any capacitance of
// its own: a real one has some inside, so these are the worst cases.

export const [SUPPLY, AWAKE] = [3.3, 3.0]; // V: what the chip should get, and where the brain of the lesson on the capacitor restarts
export const GULP = { amps: 0.05, edge: 5e-9, holds: 5e-9, every: 1e-7, first: 2e-8 }; // assumed, gentler than TI's bus chip, whose every output takes 50 mA within 3 ns
export const GULPS = { fast: { amps: 0.05, seconds: 1e-8 }, slow: { amps: 0.1, seconds: 1e-5 } }; // the same gulp by its charge, and a slow one, assumed: a part of the chip wakes up, and so long the supply needs to follow
export const FAR = 10; // cm from the chip to its supply
export const PER_CM = { wide: 2e-8, close: 7e-9 }; // H for each cm of the way, there and back: 10 nH for a cm of wire, and two wires side by side, 1.5 mm from middle to middle
export const CANS = { small: 1e-7, large: 1e-5 }; // F
export const INSIDE = { small: { henry: 1e-9, ohms: 0 }, large: { henry: 2e-8, ohms: 1 } }; // of the capacitors themselves: Murata, only the 20 nH of a can with its legs are assumed

const MU = 4e-7 * Math.PI; // H/m, of air
const WIRE = 3.25e-4; // m: the radius of the copper of a wire for a breadboard
const COAT = 1.5e-3; // m from middle to middle when two such wires touch
/** H of two wires side by side, there and back, both so many m long: the table in Wikipedia's "Inductance". */
export const pair = (long, apart) => (MU / Math.PI) * long * (Math.log(apart / WIRE) + 0.25);
/** H of a wire of so many m that lies in one round loop, from the same table. */
export const ring = (long) => MU * (long / (2 * Math.PI)) * (Math.log((8 * long) / (2 * Math.PI) / WIRE) - 2);
/** H and turns of a wire of so many m, wound round a pen that is so many m thick: Wheeler's formula, with inches made metres. */
export function wound(long, pen = 0.01) {
  const [r, turns] = [(pen + COAT) / 2, long / (Math.PI * (pen + COAT))];
  return { turns, henry: (39.37e-6 * r ** 2 * turns ** 2) / (9 * r + 10 * turns * COAT) };
}

/** V that a coil keeps back while its current changes by so many A in so many s. */
export const keepsBack = (henry, amps = GULP.amps, seconds = GULP.edge) => (henry * amps) / seconds;
/** V that a capacitor sinks when it gives so many A for so many s. */
export const sinks = (amps, seconds, farads) => (amps * seconds) / farads;
/** V missing at the chip when only this capacitor gives the gulp. */
export const late = ({ henry, ohms }) => keepsBack(henry) + ohms * GULP.amps;
/** A·s of one gulp, and A of its mean, which is all that a meter sees. */
export const CHARGE = GULP.amps * (GULP.edge + GULP.holds);
export const MEAN = CHARGE / GULP.every;

/** The chip's current as a share of the whole gulp, at a time in s, and how it changes just then: 1 while it grows, −1 while it falls. */
export function gulp(time) {
  const t = (((time - GULP.first) % GULP.every) + GULP.every) % GULP.every;
  const { edge, holds } = GULP;
  if (time < GULP.first || t >= 2 * edge + holds) return { share: 0, way: 0 };
  if (t < edge) return { share: t / edge, way: 1 };
  return t < edge + holds ? { share: 1, way: 0 } : { share: (2 * edge + holds - t) / edge, way: -1 };
}
/** V at the chip then, at the end of a way of so many H and Ω. */
export function atChip(time, henry, ohms = 0) {
  const { share, way } = gulp(time);
  return SUPPLY - keepsBack(henry) * way - ohms * GULP.amps * share;
}

// ---- noise through the air, and a scope that adds its own ----

export const NEIGHBOUR = { amps: 1, seconds: 1e-7, long: 0.1, apart: 1 }; // assumed: the motor's wire, switched as in the lesson on the flyback diode, and a sensor's two wires beside it, m long and cm apart
/** V in the sensor's loop whenever the motor is switched, with the nearer wire so many cm away. */
export const throughAir = (gap, { amps, seconds, long, apart } = NEIGHBOUR) => (MU / (2 * Math.PI)) * long * Math.log((gap + apart) / gap) * (amps / seconds);

export const PROBE = { long: 2e-7, spring: 1.5e-8, farads: 9.5e-12, ohms: 50 }; // Teledyne LeCroy: the clip's lead, the spring, and what a probe has at its tip. The 50 Ω of the signal's source are theirs too
/** Points [s, V] of what the scope shows when a signal steps from 0 V up to the supply within `edge` s. */
export function shown(henry, { until = 6e-8, edge = 1e-9, step = 2e-11 } = {}) {
  const points = [];
  for (let [t, volts, amps] = [0, 0, 0]; t <= until; t += step) {
    points.push([t, volts]);
    amps += (step * (SUPPLY * Math.min(1, t / edge) - volts - PROBE.ohms * amps)) / henry;
    volts += (step * amps) / PROBE.farads;
  }
  return points;
}
/** Hz of its ringing. */
export const rings = (henry) => 1 / (2 * Math.PI * Math.sqrt(henry * PROBE.farads));

// ---- Build: a 555 that switches 50 Ω at the end of 2 m of wire, and a keeper that holds the highest volts ----

export const LONG = 2; // m of wire
export const WAYS = { short: 2e-7, wound: wound(LONG).henry, loose: ring(LONG), twisted: pair(LONG / 2, COAT) }; // H of the way to the chip; the short one is assumed
export const SHOWS = { short: 5.59, wound: 7.9, loose: 6.89, twisted: 5.74, far: 7.9, near: 5.87, both: 5.62 }; // V on the meter, worked out in keeper.js
export const KIT = { first: 1000, second: 1000, beat: 1e-7, led: 330, load: 100 }; // Ω, F
export const BATTERY = 6; // V
const HIGH = 4.2; // V at the output with this load: Texas Instruments give 3.3 V of 5 V at 100 mA
const [IDLE, WARMS] = [0.005, 98.5]; // A that the 555 takes for itself, and °C for each W in this shape: Texas Instruments
export const clock = () => ({ hertz: 1 / (Math.LN2 * (KIT.first + 2 * KIT.second) * KIT.beat), duty: (KIT.first + KIT.second) / (KIT.first + 2 * KIT.second) });
/** What gets warm: A of the load, W in each of its two resistors and in the chip, and °C that the chip is warmer than the room. */
export function warmth() {
  const { duty } = clock();
  const amps = (2 * HIGH) / KIT.load;
  const chip = (BATTERY - HIGH) * amps * duty + BATTERY * IDLE;
  return { amps, each: (HIGH ** 2 / KIT.load) * duty, chip, warmer: chip * WARMS };
}

// ---- answers and words ----

/** 6.9, 0.19 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** 0.00000001 s in the way that one can count its zeros. */
export const long = (value) => value.toFixed(12).replace(/0+$/, "").replace(/\.$/, "");
const kinds = (rows) => (value) => rows.find(([, from, to]) => value >= from && value <= to)?.[0] ?? "wrong";

export const ASKED = { amps: 0.1, seconds: 8e-9, far: 2 }; // Practice 1: 20 mV for a cm there and back
export const NEEDS = { amps: 0.3, seconds: 5e-6, drop: 0.1 }; // Practice 2
export const judgeDip = kinds([["right", 0.49, 0.51], ["once", 0.24, 0.26], ["milli", 490, 510], ["left", 2.75, 2.85]]);
export const judgeSize = kinds([["right", 14.5, 24], ["farads", 1e-6, 1e-4], ["small", 0.09, 14.49], ["more", 24.01, 2200]]);
export const judgeQuiet = kinds([["none", 0, 0.3], ["low", 0.31, 3.8], ["right", 3.81, 6.3], ["high", 6.31, 12]]);
