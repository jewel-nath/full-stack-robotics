// The numbers and the rules of this lesson, without any drawing: which flags fit together, what each event does in each state, how far a robot goes without commands, and when a
// watchdog bites. What is assumed says so.

// ---- flags ----

/** Of the eight combinations of the three flags these three make sense. */
export const sensible = ({ moving, stopped, error }) => moving !== stopped && !(moving && error);
export const COMBINATIONS = Array.from({ length: 8 }, (_, n) => ({ moving: Boolean(n & 4), stopped: Boolean(n & 2), error: Boolean(n & 1) }));
/** What the three functions of the first screen do to the flags. Each of them forgets something. */
export const FLAGS = { drive: { moving: true }, stop: { moving: false, stopped: true }, fault: { error: true } };

// ---- states ----

export const STATES = ["READY", "DRIVE", "LOCKED"];
export const EVENTS = ["forward", "silence", "fault", "go"];
/** The state after an event. */
export const TABLE = {
  READY: { forward: "DRIVE", silence: "READY", fault: "LOCKED", go: "READY" },
  DRIVE: { forward: "DRIVE", silence: "READY", fault: "LOCKED", go: "DRIVE" },
  LOCKED: { forward: "LOCKED", silence: "LOCKED", fault: "LOCKED", go: "READY" },
};
/** The two boxes that the learner fills, and how a filled one is judged. */
export const OPEN = { silence: "DRIVE", forward: "LOCKED" };
export const filled = (event, next) => (next === null ? "empty" : next === TABLE[OPEN[event]][event] ? "right" : next);

// ---- how far without a command ----

export const [SPEED, BRAKES] = [0.5, 1]; // m/s, and m/s less in each second. Assumed, as in "Distance sensors"
export const LOST = 1000; // ms that pass in a picture before the link drops. An example of ours
/** How far a robot goes after the last command, in m, and how long that takes, in s. */
export function way(speed, limit, brakes = BRAKES) {
  const [knows, time] = [speed * limit, speed / brakes];
  const slows = (speed / 2) * time;
  return { knows, time, slows, all: knows + slows, stands: limit + time };
}
/** Its speed and its way at a time after the last command. */
export function after(seconds, speed, limit, brakes = BRAKES) {
  const slow = Math.min(speed / brakes, Math.max(0, seconds - limit));
  const now = speed - brakes * slow;
  return { speed: now, way: speed * Math.min(seconds, limit) + ((speed + now) / 2) * slow };
}

// ---- the watchdog ----

export const LONGEST = 45; // ms, the longest round: the three jobs of "Two jobs at once"
export const ROOM = 0.5; // m, as far as this robot may go on its own. Assumed
export const ROLLS = 0.5; // m/s less in each second while the motor is off and nobody brakes. Assumed
export const ROLLING = SPEED ** 2 / (2 * ROLLS); // m from the bite until it stands
/** How far it goes from the moment its loop hangs, with a watchdog of so many ms: with the motor on, then rolling. */
export function hung(ms) {
  const on = (SPEED * ms) / 1000;
  return { on, all: on + ROLLING };
}
export const MOST = ((ROOM - ROLLING) / SPEED) * 1000; // ms, or it goes too far
export const judgeDog = (ms) => (ms <= LONGEST ? "early" : ms > MOST ? "late" : ms < 3 * LONGEST ? "close" : "good");

/** Where one can feed it, and which of the two faults it still finds: the whole loop hangs, or one job is left out again and again. */
export const FINDS = { first: { hang: true, skip: false }, timer: { hang: false, skip: false }, end: { hang: true, skip: true } };

// ---- Practice and Build ----

export const FAR = { speed: 0.4, limit: 0.6, brakes: 1 };
const near = (value, goal, off = 0.3) => Math.abs(value - goal) <= off;
/** Practice 2: how many cm. */
export function judgeFar(value) {
  const { knows, slows, all } = way(FAR.speed, FAR.limit, FAR.brakes);
  if (near(value, 100 * all)) return "right";
  if (near(value, all, 0.003)) return "metres";
  if (near(value, 100 * knows)) return "knows";
  if (near(value, 100 * slows)) return "slows";
  if (near(value, 100 * (knows + 2 * slows))) return "full";
  return "wrong";
}
/** Build: ms from the finger to the stop. The last command is up to `each` ms older than that. */
export function judgeStop(value, limit, each) {
  if (value > limit - each - 15 && value <= limit + 15) return "right";
  if (value > limit) return "more";
  return "wrong";
}
/** Build: seconds from the letter h to the first new line. The watchdog takes 2, and the start a little. */
export const judgeBite = (value) => (value >= 1.8 && value <= 4 ? "right" : value >= 1800 && value <= 4000 ? "millis" : value < 1.8 ? "early" : "late");
/** Build: the ms from finger to stop with the shorter limit. */
export const judgeShort = (value, limit, short, each) => (judgeStop(value, short, each) === "right" ? "right" : judgeStop(value, limit, each) === "right" ? "old" : "wrong");

/** As few digits as it needs. */
export const show = (value, digits = 0) => String(Number(value.toFixed(digits))).replace("-", "−");
