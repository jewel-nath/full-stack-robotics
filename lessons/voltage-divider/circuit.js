// The numbers of this lesson: two resistors on each other, the wire between them, and what becomes of it when something hangs there.

export const FULL = 5; // V, orange in all pictures of Learn, also where the brain's own 3.3 V stand above
export const OWN = 3.3; // V that the brain runs on, an ESP32
export const LIMITS = { most: 3.6, least: 2.5 }; // V: what its pin bears, and from where on it is sure to notice. Data sheet, table 5-3: its supply + 0.3 V, and 0.75 times its supply
export const PAIR = [1000, 2000]; // Ω, the upper and the lower one
export const LED = { keeps: 2, ohms: 330 }; // V that a light takes, Vishay's TLUR5400, and the resistor that belongs to it
export const MOTOR = 4; // Ω while it does not turn: 6 V ÷ 1.5 A, measured by Adafruit on its yellow motor
export const SPINS = 0.15; // A that it takes while it turns freely on 3 V, measured by Adafruit too
export const TINY = [1, 2]; // Ω: two that sink less and burn
export const BEARS = 0.25; // W, a small resistor
export const TURN = 300; // degrees from one end of the knob to the other: KLS, WH148
export const KNOB = 10000; // Ω, the whole of it
export const LIGHTS = { bright: 1500, dim: 10000, dark: 70000 }; // Ω of a light sensor at 100, 10 and 1 lux: Adafruit
export const FIXED = 10000; // Ω of the resistor beside it
export const CELLS = 6; // V, four AA cells
export const BENCH = { front: 330, lower: 1000, other: 330 }; // Ω on the table
export const TOGETHER = 248; // Ω of the lower and the other one side by side, as the text has it
/** A small board with Wi-Fi. `sinks` is assumed: the V that are left for it from 1 and 2 kΩ. `sends` is what an ESP32 takes then, in A: data sheet, table 5-4. */
export const WIFI = { sinks: 1.5, sends: 0.24 };

/** So many ohms side by side hold back like one of this size. */
export const beside = (...ohms) => 1 / ohms.reduce((all, one) => all + 1 / one, 0);

/** The volts of the wire between two resistors. `load` is what hangs on it, in Ω. */
export function middle(volts, upper, lower, load = Infinity) {
  const below = beside(lower, load);
  return (volts * below) / (upper + below);
}

/** What comes to the middle wire through the upper resistor, and what leaves it through the lower one and the load, in A, when it stands `high` volts high. */
export const flows = (volts, upper, lower, load, high) => ({ comes: (volts - high) / upper, below: high / lower, aside: high / load });

/** The volts of the middle wire when an LED with its resistor hangs there, as long as that is more than the LED takes. */
export const withLight = (volts, upper, lower) => (volts / upper + LED.keeps / LED.ohms) / (1 / upper + 1 / lower + 1 / LED.ohms);

/** What the Wi-Fi board is for a divider, in Ω: as long as it does not start it gets what the lower resistor leaves, and then what it needs to send. */
const sunk = flows(FULL, ...PAIR, Infinity, WIFI.sinks);
export const BOARD = { asleep: WIFI.sinks / (sunk.comes - sunk.below), awake: OWN / WIFI.sends };

/** How many digits after the point: two, and three where a 5 is the last one. For 3.125 V and 1.875 V make 5 V, and 3.13 and 1.88 do not. */
export const digits = (value) => (Math.abs(((value * 1000) % 10) - 5) < 1e-6 ? 3 : 2);
/** A number as one writes it: 3.33, 2.5, 0.02 and 5. */
export const short = (value, count = digits(value)) => String(Number(value.toFixed(count)));
