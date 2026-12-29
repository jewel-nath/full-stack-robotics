// The numbers of this lesson: a belief over places, what a reading and a move do to it, alarms that are counted, and two bags of beans.
// Assumed: the corridor and its poster, how often each sensor is wrong, how exactly the robot drives, and how many robots are broken.
// All else is computed from these. A belief is a list with one share for each place, and together they are 1.

const sum = (values) => values.reduce((all, one) => all + one, 0);
const many = (count, one) => Array.from({ length: count }, (_, n) => one(n));

const PLACES = 10; // of 1 m each
export const DOORS = [2, 4, 8]; // places are counted from 1
export const SENSOR = { door: 0.8, wall: 0.1 }; // how often it says "door" before a door, and before a wall
const DRIVE = [[-1, 0.1], [0, 0.8], [1, 0.1]]; // metres too far, and how often
export const EVEN = many(PLACES, () => 1 / PLACES);

/** Shared out anew, so that all together are 1 again. */
export const shared = (values) => values.map((one) => one / sum(values));
/** How well a reading fits each place: how often the sensor says this there. */
export const fits = (says, { door, wall } = SENSOR, doors = DOORS, places = PLACES) => many(places, (n) => {
  const often = doors.includes(n + 1) ? door : wall;
  return says === "door" ? often : 1 - often;
});
export const times = (belief, fit) => belief.map((one, n) => one * fit[n]);
/** What a fresh reading makes of a belief. */
export const look = (belief, says, sensor) => shared(times(belief, fits(says, sensor)));
/** What a move makes of it. Whoever would go past the end stops at the wall there. */
export function moved(belief, metres) {
  const next = belief.map(() => 0);
  belief.forEach((share, n) => DRIVE.forEach(([off, often]) => (next[Math.min(belief.length - 1, n + metres + off)] += share * often)));
  return next;
}

/** One hill out of three: each step with the belief after it. */
export function drive(belief = EVEN, steps = STEPS) {
  return steps.reduce((all, { on, says }) => [...all, on ? moved(all.at(-1), on) : look(all.at(-1), says)], [belief]);
}
export const START = 2; // where the robot truly stands
export const STEPS = [{ says: "door" }, { on: 2 }, { says: "door" }, { on: 4 }, { says: "door" }];

const ONE_PLACE = many(PLACES, (n) => (n + 1 === START ? 1 : 0));
export const MOVES = many(3, () => 2).reduce((all, metres) => [...all, moved(all.at(-1), metres)], [ONE_PLACE]);

export const POSTER = 6; // the place with a picture of a door
/** The belief after so many times "door" from one spot, when each counts as news. */
export const again = (count) => many(count, () => "door").reduce((belief, says) => look(belief, says), EVEN);

/** Of 1000 robots `broken` are broken. The detector is right in `right` of 100 cases. Whole alarms, as one counts them. */
export function alarms(broken, { finds = 0.99, errs = 0.01, robots = 1000 } = {}) {
  const [real, wrong] = [Math.round(broken * finds), Math.round((robots - broken) * errs)];
  return { real, wrong, all: real + wrong, percent: Math.round((100 * real) / (real + wrong)) };
}

export const MISSED = ["wall", "door", "door", "door", "door"];
/** How much belief stands at the doors together: at first, and after each of these readings. `miss` is how often the sensor misses a door. */
export const comesBack = (miss) => MISSED.reduce((all, says) => [...all, look(all.at(-1), says, { door: 1 - miss, wall: SENSOR.wall })], [EVEN]).map((belief) => sum(DOORS.map((place) => belief[place - 1])));

// Practice

export const BLOCKED = [0, 0.01].map((share) => EVEN.map((_, n) => (n + 1 === START ? share : (1 - share) / (PLACES - 1)))); // the map says that nobody can stand where the robot is
export const HALL = { places: 5, doors: [3], robots: 20, door: 0.9, wall: 0.2 };
export const FLEET = { broken: 10, finds: 0.9, errs: 0.1 };

// Build: two bags with ten beans each

export const BAG = { dark: 7, beans: 10, sure: 0.9, games: 10, enough: 5 };
/** How sure one is of the bag with more dark beans, after so many dark and so many plain ones. */
export function bagBelief(dark, plain) {
  const often = BAG.dark / BAG.beans;
  const [more, less] = [often ** dark * (1 - often) ** plain, (1 - often) ** dark * often ** plain];
  return more / (more + less);
}
export const LEAD = 1 + many(20, (n) => bagBelief(n + 1, 0)).findIndex((one) => one >= BAG.sure); // so many more of one colour are enough
/** A game that is over: its draws were enough for one of the bags. */
export const over = (draws) => Math.abs(sum(draws.map((dark) => (dark ? 1 : -1)))) >= LEAD;

/** Random numbers from 0 to 1 that are the same each time (mulberry32). */
function generator(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** The numbers from 0 to `count` − 1 in a mixed order. */
export function scattered(count, seed) {
  const random = generator(seed);
  return many(count, (n) => [random(), n]).sort(([a], [b]) => a - b).map(([, n]) => n);
}
/** Games that a program plays: how many draws each took, and whether its bag was the right one. */
export function played(count, seed) {
  const random = generator(seed);
  return many(count, () => {
    const more = random() < 0.5;
    const draws = [];
    while (!over(draws)) draws.push(random() < (more ? BAG.dark : BAG.beans - BAG.dark) / BAG.beans);
    return { draws: draws.length, right: bagBelief(draws.filter(Boolean).length, draws.filter((dark) => !dark).length) > 0.5 === more };
  });
}

export const EXAMPLE = played(100, 838); // picked so that they look as such games do most often

// What somebody types, and the name of the reply

const near = (value, goal, off = 0.6) => Math.abs(value - goal) <= off;
export function judgeHall(typed) {
  const value = typed < 1 ? typed * 100 : typed;
  if (near(value, (100 * 18) / 34, 1)) return "right";
  if (near(value, 90)) return "sensor";
  if (near(value, 18)) return "count";
  return near(value, 34) ? "left" : near(value, 20) ? "old" : "wrong";
}
export function judgeFleet(typed) {
  const value = typed < 1 ? typed * 100 : typed;
  if (near(value, 9, 0.2)) return "count";
  if (near(value, (100 * 9) / 108, 0.5)) return "right";
  return near(value, 90) ? "finds" : near(value, 1, 0.1) ? "old" : "wrong";
}
export function judgeBean(typed) {
  const value = typed < 1 ? typed * 100 : typed;
  if (near(value, 70)) return "right";
  if (near(value, 35)) return "count";
  return near(value, 50) ? "old" : near(value, 7) ? "beans" : "wrong";
}
