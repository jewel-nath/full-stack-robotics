// The numbers of this lesson: how the current of a coil grows, and how high its voltage jumps when somebody stops it. All of it is computed. The coil of
// Learn is assumed, that of Build is a maker's.

export const FULL = 6; // V: four cells
export const COIL = { henry: 0.1, ohms: 10 }; // assumed: so τ is 10 ms, and 0.6 A flow in the end
export const SNAP = 0.1; // ms: a switch that opens quickly, assumed
export const SPARK = 327; // V: below that no gap in air sparks, Paschen's law on Wikipedia
export const ASKED = { henry: 0.05, ohms: 20 }; // Practice 1
export const STOPPED = { henry: 0.03, amps: 0.5, ms: 0.1 }; // Practice 3

// ---- Build ----

export const BENCH = { volts: 1.5, inside: 0.146, ohms: 22, henry: 0.01, coil: 12 }; // V, Ω of a fresh cell inside, of the resistor, H and Ω of the coil: Energizer, and Bourns' RLB1314-103KL
export const LED = { volts: 3, peak: 0.15, backwards: 5, candela: 3.6, at: 0.02 }; // V that it needs to shine well, A for 0.1 ms, V the wrong way round, cd at so many A: Kingbright's WP7113QWC/D
export const STRAY = 50e-12; // F between the turns of the coil, assumed: it alone would stop the jump without the LEDs
const EYE = 0.2; // s: a short flash looks like a steady light that gives the same light in this time (Blondel and Rey)

export const tau = (henry, ohms) => henry / ohms;
/** The current after so many seconds, on its way from 0. */
export const grows = (seconds, { volts = FULL, henry, ohms }) => (volts / ohms) * (1 - Math.exp(-seconds / tau(henry, ohms)));
/** The volts that stand on the coil then: what the resistor leaves over. */
export const across = (seconds, circuit) => (circuit.volts ?? FULL) - grows(seconds, circuit) * circuit.ohms;
/** The voltage of a coil whose current changes by so many A in so many seconds. */
export const jump = (henry, amps, seconds) => (henry * amps) / seconds;
export const energy = (henry, amps) => (henry * amps * amps) / 2; // J

/** One step of the current on its way to `goal`. */
export const step = (amps, seconds, long, goal) => goal + (amps - goal) * Math.exp(-seconds / long);

/** What the reader's own coil does in Build: the current in A, the volts on the coil at rest, and how long an LED shines when it is cut off, in s. */
export function bench(coil, { volts, inside, ohms, henry } = BENCH) {
  const amps = volts / (ohms + coil + inside);
  const flash = (henry / coil) * Math.log(1 + (amps * coil) / LED.volts); // the current falls by L ÷ R towards what the LED's volts would drive the other way
  const charge = amps * (henry / coil) - (LED.volts / coil) * flash; // A·s through the LED
  return { amps, rests: amps * coil, flash, joule: energy(henry, amps), looks: (LED.candela / LED.at) * (charge / EYE), bare: amps * Math.sqrt(henry / STRAY) };
}

// ---- answers and words ----

/** 0.6, 0.03 or −3: as few digits as it needs. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, share = 0.03) => Math.abs(value - goal) <= goal * share;

/** Practice 1: τ in ms. */
export function judgeTau(value) {
  if (near(value, 2.5)) return "right";
  if (near(value, 0.0025)) return "seconds";
  if (near(value, 1000) || near(value, 1)) return "times";
  if (near(value, 0.4) || near(value, 400)) return "turned";
  if (near(value, 12.5)) return "five";
  return "wrong";
}

/** Practice 3: the jump in V. */
export function judgeJump(value) {
  if (near(value, 150)) return "right";
  if (near(value, 0.15) || near(value, 150000)) return "milli";
  if (near(value, 15) || near(value, 1500) || near(value, 1.5)) return "zeros";
  return "wrong";
}

/** Build: the current in mA for a coil of so many Ω. */
export function judgeMilli(value, coil) {
  const goal = bench(coil).amps * 1000;
  if (near(value, goal, 0.06)) return "right";
  if (near(value, goal / 1000, 0.06)) return "amps";
  if (near(value, 1500 / coil, 0.06) || near(value, 1500 / BENCH.ohms, 0.06)) return "half";
  return "wrong";
}
