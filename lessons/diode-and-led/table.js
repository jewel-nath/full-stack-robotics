// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and diode.test.js follows the current through it.

import { FULL, SAVER, SMALL, settle } from "./diode.js";

export const [PARTS, FORTH, BACK, GLOW, GUARD, WRONG] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, the diode the right way, the wrong way, an LED, a guard before it, and the battery in backwards

/** Everything with two legs, each in its hole. The leg at which the current goes in comes first: the plain end of a diode, the long leg of an LED. */
export const THINGS = {
  diode: { kind: "diode", legs: ["H5", "H10"] }, turned: { kind: "diode", legs: ["H10", "H5"] }, guard: { kind: "diode", legs: ["+5", "J5"] },
  led: { kind: "led", legs: ["H5", "H10"] },
  small: { kind: "ohms", ohms: 330, legs: ["F10", "F15"] }, large: { kind: "ohms", ohms: 1000, legs: ["F10", "F15"] },
};
/** The wires. The two of the holder can change places: `plusWrong` and `minusWrong`. */
export const WIRES = {
  plus: ["battery +", "+2"], minus: ["battery −", "-2"], plusWrong: ["battery +", "-2"], minusWrong: ["battery −", "+2"],
  feed: ["+4", "J5"], out: ["J15", "-15"],
};
const LEADS = ["plus", "minus"];

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, and where the
 * `probes` are, the red one first.
 */
export const STEPS = {
  [FORTH]: { begins: [], cells: 0, lines: [{ add: ["feed", "out"] }, { add: ["diode"] }, { add: ["small"] }, { add: LEADS, cells: 4 }, { dial: "V" }, { probes: ["H5", "H10"] }, { probes: ["F10", "F15"] }] },
  [BACK]: { begins: [...LEADS, "feed", "diode", "small", "out"], cells: 4, dial: "V", lines: [{ cells: 3 }, { take: ["diode"], add: ["turned"] }, { cells: 4 }, { probes: ["F10", "F15"] }, { probes: ["H5", "H10"] }] },
  [GLOW]: { begins: [...LEADS, "feed", "turned", "small", "out"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["turned"] }, { add: ["led"], cells: 4 }, { probes: ["H5", "H10"] }, { take: ["small"], add: ["large"], probes: null }, { probes: ["H5", "H10"] }] },
  [GUARD]: { begins: [...LEADS, "feed", "led", "large", "out"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["feed"] }, { add: ["guard"], cells: 4 }, { probes: ["+5", "J5"] }, { probes: ["H5", "H10"] }, { probes: ["F10", "F15"] }] },
  [WRONG]: { begins: [...LEADS, "guard", "led", "large", "out"], cells: 4, dial: "V", lines: [{ take: LEADS, add: ["plusWrong", "minusWrong"] }, { take: ["plusWrong", "minusWrong"], add: LEADS }] },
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

/** The loop as it lies there, from the + rail to the − rail: the parts in their order, or null while it is open somewhere. */
export function loop({ lies }) {
  const has = (...names) => names.find((name) => lies.has(name));
  const [enters, first, ohms] = [has("feed", "guard"), has("diode", "turned", "led"), has("small", "large")];
  return enters && first && ohms && lies.has("out") ? [enters, first, ohms] : null;
}

/** How high each hole is, in V above the battery's −, and the mA that flow: { milli, high: { hole: V } }. */
export function volts(now) {
  const { lies, cells: count } = now;
  const [turned, joined, all] = [lies.has("plusWrong"), lies.has("plus") || lies.has("plusWrong"), loop(now)];
  const [plus, minus] = turned ? [0, FULL] : [FULL, 0];
  const live = count === 4 && joined;
  if (!live) return { milli: 0, high: {} };
  const rails = { "+2": plus, "+3": plus, "+4": plus, "+5": plus, "-2": minus, "-15": minus };
  const open = turned || !all || all.includes("turned");
  const parts = open ? [] : all.flatMap((name) => ({ diode: ["rect"], guard: ["rect"], led: ["red"] })[name] ?? []);
  const { milli, each } = open ? { milli: 0, each: [] } : settle(FULL, lies.has("large") ? SMALL : SAVER, ...parts);
  const five = lies.has("feed") ? plus : lies.has("guard") ? (open ? null : FULL - each[0]) : null;
  const ten = open ? (all ? minus : null) : five - each.at(-1); // where nothing flows, nothing falls in the resistor
  const strip = (high, ...holes) => Object.fromEntries(holes.map((hole) => [hole, high]));
  return { milli, high: { ...rails, ...strip(five, "J5", "H5"), ...strip(ten, "H10", "F10"), ...strip(lies.has("out") ? minus : null, "F15", "J15") } };
}
