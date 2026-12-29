// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and adc.test.js works out its volts.

import { KIT, reaches, ruler } from "./adc.js";

export const [PARTS, STAIRS, ENDS, HALF, CHIP, KNOB, GAME, VOLTS, FOURTH] = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // the steps: what one needs, the stairs, how long the ruler is, its middle, the chip and the LED, the knob joins in, three questions, the volts, a fourth question

/** The holes of the chip's legs, from 1 to 8. Its notch looks to the left. */
export const LEGS = ["E1", "E2", "E3", "E4", "F4", "F3", "F2", "F1"];
export const FOOT = [7, 10, 13, 16, 19, 22, 25, 28]; // the column of each stair, from the first to the eighth
/** The hole at which one asks a stair, from 1 to 8. 6.5 is the one between 6 and 7. */
export const asked = (n) => (n === 6.5 ? "J23" : `A${FOOT[n - 1]}`);

const ohms = (...legs) => ({ kind: "ohms", ohms: KIT.each, legs });
/** Everything with legs, each in its hole. The LED's long leg comes first. The knob's middle leg is the contact that slides. */
export const THINGS = {
  first: ohms("N5", "E7"), ...Object.fromEntries(FOOT.slice(1).map((n, k) => [`stair${k + 2}`, ohms(`B${FOOT[k]}`, `E${n}`)])), ninth: ohms("D28", "G28"), tenth: ohms("I28", "+28"),
  knob: { kind: "knob", legs: ["H17", "H19", "H21"] },
  chip: { kind: "chip", legs: LEGS }, saver: ohms("H5", "H10"), led: { kind: "led", legs: ["I10", "I14"] },
  under: { kind: "ohms", ohms: KIT.half, legs: ["D22", "G23"] }, over: { kind: "ohms", ohms: KIT.half, legs: ["D25", "H23"] },
};
/** The wires. The rails below the board are P and N here, for + and − stand for the upper ones. The trial wire leads from leg 2 to the stair that is asked. */
export const WIRES = {
  plus: ["battery +", "+4"], minus: ["battery −", "-4"], join: ["-2", "N2"], ground: ["-14", "J14"], low: ["G14", "G17"], high: ["G21", "C28"],
  feed: ["+2", "J1"], zero: ["A4", "N4"], idle: ["G2", "G3"], output: ["C1", "G5"], signal: ["F19", "I4"], follow: ["C3", "H4"], trial: ["A2", null],
};
const LADDER = ["join", "ground", "first", ...FOOT.slice(1).map((_, k) => `stair${k + 2}`), "ninth", "tenth"];
const RULER = [...LADDER, "knob", "low", "high", "plus", "minus"];
const LISTENS = ["chip", "feed", "zero", "idle", "output", "saver", "led"];
const ALL = [...RULER, ...LISTENS, "signal", "follow", "trial"];
const BLACK = "N5";
export const TOP = "D28"; // where the ruler ends

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, where the red
 * `probe` is, which stair is `asked`, and how far the knob is `turned`, as a part of its way.
 */
export const STEPS = {
  [STAIRS]: { begins: [], cells: 0, lines: [{ add: ["join", "ground"] }, { add: ["first"] }, { add: LADDER.filter((name) => name.startsWith("stair")) }, { add: ["ninth", "tenth"] }] },
  [ENDS]: { begins: LADDER, cells: 0, lines: [{ add: ["knob"] }, { add: ["low", "high"] }, { dial: "V" }, { add: ["plus", "minus"], cells: 4 }, { probe: TOP }] },
  [HALF]: { begins: RULER, cells: 4, dial: "V", probe: TOP, lines: [{ probe: "B16" }] },
  [CHIP]: { begins: RULER, cells: 4, dial: "V", lines: [{ cells: 3 }, { add: ["chip"] }, { add: ["feed", "zero"] }, { add: ["idle"] }, { add: ["output", "saver"] }, { add: ["led"] }] },
  [KNOB]: { begins: [...RULER, ...LISTENS], cells: 3, dial: "V", turned: 0.3, lines: [{ add: ["signal"] }, { add: ["follow"] }, { add: ["trial"], asked: 4 }, { cells: 4 }, { turned: 0.04 }, { turned: 0.9 }] },
  [GAME]: { begins: ALL, cells: 4, dial: "V", asked: 4, turned: 0.66, lines: [] },
  [VOLTS]: { begins: ALL, cells: 4, dial: "V", asked: 5, turned: 0.66, lines: [{ probe: "H19" }] },
  [FOURTH]: { begins: ALL, cells: 4, dial: "V", asked: 5, turned: 0.66, lines: [{ asked: 6, turned: 0.84 }, { asked: 7 }, { cells: 3, add: ["under", "over"] }, { asked: 6.5, cells: 4 }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probe, asked, turned }. */
export function table(kind, ticked) {
  const { begins, lines, ...rest } = STEPS[kind];
  const now = { lies: new Set(begins), dial: "OFF", probe: null, asked: null, turned: 0.5, ...rest };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probe", "asked", "turned"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** The ends of a wire: that of the trial wire goes from stair to stair. */
export const ends = (name, now) => (name === "trial" ? [WIRES.trial[0], asked(now.asked)] : WIRES[name]);

/** V of each strip that has any, and A through the LED: { high: { hole: V }, amps, lit }. */
export function volts(now, battery = KIT.cells) {
  const has = (...names) => names.every((name) => now.lies.has(name));
  if (now.cells < 4 || !has("plus", "minus")) return { high: {}, amps: 0, lit: false };
  const top = has(...LADDER, "low", "high") ? ruler(battery) : (battery * KIT.stairs) / (KIT.stairs + KIT.above);
  const high = { "battery +": battery, "battery −": 0, "+4": battery, "-4": 0, "+2": battery, "-2": 0, "-14": 0, N2: 0, N4: 0, N5: 0, J14: 0, G14: 0, I14: 0, A4: 0 };
  FOOT.forEach((column, n) => ["A", "B", "C", "D", "E"].forEach((row) => (high[row + column] = (top * (n + 1)) / 8)));
  Object.assign(high, { G21: top, H21: top, J23: (top * 6.5) / 8 });
  const knob = top * now.turned;
  for (const hole of ["H19", "F19", "I4", "H4", "C3"]) high[hole] = knob;
  const trial = has("trial") && now.asked ? high[asked(now.asked)] : null;
  if (trial !== null) high.A2 = trial;
  const works = has(...LISTENS, "signal", "follow", "trial") && trial !== null;
  const lit = works && knob > trial;
  if (works) high.C1 = high.G5 = lit ? reaches(battery) : 0;
  return { high, lit, amps: lit ? (reaches(battery) - KIT.red) / KIT.each : 0 };
}
