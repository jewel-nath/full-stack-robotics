// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and table.test.js follows its wires. The 555 of the lesson on PWM gives short pulses this
// time, and a hobby servo reads them. The last two steps have another table, with an old stepper: old.js.

import { KIT as OHMS } from "./motors.js";

export const [KIT, CHIP, CLOCK, MEASURE, SERVO, TURN, QUICK, OLD, LIGHT] = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // the steps: what one needs, the chip, what makes it a clock, its output, the servo on it, a hand at the knob and at the arm, pulses twice as often, an old stepper, and light from it

/** The holes of the chip's legs, from 1 to 8. Its notch looks to the left. */
export const LEGS = ["E17", "E18", "E19", "E20", "F20", "F19", "F18", "F17"];

/** Everything with legs, each in its hole. The leg where the current goes in comes first: the plain end of the diode, the long leg of the LED and of the large capacitor. */
export const THINGS = {
  chip: { kind: "chip", legs: LEGS }, first: { kind: "ohms", ohms: OHMS.first, legs: ["+30", "J30"] }, fixed: { kind: "ohms", ohms: OHMS.fixed, legs: ["I30", "I24"] }, knob: { kind: "knob", legs: ["F24", "F26", "F28"] },
  fills: { kind: "diode", legs: ["I18", "I22"] }, slow: { kind: "ohms", ohms: OHMS.slow, legs: ["J18", "J22"] }, quick: { kind: "ohms", ohms: OHMS.quick, legs: ["J18", "J22"] }, small: { kind: "ceramic", legs: ["A18", "N16"] },
  saver: { kind: "ohms", ohms: OHMS.led, legs: ["C19", "C13"] }, led: { kind: "led", legs: ["A13", "N14"] }, helper: { kind: "can", legs: ["P23", "N22"] },
};
/** The wires. "+" and "−" name the rails above the board, P and N those below it. */
export const WIRES = {
  plus: ["battery +", "P2"], minus: ["battery −", "N2"], zero: ["A17", "N17"], awake: ["A20", "P20"], supply: ["+17", "J17"], join: ["+3", "P3"], both: ["D18", "G19"],
  wiper: ["G26", "G18"], watched: ["H19", "H22"], servoPlus: ["P27", "servo +"], servoMinus: ["N27", "servo −"], order: ["B19", "servo signal"],
};
const BRAIN = ["chip", "zero", "awake", "supply", "join", "both"];
const FILLS = ["first", "fixed", "knob", "wiper", "fills", "watched", "slow", "small"];
const BEAT = [...FILLS, "saver", "led", "plus", "minus"];
const DRIVES = ["helper", "servoPlus", "servoMinus", "order"];
const READS = ["C19", "N29"]; // where the meter's probes are, the red one first

/** The light from the old stepper, in empty columns of the same board. The long leg of an LED comes first. */
export const GLOWS = { saver: ["I5", "I9"], lamps: [["F9", "F10"], ["G10", "G9"]], coil: ["J5", "J10"] };

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the meter's `dial` and `probes`, whether a hand `turns` the knob or `pushes` the arm. `spots` are only shown. */
export const STEPS = {
  [CHIP]: { begins: [], cells: 0, lines: [{ add: ["chip"] }, { add: ["zero", "awake"] }, { add: ["supply", "join"] }, { add: ["both"] }] },
  [CLOCK]: { begins: BRAIN, cells: 0, lines: [{ add: ["first", "fixed"] }, { add: ["knob", "wiper"] }, { add: ["fills", "watched"] }, { add: ["slow"] }, { add: ["small"] }] },
  [MEASURE]: { begins: [...BRAIN, ...FILLS], cells: 0, lines: [{ add: ["saver", "led"] }, { add: ["plus", "minus"], cells: 4 }, { dial: "V", probes: READS }] },
  [SERVO]: { begins: [...BRAIN, ...BEAT], cells: 4, dial: "V", probes: READS, lines: [{ cells: 3, add: ["helper"] }, { add: ["servoPlus", "servoMinus"] }, { add: ["order"] }, { cells: 4 }] },
  [TURN]: { begins: [...BRAIN, ...BEAT, ...DRIVES], cells: 4, dial: "V", probes: READS, lines: [{ turns: true, spots: ["F26"] }, { turns: false, pushes: true, spots: ["servo arm"] }, { pushes: false, spots: ["servo arm"] }] },
  [QUICK]: { begins: [...BRAIN, ...BEAT, ...DRIVES], cells: 4, dial: "V", probes: READS, lines: [{ spots: ["C19", "N29"] }, { cells: 3, take: ["slow"] }, { add: ["quick"], cells: 4 }, { spots: ["C19", "N29"] }] },
};

/** What lies there after these lines were ticked off. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", probes = null, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes, turns: false, pushes: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes", "turns", "pushes"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** The resistor through which the capacitor empties while the clock runs, or null while it does not. */
export function runs({ lies, cells }) {
  const rest = ["slow", "quick"].find((one) => lies.has(one));
  return cells === 4 && rest && [...BRAIN, ...BEAT].every((one) => one === "slow" || lies.has(one)) ? OHMS[rest] : null;
}
