// What lies on the table in each step of Build, without any drawing: bench.js draws it, and trace.test.js looks for shorts.
// A strip of foil in series with three resistors. Its two marks are the inner places of a four-point measurement, the two wires at its ends the outer ones.

export const [PARTS, JOIN, MEASURE, NECK] = [0, 2, 4, 5]; // the steps on the table. In between one weighs the foil and works out what it will show

/** Everything with legs on the breadboard. */
export const THINGS = { one: { legs: ["+8", "-12"], ohms: 22 }, two: { legs: ["+15", "-20"], ohms: 22 }, three: { legs: ["+22", "-27"], ohms: 22 } };
/** The wires: from the cell to the strip, from the strip to the + rail, and back to the cell. */
export const WIRES = { plus: ["one +", "strip left"], over: ["strip right", "+28"], minus: ["one −", "-3"] };

const LOOP = ["strip", "marks", "plus", "over", "one", "two", "three", "minus"];
/** For each step what lies there when it begins, and what each of its lines changes: `add`, whether the `cell` is in, the meter's `dial`, and what its probes `touch`. */
export const STEPS = {
  [JOIN]: { begins: [], lines: [{ add: ["strip"] }, { add: ["marks"] }, { add: ["plus"] }, { add: ["over"] }, { add: ["one", "two", "three", "minus"] }] },
  [MEASURE]: { begins: LOOP, lines: [{ dial: "V" }, { cell: true }, { touch: "inner" }, { touch: "outer" }, { cell: false, touch: null }] },
  [NECK]: { begins: LOOP, dial: "V", lines: [{ add: ["neck", "place"] }, { cell: true }, { touch: "neck" }, { cell: false, touch: null }] },
};
/** Where the two probes touch: the red one first, for the current comes from the left. */
export const TOUCHES = { inner: ["mark left", "mark right"], outer: ["wire left", "wire right"], neck: ["neck left", "neck right"] };

/** What lies there after these lines were ticked off: { lies, cell, dial, touch }. */
export function table(step, ticked) {
  const { begins, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cell: false, dial, touch: null };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cell", "dial", "touch"]) if (name in line) now[name] = line[name];
  });
  return now;
}
