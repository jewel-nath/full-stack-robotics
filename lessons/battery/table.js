// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and cell.test.js looks for shorts.
// Three resistors lie side by side between the two rails. The holder's wires lead there, and the cell goes in last.

export const [PARTS, OPEN, LOADED, LASTS] = [0, 1, 2, 5]; // the steps on the table: what one needs, the open volts, the load, and an hour of work. In between one works out what was measured

/** The three resistors of 22 Ω, each from one rail to the other. */
export const THINGS = { one: { legs: ["+8", "-12"] }, two: { legs: ["+15", "-20"] }, three: { legs: ["+22", "-27"] } };

/** The two wires of the holder. "free" is the end of the red one while it is in no hole. */
export const WIRES = { minus: ["one −", "-3"], plus: ["one +", "+5"], loose: ["one +", "free"] };

const BUILT = ["minus", "one", "two", "three", "plus"];
/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, which `cell` is in, the meter's `dial`, whether its probes `touch` the cell, and how many minutes are `gone`. */
export const STEPS = {
  [OPEN]: { begins: ["minus", "loose"], lines: [{ dial: "V" }, { cell: "fresh" }, { touch: true }, { cell: "used" }, { cell: null, touch: false }] },
  [LOADED]: { begins: ["minus", "loose"], dial: "V", lines: [{ add: ["one", "two", "three"] }, { take: ["loose"], add: ["plus"] }, { cell: "fresh", touch: true }, { cell: "used", touch: true }, { cell: null, touch: false }] },
  [LASTS]: { begins: BUILT, dial: "V", lines: [{ cell: "fresh", touch: true, gone: 0 }, { gone: 30 }, { gone: 60 }, { cell: null, touch: false }] },
};

/** What lies there after these lines were ticked off: { lies, cell, dial, touch, gone }. */
export function table(step, ticked) {
  const { begins, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cell: null, dial, touch: false, gone: 0 };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cell", "dial", "touch", "gone"]) if (name in line) now[name] = line[name];
  });
  return now;
}
