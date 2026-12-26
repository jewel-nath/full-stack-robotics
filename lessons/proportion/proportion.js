// The sums of this lesson. Ways are in m, times in s and speeds in m/s. A brake is how many m/s it takes away in each second.

export const TURN = 20; // cm that a wheel rolls in one turn: 65 mm across, as on the wiki's FastBot, make 20.4. Rounded
export const CORRIDOR = 6; // m, assumed
export const [SLOW, FAST, FASTER] = [1, 2, 3]; // m/s. The first is a slow walk
export const BRAKE = 0.5; // a gentle one, assumed. ROBOTIS sets as much for the base of its AI Worker
export const STRONGER = 1; // the brake of the robot in the fourth question: it stops within 0.5 m from 1 m/s
export const NOTICE = 0.2; // s from seeing something until the brake is on, assumed. NIST measured 0.11 on a real robot
export const DROPS = 16; // of light, on the wall of the third question

/** How a robot stops that brakes evenly: how long it takes, its average speed meanwhile, and how far it goes. */
export function stop(speed, brake = BRAKE) {
  const [time, mean] = [speed / brake, speed / 2];
  return { time, mean, way: mean * time };
}

/** The whole way that it needs: it goes on for `delay` seconds until its brake is on, and then it stops. */
export function whole(speed, brake = BRAKE, delay = NOTICE) {
  const [before, { time, way }] = [speed * delay, stop(speed, brake)];
  return { before, time: delay + time, way: before + way };
}

/** Where it is so many seconds after the line, and how fast. Before the line, and for `delay` seconds after it, it keeps its speed. */
export function braking(speed, seconds, brake = BRAKE, delay = 0) {
  const t = Math.max(0, Math.min(seconds - delay, speed / brake));
  return { way: speed * Math.min(seconds, delay) + speed * t - (brake * t * t) / 2, speed: speed - brake * t };
}

/** How fast it still is after so many metres of braking. */
export const still = (speed, way, brake = BRAKE) => Math.sqrt(Math.max(0, speed ** 2 - 2 * brake * way));

/** What the other thing does when one gets so many times as large: the three kinds. */
export const KINDS = [(times) => times, (times) => 1 / times, (times) => times ** 2];

/** 1.4, 0.5 or 2: a number for the picture, with one digit after the point at most. */
export const rough = (number) => String(Math.round(number * 10) / 10);

// ---- the marble ----

export const RISE = 6; // cm for each metre of the channel. Computed: then it rolls 15 to 20 cm in one second and 61 to 78 in two
export const LAST = 5; // the knocks are counted from 0 to 4, and then from 0 again
export const EXAMPLE = 18; // cm in the first second, until the learner has measured it

/** How far it is after so many seconds, when it rolled `first` in the first one. It gains the same speed in each second. */
export const rolled = (first, seconds) => first * seconds ** 2;
/** And how long it takes for a way. */
export const takes = (first, way) => Math.sqrt(way / first);

// ---- what was typed, and the name of the reply ----

const near = (value, goal) => Math.abs(value - goal) <= goal * 0.02;

/** "From 3 m/s": how many metres? */
export function judgeStop(value) {
  const once = stop(SLOW, STRONGER).way; // 0.5 m, which the question tells
  const goal = stop(FASTER, STRONGER).way;
  if (near(value, goal)) return "right";
  if (near(value, goal * 100)) return "centimetre";
  if (near(value, once * 3)) return "triple";
  if (near(value, once * 4)) return "four";
  if (near(value, 9)) return "times";
  return value < goal ? "low" : "high";
}

/** "The whole way": how many metres? Before the + it is twice as far, and behind it four times. */
export function judgeWhole(value) {
  const [once, goal] = [whole(SLOW).way, whole(FAST).way]; // 1.2 m, which the question tells, and 4.4 m
  if (near(value, goal)) return "right";
  if (near(value, goal * 100)) return "centimetre";
  if (near(value, once * 2)) return "double";
  if (near(value, once * 4)) return "four";
  if (near(value, stop(FAST).way)) return "braking";
  return value < goal ? "low" : "high";
}

/** What the marble did in one second, in cm. */
export const judgeFirst = (value) => (value < 9 ? "low" : value > 35 ? "high" : "right");

/** What it did in two, against one: hand and ear are off by so much (computed, see facts of the lesson's sources). */
export function judgeSecond(value, first) {
  const times = value / first;
  if (times >= 3.3 && times <= 4.7) return "right";
  if (times > 1.6 && times < 2.4) return "double";
  return times < 3.3 ? "low" : "high";
}
