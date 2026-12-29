// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and table.test.js finds its nets and says which pairs beep. The same circuit as a schematic
// is OWN: battery, button, resistor, LED.

import { strip } from "../drawing/parts.js";

export const [PARTS, PAPER, PRINTS, BUILD, BEEP, LIGHT] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, the schematic, footprints on paper, the breadboard, the net list tested, and the lamp

export const OWN = {
  parts: [{ name: "BT1", kind: "BT", at: [130, 250], say: [-36, 8, "end"] }, { name: "S1", kind: "S", at: [250, 130], say: [0, -46, "middle"] }, { name: "R1", kind: "R", at: [430, 130], turn: 270, value: "330 Ω", say: [0, -26, "middle"], below: 58 }, { name: "D1", kind: "LED", at: [590, 250], flip: true, say: [-34, 8, "end"] }],
  wires: [[[130, 220], [130, 130], [220, 130]], [[280, 130], [400, 130]], [[460, 130], [590, 130], [590, 220]], [[590, 280], [590, 380], [130, 380], [130, 280]]],
  labels: [{ name: "PLUS", kind: "net", at: [170, 130], say: [-6, 32] }, { name: "A", kind: "net", at: [335, 130] }, { name: "B", kind: "net", at: [545, 130] }, { name: "MINUS", kind: "net", at: [360, 380], say: [0, 34] }],
};

/** Everything with legs, each in its hole, and the pin of OWN that each leg is. The button's two legs at one number are joined inside. The LED's long leg is its A, pin 2. */
export const THINGS = { key: { legs: ["E2", "E4", "F2", "F4"], pins: ["S1.1", "S1.2", "S1.1", "S1.2"] }, saver: { ohms: 330, legs: ["B4", "B9"], pins: ["R1.1", "R1.2"] }, led: { legs: ["D9", "D14"], pins: ["D1.2", "D1.1"] } };
export const WIRES = { plus: ["battery +", "P2"], minus: ["battery −", "N2"], feed: ["P3", "A2"], out: ["A14", "N15"] };
const ALL = [...Object.keys(THINGS), ...Object.keys(WIRES)];
/** The pairs that the meter tries, the red probe first. */
export const PAIRS = [["P5", "E2"], ["E2", "E4"], ["E4", "B4"], ["B4", "B9"], ["B9", "D9"], ["D14", "N9"]];

/** What lies there when a step begins, and what each of its lines changes. `shows` is what the paper has, line by line. */
export const STEPS = {
  [BUILD]: { begins: [], cells: 0, lines: [{ add: ["key"] }, { add: ["saver"] }, { add: ["led"] }, { add: ["feed", "out"] }, { add: ["plus", "minus"] }] },
  [BEEP]: { begins: ALL, cells: 0, lines: [{ probes: "together" }, { probes: PAIRS[0] }, { probes: PAIRS[1] }, { pressed: true }, { pressed: false, probes: PAIRS[2] }, { probes: PAIRS[3] }, { probes: PAIRS[4] }, { probes: PAIRS[5] }] },
  [LIGHT]: { begins: ALL, cells: 0, lines: [{ cells: 4 }, { pressed: true }, { pressed: false, cells: 0 }, { take: ["out"] }, { probes: PAIRS[5] }] },
};
/** What lies there after these lines were ticked off. */
export function table(step, ticked) {
  const { begins, cells, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, probes: null, pressed: false };
  lines.forEach((one, n) => {
    if (!ticked.has(n)) return;
    for (const name of one.take ?? []) now.lies.delete(name);
    for (const name of one.add ?? []) now.lies.add(name);
    for (const name of ["cells", "probes", "pressed"]) if (name in one) now[name] = one[name];
  });
  return now;
}

/** The pieces of metal that are joined on the table: sets of strips. A resistor and an LED join nothing, a pressed button does. */
export function pieces({ lies, pressed }) {
  const groups = [];
  const join = (...all) => {
    const mine = groups.filter((one) => all.some((name) => one.has(name)));
    for (const one of mine) groups.splice(groups.indexOf(one), 1);
    groups.push(new Set([...all, ...mine.flatMap((one) => [...one])]));
  };
  for (const [name, [a, b]] of Object.entries(WIRES)) if (lies.has(name)) join(strip(a), strip(b));
  if (lies.has("key")) for (const pair of pressed ? [["E2", "F2", "E4", "F4"]] : [["E2", "F2"], ["E4", "F4"]]) join(...pair.map(strip));
  return groups;
}
export const beeps = (now, [a, b]) => strip(a) === strip(b) || pieces(now).some((one) => one.has(strip(a)) && one.has(strip(b)));
/** mA through the LED, with a red one that takes 2 V. */
export const milli = ({ lies, cells, pressed }) => (cells === 4 && pressed && ALL.every((one) => lies.has(one)) ? ((6 - 2) / THINGS.saver.ohms) * 1000 : 0);
