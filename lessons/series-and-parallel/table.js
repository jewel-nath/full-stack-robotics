// What lies on the table in each step of Build, hole by hole, without any drawing: bench.js draws it, and circuit.test.js follows the current through it.

export const [PARTS, ROW, PULL, SIDE, WHOLE, SHARES] = [0, 1, 2, 3, 4, 5]; // the steps: what one needs, in series, one LED out, in parallel, the battery's volts, and those of each

/** Everything with two legs, each in its hole. An LED's long leg first. */
export const THINGS = {
  first: { ohms: 330, legs: ["H5", "H10"] }, left: { led: true, legs: ["F10", "F12"] },
  second: { ohms: 330, legs: ["H15", "H20"] }, right: { led: true, legs: ["F20", "F22"] },
  large: { ohms: 1000, legs: ["G10", "G20"] },
};
/** The wires, and which end of the battery each is joined to where nothing stands between: that is their colour. `link` and `up` are one wire, whose end is moved. */
export const WIRES = {
  plus: { ends: ["battery +", "+2"], volts: "plus" }, minus: { ends: ["battery −", "-2"], volts: "minus" },
  in: { ends: ["+5", "J5"], volts: "plus" }, link: { ends: ["J12", "J15"], volts: "between" }, up: { ends: ["+15", "J15"], volts: "plus" },
  back: { ends: ["J12", "-12"], volts: "minus" }, out: { ends: ["J22", "-22"], volts: "minus" }, end: { ends: ["J20", "-20"], volts: "minus" },
};
/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in the holder, and where the `probes` are, the red one first. */
export const STEPS = {
  [ROW]: { begins: [], cells: 0, lines: [{ add: ["in"] }, { add: ["first"] }, { add: ["left"] }, { add: ["link"] }, { add: ["second"] }, { add: ["right"] }, { add: ["out"] }, { add: ["plus", "minus"], cells: 4 }] },
  [PULL]: { begins: ["in", "first", "left", "link", "second", "right", "out", "plus", "minus"], cells: 4, lines: [{ take: ["right"] }] },
  [SIDE]: { begins: ["in", "first", "left", "link", "second", "out", "plus", "minus"], cells: 4, lines: [{ cells: 3 }, { add: ["right"] }, { take: ["link"], add: ["up"] }, { add: ["back"] }, { cells: 4 }, { take: ["right"] }] },
  [WHOLE]: { begins: ["in", "first", "left", "up", "second", "back", "out", "plus", "minus"], cells: 4, lines: [{ cells: 3, take: ["left", "up", "second", "back", "out"] }, { add: ["large"] }, { add: ["end"], cells: 4 }, { dial: "V" }, { probes: ["H5", "G20"] }] },
  [SHARES]: { begins: ["in", "first", "large", "end", "plus", "minus"], cells: 4, dial: "V", lines: [{ probes: ["H5", "H10"] }, { probes: ["G10", "G20"] }] },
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
