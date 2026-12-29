// The numbers of this lesson: what the makers' sheets say of three motor drivers, and what follows from it for two yellow motors on four AA cells. No drawing here.

import { BATTERY, FREE_CURRENT, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { STALL_CURRENT, STALL_TORQUE, needs } from "../dc-motor/motor.js";

export const show = (value, digits = 2) => String(Number(value.toFixed(digits)));

/** Two of them drive the robot. Free and blocked current: measured by Adafruit. A quarter of the stall torque is what the lesson on the motor allows all day: computed there. */
export const MOTOR = { volts: BATTERY, ohms: MOTOR_OHMS, free: FREE_CURRENT, drives: needs(STALL_TORQUE / 4), blocked: STALL_CURRENT, count: 2 };
export const ROOM = 25; // °C, assumed

/** Texas Instruments, SLVSAR1E, revised July 2015: the maker's figures. */
export const DRV = {
  name: "DRV8833", maker: "Texas Instruments", number: "SLVSAR1E", pages: 30,
  supply: { least: 2.7, most: 10.8, breaks: 11.8 }, // V at VM
  input: { most: 5.75, breaks: 7, one: 2, wakes: 2.5 }, // V at a logic pin; nSLEEP asks for more
  trip: { min: 2, typ: 3.3 }, // A at which it switches itself off
  hottest: 150, // °C
  rows: [ // RDS(on) in mΩ of the upper and of the lower switch, at 0.5 A
    { volts: 5, degrees: 25, upper: 200, lower: 160, column: "typ" },
    { volts: 5, degrees: 85, upper: 325, lower: 275, column: "max" },
    { volts: 2.7, degrees: 25, upper: 250, lower: 200, column: "typ" },
    { volts: 2.7, degrees: 85, upper: 350, lower: 300, column: "max" },
  ],
  cases: { pwp: { letters: "PWP", marked: "DRV8833", amps: 1.5, warms: 40.5 }, pw: { letters: "PW", marked: "8833PW", amps: 0.5, warms: 103.1 } }, // °C for each W on a test board
};

/** Both switches together, in Ω: the row for so many volts and degrees. */
export function inside(volts, degrees) {
  const row = DRV.rows.find((one) => one.volts === volts && one.degrees === degrees);
  return { ...row, ohms: (row.upper + row.lower) / 1000 };
}
export const [USUAL, WORST] = [inside(5, 25).ohms, inside(5, 85).ohms]; // 0.36 and 0.6 Ω

/** STMicroelectronics, DS0218 Rev 5, October 2023: V that its two switches lose together. `upper` and `lower` are figure 3, read at the lines of its paper: [A, V]. */
export const L298 = {
  name: "L298", maker: "STMicroelectronics", warms: 35, hottest: 150,
  loses: { 1: { min: 1.8, max: 3.2 }, 2: { max: 4.9 } },
  table: { upper: { 1: { typ: 1.35, max: 1.7 }, 2: { typ: 2, max: 2.7 } }, lower: { 1: { typ: 1.2, max: 1.6 }, 2: { typ: 1.7, max: 2.3 } } },
  upper: [[0.8, 1.27], [1.2, 1.47], [1.6, 1.7], [2, 1.99], [2.4, 2.4]],
  lower: [[0.8, 1.12], [1.2, 1.3], [1.6, 1.5], [2, 1.72], [2.4, 2]],
};

/** A value on a line of points, or null where the maker has drawn none. */
export function on(line, at) {
  const n = line.findIndex(([x], k) => k && at <= x + 1e-9);
  if (n < 1 || at < line[0][0] - 1e-9) return null;
  const [[x0, y0], [x1, y1]] = [line[n - 1], line[n]];
  return y0 + ((at - x0) / (x1 - x0)) * (y1 - y0);
}

/** V that an L298 usually loses at so many A: both switches, from the graph. */
export function lost(amps) {
  const [upper, lower] = [on(L298.upper, amps), on(L298.lower, amps)];
  return upper === null ? null : { upper, lower, both: upper + lower };
}

/** What happens when both wheels are blocked: A for each motor, V that the chip keeps, V left for a motor, W in the chip, °C for each W, and °C inside it. */
export function blocked({ ohms = 0, amps, warms }) {
  const each = amps ?? MOTOR.volts / (MOTOR.ohms + ohms);
  const keeps = MOTOR.volts - each * MOTOR.ohms;
  const watts = MOTOR.count * keeps * each;
  return { amps: each, keeps, left: MOTOR.volts - keeps, watts, warms, degrees: ROOM + watts * warms };
}

/** A at which the motor's 4 Ω and the L298's two switches share the 6 V: where both lines meet. */
export function meets() {
  let [low, high] = [0.8, 1.5];
  for (let n = 0; n < 40; n++) {
    const middle = (low + high) / 2;
    if (middle * MOTOR.ohms + lost(middle).both < MOTOR.volts) low = middle;
    else high = middle;
  }
  return low;
}
export const CHOICES = {
  l298: { ...blocked({ amps: meets(), warms: L298.warms }), hottest: L298.hottest },
  pw: { ...blocked({ ohms: WORST, warms: DRV.cases.pw.warms }), hottest: DRV.hottest },
  pwp: { ...blocked({ ohms: WORST, warms: DRV.cases.pwp.warms }), hottest: DRV.hottest },
};

/** Ten chips from one bag, invented, to show what min and max mean: A at which each switches off, and Ω of each when hot. None lies outside the promise. */
export const BAG = { trips: [2.1, 2.4, 2.8, 3, 3.2, 3.3, 3.5, 3.7, 3.9, 4.2], ohms: [0.35, 0.37, 0.39, 0.4, 0.41, 0.42, 0.44, 0.47, 0.51, 0.57] };
export const ASKED = 2.5; // A that the motor of the question takes

/** Figure 4 of the DRV8833, from the lines of the PDF: mΩ of both switches together over the V at VM, at three temperatures. */
export const CURVES = {
  85: [[2.7, 505], [3, 491], [3.3, 475], [3.6, 459], [4, 439], [4.5, 423], [5, 414], [6, 405], [7.2, 401], [9, 399], [10.8, 396]],
  25: [[2.7, 453], [3, 440], [3.3, 426], [3.6, 411], [4, 394], [4.5, 379], [5, 371], [6, 363], [7.2, 360], [9, 358], [10.8, 355]],
  "-40": [[2.7, 401], [3, 389], [3.3, 376], [3.6, 363], [4, 348], [4.5, 335], [5, 327], [6, 321], [7.2, 319], [9, 318], [10.8, 317]],
};

const near = (value, goal, off) => Math.abs(value - goal) <= off + 1e-9;

/** Which part of the strip so many volts fall into: "few", "works", "grey" or "breaks". */
export function falls(volts, { least = 0, most, breaks }) {
  return volts > breaks ? "breaks" : volts > most ? "grey" : volts < least ? "few" : "works";
}

// ---- Practice ----

export const DRILL = { volts: 12, amps: 2 }; // an L298 on 12 V, a motor that takes 2 A
export function judgeLeft(value) {
  if (near(value, DRILL.volts - L298.loses[2].max, 0.11)) return "right"; // 7.1, and 7.0 for whoever adds 2.7 and 2.3
  if (near(value, L298.loses[2].max, 0.11)) return "lost";
  if (near(value, DRILL.volts - 3.7, 0.05)) return "usual";
  if (near(value, DRILL.volts - L298.loses[1].max, 0.05)) return "row";
  return near(value, 9.3, 0.05) || near(value, 9.7, 0.05) ? "one" : "wrong";
}
export const COLD = 3.6; // V: three cells that one can charge
export function judgeCurve(value) {
  if (value >= 435 && value <= 485) return "right";
  if (value >= 0.435 && value <= 0.485) return "ohms";
  if (near(value, 411, 14)) return "cool";
  if (near(value, 363, 14)) return "frost";
  return near(value, 505, 15) ? "edge" : "wrong";
}

// ---- Build: the TB6612FNG by Toshiba, the sheet with 2026-05-13 at its foot ----

export const OWN = "TB6612FNG";
export const BRAIN = 3.3; // V that feed its logic, in the fourth question
export const LIMITS = {
  breaks: { value: 15, others: { 13.5: "works", 6: "logic" } },
  works: { value: 13.5, others: { 15: "breaks", 5.5: "logic" } },
  allDay: { value: 1, others: { 1.2: "edge", 0.4: "weak", 2: "peak", 3.2: "peak" } },
  one: { value: 0.7 * BRAIN, off: 0.04, others: { 0.7: "share", 0.99: "zero", 2.1: "three", 3.5: "five" } },
  loses: { value: 0.7, others: { 0.5: "typical", 0.21: "small", 0.15: "small" } },
};
/** What is said to a number for one of the five limits. Whoever reads another revision may be right with another number. */
export function judgeLimit(name, value, other = false) {
  const { value: goal, off = 0.005, others } = LIMITS[name];
  if (near(value, goal, off)) return "right";
  const known = Object.entries(others).find(([one]) => near(value, Number(one), off));
  if (known) return known[1];
  return other && value > 0 ? "yours" : "wrong";
}

// ---- Build: a part of one's own ----

export const ASKS = ["breaks", "works", "volts", "allDay", "amps", "one", "gives"];
/** What a number for the own part gets as an answer, beside those that were written before. */
export function judgeOwn(name, value, known) {
  if (value < 0) return "minus";
  const all = { ...known, [name]: value };
  return all.works > all.breaks ? "swapped" : "right";
}
/** The three comparisons: "works", "grey", "breaks", or null while a number is missing. */
export function compares({ breaks, works, volts, allDay, amps, one, gives }) {
  const has = (...all) => all.every((value) => value !== undefined);
  return {
    supply: !has(works, volts) ? null : volts <= works ? "works" : has(breaks) ? (volts > breaks ? "breaks" : "grey") : "grey",
    current: !has(allDay, amps) ? null : amps <= allDay ? "works" : "grey",
    signal: !has(one, gives) ? null : gives >= one ? "works" : "grey",
  };
}
