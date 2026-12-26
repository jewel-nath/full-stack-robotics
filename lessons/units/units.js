// The numbers of this lesson, without any drawing. How a value is kept and read stands in ../drawing/thousands.js.

import { turned, value } from "../drawing/thousands.js";

// ---- the first question: what the motor takes, and what the two drivers can give ----

export const MOTOR = value(1, ""); // A, assumed: between the 0.16 A and the 1.5 A that Adafruit measured on a yellow gear motor, turning freely and stopped
export const DRIVERS = [value(800, "m"), value(1.2, "")]; // A, for each motor all the time, from the data sheets of the L9110S and the TB6612FNG
export const enough = (driver) => driver >= MOTOR;

// ---- things of daily life on the stairs ----

export const FREE = value(0.16, ""); // A of a small gear motor that turns freely, measured by Adafruit
export const HAIR = value(70, "µ"); // m, the middle of the 60 to 80 µm that were measured
export const CARD = value(0.76, "m"); // m, the thickness of a bank card after ISO/IEC 7810
export const PILL = value(500, "m"); // g of paracetamol in one tablet

// ---- first the same unit, then the sum ----

export const ARM = value(0.3, ""); // m, from the shoulder to the fingertips, assumed
export const PEN = value(50, "m"); // m that it sticks out of the fingers, assumed
export const PITCH = 20.12; // m, the length of a cricket pitch
export const UNTHINKING = 0.3 + 50; // what a program gets that sees only the numbers

// ---- units are reckoned with too ----

/** m/s, with as many digits as one can read. */
export const speed = (metres, seconds) => Number((metres / seconds).toFixed(3));

// ---- Practice ----

export const ORDER = { a900: [900, "µ"], a005: [0.05, ""], a200: [200, "m"], a15: [1.5, ""] }; // made up for the question, from the smallest to the largest
export const ORDERED = Object.keys(ORDER);

export const WHEEL = { mm: 65, typed: 65, rolled: 2 }; // the wheel, what somebody typed where metres were wanted, and how many metres the robot has really gone
/** How far the robot believes it has gone: as many times as far as its wheel seems larger than it is. */
export const believed = ({ mm, typed, rolled }) => (rolled * typed) / turned(mm, "m", "");

// ---- Build: how thick is one sheet? ----

export const SHEETS = 100;
export const PAPER = 0.105; // mm: makers give 104 to 108 µm for office paper of 80 g/m²
export const sheet = (pile) => pile / SHEETS; // mm

// ---- Mars Climate Orbiter, from the report of NASA's inquiry ----

export const MARS = { planned: 226, real: 57, least: 80, radius: 3390 }; // km above Mars at the closest point, the least that the craft could bear, and the planet itself
