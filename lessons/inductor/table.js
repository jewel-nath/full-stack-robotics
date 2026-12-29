// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and jump.test.js follows the current through it.
// The two rails are the two ends of the coil. The cell's red wire goes to its own strip, and from there 22 Ω lead to the + rail.

export const [PARTS, PUT, OHMS, REST, FLASH, PLAIN] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, all in its place, the coil's ohms, its volts at rest, the LED that flashes, and the same without a coil

/** Everything with legs, each in its hole. The long leg of an LED comes first. `spare` is the second 22 Ω, which takes the coil's place. */
export const THINGS = { front: { legs: ["J3", "+8"] }, with: { legs: ["+10", "-12"] }, against: { legs: ["-16", "+18"] }, coil: { legs: ["+23", "-26"] }, spare: { legs: ["+23", "-26"] } };

/** The two wires of the holder. "free" is the end of the red one while it is in no hole, and "leg" the bare leg of the 22 Ω that it is brushed along. */
export const WIRES = { minus: ["one −", "-2"], plus: ["one +", "F3"], loose: ["one +", "free"], brush: ["one +", "leg"] };

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, whether the `cell` is in, the meter's `dial`, whether its probes `touch` the coil, and whether it is `gone`. */
export const STEPS = {
  [PUT]: { begins: ["loose"], cell: false, lines: [{ add: ["front"] }, { add: ["with"] }, { add: ["against"] }, { add: ["coil"] }, { add: ["minus"] }, {}] },
  [OHMS]: { begins: ["loose", "minus", "front", "with", "against", "coil"], cell: false, lines: [{ dial: "Ω" }, { touch: true }] },
  [REST]: { begins: ["loose", "minus", "front", "with", "against", "coil"], cell: false, lines: [{ dial: "V" }, { cell: true }, { take: ["loose"], add: ["plus"] }, { touch: true }, { dial: "OFF", touch: false, gone: true }] },
  [FLASH]: { begins: ["plus", "minus", "front", "with", "against", "coil"], cell: true, gone: true, lines: [{}, { take: ["plus"], add: ["loose"] }, { take: ["loose"], add: ["brush"] }] },
  [PLAIN]: { begins: ["loose", "minus", "front", "with", "against", "coil"], cell: true, gone: true, lines: [{ take: ["coil"], add: ["spare"] }, { take: ["loose"], add: ["brush"] }, { take: ["brush"], add: ["loose"], cell: false }] },
};

/** What lies there after these lines were ticked off: { lies, cell, dial, touch, gone }. */
export function table(step, ticked) {
  const { begins, cell, gone = false, lines } = STEPS[step];
  const now = { lies: new Set(begins), cell, gone, dial: "OFF", touch: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cell", "dial", "touch", "gone"]) if (name in line) now[name] = line[name];
  });
  return now;
}
