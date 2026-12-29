// What lies on the table in each step of Build, hole by hole, without any drawing: bench.js draws it, and wire.test.js looks for shorts.
// First ten metres of cable in series with three resistors, then a capacitor that is filled through a resistor, and last a car fuse on its own.

export const [PARTS, JOIN, MEASURE, OPEN, SOFTLY, BEEP] = [0, 1, 2, 4, 5, 6]; // the steps on the table. In between one works out the Ω of the cable

/** Everything with legs. The long leg of the capacitor comes first. `drain` is the 330 Ω again, which empties the capacitor. */
export const THINGS = {
  one: { legs: ["+8", "-12"], ohms: 22 }, two: { legs: ["+15", "-20"], ohms: 22 }, three: { legs: ["+22", "-27"], ohms: 22 },
  can: { legs: ["J5", "-4"] }, drain: { legs: ["G5", "-9"], ohms: 330 }, front: { legs: ["G5", "G10"], ohms: 330 },
};
/** The wires. Of the cable two cores come out at the near end, and both are twisted together at the far one. */
export const WIRES = { minus: ["one −", "-3"], plus: ["one +", "J3"], there: ["cable one", "G3"], back: ["cable two", "+5"], minusAgain: ["one −", "-2"], plusAgain: ["one +", "J10"], closes: ["H5", "H10"] };

const LOOP = ["cable", "twist", "there", "back", "one", "two", "three", "minus", "plus"];
/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, whether the `cell` is in, the meter's `dial`, and what its probes
 * `touch`: the two ends of the cable, the two rails, the gap, or the fuse.
 */
export const STEPS = {
  [JOIN]: { begins: [], lines: [{ add: ["cable"] }, { add: ["twist"] }, { add: ["there", "back"] }, { add: ["one", "two", "three"] }, { add: ["minus", "plus"] }] },
  [MEASURE]: { begins: LOOP, lines: [{ dial: "V" }, { cell: true }, { touch: "cable" }, { touch: "load" }, { cell: false, touch: null }] },
  [OPEN]: { begins: [], dial: "V", lines: [{ add: ["can"] }, { add: ["drain"] }, { take: ["drain"], add: ["minusAgain", "plusAgain"], cell: true }, { touch: "gap" }] },
  [SOFTLY]: { begins: ["can", "minusAgain", "plusAgain"], dial: "V", cell: true, lines: [{ add: ["front"], touch: "gap" }, { add: ["closes"], touch: null }, { cell: false }] },
  [BEEP]: { begins: ["fuse"], lines: [{ dial: "Ω" }, { touch: "fuse" }] },
};
/** Where the two probes touch: the red one first. */
export const TOUCHES = { cable: ["G3", "+5"], load: ["+22", "-27"], gap: ["J10", "J5"], fuse: ["spot one", "spot two"] };

/** What lies there after these lines were ticked off: { lies, cell, dial, touch }. */
export function table(step, ticked) {
  const { begins, dial = "OFF", cell = false, lines } = STEPS[step];
  const now = { lies: new Set(begins), cell, dial, touch: null };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cell", "dial", "touch"]) if (name in line) now[name] = line[name];
  });
  return now;
}
