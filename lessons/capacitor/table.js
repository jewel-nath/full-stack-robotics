// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and fill.test.js follows the current through it.

export const [PARTS, PUT, GLOW, SLOW, OWN] = [0, 1, 2, 3, 4]; // the steps: what one needs, all in its place, a light that fades, a slow filling that a meter shows, and the µF of one's own

/** Everything with legs, each in its hole. The long leg comes first. `drain` is the 330 Ω again, which empties the capacitor. */
export const THINGS = { can: { legs: ["J5", "-4"] }, front: { legs: ["G5", "G10"] }, led: { legs: ["J10", "-10"] }, drain: { legs: ["G5", "-9"] }, slow: { legs: ["G5", "G10"] } };

/** The wires. "pin red" and "pin black" are free ends, bitten by the two clip leads of the meter. */
export const WIRES = { plus: ["one +", "+2"], minus: ["one −", "-2"], feed: ["+3", "H5"], feedSlow: ["+9", "J10"], red: ["F5", "pin red"], black: ["-6", "pin black"] };
export const LEADS = ["plus", "minus"]; // they belong to the holder

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, and the meter's `dial`. */
export const STEPS = {
  [PUT]: { begins: [], cells: 0, lines: [{ add: ["plus", "minus"] }, { add: ["can"] }, { add: ["front"] }, { add: ["led"] }, { cells: 4 }] },
  [GLOW]: { begins: [...LEADS, "can", "front", "led"], cells: 4, lines: [{ add: ["feed"] }, { take: ["feed"] }] },
  [SLOW]: { begins: [...LEADS, "can", "front", "led"], cells: 4, lines: [{ take: ["front", "led"] }, { dial: "V" }, { add: ["red", "black"] }, { add: ["drain"] }, { take: ["drain"], add: ["slow"] }, { add: ["feedSlow"] }] },
  [OWN]: { begins: [...LEADS, "can", "red", "black", "slow", "feedSlow"], cells: 4, dial: "V", lines: [{ take: ["feedSlow", "slow"], add: ["drain"] }, { take: ["drain"], add: ["slow"] }, { add: ["feedSlow"] }] },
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

/** What fills or empties the capacitor then, for step() in fill.js: [volts at the far end, ohms]. */
export function ways({ lies, cells }, { full, bare, slow, drain, lamp }) {
  const has = (name) => lies.has(name);
  const all = [];
  if (has("front") && has("led")) all.push([lamp, drain]);
  if (has("drain")) all.push([0, drain]);
  if (cells === 4 && has("feedSlow") && has("slow")) all.push([full, slow]);
  if (cells === 4 && has("feed")) all.push([full, bare]);
  return all;
}
