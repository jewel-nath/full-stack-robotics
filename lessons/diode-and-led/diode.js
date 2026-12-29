// The numbers of this lesson: how much flows through a diode at how many volts, and what a battery with a resistor makes of it. The curves are read from
// the lines of the makers' graphs, typical parts at 25 °C. What the graph of the 1N4007 leaves out, below 10 mA, is its first piece drawn on.

export const FULL = 6; // V: four AA cells
export const CELL = 1.5;
export const FRESH = 1.6; // V of a new cell, and of one that is half used
export const USED = 1.2;

/** [V, mA] on the way up, each as its maker draws it. */
const CURVES = {
  rect: [[0.621, 10.2], [0.767, 146], [0.839, 440], [0.921, 1260], [0.96, 1870], [1.004, 2630]], // Vishay 88503, Fig. 4
  schottky: [[0.174, 11], [0.195, 20], [0.226, 50], [0.25, 100], [0.281, 200], [0.303, 300], [0.334, 500], [0.36, 700], [0.391, 1000], [0.432, 1500], [0.466, 2000]], // Vishay 88525, Fig. 3
  red: [[1.577, 0.104], [1.672, 1.01], [1.704, 2.02], [1.775, 5.01], [1.862, 10], [2.005, 19.7], [2.219, 39.3], [2.425, 58.7], [2.654, 77.5]], // Vishay 83055, Fig. 5
};

/** What the makers' tables say. `step` is VF: typical for the LEDs, at `at` mA. `bears` is the A it bears for good, `back` the V it bears backwards. */
export const PARTS = {
  rect: { name: "1N4007", most: 1.1, bears: 1, back: 1000, leaks: 0.005 }, // `most` V at 1 A, `leaks` mA backwards
  schottky: { name: "1N5819", most: 0.6, bears: 1, back: 40, leaks: 1 },
};
export const LEDS = { // Vishay TLUR5400, Kingbright WP7113SGD and WP7113QBC/D
  red: { step: 2, at: 20, nm: 630, back: 6 }, green: { step: 2.2, at: 20, nm: 568, back: 5 }, blue: { step: 3.3, at: 20, nm: 465, back: 5 },
};
export const LIMIT = 20; // mA that the red one bears for good
export const COOLER = 0.0019; // V less for each °C warmer: Kingbright WP7113ID
export const SOLD = [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000]; // Ω: the row E12

export const SAVER = 330; // Ω, the resistor of most screens and of Build
export const SMALL = 1000; // Ω, the other one of Build
export const COMPARE = 50; // Ω, whose straight line stands beside the diode's
export const ROBOT = { amps: 1, asks: 2 }; // A, assumed: the first robot, and that of the last question

/** Each curve as a smooth line through its points: [V, ln mA, and how fast ln mA grows there]. It never swings beyond them. */
const SMOOTH = Object.fromEntries(Object.entries(CURVES).map(([part, points]) => {
  const all = points.map(([volts, milli]) => [volts, Math.log(milli)]);
  const steep = all.slice(1).map(([v, l], n) => (l - all[n][1]) / (v - all[n][0]));
  return [part, all.map(([v, l], n) => [v, l, n && steep[n] ? (2 * steep[n - 1] * steep[n]) / (steep[n - 1] + steep[n]) : steep[Math.min(n, steep.length - 1)]])];
}));

/** mA through it at so many volts. Beyond the ends of the maker's graph its line goes on straight, as it would on his paper. */
export function flows(part, volts) {
  if (volts <= 0) return 0;
  const curve = SMOOTH[part];
  const next = curve.findIndex(([v]) => v >= volts);
  if (next <= 0) {
    const [v, l, slope] = next ? curve.at(-1) : curve[0];
    return Math.exp(l + slope * (volts - v));
  }
  const [[v1, l1, s1], [v2, l2, s2]] = [curve[next - 1], curve[next]];
  const [wide, t] = [v2 - v1, (volts - v1) / (v2 - v1)];
  return Math.exp((1 + 2 * t) * (1 - t) ** 2 * l1 + t * (1 - t) ** 2 * wide * s1 + t * t * (3 - 2 * t) * l2 + t * t * (t - 1) * wide * s2);
}
/** V on it at so many mA. */
export function keeps(part, milli) {
  let [low, high] = [0, 5];
  for (let n = 0; n < 40; n++) {
    const middle = (low + high) / 2;
    if (flows(part, middle) < milli) low = middle;
    else high = middle;
  }
  return low;
}

/** What flows when a battery drives these parts through a resistor: { milli, each: V on every part, rest: V on the resistor }. KVL decides. */
export function settle(battery, ohms, ...parts) {
  let [low, high] = [1e-9, (battery / ohms) * 1000];
  for (let n = 0; n < 60; n++) {
    const milli = Math.sqrt(low * high);
    const falls = parts.reduce((sum, one) => sum + keeps(one, milli), (milli / 1000) * ohms);
    if (falls > battery) high = milli;
    else low = milli;
  }
  return { milli: low, each: parts.map((one) => keeps(one, low)), rest: (low / 1000) * ohms };
}

/** The sum of the lesson: which resistor for so many mA, and which one of the shop. */
export function choose(battery, step, milli) {
  const left = battery - step;
  const exact = left / (milli / 1000);
  const sold = SOLD.find((one) => one >= exact - 0.01) ?? SOLD.at(-1);
  return { left, exact, sold, real: (left / sold) * 1000 };
}

/** What a guard diode takes from a robot: V on it, V that are left, and W that become heat. */
export function guard(part, amps, battery = FULL) {
  const step = keeps(part, amps * 1000);
  return { step, left: battery - step, watts: step * amps };
}

/** How much energy one flash of light holds, in V that a charge must have come down for it: 1240 ÷ nm. */
export const flash = (nm) => 1240 / nm;

/** 1.5, 0.33 or −2: as few digits as it needs. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0).replace("-", "−");
/** mA with the digits that count: 12, 4.2 and 0.4. */
export const mA = (milli) => show(milli, milli >= 9.95 ? 0 : 1);

const near = (value, goal, off) => Math.abs(value - goal) <= off;
const between = (value, from, to) => value >= from && value <= to;

/** Practice 3: blue instead of red on 6 V and 330 Ω, in mA. */
export function judgeBlue(value) {
  if (between(value, 7.8, 9.2)) return "right";
  if (between(value, 0.0078, 0.0092)) return "amps";
  if (near(value, 12, 0.6)) return "red";
  if (near(value, 18, 0.5)) return "whole";
  if (near(value, 10, 0.1)) return "step";
  return "wrong";
}

/** Build, in V, with the learner's own battery of 4.8 to 6.4 V. */
const kinds = (rows) => (value) => rows.find(([, from, to]) => between(Math.abs(value), from, to))?.[0] ?? "off";
export const judgeRest = kinds([["none", 0, 0.1], ["diode", 0.4, 0.95], ["right", 3.9, 5.95], ["whole", 5.95, 6.9]]);
export const judgeBack = kinds([["none", 0, 0.1], ["forward", 0.4, 0.95], ["right", 4.3, 6.9]]);
export const judgeLed = kinds([["none", 0, 0.1], ["right", 1.5, 2.3], ["blue", 2.4, 3.4], ["whole", 4.3, 6.9]]);
export const judgeThird = kinds([["none", 0, 0.1], ["diode", 0.35, 0.95], ["led", 1.5, 2.1], ["right", 2.2, 4.3], ["whole", 4.4, 6.9]]);
