// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and amp.test.js works out its volts.

import { BATTERY, KIT, MOTOR, ceiling, gain } from "./amp.js";

export const [PARTS, CHIP, TINY, LARGER, LESS, CEILING, MOTORED, RUN] = [0, 1, 2, 3, 4, 5, 6, 7]; // the steps: what one needs, the chip and its supply, a small voltage, 11 times, 6 times, more than it can give, a motor with its shunt, what it takes

/** The holes of the chip's legs, from 1 to 8. Its notch looks to the left. */
export const LEGS = ["E11", "E12", "E13", "E14", "F14", "F13", "F12", "F11"];

/** Everything with two legs, each in its hole. */
export const THINGS = {
  chip: { kind: "chip", legs: LEGS },
  ten: { kind: "ohms", ohms: KIT.upper, legs: ["D23", "D18"] }, small: { kind: "ohms", ohms: KIT.lower, legs: ["A18", "N18"] },
  rf: { kind: "ohms", ohms: KIT.rf, legs: ["D6", "D11"] }, second: { kind: "ohms", ohms: KIT.rf, legs: ["B6", "B11"] },
  rg: { kind: "ohms", ohms: KIT.rg, legs: ["C1", "C6"] }, less: { kind: "ohms", ohms: KIT.small, legs: ["C1", "C6"] },
  shunt: { kind: "ohms", ohms: KIT.shunt, legs: ["D18", "D23"] },
};
/** The wires. The rails below the board are P and N here, for + and − stand for the upper ones. "pin red" and "pin black" are free ends, bitten by the two clip leads. */
export const WIRES = {
  plus: ["battery +", "+2"], minus: ["battery −", "-2"], join: ["-24", "N24"],
  feed: ["+11", "J11"], zero: ["A14", "N14"], idle: ["H12", "H13"],
  source: ["+23", "E23"], signal: ["B18", "B13"], follow: ["E18", "G14"],
  back: ["A6", "A12"], foot: ["A1", "N2"], near: ["A1", "B23"],
  low: ["-4", "pin black"], reads: ["C18", "pin red"], output: ["C11", "pin red"],
  drain: ["A23", "N23"], motorPlus: ["+20", "motor +"], motorMinus: ["C18", "motor −"],
};
const LEADS = ["plus", "minus"];
const SUPPLY = ["chip", "feed", "zero", "join", "idle"];
const SOURCE = ["source", "ten", "small", "signal", "follow"];
const LOOP = ["rf", "back", "foot"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, and the `dial`. */
export const STEPS = {
  [CHIP]: { begins: [], cells: 0, lines: [{ add: ["chip"] }, { add: ["feed"] }, { add: ["zero"] }, { add: ["join"] }, { add: ["idle"] }] },
  [TINY]: { begins: SUPPLY, cells: 0, lines: [{ add: ["source"] }, { add: ["ten"] }, { add: ["small"] }, { add: ["signal"] }, { add: ["follow"] }, { dial: "V" }, { add: ["low", "reads"] }, { add: LEADS, cells: 4 }] },
  [LARGER]: { begins: [...SUPPLY, ...SOURCE, ...LEADS, "low", "reads"], cells: 4, dial: "V", lines: [{ cells: 3 }, { add: ["rf"] }, { add: ["rg"] }, { add: ["back"] }, { add: ["foot"] }, { take: ["reads"], add: ["output"] }, { cells: 4 }] },
  [LESS]: { begins: [...SUPPLY, ...SOURCE, ...LOOP, ...LEADS, "rg", "low", "output"], cells: 4, dial: "V", lines: [{ cells: 3 }, { add: ["second"] }, { cells: 4 }] },
  [CEILING]: { begins: [...SUPPLY, ...SOURCE, ...LOOP, ...LEADS, "rg", "second", "low", "output"], cells: 4, dial: "V", lines: [{ cells: 3 }, { take: ["second"] }, { take: ["rg"], add: ["less"] }, { cells: 4 }] },
  [MOTORED]: { begins: [...SUPPLY, ...SOURCE, ...LOOP, ...LEADS, "less", "low", "output"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["source", "ten", "small"] }, { take: ["less"], add: ["rg"] }, { add: ["shunt"] }, { add: ["drain"] }, { take: ["foot"], add: ["near"] }, { add: ["motorMinus", "motorPlus"] }] },
  [RUN]: { begins: [...SUPPLY, "signal", "follow", "rf", "back", "near", "rg", ...LEADS, "low", "output", "shunt", "drain", "motorMinus", "motorPlus"], cells: 3, dial: "V", lines: [{ cells: 4 }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** The V at the small voltage and at the output, and the A of the motor. Null is what nothing decides. */
export function volts({ lies, cells }, battery = BATTERY) {
  const has = (...names) => names.every((name) => lies.has(name));
  if (cells < 4 || !has("plus", "minus")) return { plus: null, out: null, amps: 0, live: false };
  const runs = has("shunt", "drain", "motorPlus", "motorMinus");
  const plus = runs ? MOTOR.free * KIT.shunt : has("source", "ten", "small", "join") ? (battery * KIT.lower) / (KIT.upper + KIT.lower) : null;
  const works = has(...SUPPLY, "signal", "rf", "back") && (has("rg") || has("less")) && (has("foot") || has("near"));
  const rf = has("second") ? KIT.rf / 2 : KIT.rf;
  const out = works && plus !== null ? Math.min(ceiling(battery, "lm"), plus * gain(rf, has("less") ? KIT.small : KIT.rg)) : null;
  return { plus, out, amps: runs ? MOTOR.free : 0, live: true };
}
