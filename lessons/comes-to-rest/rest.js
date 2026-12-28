// The numbers of this lesson: whatever gives away the same share of its rest in each stretch of time. All of them are computed. The cups of tea, the
// robots and the sensor are assumed, and the winding of a motor is a maker's figure.

export const TEA = { room: 25, start: 85, half: 15 }; // °C, °C, minutes
export const SPEED = { full: 2 }; // m/s
export const MEASURED = { full: 1, tau: 0.4 }; // m/s, s: the robot whose τ is to be found
export const SCALES = { motor: { tau: 0.2, unit: "s" }, winding: { tau: 16, unit: "s" }, tea: { tau: 22, unit: "minute" } }; // the winding is that of a maxon RE 26, 15.9 s
export const SENSOR = { every: 0.1, jump: 2, before: 100, after: 50, long: 8 }; // s, s, cm, cm, s
export const COASTS = { start: 2, stops: 2 }; // m/s, s: a crate that friction brakes
export const ASKED = { room: 20, start: 80, half: 10, at: 30 }; // Practice 1
export const RISES = 0.3; // s, Practice 2
export const COOLS = { over: 50, tau: 10 }; // °C, minutes, Practice 3
export const CUP = { room: 25, start: 75, ten: 57, twenty: 46 }; // °C: the cup of the page in Build, assumed

/** What is left of 1 after a time, when τ is so long. */
export const left = (time, tau) => Math.exp(-time / tau);
export const tauOf = (half) => half / Math.LN2;
export const teaAt = (minutes, { room, start, half } = TEA) => room + (start - room) * 0.5 ** (minutes / half);
/** How many °C a minute it falls just then. */
export const falls = (minutes, tea = TEA) => (teaAt(minutes, tea) - tea.room) / tauOf(tea.half);

/** τ gone in so many steps, and each takes its part of what is left then: 1 step leaves nothing, 2 leave a quarter. */
export const inSteps = (steps) => (1 - 1 / steps) ** steps;

/** After how many seconds the smoothing of a sensor has brought about 63 % of a jump. Exactly it is a little less: 0.95 s for a share of a tenth, and not 1 s. */
export const lag = (share) => SENSOR.every / share;

const shake = (n) => 6 * Math.sin(n * 12.9898) * Math.cos(n * 4.137); // cm: always the same, so that the picture stays
/** The sensor and what comes out when each reading moves the old value by `share` of the difference. */
export function smoothed(share) {
  const count = Math.round(SENSOR.long / SENSOR.every) + 1;
  let out = SENSOR.before;
  return Array.from({ length: count }, (_, n) => {
    const time = n * SENSOR.every;
    const read = (time < SENSOR.jump ? SENSOR.before : SENSOR.after) + shake(n + 1);
    return { time, read, out: (out += (read - out) * share) };
  });
}

/** 18.7, 0.5 or −3: as few digits as it needs, with a real minus. */
export const show = (value, digits = 1) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
const near = (value, goal, off = 0.6) => Math.abs(value - goal) <= off;

/** Practice 1: tea of 80 °C in a room of 20 °C is at 50 °C after 10 minutes. And after 30? */
export function judgeTea(value) {
  if (near(value, 27.5)) return "right";
  if (near(value, 7.5)) return "room";
  if (near(value, 10)) return "whole";
  if (near(value, 20)) return "cold";
  if (near(value, 35)) return "early";
  return "wrong";
}

/** Practice 3: 50 °C above the room, τ = 10 minutes. How many are left after 20? */
export function judgeMotor(value) {
  if (near(value, 6.8, 0.7)) return "right";
  if (near(value, 18.5, 0.8)) return "once";
  if (near(value, 0, 0.1)) return "straight";
  if (near(value, 12.5, 0.6)) return "half";
  if (near(value, 43, 1.2) || near(value, 31.5, 1)) return "gone";
  return "wrong";
}

/** Build: what the thermometer will say after 20 minutes, from the room, the start and the reading after 10. */
export const foretold = ({ room, start, ten }) => room + (ten - room) ** 2 / Math.max(1, start - room);
export function judgeCup(value, cup) {
  const goal = foretold(cup);
  if (near(value, goal, 1)) return "right";
  if (near(value, 2 * cup.ten - cup.start, 1)) return "amount";
  if (near(value, goal - cup.room, 1)) return "room";
  if (near(value, (cup.ten * cup.ten) / cup.start, 1)) return "whole";
  return "wrong";
}
