// What lies on the breadboard in the first steps of Build, hole by hole, without any drawing: bench.js draws it, and can.test.js looks for shorts and works out what the meter shows. All of it goes
// into the upper half of the board, so that the two buttons of "UART, I2C, SPI" may stay in the lower one. They are joined again in the step after these, with the picture of that lesson.

import { CELL, LIFTED, ends } from "./can.js";

export const [PARTS, SIXTY, PAIR, BETWEEN, JOIN, PLAY] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, the resistors at the ends, a pair with noise, between the two, the two buttons, the game
export const FULL = 6; // V: four AA cells

/** The knob: its low end, the contact that slides, its high end. Strip 12 is CANL, strip 17 CANH. */
export const THINGS = {
  first: { kind: "ohms", ohms: 120, legs: ["J12", "J17"] }, second: { kind: "ohms", ohms: 120, legs: ["I12", "I17"] }, third: { kind: "ohms", ohms: 120, legs: ["H12", "H17"] },
  knob: { kind: "knob", legs: ["J10", "J12", "J14"] }, guard: { kind: "ohms", ohms: 330, legs: ["G17", "G22"] },
};
/** "red" and "black" are the probes of the meter: a clip at the far end of a wire bites them. */
export const WIRES = {
  plus: ["battery +", "P2"], minus: ["battery −", "N2"], low: ["N10", "F10"], high: ["P14", "F14"], cellMinus: ["cell −", "H12"], cellPlus: ["cell +", "H22"],
  redLow: ["G12", "red"], redHigh: ["H17", "red"], blackRail: ["N5", "black"], blackLow: ["F12", "black"],
};
const LIFTS = ["plus", "minus", "knob", "high", "low", "guard", "cellMinus", "cellPlus", "blackRail", "redHigh"];
const RESISTORS = ["first", "second", "third"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, the holes whose legs the probes `touch`, how the knob is `turned`, in V, and whether it `sways`. */
export const STEPS = {
  [SIXTY]: { begins: [], cells: 0, lines: [{ add: ["first"] }, { dial: "Ω", touch: ["J17", "J12"] }, { add: ["second"] }, { add: ["third"] }] },
  [PAIR]: { begins: RESISTORS, cells: 0, lines: [{ take: RESISTORS, add: ["knob"] }, { add: ["low", "high"] }, { add: ["guard"] }, { add: ["cellMinus", "cellPlus"] }, { dial: "V", add: ["blackRail", "redLow"] }, { add: ["plus", "minus"], cells: 4 }, { turned: LIFTED }, { take: ["redLow"], add: ["redHigh"] }] },
  [BETWEEN]: { begins: LIFTS, cells: 4, dial: "V", turned: LIFTED, lines: [{ take: ["blackRail"], add: ["blackLow"] }, { sways: true }, { sways: false, cells: 3 }] },
};

/** What lies there after these lines were ticked off. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", turned = FULL / 2, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, turned, touch: null, sways: false };
  lines.forEach((one, n) => {
    if (!ticked.has(n)) return;
    for (const name of one.take ?? []) now.lies.delete(name);
    for (const name of one.add ?? []) now.lies.add(name);
    for (const name of ["cells", "dial", "turned", "touch", "sways"]) if (name in one) now[name] = one[name];
  });
  return now;
}

/** V of the two wires against −, null where nothing decides, and what the meter shows: null for no way through. */
export function reads({ lies, cells, dial, turned, touch }) {
  const has = (...names) => names.every((name) => lies.has(name));
  if (dial === "Ω") {
    const count = RESISTORS.filter((name) => has(name)).length;
    return { canl: null, canh: null, shows: touch && count ? ends(count) : null };
  }
  const canl = cells === 4 && has("plus", "minus", "knob", "low", "high") ? turned : null;
  const between = has("cellMinus", "cellPlus", "guard") ? CELL : null;
  const canh = canl !== null && between !== null ? canl + between : null;
  if (has("redHigh", "blackLow")) return { canl, canh, shows: between ?? 0 };
  const red = has("redLow") ? canl : has("redHigh") ? canh : null;
  return { canl, canh, shows: has("blackRail") ? (red ?? 0) : 0 };
}
