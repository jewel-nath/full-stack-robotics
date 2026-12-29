// The numbers of this lesson: what a counter and a compare value make of a clock, how fine a pulse can be, what a motor driver loses of it, and a new value in the middle of a round.
// TRM is Espressif's ESP32 Technical Reference Manual 5.9, chapter 28, and AVR the data sheet of the ATmega328P, 7810D.

export const CLOCK = 80e6; // beats a second that an ESP32's timer gets: TRM, table 28.2-1
export const CRYSTAL = 40e6; // the ESP32-S3's timer, as the Arduino core sets it up: esp32-hal-ledc.c, version 4.0.0
export const UNO = { clock: 16e6, prescaler: 64, once: 256, there: 510 }; // beats of a round that only counts up, and of one that counts up and down again: AVR 14.7.3 and 14.7.4, and wiring.c

/** Rounds in a second, where the counter goes from 0 to `top` and gets each `prescaler`th beat. */
export const rounds = (clock, prescaler, top) => clock / prescaler / (top + 1);
/** Which part of a round the pin is on: as long as the counter is below the compare value. */
export const duty = (compare, top) => Math.min(1, compare / (top + 1));
export const isOn = (count, compare) => count < compare;

/** Beats in one round, and the most bits that they are enough for. */
export const beatsFor = (hertz, clock = CLOCK) => clock / hertz;
export const mostBits = (hertz, clock = CLOCK) => Math.floor(Math.log2(beatsFor(hertz, clock)));

// ---- a servo: a pulse of 1 to 2 ms, 50 times a second, and about 90° for 1 ms more: Pololu ----

export const SERVO = { hertz: 50, round: 20, middle: 1.5, turn: 90 }; // Hz, ms, ms, and degrees for each ms
/** The number for a pulse of so many ms. */
export const pulse = (ms, bits) => Math.round((ms / SERVO.round) * 2 ** bits);
/** How many steps one ms has, and how many degrees each is. */
export const steps = (bits) => 2 ** bits / SERVO.round;
export const jump = (bits) => SERVO.turn / steps(bits);
/** Where the arm goes for a pulse that it is told, in degrees from its middle, if only whole steps are possible. */
export const turnsTo = (angle, bits) => (Math.round((SERVO.middle + angle / SERVO.turn) * steps(bits)) / steps(bits) - SERVO.middle) * SERVO.turn;

// ---- the L298, a motor driver. µs from its data sheet, table 4, T1 to T4 at its input: typical, at 2 A ----

export const DRIVER = { waitsOn: 2, rises: 0.7, waitsOff: 1.5, falls: 0.2, usual: 25, most: 40 }; // the last two in kHz: its "commutation frequency"
export const ORDERED = 0.1; // the duty in the picture
/** µs of its full height that each pulse loses: it is all on later than it begins to go off. */
export const LOST = DRIVER.waitsOn + DRIVER.rises - DRIVER.waitsOff;
/** One round at so many kHz, all in µs: how long it is, how long the order is on, and how long the driver is fully on. */
export const driven = (khz, part = ORDERED) => ({ round: 1000 / khz, order: (part * 1000) / khz, full: Math.max(0, (part * 1000) / khz - LOST) });
/** How high its output is, from 0 to 1, so many µs after an order that is `order` µs long. */
export function output(at, order) {
  const { waitsOn, rises, waitsOff, falls } = DRIVER;
  const off = order + waitsOff; // from here on it goes off
  const reached = Math.max(0, Math.min(1, (Math.min(at, off) - waitsOn) / rises));
  return at <= off ? reached : Math.max(0, reached - (at - off) / falls);
}

// ---- a new compare value in the middle of a round ----

export const CHANGE = { top: 9, from: 6, to: 3, at: 4 }; // the counter is at 4 when 3 is written over 6
/** The pin beat by beat for two rounds. It goes on at 0, and off when the counter meets the compare value. With a second box the new value waits there for the next 0. */
export function changed(second) {
  const { top, from, to, at } = CHANGE;
  let [active, waiting, on] = [from, from, false];
  return Array.from({ length: 2 * (top + 1) }, (_, beat) => {
    const count = beat % (top + 1);
    if (count === 0) [active, on] = [waiting, true];
    if (beat === at) {
      waiting = to;
      if (!second) active = to;
    }
    if (count === active) on = false;
    return { count, on, active, waiting };
  });
}

// ---- Practice ----

export const ASKED = { clock: 16e6, prescaler: 8, top: 199, compare: 50 };
export const FINE = { clock: CRYSTAL, hertz: 25000 };
export const CHIP = { bits: 12, ms: 1.25 };

// ---- Build ----

export const BITS = 14; // for the servo: no ESP32-S3 can do more, so it runs on both
export const [WANTED, ANGLE] = [1, 30]; // V behind the filter, and degrees to one side
export const longer = SERVO.middle + ANGLE / SERVO.turn; // ms
/** The number for so many volts, if `full` gives the learner's own `steady` volts. */
export const numberFor = (steady, full) => (WANTED / steady) * full;

/** 1.5, 0.33, 4096 or 80,000: as few digits as it needs. */
export const show = (value, digits = 2) => { const words = String(Number(value.toFixed(digits))); return value < 1e4 ? words : words.replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ","); };

const kinds = (rows) => (value) => rows.find(([, from, to = from]) => value >= from && value <= to)?.[0] ?? "wrong";
export const judgeRounds = kinds([["right", 10], ["top", 10.04, 10.06], ["hertz", 10000], ["whole", 80], ["duty", 25]]);
export const judgeBits = kinds([["right", 10], ["over", 11], ["under", 1, 9], ["beats", 1600], ["steps", 1024]]);
export const judgePulse = kinds([["right", 256], ["whole", 5120], ["share", 0.06, 0.07], ["share", 6, 6.5], ["one", 204, 205], ["middle", 307, 308]]);
export const judgeVolts = (steady, full) => {
  const right = numberFor(steady, full);
  return kinds([["right", right * 0.97, right * 1.03], ["full", full], ["share", 0.15, 0.4], ["turned", steady * full * 0.97, steady * full * 1.03]]);
};
/** The Uno's library wants µs, an ESP32 the number. */
export const judgeAngle = (uno) => (uno ? kinds([["right", 1825, 1840], ["middle", 1500], ["back", 1160, 1175], ["milli", 1.8, 1.9]]) : kinds([["right", 1495, 1510], ["middle", 1229], ["back", 953, 958], ["milli", 1.8, 1.9]]));
