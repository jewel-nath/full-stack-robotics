// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and pwm.test.js follows its wires. A motor on its MOSFET is switched by hand first.
// Then a 555 becomes a clock that does it: a capacitor fills through one part of a knob and empties through the other.

import { KIT as OHMS } from "./pwm.js";

export const [KIT, HAND, CHIP, HOW, TURN, CLOCK, TIME, QUICK, RUN] = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // the steps: what one needs, the motor by hand, the chip, how it keeps time and what the knob does (timer.js draws these two), what makes it a clock, its times, 10,000 times faster, the motor on the clock

/** The holes of the chip's legs, from 1 to 8. Its notch looks to the left. */
export const LEGS = ["E17", "E18", "E19", "E20", "F20", "F19", "F18", "F17"];

/** Everything with legs, each in its hole. The leg where the current goes in comes first: the plain end of a diode, the long leg of the LED and of the large capacitor. */
export const THINGS = {
  fet: { kind: "fet", legs: ["E6", "E7", "E8"] }, leak: { kind: "ohms", ohms: OHMS.leak, legs: ["B6", "N6"] }, guard: { kind: "diode", legs: ["D7", "D12"] },
  chip: { kind: "chip", legs: LEGS }, first: { kind: "ohms", ohms: OHMS.first, legs: ["+18", "J18"] }, fills: { kind: "diode", legs: ["G18", "G24"] }, empties: { kind: "diode", legs: ["I28", "I18"] },
  knob: { kind: "knob", legs: ["F24", "F26", "F28"] }, wiper: { kind: "ohms", ohms: OHMS.wiper, legs: ["H19", "H26"] },
  can: { kind: "can", legs: ["A18", "N16"] }, small: { kind: "ceramic", legs: ["A18", "N16"] }, helper: { kind: "can", legs: ["P22", "N21"] },
  saver: { kind: "ohms", ohms: OHMS.led, legs: ["C19", "C13"] }, led: { kind: "led", legs: ["A13", "N14"] },
};
/** The wires. "+" and "−" name the rails above the board, P and N those below it. "end gate" and "end plus" are free ends that a hand brings together. */
export const WIRES = {
  plus: ["battery +", "P2"], minus: ["battery −", "N2"], out: ["A8", "N8"], feed: ["P11", "A12"], motorHigh: ["C12", "motor 1"], motorLow: ["C7", "motor 2"],
  gateOpen: ["C6", "end gate"], touch: ["P5", "end plus"], gateClock: ["C6", "B19"],
  zero: ["A17", "N17"], awake: ["A20", "P20"], supply: ["+17", "J17"], join: ["+3", "P3"], both: ["D18", "G19"],
};
const RIG = ["fet", "leak", "guard", "out", "feed", "plus", "minus"];
const BRAIN = ["chip", "zero", "awake", "supply", "join", "both"];
const BEAT = ["first", "fills", "empties", "knob", "wiper", "saver", "led"];

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the meter's `dial`, where its `probes` are, the red one first,
 * whether the two free ends touch again and again (`taps`), and whether a hand turns the knob (`turns`).
 */
export const STEPS = {
  [HAND]: { begins: [], cells: 0, lines: [{ add: ["fet", "out", "leak"] }, { add: ["guard", "feed", "motorHigh", "motorLow"] }, { add: ["gateOpen", "touch"] }, { add: ["plus", "minus"], cells: 4 }, { taps: true }, { taps: false, cells: 3, take: ["touch", "motorHigh", "motorLow"] }] },
  [CHIP]: { begins: [...RIG, "gateOpen"], cells: 3, lines: [{ add: ["chip"] }, { add: ["zero", "awake"] }, { add: ["supply", "join"] }, { add: ["both"] }] },
  [CLOCK]: { begins: [...RIG, "gateOpen", ...BRAIN], cells: 3, lines: [{ add: ["first"] }, { add: ["fills"] }, { add: ["empties"] }, { add: ["knob"] }, { add: ["wiper"] }, { add: ["can"] }, { add: ["saver", "led"] }, { cells: 4 }] },
  [TIME]: { begins: [...RIG, "gateOpen", ...BRAIN, ...BEAT, "can"], cells: 4, lines: [{ spots: ["F26"] }, {}, {}, { dial: "V", probes: ["C19", "N22"] }] },
  [QUICK]: { begins: [...RIG, "gateOpen", ...BRAIN, ...BEAT, "can"], cells: 4, dial: "V", probes: ["C19", "N22"], lines: [{ cells: 3, take: ["can"] }, { add: ["small"] }, { cells: 4 }, { spots: ["C19", "N22"] }] },
  [RUN]: { begins: [...RIG, "gateOpen", ...BRAIN, ...BEAT, "small"], cells: 4, dial: "V", probes: ["C19", "N22"], lines: [{ cells: 3, probes: null, take: ["gateOpen"], add: ["gateClock"] }, { add: ["helper"] }, { add: ["motorHigh", "motorLow"], cells: 4 }, { turns: true, spots: ["F26"] }, { turns: false, cells: 3 }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probes, taps, turns }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", probes = null, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes, taps: false, turns: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes", "taps", "turns"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** Whether the clock runs, and how fast: "slow", "fast" or null. */
export function runs({ lies, cells }) {
  if (cells < 4 || ![...BRAIN, ...BEAT, "plus", "minus"].every((one) => lies.has(one))) return null;
  return lies.has("can") ? "slow" : lies.has("small") ? "fast" : null;
}
