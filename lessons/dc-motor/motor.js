// The sums of this lesson. The motor is the yellow one of the H-bridge lesson: 6 V, 4 Ω in its wire, 250 rpm and 0.16 A without a load.

import { plain, short } from "../drawing/draw.js";
import { BATTERY, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS, VOLTS_PER_RPM } from "../h-bridge/circuit.js";
import { PER_NEWTON_METRE } from "../torque/torque.js";

export const STALL_TORQUE = 0.8; // kg·cm at 6 V: a figure on Adafruit's page of this motor, which does not say how it was measured
export const STALL_CURRENT = BATTERY / MOTOR_OHMS; // 1.5 A
export const SPOOL = 2; // cm: the radius on which the string is wound, chosen so that 100 g ask for a quarter of the stall torque
export const MOST = 400; // g that stop the spool on 6 V
export const LOADS = [0, 100, 200, 300, MOST]; // g that one can hang on it
export const WEAK = 4.5; // V: one of the four cells taken out

/** The torque of a load that hangs on the string, in kg·cm. */
export const hanging = (grams) => (grams / 1000) * SPOOL;

/** The current that a torque needs. It grows in step with the torque, from the current without a load to the stall current. */
export const needs = (torque) => FREE_CURRENT + (torque / STALL_TORQUE) * (STALL_CURRENT - FREE_CURRENT);

/** The voltage that the motor makes itself at so many rpm: its back-EMF. */
export const own = (rpm) => rpm * VOLTS_PER_RPM;

/** What drives the current is the battery less the back-EMF. */
export const through = (volts, back, ohms = MOTOR_OHMS) => (volts - back) / ohms;

/** How the motor runs with a load. Blocked, it takes whatever the battery can push through its wire. */
export function runs(torque, volts = BATTERY) {
  const amps = Math.min(needs(torque), volts / MOTOR_OHMS);
  return { amps, rpm: (volts - amps * MOTOR_OHMS) / VOLTS_PER_RPM };
}

/** The torque that stops it on so many volts. */
export const stops = (volts) => ((volts / MOTOR_OHMS - FREE_CURRENT) / (STALL_CURRENT - FREE_CURRENT)) * STALL_TORQUE;

/** Where a magnet pushes charge that moves by [right, down], when its N looks at us: to the side, a quarter turn clockwise. */
export const pushed = ([right, down]) => [-down, right];

/** The power that comes out, in W: torque times speed. */
export const power = (torque, rpm) => (torque / PER_NEWTON_METRE) * rpm * (Math.PI / 30);

/** The motor of a question: a larger one, while it turns. Assumed, near to what Pololu's motors of 37 mm take. */
export const BIGGER = { volts: 12, ohms: 2, back: 7 };

/** The box under the line, in squares of 100 g and a quarter of the full speed: how many across and how many up. Its area is the power. */
export const squares = (grams) => [grams / 100, (MOST - grams) / 100];

// ---- numbers for the pictures: a hair is added, or 187.5 rpm and 0.495 A would waver between two values ----

export const inRpm = (rpm) => String(Math.round(Math.abs(rpm) + 0.02));
export const inAmps = (amps) => short(amps + 0.001);
export const inVolts = (volts) => (Math.abs(volts) < 0.05 ? "0" : (Math.abs(volts) + 0.0005).toFixed(1)); // one digit: 1.3 V and 2.6 V are seen to be twice as much, 1.29 and 2.57 are not
export const inWatts = (watts) => (watts < 0.005 ? "0" : plain(watts));

// ---- a robot on wheels ----

const ROBOT = { mass: 1, motors: 2, wheel: 3.25, rolling: 0.03 }; // kg, cm, and the share of its weight that a hard floor holds back: assumed

/** The share of its weight that a robot has to push to climb: the formula of the Robotics Wiki's page on drive motors. */
const uphill = (degrees) => Math.sin((degrees * Math.PI) / 180) + ROBOT.rolling * Math.cos((degrees * Math.PI) / 180);

/** What a slope asks of each motor of the robot, in kg·cm. */
export const climb = (degrees) => (ROBOT.mass * uphill(degrees) * ROBOT.wheel) / ROBOT.motors;

/** How heavy a robot may be, in kg, when each of its motors shall give so much torque on a slope. */
export const carries = (torque, degrees) => (ROBOT.motors * torque) / ROBOT.wheel / uphill(degrees);

const PULLED_BACK = 0.12; // of its weight, on a slope of 5° with the rubbing of the floor: 8.7 % and 3 %, as the text adds them up

/** The same step by step, as the text does it for 5°: what one wheel pushes with, what both do, and how heavy the robot may be, in kg. */
export function drives(torque) {
  const push = torque / ROBOT.wheel;
  return { push, both: ROBOT.motors * push, mass: (ROBOT.motors * push) / PULLED_BACK };
}

// ---- any motor, from the two ends of its line: `free` rpm without a load, and the `stall` torque in kg·cm that stops it ----

/** Its speed under a load. */
export const speed = ({ free, stall }, torque) => Math.max(0, free * (1 - torque / stall));

/** Three gear motors of Pololu for 12 V: 3041, 4752 and 4754. The stall torques are the maker's, computed and not measured. */
export const SHOP = { X: { free: 330, stall: 1.3 }, Y: { free: 330, stall: 14 }, Z: { free: 150, stall: 27 } };
export const WANTED = { torque: 3, rpm: 200 }; // of each wheel, assumed

export const YELLOW = { free: FREE_SPEED, stall: STALL_TORQUE };
export const COUNTED = 5; // s that the learner counts turns
export const STICK = 10; // cm from the axle to the scale

/** The line of the learner's own motor, from the turns that were counted and the grams on the scale. What is not measured yet is as usual. */
export const measured = ({ turns, grams }) => ({ free: turns ? (turns * 60) / COUNTED : YELLOW.free, stall: grams ? (grams / 1000) * STICK : YELLOW.stall });
