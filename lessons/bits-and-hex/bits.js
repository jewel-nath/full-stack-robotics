// The numbers of this lesson, without any drawing: a byte as places, as hex and with a sign, two bytes as one number, masks on the registers of an MPU-6050, and the frame of a BNO085.
// Where a number comes from stands beside it. What is assumed says so.

import { HIGHEST } from "../bus/bus.js";

const [BYTE, WORD] = [256, 65536]; // how many numbers fit into 8 and into 16 bits
export const NIBBLE = [8, 4, 2, 1]; // what the four places of one hex sign count
/** The numbers of these eight switches, "64 + 8 + 2 + 1 = 75" without the last part. */
export const placesOf = (byte) => HIGHEST.filter((place) => byte & place).join(" + ") || "0";
/** The bits of a number, the highest first. */
export const bitsIn = (value, count = 8) => Array.from({ length: count }, (_, n) => (value >> (count - 1 - n)) & 1);
/** 0x4B, or 0x0040 with two bytes. */
export const hex = (value, signs = 2) => `0x${value.toString(16).toUpperCase().padStart(signs, "0")}`;
/** The sign of hex for 0 to 15. */
export const sign = (value) => value.toString(16).toUpperCase();
/** The same bits, read so that the highest place counts minus. */
export const signed = (value, all = BYTE) => (value >= all / 2 ? value - all : value);
export const signed16 = (value) => signed(value, WORD);
export const both = (high, low) => high * BYTE + low;
export const halves = (value) => [Math.floor(value / BYTE), value % BYTE];
/** A number with the minus of a book, and a gap before its thousands from 10 000 on: −1, 65,535. */
export const say = (value, digits = 0) => value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }).replace("-", "−");

// ---- MPU-6050: InvenSense RM-MPU-6000A, Rev. 4.0 ----

export const PER_G = 16384; // steps for 1 g in the range of ±2 g, section 4.17
export const PER_DEGREE = 131; // steps for 1 °/s in the range of ±250 °/s, section 4.19
export const LEVEL = [0x40, 0x00]; // what its upright axis sends at rest, the high byte first: 1 g to the step, which a real one meets only nearly
export const STILL = [0xff, 0xff]; // what its gyro sends when it turns by one step the other way. An example
export const POWER = { at: 0x6b, first: 0x40, sleep: 0x40, clock: 0x01 }; // register 107: asleep after power-up, and the clock of the X gyro, which the maker recommends
export const RANGE = { at: 0x1b, field: 0x18, first: 0x38, down: 3, degrees: [250, 500, 1000, 2000] }; // register 27. That the test of the Z axis is still on, bit 5, is our example

/** The byte of the power register after what the learner writes. */
export const WRITES = { nothing: (byte) => byte, plain: () => 0, wake: (byte) => byte & ~POWER.sleep, sleep: (byte) => byte | POWER.sleep };
/** Setting a field: the old byte with the field cleared, the new value at its place, and both together. */
export function field(choice, { first, field: mask, down } = RANGE) {
  const [cleared, shifted] = [first & ~mask, choice << down];
  return { cleared, shifted, whole: cleared | shifted };
}

// ---- BNO085: CEVA, BNO08X data sheet v1.17, section 1.2.5.2, with the maker's own example ----

export const FRAME = [0xaa, 0xaa, 0xde, 0x01, 0x00, 0x92, 0xff, 0x25, 0x08, 0x8d, 0xfe, 0xec, 0xff, 0xd1, 0x03, 0x00, 0x00, 0x00, 0xe7];
export const PARTS = [ // name, and how many bytes
  ["begin", 2], ["count", 1], ["heading", 2], ["pitch", 2], ["roll", 2], ["ahead", 2], ["side", 2], ["up", 2], ["empty", 3], ["sum", 1],
];
/** The sum of the bytes between the beginning and the last one, of which only the lowest byte is kept. */
export const sumOf = (frame) => frame.slice(2, -1).reduce((sum, one) => sum + one, 0) % BYTE;
/** What a program makes of a frame. */
export function decode(frame) {
  const at = (n) => signed16(both(frame[n + 1], frame[n]));
  return { heading: at(3) / 100, pitch: at(5) / 100, roll: at(7) / 100, push: [at(9), at(11), at(13)], sum: sumOf(frame), sent: frame.at(-1) };
}
export const PITCH = [FRAME[5], FRAME[6]]; // the low byte first
/** The frame with other bytes at these places. */
export const spoiled = (changes) => FRAME.map((one, n) => changes[n] ?? one);
export const ONE_OFF = spoiled({ 5: 0x93 });
export const TWO_OFF = spoiled({ 5: 0x93, 7: 0x24 });
export const written = (frame) => frame.map((one) => hex(one).slice(2)).join(" ");

// ---- Benewake TFmini Plus: the maker's example, nine bytes ----

export const LIDAR = [0x59, 0x59, 0xa9, 0x00, 0x0f, 0x3e, 0x60, 0x09, 0x11];
export const lidar = (frame) => ({ cm: both(frame[3], frame[2]), sum: frame.slice(0, -1).reduce((sum, one) => sum + one, 0) % BYTE });

// ---- Practice ----

export const READ = 0x2f; // Practice 1
export const PAIR = [0x01, 0x2c]; // Practice 2: the high byte first
export const CLEAR = { byte: 0x58, bit: 4 }; // Practice 3
export const TURNING = [0, 1, 2, 3]; // hundredths of a degree that a slowly turning robot truly has: assumed
/** What a program shows that takes the two bytes the wrong way round. */
export const swapped = (value) => both(...halves(value).toReversed());

const near = (value, goal) => Math.abs(value - goal) < 0.006;
const kinds = (rows) => (value) => rows.find(([, ...goals]) => goals.some((goal) => near(value, goal)))?.[0] ?? "wrong";
export const judgeHex = kinds([["right", READ], ["ten", 2 * 10 + 15], ["added", 2 + 15], ["asIs", 2]]);
export const judgePair = kinds([["right", both(...PAIR)], ["swapped", both(...PAIR.toReversed())], ["added", PAIR[0] + PAIR[1]], ["side", 144]]);
const cleared = CLEAR.byte & ~(1 << CLEAR.bit);
export const judgeClear = kinds([["right", 48], ["prefix", 0], ["decimal", cleared], ["only", 10], ["ones", 50], ["six", 18], ["same", 58]]); // read as decimal, whatever was meant as hex
export const judgeFingers = kinds([["right", 31], ["next", 32], ["count", 5], ["last", 16]]);
const crossed = both(...PITCH);
export const judgePitch = kinds([["right", -1.1, 1.1], ["sign", 654.26], ["hundredth", -110, 110], ["swapped", crossed / 100, signed16(crossed) / 100], ["raw", both(PITCH[1], PITCH[0])]]);

// ---- 0.1 + 0.2, in the 64 bits of a double ----

export const SUM = 0.1 + 0.2;
export const GAP = 2 ** -54; // from one double to the next, between 0.25 and 0.5
export const EXACT = 0.2; // of a gap: how far the true 0.3 lies beyond the double that is written 0.3. 0.3 − 0.299999999999999988898 = 0.0000000000000000111
export const STEPS = Array.from({ length: 11 }).reduce((all) => [...all, all.at(-1) + 0.1], [0]); // m, after 0, 1, 2 … steps of 0.1
