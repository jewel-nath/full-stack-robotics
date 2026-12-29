// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and level.test.js follows the current through it. The pin that listens is the
// gate of a MOSFET, and an LED shows what it reads.

import { PARTS as MOSFETS, RED, SAVER } from "../mosfet/mosfet.js";
import { FULL } from "./level.js";

export const BEGINS = MOSFETS.logic.opens; // V at which an IRLZ44N begins, where the learner has not measured their own
export const [PARTS, ALONE, DOWN, UP, TWO, KNOB, READ] = [0, 1, 2, 3, 4, 5, 6]; // the steps: what one needs, a button without a resistor, a pull-down, a pull-up, two buttons on one wire, the knob, and what its number says

/** Everything with legs, each in its hole. The MOSFET: gate, drain, source. The LED's long leg comes first. The knob's middle leg is the contact that slides. */
export const THINGS = {
  fet: { kind: "fet", legs: ["E11", "E12", "E13"] }, led: { kind: "led", legs: ["D17", "D12"] }, saver: { kind: "ohms", ohms: SAVER, legs: ["B22", "B17"] },
  left: { kind: "key", legs: ["E2", "E4", "F2", "F4"] }, right: { kind: "key", legs: ["E7", "E9", "F7", "F9"] },
  pullDown: { kind: "ohms", ohms: 10000, legs: ["B11", "N11"] }, pullUp: { kind: "ohms", ohms: 10000, legs: ["B11", "P11"] }, knob: { kind: "knob", legs: ["E2", "E4", "E6"] },
};
export const WIRES = {
  plus: ["battery +", "P2"], minus: ["battery −", "N2"], out: ["A13", "N14"], feed: ["P22", "A22"], line: ["C4", "C11"],
  leftPlus: ["P3", "A2"], leftMinus: ["N3", "A2"], rightMinus: ["N8", "A7"], join: ["D9", "D11"], knobPlus: ["P6", "A6"],
};
const RIG = ["plus", "minus", "fet", "out", "led", "saver", "feed"];
const READS = ["B11", "N5"];

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, where the `probes` are, the red one first, which
 * buttons are `pressed`, and how the `knob` is turned: "dark", or to where the LED "begins".
 */
export const STEPS = {
  [ALONE]: { begins: [], cells: 0, lines: [{ add: ["fet"] }, { add: ["led", "saver"] }, { add: ["out", "feed"] }, { add: ["left"] }, { add: ["leftPlus", "line"] }, { add: ["plus", "minus"], cells: 4 }, { pressed: ["left"] }, { pressed: [] }] },
  [DOWN]: { begins: [...RIG, "left", "leftPlus", "line"], cells: 4, gate: FULL, lines: [{ add: ["pullDown"] }, { taps: "left" }, { dial: "V", probes: READS }] },
  [UP]: { begins: [...RIG, "left", "leftPlus", "line", "pullDown"], cells: 4, dial: "V", lines: [{ cells: 3 }, { take: ["pullDown"], add: ["pullUp"] }, { take: ["leftPlus"], add: ["leftMinus"] }, { cells: 4, taps: "left" }, { probes: READS }] },
  [TWO]: { begins: [...RIG, "left", "leftMinus", "line", "pullUp"], cells: 4, dial: "V", lines: [{ cells: 3, add: ["right"] }, { add: ["rightMinus", "join"] }, { cells: 4 }, { pressed: ["left"] }, { pressed: ["right"] }, { pressed: ["left", "right"] }] },
  [KNOB]: { begins: [...RIG, "left", "leftMinus", "line", "pullUp", "right", "rightMinus", "join"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["left", "right", "pullUp"] }, { add: ["knob"] }, { add: ["knobPlus"] }, { cells: 4, turned: "dark" }, { turned: "begins" }, { probes: ["E11", "N5"] }, { cells: 3, probes: null }] },
};

/** What lies there after these lines were ticked off, and `gate`: V that an open gate has kept. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", gate = 0, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, gate, probes: null, pressed: [], taps: null, turned: "dark" };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    now.taps = null;
    for (const name of ["cells", "dial", "probes", "pressed", "taps", "turned"]) if (name in line) now[name] = line[name];
    if (now.pressed.length && now.cells === 4) now.gate = FULL;
  });
  return now;
}

/** V at the gate. A pressed button is stronger than 10 kΩ, and without either it keeps what it has. `begins`: V at which the learner's LED begins to glow. */
export function gate({ lies, gate: kept, turned }, pressed, begins = BEGINS) {
  if (lies.has("knob") && lies.has("knobPlus")) return turned === "dark" ? begins * 0.75 : begins;
  if (pressed.includes("left") && lies.has("line")) return lies.has("leftPlus") ? FULL : 0;
  if (pressed.includes("right") && lies.has("join")) return 0;
  if (!lies.has("pullDown") && !lies.has("pullUp")) return kept;
  return lies.has("pullUp") ? FULL : 0;
}

/** A through the LED, and how high each strip is, in V above the battery's −: { amps, gate, high: { hole: V } }. */
export function volts(now, pressed = now.pressed, begins = BEGINS) {
  const { lies, cells } = now;
  if (cells < 4 || !lies.has("plus")) return { amps: 0, gate: null, high: {} };
  const own = gate(now, pressed, begins);
  const share = Math.max(0, Math.min(1, (own - begins) / 0.03 + 0.12)) * (own >= begins ? 1 : 0); // it begins to glow, and a little higher it shines fully
  const known = { "battery +": FULL, "battery −": 0 };
  for (const [name, [a, b]] of Object.entries(WIRES)) if (lies.has(name)) for (const [end, other] of [[a, b], [b, a]]) if ("PN".includes(end[0])) Object.assign(known, { [end]: end[0] === "P" ? FULL : 0, [other]: end[0] === "P" ? FULL : 0 });
  Object.assign(known, { N5: 0, C4: own, C11: own, B11: own, E11: own, D9: own, D11: own });
  return { amps: (share * (FULL - RED)) / SAVER, gate: own, high: known };
}

/** What the makers promise of the two MOSFETs, the one that begins there first: { name, low: V up to which it is surely off, high: V from which it is surely fully on }. */
export function promised(begins = BEGINS) {
  const { logic, plain } = MOSFETS;
  return (begins > 2.8 ? [plain, logic] : [logic, plain]).map(({ name, starts, rows }) => ({ name, low: starts[0], high: rows.at(-1)[0] }));
}
