// What lies on the table in each step of Build, hole by hole, without any drawing: bench.js draws it, and circuit.test.js follows the current through it.

export const [PARTS, MAKE, BATTERY, MIDDLE, LOAD, TWIST] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, the divider, the battery on the meter, the middle wire, something that hangs on it, the knob

/** Everything with legs, each in its hole. The knob's middle leg is the contact that slides. No hole of row I: in the text I10 looks like 110. */
export const THINGS = {
  front: { ohms: 330, legs: ["G5", "G10"] }, lower: { ohms: 1000, legs: ["F10", "F20"] }, other: { ohms: 330, legs: ["H10", "H20"] },
  motor: { legs: ["H10", "H20"] }, knob: { legs: ["F10", "F12", "F14"] },
};
/** The wires, and what their colour says: the end of the battery that each is joined to, or the middle. "pin red" and "pin black" are free ends, bitten by the two clip leads. */
export const WIRES = {
  plus: { ends: ["battery +", "+2"], volts: "plus" }, minus: { ends: ["battery −", "-2"], volts: "minus" },
  in: { ends: ["+6", "J5"], volts: "plus" }, out: { ends: ["J20", "-20"], volts: "minus" },
  low: { ends: ["-4", "pin black"], volts: "minus" }, high: { ends: ["+3", "pin red"], volts: "plus" }, reads: { ends: ["J10", "pin red"], volts: "middle" },
  readsKnob: { ends: ["J12", "pin red"], volts: "middle" }, knobIn: { ends: ["+6", "J10"], volts: "plus" }, knobOut: { ends: ["J14", "-20"], volts: "minus" },
};
/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in the holder, and the meter's `dial`. */
export const STEPS = {
  [MAKE]: { begins: [], cells: 0, lines: [{ add: ["front"] }, { add: ["lower"] }, { add: ["in"] }, { add: ["out"] }] },
  [BATTERY]: { begins: ["front", "lower", "in", "out"], cells: 0, lines: [{ dial: "V" }, { add: ["low"] }, { add: ["high"] }, { add: ["plus", "minus"], cells: 4 }] },
  [MIDDLE]: { begins: ["front", "lower", "in", "out", "low", "high", "plus", "minus"], cells: 4, dial: "V", lines: [{ take: ["high"], add: ["reads"] }] },
  [LOAD]: { begins: ["front", "lower", "in", "out", "low", "reads", "plus", "minus"], cells: 4, dial: "V", lines: [{ add: ["other"] }, { take: ["other"] }, { add: ["motor"] }] },
  [TWIST]: { begins: ["front", "lower", "in", "out", "low", "reads", "motor", "plus", "minus"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["motor", "front", "lower"] }, { add: ["knob"] }, { take: ["reads"], add: ["readsKnob"] }, { take: ["in", "out"], add: ["knobIn", "knobOut"] }, { cells: 4 }] },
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
