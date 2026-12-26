// What lies on the table in each step of Build, hole by hole, without any drawing: bench.js draws it, and circuit.test.js follows the current through it.

export const [PARTS, WIRE, VOLTS, WAY, BOTH, LAMP] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, build it, its volts, the current of one way, of the other and of both, and an LED in the end

/** Everything with two legs, each in its hole. The LED's long leg first. */
export const THINGS = {
  first: { ohms: 330, legs: ["F5", "F10"] }, beside: { ohms: 330, legs: ["H15", "H20"] }, large: { ohms: 1000, legs: ["F16", "F20"] },
  led: { led: true, legs: ["F16", "F20"] },
};
/**
 * The wires, with the node each belongs to: that is their colour. The two that lead away from the first resistor have an end that moves: `one` and `two` are
 * as they are built, in `oneOff` and `twoOff` that end stands halfway in the empty strip 22, so that a probe can touch its metal.
 */
export const WIRES = {
  plus: { ends: ["battery +", "+2"], node: "high" }, minus: { ends: ["battery −", "-2"], node: "low" },
  in: { ends: ["+5", "J5"], node: "high" }, out: { ends: ["J20", "-20"], node: "low" },
  one: { ends: ["H10", "J15"], node: "middle" }, two: { ends: ["J10", "J16"], node: "middle" },
  oneOff: { ends: ["H22", "J15"], node: "middle", bare: true }, twoOff: { ends: ["J22", "J16"], node: "middle", bare: true },
};
const BUILT = ["in", "first", "beside", "large", "one", "two", "out", "plus", "minus"];

/**
 * For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the `dial`, and where the
 * `probes` are, the red one first. `spots` says where it is done, when it is not simply where something is added.
 */
export const STEPS = {
  [WIRE]: { begins: [], cells: 0, lines: [{ add: ["in"] }, { add: ["first"] }, { add: ["beside"] }, { add: ["large"] }, { add: ["one", "two"] }, { add: ["out"] }, { add: ["plus", "minus"], cells: 4 }, { dial: "V" }, { probes: ["F5", "F20"] }] },
  [VOLTS]: { begins: BUILT, cells: 4, dial: "V", lines: [{ probes: ["F5", "F10"] }, { probes: ["F10", "H15"] }, { probes: ["H15", "H20"] }, { probes: ["F16", "F20"] }] },
  [WAY]: { begins: BUILT, cells: 4, dial: "V", lines: [{ dial: "mA" }, { take: ["one"], add: ["oneOff"], spots: ["H10", "H22"] }, { probes: ["F10", "H22"] }] },
  [BOTH]: { begins: BUILT.map((one) => (one === "one" ? "oneOff" : one)), cells: 4, dial: "mA", lines: [{ take: ["oneOff"], add: ["one"], spots: ["H22", "H10"] }, { take: ["two"], add: ["twoOff"], spots: ["J10", "J22"] }, { probes: ["F10", "J22"] }, { take: ["one"], add: ["oneOff"], probes: null, spots: ["H10", "H22"] }, { probes: ["F10", "J22"] }] },
  [LAMP]: { begins: BUILT.map((one) => (one === "one" ? "oneOff" : one === "two" ? "twoOff" : one)), cells: 4, dial: "mA", lines: [{ take: ["oneOff", "twoOff"], add: ["one", "two"], spots: ["H22", "H10", "J22", "J10"] }, { dial: "V" }, { take: ["large"], add: ["led"] }, { probes: ["F5", "F10"] }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probes }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes: null };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes"]) if (name in line) now[name] = line[name];
  });
  return now;
}
