// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and decouple.test.js follows its wires. The upper rails are the battery's end,
// the lower ones the chip's end, and one wire of 2 m leads from + to +. A 555 switches 50 Ω at the chip's end, and a diode with a small capacitor keeps the highest volts there.

import { KIT as OHMS, SHOWS } from "./decouple.js";

export const [KIT, CHIP, CLOCK, KEEPER, CALM, WOUND, SHAPES, BESIDE] = [0, 1, 2, 3, 4, 5, 6, 7]; // the steps: what one needs, the chip, its clock, the keeper, what it shows when all is calm, the wire round a pen, its other shapes, and where 0.1 µF helps

/** The holes of the chip's legs, from 1 to 8. Its notch looks to the left. */
export const LEGS = ["E17", "E18", "E19", "E20", "F20", "F19", "F18", "F17"];

/** Everything with legs, each in its hole. The leg where the current goes in comes first: the plain end of the diode, the long leg of the LED and of the large capacitor. */
export const THINGS = {
  chip: { kind: "chip", legs: LEGS }, first: { kind: "ohms", ohms: OHMS.first, legs: ["H14", "H18"] }, second: { kind: "ohms", ohms: OHMS.second, legs: ["I18", "I23"] }, beat: { kind: "ceramic", legs: ["A18", "N16"] },
  saver: { kind: "ohms", ohms: OHMS.led, legs: ["C19", "C13"] }, led: { kind: "led", legs: ["A13", "N14"] },
  loadOne: { kind: "ohms", ohms: OHMS.load, legs: ["B19", "B24"] }, loadTwo: { kind: "ohms", ohms: OHMS.load, legs: ["D19", "D24"] },
  gate: { kind: "diode", legs: ["P4", "C8"] }, holds: { kind: "ceramic", legs: ["A8", "N10"] },
  far: { kind: "ceramic", legs: ["+10", "-12"] }, near: { kind: "ceramic", legs: ["G17", "D17"] }, large: { kind: "can", legs: ["P22", "N21"] },
};
const ENDS = ["+29", "P29"]; // of the wire from the battery's end to the chip's end, whatever its shape
/** The wires. "+" and "−" name the rails above the board, P and N those below it. */
export const WIRES = {
  plus: ["battery +", "+2"], minus: ["battery −", "-2"], ground: ["-28", "N28"], short: ENDS, wound: ENDS, loose: ENDS, twisted: ENDS,
  zero: ["A17", "N17"], awake: ["A20", "P20"], feed: ["P14", "G14"], supply: ["J14", "J17"], both: ["D18", "G19"], turn: ["J23", "J19"], back: ["A24", "N24"],
};
const BRAIN = ["chip", "zero", "awake", "feed", "supply", "both"];
const BEAT = ["first", "second", "turn", "beat", "saver", "led", "ground", "plus", "minus"];
const KEPT = ["loadOne", "loadTwo", "back", "gate", "holds"];
const PROBES = ["A8", "N10"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the meter's `dial`, and where its `probes` are, the red one first. A line that ends with 4 cells and changes something begins, in its words, with a battery out. */
export const STEPS = {
  [CHIP]: { begins: [], cells: 0, lines: [{ add: ["chip"] }, { add: ["zero", "awake"] }, { add: ["feed", "supply"] }, { add: ["both"] }] },
  [CLOCK]: { begins: BRAIN, cells: 0, lines: [{ add: ["first"] }, { add: ["second", "turn"] }, { add: ["beat"] }, { add: ["saver", "led"] }, { add: ["ground", "short"] }, { add: ["plus", "minus"], cells: 4 }] },
  [KEEPER]: { begins: [...BRAIN, ...BEAT, "short"], cells: 4, lines: [{ cells: 3 }, { add: ["loadOne", "loadTwo", "back"] }, { add: ["gate"] }, { add: ["holds"], cells: 4 }] },
  [CALM]: { begins: [...BRAIN, ...BEAT, ...KEPT, "short"], cells: 4, lines: [{ dial: "V", probes: PROBES }] },
  [WOUND]: { begins: [...BRAIN, ...BEAT, ...KEPT, "short"], cells: 4, dial: "V", probes: PROBES, lines: [{ cells: 3 }, { take: ["short"], add: ["wound"] }, { cells: 4 }] },
  [SHAPES]: { begins: [...BRAIN, ...BEAT, ...KEPT, "wound"], cells: 4, dial: "V", probes: PROBES, lines: [{ take: ["wound"], add: ["loose"], cells: 4 }, { take: ["wound", "loose"], add: ["twisted"], cells: 4 }] },
  [BESIDE]: { begins: [...BRAIN, ...BEAT, ...KEPT, "twisted"], cells: 4, dial: "V", probes: PROBES, lines: [{ cells: 3, take: ["twisted"], add: ["wound"] }, { add: ["far"], cells: 4 }, { take: ["far"], add: ["near"], cells: 4 }, { add: ["large"], cells: 4 }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probes }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", probes = null, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes"]) if (name in line) now[name] = line[name];
  });
  return now;
}

/** Whether the clock runs. */
export const runs = ({ lies, cells }) => cells === 4 && [...BRAIN, ...BEAT].every((one) => lies.has(one)) && ["short", "wound", "loose", "twisted"].some((one) => lies.has(one));
/** Which of SHOWS the meter shows, or null while it shows nothing. */
export function reading(now) {
  if (!now.probes || !runs(now) || !KEPT.every((one) => now.lies.has(one))) return null;
  if (now.lies.has("large") && now.lies.has("near")) return "both";
  return ["near", "far", "wound", "loose", "twisted", "short"].find((one) => now.lies.has(one) && one in SHOWS);
}
