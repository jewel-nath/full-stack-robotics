// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and mosfet.test.js follows the current through it.

import { DARK, FULL, LOAD, PARTS as KINDS, RED, SAVER, itself, meet } from "./mosfet.js";

export const [PARTS, SWITCH, OPEN, LOADED, HALF, READ] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, an LED switched, the gate left open, a larger current, half on, and what that number says

/** Everything with legs, each in its hole. The MOSFET: gate, drain, source. The leg at which the current goes in comes first: the long one of the LED. */
export const THINGS = {
  fet: { kind: "fet", legs: ["E6", "E7", "E8"] }, led: { kind: "led", legs: ["D12", "D7"] },
  saver: { kind: "ohms", ohms: SAVER, legs: ["B17", "B12"] }, load: { kind: "block", ohms: LOAD.ohms, legs: ["D17", "D7"] }, leak: { kind: "ohms", ohms: 10000, legs: ["B6", "N6"] },
};
/** The wires. The one at the gate has its other end in the − rail, in the + rail, in the air, or at the drain. Two more only lend their ends to a finger. */
export const WIRES = {
  plus: ["battery +", "P2"], minus: ["battery −", "N2"], feed: ["P17", "A17"], out: ["A8", "N8"],
  gateMinus: ["C6", "N4"], gatePlus: ["C6", "P4"], gateOpen: ["C6", "end gate"], gateDrain: ["C6", "C7"], touchPlus: ["P20", "end plus"], touchMinus: ["N22", "end minus"],
};
const RIG = ["plus", "minus", "fet", "out", "feed"];

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, where the `probes` are, the red one first, which
 * wire a finger joins to the gate's end (`touch`), and whether it is on the MOSFET's back (`feel`).
 */
export const STEPS = {
  [SWITCH]: { begins: [], cells: 0, lines: [{ add: ["fet"] }, { add: ["out"] }, { add: ["led", "saver"] }, { add: ["feed", "gateMinus"] }, { add: ["plus", "minus"], cells: 4 }, { dial: "V", probes: ["D7", "N2"] }, { take: ["gateMinus"], add: ["gatePlus"] }] },
  [OPEN]: { begins: [...RIG, "led", "saver", "gatePlus"], cells: 4, dial: "V", lines: [{ add: ["touchPlus", "touchMinus"] }, { take: ["gatePlus"], add: ["gateOpen"] }, { touch: "minus" }, { touch: "plus" }, { touch: null, add: ["leak"] }, { touch: "plus" }] },
  [LOADED]: { begins: [...RIG, "led", "saver", "gateOpen", "leak", "touchPlus", "touchMinus"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["led", "saver", "touchPlus", "touchMinus"] }, { add: ["load"] }, { take: ["gateOpen"], add: ["gatePlus"], cells: 4 }, { probes: ["D7", "N2"] }, { feel: true }, { feel: false, cells: 3, probes: null }] },
  [HALF]: { begins: [...RIG, "load", "leak", "gatePlus"], cells: 3, dial: "V", lines: [{ take: ["gatePlus"], add: ["gateDrain"], cells: 4 }, { probes: ["D7", "N2"] }, { feel: true }, { feel: false, cells: 3, probes: null }] },
  [READ]: { begins: [...RIG, "load", "leak", "gateDrain"], cells: 3, dial: "V", lines: [] },
};

/** What lies there after these lines were ticked off, and `gate`: V that a finger left on an open gate. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes: null, touch: null, feel: false, gate: FULL };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes", "touch", "feel"]) if (name in line) now[name] = line[name];
    if (now.touch) now.gate = now.touch === "plus" ? FULL : 0;
  });
  return now;
}

/** The parts between + and the drain, in the order of the current, or null while the loop is open somewhere. */
export function loop({ lies }) {
  const all = lies.has("load") ? ["load"] : lies.has("led") && lies.has("saver") ? ["saver", "led"] : null;
  return all && ["feed", "fet", "out"].every((one) => lies.has(one)) ? all : null;
}

/** V between gate and source: from the end of the gate's wire, or what a finger left there. 10 kΩ lead that away, and a finger cannot make up for it. */
function pushed({ lies, gate }) {
  if (lies.has("gatePlus")) return FULL;
  if (lies.has("gateMinus") || !lies.has("gateOpen")) return 0;
  return lies.has("leak") ? 0 : gate;
}

/** A that flow, W in the MOSFET, and how high each strip is, in V above the battery's −: { amps, watts, high: { hole: V } }. `part` is the MOSFET on the table. */
export function volts(now, part = KINDS.logic) {
  const { lies, cells } = now;
  if (cells < 4 || !lies.has("plus")) return { amps: 0, watts: 0, high: {} };
  const all = loop(now);
  const drains = lies.has("gateDrain");
  const gate = pushed(now);
  let state = { amps: 0, on: null, watts: 0 };
  if (all?.[0] === "load") state = drains ? itself(part) : meet(part, gate, LOAD.ohms);
  else if (all) state = gate ? { ...meet(part, gate, SAVER, FULL - RED) } : { amps: 0, on: FULL - (now.probes ? DARK : 0), watts: 0 }; // off, the meter's own current still goes through the LED
  const known = Object.fromEntries([["P2", FULL], ["P4", FULL], ["P17", FULL], ["P20", FULL], ["N2", 0], ["N4", 0], ["N6", 0], ["N8", 0], ["N22", 0]]);
  const strip = (volts, ...holes) => Object.fromEntries(holes.map((hole) => [hole, volts]));
  return { amps: state.amps, watts: state.watts, high: { ...known, ...strip(lies.has("feed") ? FULL : null, "A17", "B17", "D17"), ...strip(state.on, "E7", "D7", "C7"), ...strip(lies.has("out") ? 0 : null, "A8", "E8"), ...strip(drains ? state.on : gate, "C6", "E6", "B6", "end gate"), "end plus": FULL, "end minus": 0 } };
}
