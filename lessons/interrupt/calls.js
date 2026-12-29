// The numbers of this lesson, without any drawing: which pulses a program sees that looks only now and then, what a call costs, who waits for whom, what a torn number is, and how often a button
// calls that bounces. Times are ms unless a name says µs. What is assumed says so.

import { TURN } from "../memory-and-pointers/memory.js";

// ---- a wheel, and a program that looks ----

export const WHEEL = { across: 65, speed: 0.5 }; // mm, and m/s. Assumed
export const A_TURN = TURN / 4; // pulses: 1,320 are both edges of both wires, and here one edge of one wire is counted
export const A_SECOND = (WHEEL.speed * 1000 * A_TURN) / (Math.PI * WHEEL.across);
export const EVERY = 1000 / A_SECOND; // from one pulse to the next
export const ROUND = 7; // one round of loop(), as in "Two jobs at once"
export const WINDOW = 3 * ROUND; // what the picture shows
export const FIRST = 0.3; // when the first pulse of the picture begins

/** Whether the sensor's wire is high. It is so for the first half of each pulse. */
export const high = (ms) => ms >= FIRST && ((ms - FIRST) / EVERY) % 1 < 0.5;
/** When the pulses begin, up to a time. */
export const pulses = (until = WINDOW) => Array.from({ length: Math.floor((until - FIRST) / EVERY) + 1 }, (_, n) => FIRST + n * EVERY);
/** A program that looks every `round` ms and counts when the wire is high now and was low at the look before: all its looks, and those at which it counts. */
export function polled(round, until = WINDOW) {
  const looks = Array.from({ length: Math.floor(until / round + 1e-9) + 1 }, (_, n) => n * round);
  return { looks, counts: looks.filter((ms, n) => n && high(ms) && !high(looks[n - 1])) };
}

// ---- what a call costs on an Arduino Uno ----

export const BEAT = 1 / 16; // µs, at 16 MHz
export const HARD = [4, 3, 4]; // beats: to note the place, to jump, and to go back. ATmega328P, 6.7.1
export const [IN, BACK] = [47 * BEAT, 35 * BEAT]; // µs: Nick Gammon counted 82 beats in the program that attachInterrupt makes
export const COST = IN + BACK;
/** How many ms of each second so many calls take, without the lines of the ISR itself. */
export const busy = (calls) => (calls * COST) / 1000;

// ---- one ISR after the other ----

/**
 * What the processor does when several call. Each source is { times, lasts }, and those that come first in the list go first. While an ISR runs nobody else gets in, and of the calls of one
 * source that wait only one is remembered: ATmega328P, 6.7. `runs` are { from, to, who }, `lost` are { at, who }: the calls that nobody hears of.
 */
export function served(sources, until = WINDOW) {
  const all = sources.flatMap(({ times }, who) => times.map((at) => ({ at, who }))).sort((a, b) => a.at - b.at || a.who - b.who);
  const [runs, lost, waits] = [[], [], sources.map(() => false)];
  let [now, n] = [0, 0];
  const call = () => {
    const { at, who } = all[n++];
    if (waits[who]) lost.push({ at, who });
    waits[who] = true;
  };
  while (now < until) {
    while (n < all.length && all[n].at <= now) call();
    const who = waits.indexOf(true);
    if (who < 0) {
      if (n === all.length) break;
      now = all[n].at;
      continue;
    }
    waits[who] = false;
    runs.push({ from: now, to: now + sources[who].lasts, who });
    now += sources[who].lasts;
  }
  while (n < all.length && all[n].at <= until) call(); // while the last one runs
  return { runs, lost };
}
export const SUM = 3; // ms, a long sum inside the ISR. An example of ours
export const LETTERS = 5; // "347", and what ends the line
export const PRINT = (LETTERS * 10000) / 9600; // ms, once the store is full, at 10 bits for a letter
export const INSIDE = { count: COST / 1000, sum: SUM, print: PRINT }; // how long the ISR lasts. With delay() nobody can say
export const CLOCK = 1; // ms between two beats of the clock behind millis(). In truth 1.024
/** The wheel's ISR with something in it, and the clock of the Uno, which is an interrupt of its own and comes after the pins. */
export const filled = (what) => served([{ times: pulses(), lasts: INSIDE[what] }, { times: Array.from({ length: WINDOW }, (_, n) => (n + 1) * CLOCK), lasts: COST / 1000 }]);
export const WATCH = 300; // ms that an ESP32 bears an ISR: CONFIG_ESP_INT_WDT_TIMEOUT_MS

export const TIMER = 10; // ms from one call of the timer to the next
/** The wheel calls, and a timer whose ISR lasts so many ms. */
export const beside = (lasts) => served([{ times: pulses(), lasts: COST / 1000 }, { times: [4, 4 + TIMER], lasts }]);

// ---- a number that changes while it is read ----

/** The four bytes of a number, the low one first, as an Uno fetches them. */
export const bytes = (value) => [0, 1, 2, 3].map((n) => Math.floor(value / 256 ** n) % 256);
export const whole = (all) => all.reduce((sum, one, n) => sum + one * 256 ** n, 0);
/** What is read when one is added after `at` of the four bytes were fetched. */
export const torn = (value, at) => whole(bytes(value).map((one, n) => (n < at ? one : bytes(value + 1)[n])));
export const TEARS = 255; // the count of our example: the next one needs the second byte

// ---- a button that bounces ----

const [PRESSED, LET_GO] = [1, 151]; // ms
const JUMPS = [0, 0.2, 0.5, 0.9, 1.1, 1.5, 1.8, 2.3, 2.6]; // ms after it: a picture of ours. Real ones: "Oscilloscope"
export const EDGES = [PRESSED, LET_GO].map((from, n) => JUMPS.map((ms, k) => ({ at: from + ms, falls: (k + n) % 2 === 0 })));
export const QUIET = 20; // ms without a call, before a new one counts
/** At which edges the three ISRs are called, and at which they count: "bare" and "quiet" at each fall, "half" at each change. */
export function counted(how) {
  let [last, down] = [-Infinity, false];
  const calls = EDGES.flat().filter((one) => how === "half" || one.falls).map((one) => one.at);
  const counts = calls.filter((at) => {
    const fresh = at - last >= QUIET;
    last = at;
    if (how === "bare") return true;
    if (fresh) down = !down;
    return fresh && (how === "quiet" || down);
  });
  return { calls, counts };
}

// ---- an even beat ----

export const ROUNDS = [4, 3, 8, 3, 9, 4, 6, 3, 8, 5, 9, 3, 7, 4, 8, 3, 9, 4]; // ms, uneven rounds. An example of ours
export const LONG = 100; // ms that the picture shows
export const starts = ROUNDS.map((_, n) => ROUNDS.slice(0, n).reduce((sum, one) => sum + one, 0));
/** When the count is read: in the first round that finds 10 ms gone, or by the timer. And when loop() does its sum with it. */
export function readings(byTimer) {
  if (byTimer) {
    const reads = Array.from({ length: LONG / TIMER }, (_, n) => (n + 1) * TIMER);
    return { reads, sums: reads.map((at) => starts.find((one) => one >= at)).filter((one) => one <= LONG) };
  }
  const reads = [];
  let last = 0;
  for (const now of starts) if (now - last >= TIMER && now <= LONG) reads.push((last = now));
  return { reads, sums: reads };
}
/** The shortest and the longest time from one reading to the next. */
export function gaps(reads) {
  const all = reads.map((one, n) => one - (reads[n - 1] ?? 0));
  return [Math.min(...all), Math.max(...all)];
}

// ---- Practice and Build ----

export const MISSED = { second: 500, round: 20 };
export const TORN = 1023;
export const TAPS = { count: 10, second: 2 };
export const HOLD = 600; // ms, each of the two delays, as in "Two jobs at once"
export const LOOKS = Math.ceil((TAPS.count / TAPS.second) * 1000 / (2 * HOLD)); // at most so many looks fall into the ten taps

/** Practice 1: how many pulses of a round are missed. */
export function judgeMissed(value) {
  const come = (MISSED.second * MISSED.round) / 1000;
  if (value === come - 1) return "right";
  if (value === come) return "come";
  if (value === 1 || value === 0) return "seen";
  if (value === MISSED.second - 1000 / MISSED.round) return "second";
  return "wrong";
}
/** Practice 3: what is read when 1023 becomes 1024 after the first byte. */
export function judgeTorn(value) {
  if (value === torn(TORN, 1)) return "right";
  if (value === TORN || value === TORN + 1) return "whole";
  if (value === bytes(TORN)[0] || value === bytes(TORN + 1)[1]) return "part";
  return "wrong";
}
/** Build: what loop() has seen of ten taps, with a look every 1.2 s. */
export const judgeLooked = (value) => (value < 0 || value % 1 ? "wrong" : value <= LOOKS ? "right" : "many");
/** Build: how often the bare ISR was called. */
export const judgeMany = (value) => (value === TAPS.count ? "clean" : value > TAPS.count ? "right" : "few");
/** Build: with 20 ms of quiet. */
export const judgeQuiet = (value) => (value === TAPS.count ? "clean" : value < TAPS.count ? "few" : value <= 2 * TAPS.count + 1 ? "right" : "many");
/** Build: with every second one. */
export const judgeHalf = (value) => (value === TAPS.count ? "right" : Math.abs(value - TAPS.count) <= 2 ? "near" : "wrong");

/** 808.02 as "808", 0.4 or 100,000: as few digits as it needs. */
export const show = (value, digits = 0) => {
  const [front, part] = String(Number(value.toFixed(digits))).split(".");
  return `${front.length > 4 ? front.replace(/\B(?=(\d{3})+$)/g, ",") : front}${part ? `.${part}` : ""}`;
};
