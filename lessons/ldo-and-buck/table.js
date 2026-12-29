// What lies on the breadboard in each step of Build, hole by hole, without any drawing: bench.js draws it, and regulator.test.js follows its wires.
// An LM317 with two resistors keeps first 1.25 V and then 2.5 V, a motor hangs on it, and three diodes in front take volts away until it gives up.

import { HOLES, strip } from "../drawing/parts.js";
import { CELLS, KIT as OHMS, MOTOR, after, works } from "./regulator.js";

export const [KIT, FIRST, TWICE, ANY, RUNS, GOES, COMES, DROPS, OWN] = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // the steps: what one needs, 1.25 V, 2.5 V, any other volts (heights.js draws that one), the motor, the amperes behind the chip and before it, diodes in front, the dropout of one's own chip

/** Everything with legs, each in its hole. The plain end of a diode comes first. The chip's legs are ADJ, OUT, IN. */
export const THINGS = {
  chip: { kind: "chip", legs: ["E6", "E7", "E8"] },
  hold: { kind: "ohms", legs: ["C2", "C7"] }, lift: { kind: "ohms", legs: ["B2", "N2"] }, load: { kind: "ohms", legs: ["D12", "D17"] },
  disc: { kind: "disc", legs: ["B8", "N9"] }, guard: { kind: "diode", legs: ["E17", "E12"] },
  one: { kind: "diode", legs: ["D18", "D22"] }, two: { kind: "diode", legs: ["C22", "C26"] }, three: { kind: "diode", legs: ["D26", "D30"] },
};
/** The wires. P and N name the + and the − rail below the board. Of some only one end moves: these lie there once for each place. */
export const WIRES = {
  plus: ["battery +", "P3"], minus: ["battery −", "N4"], adj: ["A2", "A6"], short: ["B2", "N2"], out: ["B7", "B12"], zero: ["A17", "N17"], feed: ["P18", "B18"], in: ["A8", "A18"],
  motorHigh: ["C12", "motor 1"], motorLow: ["C17", "motor 2"], motorCut: ["C10", "motor 1"], feedCut: ["P18", "B20"], in1: ["A8", "A22"], in2: ["A8", "A26"], in3: ["A8", "A30"],
};
const FRONT = ["in", "in1", "in2", "in3"]; // how many diodes the chip's current passes
const RIG = ["chip", "adj", "hold", "out", "zero", "load", "disc", "in", "feed", "plus", "minus"];
const RUNNING = [...RIG, "lift", "guard", "motorHigh", "motorLow"];
const OUT = ["D12", "D17"]; // where the probes look at the output, the red one first
const IN = ["B8", "D17"];

/** For each step what lies there when it begins, and what each of its lines changes: `add`, `take`, how many `cells` are in, the meter's `dial`, and where its `probes` are, the red one first. */
export const STEPS = {
  [FIRST]: { begins: [], cells: 0, lines: [{ add: ["chip"] }, { add: ["hold", "adj", "short"] }, { add: ["out", "zero", "load"] }, { add: ["disc", "in", "feed"] }, { add: ["plus", "minus"], cells: 4 }, { dial: "V", probes: OUT }] },
  [TWICE]: { begins: [...RIG, "short"], cells: 4, dial: "V", probes: OUT, lines: [{ cells: 3, take: ["short"] }, { add: ["lift"] }, { cells: 4 }] },
  [RUNS]: { begins: [...RIG, "lift"], cells: 4, dial: "V", probes: OUT, lines: [{ cells: 3, add: ["guard"] }, { add: ["motorHigh", "motorLow"] }, { cells: 4 }, {}] },
  [GOES]: { begins: RUNNING, cells: 4, dial: "V", probes: OUT, lines: [{ cells: 3, dial: "10A", probes: null }, { take: ["motorHigh"], add: ["motorCut"] }, { cells: 4, probes: ["D12", "C10"] }] },
  [COMES]: { begins: [...RUNNING.filter((one) => one !== "motorHigh"), "motorCut"], cells: 4, dial: "10A", probes: ["D12", "C10"], lines: [{ cells: 3, probes: null, take: ["motorCut"], add: ["motorHigh"] }, { take: ["feed"], add: ["feedCut"] }, { cells: 4, probes: ["B20", "A18"] }, { cells: 3, probes: null, take: ["feedCut"], add: ["feed"] }, { dial: "V" }] },
  [DROPS]: { begins: RUNNING, cells: 3, dial: "V", lines: [{ cells: 4, probes: IN }, { cells: 3, probes: null, add: ["one", "two", "three"] }, { cells: 4, probes: OUT, take: ["in"], add: ["in1"] }, { take: ["in1"], add: ["in2"] }, { take: ["in2"], add: ["in3"] }] },
  [OWN]: { begins: [...RUNNING.filter((one) => one !== "in"), "in3", "one", "two", "three"], cells: 4, dial: "V", probes: OUT, lines: [{ probes: IN }, { probes: OUT }, { cells: 0, probes: null, dial: "OFF" }] },
};

/** What lies there after these lines were ticked off: { lies, cells, dial, probes }. */
export function table(step, ticked) {
  const { begins, cells, dial = "OFF", probes = null, lines } = STEPS[step];
  const now = { lies: new Set(begins), cells, dial, probes };
  lines.forEach((line, n) => {
    if (!ticked.has(n)) return;
    for (const one of line.take ?? []) now.lies.delete(one);
    for (const one of line.add ?? []) now.lies.add(one);
    for (const name of ["cells", "dial", "probes"]) if (name in line) now[name] = line[name];
  });
  return now;
}

const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
/** All places that are one node with this one: joined by wires, and by a meter that measures amperes. */
export function node(start, { lies, dial, probes }) {
  const near = new Set([start]);
  const pairs = [...lies].filter((name) => WIRES[name]).map((name) => WIRES[name].map(spot));
  if (dial === "10A" && probes) pairs.push(probes.map(spot));
  for (let turn = 0; turn < 14; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  return near;
}

/** What the circuit does: { at, V of a place or null, out, amps from the battery, motor, A in it, front, how many diodes the current passes }. */
export function state(set, battery = CELLS) {
  const { lies, cells } = set;
  const [low, high] = [node("battery −", set), node("battery +", set)];
  const [adj, out, enters] = THINGS.chip.legs.map(strip);
  const front = FRONT.findIndex((name) => lies.has(name));
  const volts = [["battery +", battery], ["battery −", 0]];
  const live = cells === 4 && lies.has("plus");
  const feeds = front > 0 ? high.has(strip(THINGS.one.legs[0])) && lies.has("three") : high.has(enters);
  const runs = live && feeds && lies.has("chip") && lies.has("hold") && node(out, set).has(strip(THINGS.load.legs[0])) && low.has(strip(THINGS.load.legs[1])) && (lies.has("short") || lies.has("lift"));
  const turns = runs && node(out, set).has("motor 1") && low.has("motor 2");
  const chip = runs ? works(after(battery, front), lies.has("lift") ? OHMS.ohms : 0, turns) : { out: 0, amps: 0, watts: 0, warmer: 0 };
  if (runs) {
    volts.push([out, chip.out], [adj, lies.has("lift") ? chip.out / 2 : 0], [enters, after(battery, front)]);
    if (lies.has("one")) ["one", "two", "three"].forEach((name, n) => volts.push([strip(THINGS[name].legs[1]), after(battery, n + 1)]));
  }
  const all = volts.map(([place, value]) => ({ near: node(place, set), value }));
  return { ...chip, runs, front, motor: turns ? MOTOR : 0, at: (place) => (live ? all.find(({ near }) => near.has(spot(place)))?.value ?? null : null) };
}

/** What the meter shows. */
export function reads({ dial, probes, ...set }, battery = CELLS) {
  if (dial === "OFF") return "";
  const now = state({ dial, probes, ...set }, battery);
  if (dial === "10A") return (probes ? (probes[0] === "D12" ? now.motor : now.amps) : 0).toFixed(2);
  return (probes ? (now.at(probes[0]) ?? 0) - (now.at(probes[1]) ?? 0) : 0).toFixed(2);
}
