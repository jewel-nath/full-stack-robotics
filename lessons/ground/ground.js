// The numbers of this lesson: heights that are counted from a place, two boards with and without a wire between their grounds, and a ground wire in which volts fall.

export const LEFT = { cells: 4, each: 1.5 }; // the battery of the left side: 6 V. In Build it is the first one
export const RIGHT = { cells: 2, each: 1.5 }; // the right one: 3 V. In Build it is the second one
export const SIGNAL = 3.3; // V that a brain such as an ESP32 puts on its wire for a 1. For a 0 it is 0 V
export const DRIVER = { ohms: 150000, sure: 2, volts: 6 }; // the resistor from its pin to its own ground, from how many V on it is sure of a 1: TI's DRV8833, page 6. And its battery: four cells
export const WIRES = { thin: 0.2, thick: 0.02 }; // Ω of 1 m: AWG 28 has 0.213, AWG 18 has 0.021
export const AMPS = { start: 3, drive: 0.3, brain: 0.1 }; // A of two yellow motors that start, 1.5 each, and that turn, 0.15 each: Adafruit. The brain's is assumed
export const SENSOR = 1.3; // V that the light sensor gives in this room: assumed
export const DARK = 1; // V: below it the program switches on the lights, as in the lesson on the voltage divider
export const BENCH = { front: 330, light: 2, turns: 0.16, way: 0.06 }; // Ω of the resistor, V that the LED takes, A of the motor on 6 V, and Ω of a short wire with its two contacts in the board, which is assumed

/**
 * Two boards, joined by the signal wire alone or by a ground wire too. `says` is 0 or 1. All heights are V above the brain's ground: of the signal, and of
 * the driver's own ground. `feels` is what falls in the driver's resistor, and `amps` what flows there.
 */
export function boards(says, joined) {
  const signal = says * SIGNAL;
  const floor = joined ? 0 : signal; // no way back, so no current, so nothing falls in the resistor: both its ends are equally high
  const feels = signal - floor;
  return { signal, floor, feels, amps: feels / DRIVER.ohms, turns: feels >= DRIVER.sure };
}

/** The ways back to the battery: over the same wire, or each over its own. */
export const WAYS = ["shared", "own", "chained"]; // chained: the brain hangs at the motor's end of the motor's wire

/** How far each end of the ground wires is lifted, in V, when the motors take so many A. */
export function lifts(motors, way = "shared", ohms = WIRES.thin) {
  const own = AMPS.brain * ohms;
  if (way === "own") return { motor: motors * ohms, brain: own };
  const both = (motors + AMPS.brain) * ohms;
  return { motor: both, brain: both };
}

/** What the brain believes that the sensor gives, because it measures from its own ground. */
export const believes = (lift) => SENSOR - lift;

/** What a meter shows: how much higher the red probe is than the black one. */
export const shows = (red, black) => red - black;

/** 3.3, 0.6, −3 and 0: one digit after the point, with a true minus. */
export const plain = (volts) => String(Number(volts.toFixed(1)) || 0).replace("-", "−");
