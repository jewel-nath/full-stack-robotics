// The numbers of this lesson: how long a beat is, what a pin bears, what the resistors make of a pin before the first line runs, and how many beats an Uno needs. Each says where it comes from.
// TRM is Espressif's ESP32 Technical Reference Manual 5.9, DS its data sheet 5.3, and AVR the data sheet of the ATmega328P, 7810D.

export const BEATS = { esp: 240e6, uno: 16e6 }; // Hz. TRM 7.2.3, "as high as 240 MHz". The Uno's crystal: Arduino
export const LIGHT = 299792458; // m/s
/** One beat of a clock: how many ns, and how many m light goes meanwhile. */
export const beat = (hertz) => ({ ns: 1e9 / hertz, metres: LIGHT / hertz });
/** µs for so many beats. */
export const lasting = (beats, hertz = BEATS.esp) => (beats / hertz) * 1e6;

// ---- registers of the ESP32: TRM, table 6.12, the lowest 32 pins ----

export const OUT = 0x3ff44004;
export const SETS = 0x3ff44008;
export const CLEARS = 0x3ff4400c;
export const ENABLE = 0x3ff44020;
export const IN = 0x3ff4403c;
export const LAMP = 4; // the pin of the LED
export const OTHER = 2; // the bit that the second processor wants
/** 0x3FF44004, as a manual writes it. */
export const hex = (number, digits = 2) => `0x${number.toString(16).toUpperCase().padStart(digits, "0")}`;
export const bitsIn = (number, count = 8) => Array.from({ length: count }, (_, n) => (number >> (count - 1 - n)) & 1);

/** Two that read a register, change a bit of their own copy and write all of it back. What is left of it, when each has read before the other writes. */
export function lost() {
  let register = 0;
  const [a, b] = [register, register]; // both read
  register = a | (1 << LAMP);
  register = b | (1 << OTHER);
  return register;
}

// ---- what a pin bears ----

export const VOLTS = 3.3; // V: the ESP32's supply
const RED = 2; // V over a red LED: assumed, as in the lessons before
export const SAVER = 330; // Ω before the LED
export const GIVES = { first: 20, most: 40 }; // mA of a pin as the chip is set at first, and at its strongest: DS, note 8 on the pins, and table 5-3. Both are about, and no promise
export const LAMPS = 10;
const MOTOR = 500; // mA of a small gear motor: assumed, as in the lesson on MOSFETs
export const one = ((VOLTS - RED) / SAVER) * 1000; // mA of the LED
export const LOADS = { lamp: one, lamps: LAMPS * one, motor: MOTOR };

// ---- machines beside the processor ----

export const [BAUD, BYTES] = [115200, 20]; // bits a second, and bytes that wait
const FRAME = 10; // bits for each of them: start, eight, stop
export const sending = { ms: ((BYTES * FRAME) / BAUD) * 1000, beats: ((BYTES * FRAME) / BAUD) * BEATS.esp };
export const BUFFER = 128; // bytes of a UART's own, for sending: TRM, UART_CONF1

// ---- before the first line ----

export const INSIDE = 45000; // Ω of a pull-up in the ESP32, typical: DS, table 5-3
export const DRIVER = { down: 150000, high: 2, low: 0.7 }; // the DRV8833: Ω to 0 V in its input, V from which that is a 1, and up to which it is a 0: Texas Instruments
export const HOLD = 10000; // Ω that keep the motor still
export const WAIT = 0.3; // s from power-on to the first line: assumed
export const beside = (a, b) => (a * b) / (a + b);
/** V at the driver's input while nobody holds the pin: without a pull-up it is 0. */
export function waiting({ held = false, pulled = true } = {}) {
  const down = held ? beside(DRIVER.down, HOLD) : DRIVER.down;
  return pulled ? (VOLTS * down) / (INSIDE + down) : 0;
}
export const drives = (volts) => (volts >= DRIVER.high ? true : volts <= DRIVER.low ? false : null);

/** The pins that the chip asks at the start, and what they are when nothing is joined to them: DS, table 3-1. */
export const STRAPS = { 0: 1, 2: 0, 5: 1, 12: 0, 15: 1 };

// ---- Practice ----

export const ASKED = 13; // the pin that is to become 0
export const MASK = 1 << ASKED;
export const LONG = 60000; // beats
export const PULLS = 10000; // Ω on the sensor's own board: assumed
export const tied = (VOLTS * INSIDE) / (INSIDE + PULLS); // V at pin 12, whose pull-down inside is typically 45 kΩ too

// ---- Build ----

export const STEP = { set: 2, clear: 2, jump: 2, nothing: 1 }; // beats on an Uno: AVR, "Instruction Set Summary"
/** Which part of the time the pin is a 1 when it is set, cleared, and all begins anew. It turns over at the end of each of the two, so it stays a 1 while it is being cleared. */
export const share = (extra = 0) => (STEP.clear + extra * STEP.nothing) / (STEP.set + STEP.clear + STEP.jump + extra * STEP.nothing);
export const COUNTED = { wokwi: [71040, 6296], rounds: 10000 }; // µs for so many rounds on the Uno of Wokwi, 2026-12-29: with digitalWrite, and with the register. It takes 1 beat for clearing, where the maker says 2
/** How many times faster the register is on a real Uno, where clearing takes one beat more. */
export const faster = COUNTED.wokwi[0] / (COUNTED.wokwi[1] + lasting(COUNTED.rounds, BEATS.uno));

/** 1.5, 0.33 or 417,000: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits))).replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ",");

const kinds = (rows) => (value) => rows.find(([, from, to = from]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeMask = kinds([["right", 2000], ["decimal", MASK], ["above", 4000], ["below", 1000], ["number", 13], ["zeros", 0]]);
export const judgeTime = kinds([["right", 250], ["milli", 0.25], ["uno", 3750], ["turned", 4000]]);
export const judgeBit = kinds([["right", 1], ["zero", 0]]);
export const judgeFaster = kinds([["turned", 0.0001, 0.99], ["same", 0.99, 1.5], ["right", 1.5, 200]]);
export const judgeSteady = (volts) => kinds([["none", 0, 0.3], ["right", volts - 0.6, volts + 0.4], ["part", 0.3, volts - 0.6]]);
/** What the meter says while the pin turns over without a pause, and `steady` V before. Only for the Uno does a maker say how many beats it is. */
export function judgeShare(volts, steady, known) {
  const part = volts / steady;
  if (volts <= 0.05) return "none";
  if (part > 0.93) return part > 1.1 ? "wrong" : "steady";
  if (!known) return "own";
  return Math.abs(part - share()) < 0.05 ? "right" : Math.abs(part - 0.5) < 0.05 ? "half" : "other";
}
