// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and spike.test.js follows the current through it. There are two circuits: the
// small coil of the lesson on the inductor, whose flash the diode takes away, and then the motor on a MOSFET.

import { FLASHER, FULL, MOTOR_OHMS, TEST as OHMS, TURNS } from "./spike.js";

export const [KIT, FLASH, QUIET, TEST, RUN, LOOK] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, the flash of the coil, the diode takes it away, which way round the diode is, the motor runs, and what the meter says of it

/** Everything with legs, each in its hole. The leg where the current goes in comes first: the long one of an LED, the plain end of a diode. */
export const THINGS = {
  front: { kind: "ohms", ohms: FLASHER.ohms, legs: ["J3", "+8"] }, with: { kind: "led", legs: ["+10", "-12"] }, against: { kind: "led", legs: ["-15", "+17"] }, coil: { kind: "coil", legs: ["+20", "-22"] },
  catches: { kind: "diode", legs: ["-29", "+24"] }, backwards: { kind: "diode", legs: ["+24", "-29"] },
  fet: { kind: "fet", legs: ["E6", "E7", "E8"] }, leak: { kind: "ohms", ohms: 10000, legs: ["B6", "N6"] }, guard: { kind: "diode", legs: ["D7", "D12"] }, trial: { kind: "ohms", ohms: OHMS, legs: ["B3", "P3"] },
};
/** The wires. "free" is the end of the red one while it is in no hole, and "leg" the bare leg of the 22 Ω that it is brushed along. */
export const WIRES = {
  black: ["one −", "-2"], loose: ["one +", "free"], brush: ["one +", "leg"],
  minus: ["battery −", "N2"], tried: ["battery +", "A3"], plus: ["battery +", "P2"], feed: ["P14", "A12"], out: ["A8", "N8"], gatePlus: ["C6", "P5"], gateMinus: ["C6", "N4"], motorHigh: ["C12", "motor 1"], motorLow: ["C7", "motor 2"],
};
const COIL = ["front", "with", "against", "coil", "black"];
const RIG = ["fet", "out", "leak", "guard", "feed", "minus"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the meter's `dial`, and where its `probes` are, the red one first. */
export const STEPS = {
  [FLASH]: { begins: [], cells: 0, lines: [{ add: ["front"] }, { add: ["with"] }, { add: ["against"] }, { add: ["coil"] }, { add: ["black", "loose"], cells: 1 }, { take: ["loose"], add: ["brush"] }] },
  [QUIET]: { begins: [...COIL, "loose"], cells: 1, lines: [{ add: ["catches"] }, { take: ["loose"], add: ["brush"] }, { take: ["brush", "catches"], add: ["loose", "backwards"] }, { take: ["loose"], add: ["brush"] }, { take: ["brush"], add: ["loose"], cells: 0 }] },
  [TEST]: { begins: [], cells: 0, lines: [{ add: ["fet"] }, { add: ["out", "leak"] }, { add: ["guard"] }, { add: ["feed", "gatePlus"] }, { add: ["tried", "trial", "minus"], cells: 4 }, { dial: "V", probes: ["D12", "D7"] }] },
  [RUN]: { begins: [...RIG, "gatePlus", "tried", "trial"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["trial"] }, { take: ["tried"], add: ["plus"] }, { take: ["gatePlus"], add: ["gateMinus"] }, { add: ["motorHigh", "motorLow"] }, { cells: 4 }, { take: ["gateMinus"], add: ["gatePlus"] }, { take: ["gatePlus"], add: ["gateMinus"] }] },
  [LOOK]: { begins: [...RIG, "plus", "gateMinus", "motorHigh", "motorLow"], cells: 4, dial: "V", lines: [{ probes: ["D12", "D7"] }, { take: ["gateMinus"], add: ["gatePlus"] }, { take: ["gatePlus"], add: ["gateMinus"] }, { cells: 0, probes: null }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probes }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes: null };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** V that a freely turning motor makes itself: what its coil leaves over of the battery. */
export const OWN = FULL - TURNS.free * MOTOR_OHMS;

/** How high each strip is, in V above the battery's −, or null for what is joined to nothing. `own` is what the motor makes itself just now. */
export function volts({ lies, cells }, own = 0) {
  const has = (name) => lies.has(name);
  const live = cells === 4 && (has("plus") || (has("tried") && has("trial"))) && has("minus");
  const rail = live ? FULL : null;
  const high = live && has("feed") ? FULL : null;
  const on = live && has("gatePlus") && has("fet") && has("out");
  const drain = high === null ? null : on ? 0 : has("motorLow") ? FULL - own : FULL;
  return { on, turns: on && has("motorLow"), high: { P2: rail, P3: rail, P5: rail, P14: rail, A3: cells === 4 && has("tried") ? FULL : null, B3: cells === 4 && has("tried") ? FULL : null, A12: high, C12: high, D12: high, C7: drain, D7: drain, E7: drain, C6: has("gatePlus") ? rail : 0, A8: 0, N2: 0, N4: 0, N8: 0 } };
}
