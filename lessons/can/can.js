// The numbers of this lesson, without any drawing: the volts of the two wires, what noise does to one wire and to a pair, what comes back from the end of a cable, who may go on when several
// begin at once, how many bits a message has, how full a bus is, and how long it may be. What is assumed says so.

import { PARTS } from "../logic-level/level.js";

// ---- one wire, and a pair: Texas Instruments SLOA101B and the data sheet of the SN65HVD230 ----

export const ONE = [2.5, 2.5]; // V of CANH and CANL while everybody lets go
export const ZERO = [3.5, 1.5]; // and while somebody pulls them apart
export const APART = { zero: 0.9, one: 0.5 }; // V between the two: from the first on it is surely a 0, up to the second surely a 1
export const BEARS = [-2, 7]; // V that each wire may have against the ground of whoever listens
export const MOST = Math.min(BEARS[1] - ZERO[0], ZERO[1] - BEARS[0]); // V of noise that still fit between
export const LOOSE = 0.4; // of the noise on the near wire, what the far one gets if they are not twisted: assumed
export const heard = (between) => (between >= APART.zero ? 0 : between <= APART.one ? 1 : null);

const { low, high, volts: SUPPLY } = PARTS.brain;
export const LINES = { low, high };
export const heardAlone = (volts) => (volts >= high ? 1 : volts <= low ? 0 : null);

export const SENT = [1, 0, 0, 1, 0, 1, 1, 0]; // the bits of the first two pictures
/** Noise from −1 to 1, `at` counted in bits. Its shape is assumed. */
export const shape = (at) => 0.62 * Math.sin(5.1 * at) + 0.38 * Math.sin(13.7 * at + 1);
const levelAt = (at) => SENT[Math.max(0, Math.min(SENT.length - 1, Math.floor(at)))];
/** V on one wire while it carries these bits. */
export const alone = (at, noise, clock = 0) => levelAt(at) * SUPPLY + noise * shape(at + clock);
/** V on CANH and CANL. */
export function pair(at, noise, clock = 0, twisted = true) {
  const jolt = noise * shape(at + clock);
  const [h, l] = levelAt(at) ? ONE : ZERO;
  return [h + jolt, l + jolt * (twisted ? 1 : LOOSE)];
}

// ---- what comes back from the end: Texas Instruments SLLA270 ----

export const CABLE = 120; // Ω: 1 V of a wave on such a cable brings 1/120 A
export const SLOW = 5; // ns for one metre
export const echo = (ohms) => (ohms === Infinity ? 1 : (ohms - CABLE) / (ohms + CABLE)); // of what arrives
export const ends = (count) => CABLE / count; // Ω between the wires with so many of these resistors
export const WITHOUT = { metres: 3, pico: 50, ohms: 35000 }; // of the aside: pF for a metre (40 to 70 in SLLA270), and two receivers of 70 kΩ each beside each other
/** ns in which the two wires come together again, one τ. */
export const together = (ohms) => ohms * WITHOUT.metres * WITHOUT.pico * 1e-3;

// ---- who may go on: Bosch CAN 2.0, "Arbitration" ----

export const PLACES = 11; // bits of an ID, the highest first
export const NAMES = 2 ** PLACES;
export const bitsOf = (id, count = PLACES) => Array.from({ length: count }, (_, n) => (id >> (count - 1 - n)) & 1);

/** Several begin at once. `wire` is what is on the bus, `stops` the bit at which each one lets go, counted from 0, or null for the one that wins. */
export function race(ids, count = PLACES) {
  const all = ids.map((id) => bitsOf(id, count));
  const stops = ids.map(() => null);
  const wire = Array.from({ length: count }, (_, n) => {
    const now = Math.min(...all.filter((_, who) => stops[who] === null).map((bits) => bits[n]));
    all.forEach((bits, who) => {
      if (stops[who] === null && bits[n] !== now) stops[who] = n;
    });
    return now;
  });
  return { all, wire, stops, wins: stops.indexOf(null) };
}

export const MESSAGES = { stop: 0x010, wheel: 0x120, charge: 0x300 }; // names of the pictures, invented
export const HEARS = { stop: [1, 3], wheel: [0, 3], charge: [0, 3] }; // who takes them: the brain, a motor, the battery and the screen, in this order; assumed
export const TWO = [MESSAGES.stop, MESSAGES.charge];
export const ROUNDS = [[0x2d4, 0x2dc, 0x3a0], [0x1c8, 0x1c4, 0x1e6], [0x0b5, 0x0b6, 0x0b2]]; // three who begin at once. The learner is the second one: loses, wins, loses

// ---- a message, bit by bit ----

/** The parts of a message and their bits, in their order: Texas Instruments SLOA101B, figure 2. The last one is the pause until the next may begin. */
export const fields = (bytes) => [["start", 1], ["id", PLACES], ["kind", 3], ["length", 4], ["data", 8 * bytes], ["check", 16], ["ack", 2], ["end", 7], ["pause", 3]];
export const plainBits = (bytes) => fields(bytes).reduce((sum, [, bits]) => sum + bits, 0);
export const mostBits = (bytes) => 55 + 10 * bytes; // with as many stuffed bits as can come: Davis, Burns, Bril and Lukkien, equation 2
/** Bosch's check sum of 15 bits. */
export const crc = (bits) => bits.reduce((sum, bit) => (((sum << 1) & 0x7fff) ^ (bit ^ (sum >> 14) ? 0x4599 : 0)), 0);

// ---- how full, how long ----

export const EIGHT = 8; // bytes that a message may carry
export const HALF = 50; // %: plan with that at most, the Robotics Wiki says
/** % of the bus that so many motors take, each with one message there and one back in every round. */
export const load = (motors, rate, speed = 1e6, bytes = EIGHT) => (2 * motors * mostBits(bytes) * rate * 100) / speed;
/** µs that a message may have to wait for the one that is on its way. */
export const waits = (speed = 1e6) => (mostBits(EIGHT) * 1e6) / speed;

export const RATES = { fast: { kilo: 1000, metres: 40 }, middle: { kilo: 500, metres: 100 }, slow: { kilo: 250, metres: 200 } }; // SLLA270, table 1
export const roundTrip = (metres) => 2 * SLOW * metres; // ns
export const bitLasts = (kilo) => 1e6 / kilo; // ns

export const OFF = { step: 8, at: 256 }; // Bosch: each message that fails counts 8, and from 256 on a part has to be silent

// ---- Practice and Build ----

export const MEASURED = [2.9, 0.9]; // V, Practice 1
export const THREE = [0b00100111010, 0b00100110101, 0b00110000000]; // Practice 2
export const ASKED = { motors: 12, rate: 100, kilo: 500 }; // Practice 3
export const CARDS = [[0b01101, 0b01011], [0b11001, 0b11010], [0b00111, 0b00101]]; // for two players, the left one first
export const CARD = 5; // bits on a card
export const CELL = 1.5; // V of the loose AA in Build
export const LIFTED = 2; // V to which the knob is turned there

/** 0.47, 8.7 or 104: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number((value + Math.sign(value) * 1e-9).toFixed(digits)) || 0).replace("-", "−");

const kinds = (rows) => (value) => rows.find(([, from, to = from]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeApart = kinds([["right", 1.95, 2.05], ["sum", 3.75, 3.85], ["middle", 1.85, 1.94]]);
export const judgeLoad = kinds([["right", 64, 65.5], ["half", 32, 33], ["plain", 53, 54], ["data", 30.5, 31], ["share", 0.64, 0.655]]);
export const judgeThree = kinds([["right", 36, 44], ["two", 54, 66], ["one", 108, 132], ["added", 340, 380], ["none", 0, 5]]);
export const judgeLifted = kinds([["right", 3.1, 3.8], ["cell", 1.1, 1.8], ["same", 1.9, 2.2], ["minus", 0.3, 0.9]]);
