// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and filter.test.js follows the wires.

export const [PARTS, PUT, SAY, QUICK, SLOW, MOVE] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, all in its place, a sum beforehand, a quick hand, a slow one, and another resistor

/** Everything with legs, each in its hole. The long leg comes first. */
export const THINGS = { can: { legs: ["J5", "-4"] }, slow: { legs: ["G5", "G10"] }, quick: { legs: ["G5", "G10"] } };

/** The wires. `low` and `high` are the one that the hand moves: in the − rail, and in the + rail. "pin red" and "pin black" are free ends, bitten by the two clip leads of the meter. */
export const WIRES = { plus: ["one +", "+2"], minus: ["one −", "-2"], low: ["-9", "J10"], high: ["+9", "J10"], red: ["F5", "pin red"], black: ["-6", "pin black"] };
export const LEADS = ["plus", "minus"]; // they belong to the holder

const ALL = [...LEADS, "can", "red", "black"];
/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, and the meter's `dial`. `hold` is how many seconds the hand waits, once it `swings`. */
export const STEPS = {
  [PUT]: { begins: [], cells: 0, lines: [{ add: ["plus", "minus"] }, { add: ["can"] }, { add: ["slow"] }, { dial: "V" }, { add: ["red", "black"] }, { add: ["low"] }, { cells: 4 }] },
  [SAY]: { begins: [...ALL, "slow", "low"], cells: 4, dial: "V", lines: [] },
  [QUICK]: { begins: [...ALL, "slow", "low"], cells: 4, dial: "V", hold: 2, lines: [{ take: ["low"], add: ["high"] }, { swings: true }] },
  [SLOW]: { begins: [...ALL, "slow", "low"], cells: 4, dial: "V", hold: 20, lines: [] },
  [MOVE]: { begins: [...ALL, "slow", "low"], cells: 4, dial: "V", hold: 2, lines: [{ take: ["low"] }, { take: ["slow"], add: ["quick"] }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, swings }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, swings: false };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "swings"]) if (name in line) now[name] = line[name];
  });
  return now;
}
