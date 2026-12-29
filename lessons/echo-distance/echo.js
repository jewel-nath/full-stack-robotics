// The numbers of this lesson: how far something is, from how long sound or light is on its way there and back. All of them are computed from the speeds
// of sound and of light. What a real sensor does is its maker's figure and stands in SONAR, SPINNER and BAT.

export const LIGHT = 299792458; // m/s, exact: the metre is made from it
export const USUAL = 20; // °C, for which most programs reckon
/** The speed of sound in dry air, in m/s, at so many °C. */
export const sound = (degrees = USUAL) => 331 + 0.6 * degrees;

/** How long an echo takes from something so many metres away, in seconds. */
export const echo = (metres, speed = sound()) => (2 * metres) / speed;
/** How far something is whose echo takes so many seconds. */
export const far = (seconds, speed = sound()) => (speed * seconds) / 2;
/** What a sensor says that reckons with 20 °C, when the air is warmer or colder. */
export const says = (metres, degrees) => far(echo(metres, sound(degrees)));

export const BAT = { search: 5.7, last: 0.3 }; // ms that a call takes: a soprano pipistrelle that searches, and a related bat just before it bites
export const SONAR = { waves: 8, hertz: 40000, near: 0.02, most: 4, wait: 60, cone: 15 }; // the HC-SR04: waves in a call, m, ms between two calls, and how wide it hears, in degrees
export const SPINNER = { dots: 5000, turns: 10 }; // the RPLIDAR C1: dots and turns in a second
/** Nearer than this, in m, the echo is back before a call of so many ms is over. */
export const blind = (ms) => far(ms / 1000);

export const WALL = 6; // m, of the lesson on asking too soon
/** What a program believes that calls every `gap` ms, and measures from its last call to the next echo. */
export const believed = (metres, gap) => far((echo(metres) * 1000) % gap / 1000);

export const TURNING = 10e6; // Hz: how often the light of the phase lesson gets bright and dark. An example of ours
/** After so many metres the shift has made a whole turn. */
export const ROUND = LIGHT / (2 * TURNING);
/** The shift between the light that leaves and the light that returns, in degrees from 0 to 360. */
export const shift = (metres) => ((metres / ROUND) * 360) % 360;
export const byShift = (degrees) => (degrees / 360) * ROUND;

export const EYE = { base: 50, deep: 10, cell: 0.04 }; // mm: from the laser to the lens, from the lens to its strip, and one light cell of that. Assumed
/** How far the spot stands from the middle of the sensor, in mm, when the wall is so many metres away. */
export const spot = (metres) => (EYE.deep * EYE.base) / (metres * 1000);

/** Which of the light cells is lit, counted from 0. */
export const cellOf = (metres) => Math.floor(spot(metres) / EYE.cell);

export const TICK = 1 / 4e9; // s: one beat of a processor with 4 GHz

export const MEASURED = { ms: 10 }; // Practice 1
export const SEES = 5; // m, Practice 2
export const COLD = 0; // °C, Practice 3: what a wall at 2 m seems to be

// ---- Build: a hump of water that runs to and fro in a tray ----

export const ROUNDS = 5;
export const TRAY = { long: 40, wide: 28, deep: 2 }; // cm, assumed
/** The speed in cm/s of a long, low wave in water so many cm deep, without friction. */
export const hump = (deep) => Math.sqrt(981 * deep);
/** The speed that the learner has found: five rounds are ten times the length. */
export const found = (long, seconds) => (2 * ROUNDS * long) / seconds;
export const across = (speed, seconds) => (speed * seconds) / (2 * ROUNDS);
export const CLAP = { far: 50, beats: 20 }; // m from a wall, and beats of clapping
export const THUMB = 10; // the arm is about ten times as long as the eyes are apart

// ---- numbers as words ----

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** The same with so many digits that count. */
export const plain = (value, digits = 2) => String(Number(value.toPrecision(digits)));

const near = (value, goal, off) => Math.abs(value - goal) <= off;

/** Practice 1: how far, in m, after 10 ms. */
export function judgeFar(value) {
  const right = far(MEASURED.ms / 1000);
  if (near(value, right, 0.03)) return "right";
  if (near(value, 2 * right, 0.06)) return "both";
  if (near(value, right * 1000, 30) || near(value, right * 2000, 60)) return "ms";
  if (near(value, right * 100, 3)) return "cm";
  return "wrong";
}
/** Practice 2: how many ms to wait to see 5 m. */
export function judgeWait(value) {
  const right = echo(SEES) * 1000;
  if (near(value, right, 1.2)) return "right";
  if (near(value, right / 2, 0.8)) return "once";
  if (near(value, right / 1000, 0.002)) return "seconds";
  return value > right ? "long" : "wrong";
}
/** Build: the length in cm that the learner computed, from the speed and the time of the other side. */
export function judgeSide(value, speed, seconds) {
  const right = across(speed, seconds);
  if (near(value, right, right * 0.03 + 0.05)) return "right";
  if (near(value, right * 2, right * 0.06)) return "both";
  if (near(value, right * 10, right * 0.3) || near(value, right * 5, right * 0.15)) return "rounds";
  return "wrong";
}
