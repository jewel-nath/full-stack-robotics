// What lies on the table in each step of Build, hole by hole, without any drawing: bench.js draws it, and ground.test.js follows the current through it.

export const [PARTS, TWO, JOIN, LAMP, MOTOR, MEASURE] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, two batteries, the ground wire, a light as the signal, a motor whose current comes back through the ground wire, and the volts that fall in it

/** Everything with legs, each in its hole. Of the LED the long leg comes first. */
export const THINGS = { front: { legs: ["G5", "G10"] }, led: { legs: ["F10", "E10"] }, motor: { legs: ["+16", "N16"] } };

/** The wires. The upper pair of rails belongs to battery 1, the lower one, P for + and N for −, to battery 2. "pin red" and "pin black" are free ends, bitten by the two clip leads. */
export const WIRES = {
  plus: ["one +", "+2"], minus: ["one −", "-2"], plusTwo: ["two +", "P2"], minusTwo: ["two −", "N2"],
  red: ["+4", "pin red"], black: ["N4", "pin black"], ground: ["-23", "N23"], signal: ["+6", "J5"], home: ["A10", "N10"],
  redLow: ["N4", "pin red"], blackHigh: ["-4", "pin black"],
};
export const LEADS = ["plus", "minus", "plusTwo", "minusTwo"]; // they belong to the holders

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` battery 1 has, and the meter's `dial`. */
export const STEPS = {
  [TWO]: { begins: [], cells: 4, lines: [{ add: ["plus", "minus"] }, { add: ["plusTwo", "minusTwo"] }, { dial: "V" }, { add: ["black", "red"] }] },
  [JOIN]: { begins: [...LEADS, "black", "red"], cells: 4, dial: "V", lines: [{ add: ["ground"] }] },
  [LAMP]: { begins: [...LEADS, "black", "red", "ground"], cells: 4, dial: "V", lines: [{ take: ["black", "red"] }, { add: ["front"] }, { add: ["led"] }, { add: ["home"] }, { add: ["signal"] }, { take: ["ground"] }] },
  [MOTOR]: { begins: [...LEADS, "front", "led", "home", "signal"], cells: 4, dial: "V", lines: [{ cells: 3, take: ["front", "led", "home", "signal"] }, { add: ["ground"] }, { add: ["motor"] }, { cells: 4 }] },
  [MEASURE]: { begins: [...LEADS, "ground", "motor"], cells: 4, dial: "OFF", lines: [{ dial: "V" }, { add: ["blackHigh", "redLow"] }] },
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
