// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuit that it asks people to build, with every slip of a probe.

import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ALONGSIDE, BEEPS, BENCH, BRANCHES, CELLS, CRAWLS, DIM, FIELD, FULL, LED, MENDED, METER_FUSE, MIXED, PRETEND, PULL, SPARE, STATION, TAKES, WORN, heights, ledOnPaper, lifted, lit, missing, mixed, onPaper, reads, sum, together } from "./circuit.js";
import { flows, settled } from "../drawing/middle.js";
import { BOTH, LAMP, STEPS, THINGS, VOLTS, WAY, WIRE, WIRES, table } from "./table.js";
import { COUNTS } from "./nodes.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off + 1e-9, `${value} is not near ${goal}`);
const all = (values, goals, off) => values.forEach((one, n) => near(one, goals[n], off));

/**
 * Any circuit of batteries and resistors, solved without a rule of this lesson: from the equation of every node at once. Node 0 is 0 V. A part is
 * { a, b, ohms, volts }, and `volts` is what a battery in it lifts from a to b. Gives back the height of each node and the current of each part, from a to b.
 */
function solve(count, parts) {
  const rows = Array.from({ length: count }, () => Array(count + 1).fill(0));
  for (const { a, b, ohms, volts = 0 } of parts) for (const [one, other, way] of [[a, b, 1], [b, a, -1]]) {
    rows[one][one] += 1 / ohms;
    rows[one][other] -= 1 / ohms;
    rows[one][count] -= (way * volts) / ohms;
  }
  rows[0] = rows[0].map((_, n) => (n === 0 ? 1 : 0));
  for (let n = 0; n < count; n++) {
    const best = rows.slice(n).reduce((at, row, k) => (Math.abs(row[n]) > Math.abs(rows[at][n]) ? k + n : at), n);
    [rows[n], rows[best]] = [rows[best], rows[n]];
    rows.forEach((row, k) => {
      if (k === n) return;
      const share = row[n] / rows[n][n];
      row.forEach((_, c) => (row[c] -= share * rows[n][c]));
    });
  }
  const high = rows.map((row, n) => row[count] / row[n]);
  return { high, amps: parts.map(({ a, b, ohms, volts = 0 }) => (high[a] - high[b] + volts) / ohms) };
}
const WIRE_OHMS = 1e-6;

test("the two examples of the textbook", () => { // OpenStax, College Physics 2e, examples 21.3 and 21.5
  const { ohms, amps, first, pair, each } = mixed(12, { upper: 1, lower: 6, load: 13 });
  all([ohms, amps, first, pair, each[0], each[0] ** 2 * 6], [5.11, 2.35, 2.35, 9.65, 1.61, 15.5], 0.003);
  const { high, amps: solved } = solve(3, [{ a: 0, b: 1, ohms: WIRE_OHMS, volts: 12 }, { a: 1, b: 2, ohms: 1 }, { a: 2, b: 0, ohms: 6 }, { a: 2, b: 0, ohms: 13 }]);
  all([solved[1], high[2], solved[2]], [amps, pair, each[0]]);
  all(solve(2, [{ a: 0, b: 1, ohms: 6 }, { a: 1, b: 0, ohms: 3, volts: 18 }, { a: 1, b: 0, ohms: 2, volts: 45 }]).amps, [4.75, -3.5, 8.25]);
});

test("Learn 1 to 3: at every junction as much flows out as in", () => {
  near(sum(Object.values(TAKES)), 1);
  near(TAKES.left + TAKES.right + TAKES.motor, 0.7);
  assert.ok(FULL / TAKES.hidden < BEEPS, "the hidden way would not beep");
  near(FULL / TAKES.hidden, 20);
  all(BRANCHES, [0.03, 0.015]);
  const battery = (motor) => missing([STATION.charger], [STATION.computer, motor]);
  assert.deepEqual([0, 0.5, 1.5, 2.5, 3].map(battery), [-1.5, -1, 0, 1, 1.5]);
});

test("Learn 5 to 8: every way round ends at the height where it began", () => {
  for (const [start, steps] of [[0, [6, -2, -4]], [4, [-4, 6, -2]], [3, [-3, 3]], [0, [CRAWLS.lifts, ...Object.values(CRAWLS.falls).map((one) => -one)]], [0, [MENDED.lifts, ...Object.values(MENDED.falls).map((one) => -one)]], [0, [DIM.lifts, ...Object.values(DIM.falls).map((one) => -one)]]]) {
    assert.equal(heights(start, steps).at(-1), start, `from ${start}: ${steps}`);
  }
  assert.deepEqual([lifted(CELLS, 0), lifted(CELLS, 1), lifted(CELLS, 2), lifted(6, 1)], [6, 3, 0, 6]);
  near(CRAWLS.falls.plug * CRAWLS.amps, 0.75);
  assert.ok(CRAWLS.falls.plug / CRAWLS.amps < BEEPS, "the beep would find the plug");
});

test("Learn 6, 9, 10 and 11: the middle wire, and one resistor in the place of two", () => {
  near(settled(FULL, { ...MIXED, lower: together(MIXED.lower, MIXED.load), load: null }), settled(FULL, MIXED));
  for (const volts of [4, 40, PRETEND]) near(volts / (volts / MIXED.lower + volts / MIXED.load), 200); // whatever volts one takes
  const { ohms, amps, first, pair, each } = mixed(FULL, MIXED);
  all([ohms, amps, first, pair, ...each], [300, 0.02, 2, 4, 0.016, 0.004]);
  const [from, to, step] = PULL;
  for (let height = from; height <= to + 1e-9; height += step) {
    const { comes, goes } = flows(FULL, MIXED, height);
    for (const one of [comes, ...goes]) near(one * 1000, Math.round(one * 1000));
    assert.equal(Math.abs(comes - sum(goes)) < 1e-9, Math.abs(height - pair) < 1e-9);
  }
});

test("Learn 4: the answers are what one can count in the picture", () => assert.deepEqual(COUNTS, { junctions: 2, nodes: 3, things: 4, pieces: 7 }));

test("Practice", () => {
  assert.equal(missing([FIELD.panel], [FIELD.motor, FIELD.computer]), 0.8);
  near(FULL - WORN, 3.8);
  near(FULL - DIM.falls.switch - DIM.falls.plug - DIM.falls.light, DIM.falls.wire);
});

test("Build: what is worked out, and what the meter shows", () => {
  assert.equal(ALONGSIDE, 248);
  assert.deepEqual(onPaper(FULL), { amps: "0.0104", first: "3.43", pair: "2.57", each: ["0.0078", "0.0026"], milli: ["7.8", "2.6"] });
  assert.deepEqual(ledOnPaper(FULL, 4), { front: "4", beside: "2", comes: "0.0121", goes: "0.0061", led: "0.0060" });
  for (let volts = 4.5; volts < 6.6; volts += 0.01) { // whatever somebody's battery gives, the rounded steps stay close to the truth
    const [{ amps, first, pair, each }, exactly] = [onPaper(volts), mixed(volts, BENCH)];
    all([amps, first, pair, ...each], [exactly.amps, exactly.first, exactly.pair, ...exactly.each], 0.04);
  }
  all([reads(FULL, 0) * 1000, reads(FULL, 1) * 1000, reads(FULL, "both") * 1000], [7.65, 2.55, 10.18], 0.001);
  near(reads(FULL, 0) + reads(FULL, 1), reads(FULL, "both"), 0.005);
  for (const volts of [4.8, FULL, 6.4]) {
    const { led, comes } = lit(volts, volts - 1.8);
    assert.ok(led > 0.002 && comes < LED.limit, `${volts} V: the LED gets ${led} A`);
    assert.ok(comes ** 2 * SPARE < 0.125, "a resistor of 1/4 W has to stay below half of that");
  }
  all([lit(FULL).comes, lit(FULL).goes, lit(FULL).led].map((one) => one * 1000), [12.1, 6.06, 6.06], 0.005);
});

test("every calculation in the text is right", () => {
  const number = "\\d+(?:\\.\\d+)?";
  const unit = "(?: ?(?:mA|V|A|W|Ω))?";
  const line = new RegExp(`(${number}${unit}(?: [+−×÷] ${number}${unit})+) = (${number})`, "g");
  let found = 0;
  for (const tongue of ["bn", "en"]) for (const [, left, right] of JSON.stringify(WORDS[tongue]).matchAll(line)) {
    const plain = left.replace(/ ?(mA|V|A|W|Ω)(?= |$)/g, "").replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/");
    assert.match(plain, /^[\d. +*/-]+$/);
    const result = Function(`return ${plain}`)(); // × and ÷ come before + and −, as on paper
    assert.ok(Math.abs(result - Number(right)) <= Math.max(0.0005, Number(right) * 0.01), `${left} = ${right}, but it is ${result}`);
    found += 1;
  }
  assert.ok(found >= 60, `only ${found} calculations were found`);
});

// ---- the circuit that people build ----

const STEP = [WIRE, VOLTS, WAY, BOTH, LAMP];
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));

/** What is joined with what on the table: gives back a function that names the metal which a spot is joined to in the end. */
function joints(lies) {
  const home = new Map();
  const find = (one) => (home.has(one) ? find(home.get(one)) : one);
  const metal = (spot) => (HOLES.includes(spot) ? strip(spot) : spot);
  for (const name of lies) if (WIRES[name]) {
    const [a, b] = WIRES[name].ends.map((one) => find(metal(one)));
    if (a !== b) home.set(a, b);
  }
  return (spot) => find(metal(spot));
}

/** The table as a circuit: how high each spot is, and what flows through a meter of so many ohms between two spots. */
function measured(lies, { volts = FULL, cells = WIRE_OHMS, meter = null } = {}) {
  const at = joints(lies);
  const names = [at("battery −")];
  const node = (spot) => (names.includes(at(spot)) ? names.indexOf(at(spot)) : names.push(at(spot)) - 1);
  const parts = [{ a: 0, b: node("battery +"), ohms: cells, volts }];
  for (const name of lies) if (THINGS[name]?.ohms) parts.push({ a: node(THINGS[name].legs[0]), b: node(THINGS[name].legs[1]), ohms: THINGS[name].ohms });
  if (meter) parts.push({ a: node(meter.red), b: node(meter.black), ohms: meter.ohms });
  parts.push(...names.map((_, n) => ({ a: n, b: 0, ohms: 1e9 }))); // so that what is loose has a height too
  const { high, amps } = solve(names.length, parts);
  return { high: (spot) => high[node(spot)], amps: meter ? amps[amps.length - names.length - 1] : 0 };
}

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((step, n) => {
    const { lines } = STEPS[step];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(step, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends);
      assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${count}: two things in one hole`);
      for (const one of holes) assert.ok(HOLES.includes(one) || one.startsWith("battery"), `there is no ${one}`);
      const at = joints(lies);
      if (lies.has("plus") && lies.has("minus")) assert.notEqual(at("battery +"), at("battery −"), `step ${step}, line ${count}: shorted`);
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(step, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${step}`);
  });
});

test("it is the circuit of the lesson, with three nodes, and each probe is where the text says", () => {
  const { lies } = table(WIRE, done(9));
  const at = joints(lies);
  assert.equal(new Set(["F5", "F10", "H15", "F16", "H20", "F20"].map(at)).size, 3);
  assert.deepEqual([at("F5"), at("F10"), at("H20")], [at("battery +"), at("F16"), at("battery −")]);
  assert.equal(at("H15"), at("F16"));
  const { high } = measured(lies);
  const { first, pair } = mixed(FULL, BENCH);
  const shown = STEPS[VOLTS].lines.map(({ probes: [red, black] }) => high(red) - high(black));
  all(shown, [first, 0, pair, pair]);
});

test("the gaps are in the ways that the text names", () => {
  const show = (step, count) => {
    const { lies, probes: [red, black] } = table(step, done(count));
    return measured(lies, { meter: { red, black, ohms: 11.43 } }).amps * 1000;
  };
  all([show(WAY, 3), show(BOTH, 3), show(BOTH, 5)], [reads(FULL, 0) * 1000, reads(FULL, 1) * 1000, reads(FULL, "both") * 1000]);
});

test("one probe in a wrong place never blows the meter's fuse, with new cells and on the range that holds back least", () => {
  let worst = 0;
  for (const [step, count] of [[WAY, 2], [WAY, 3], [BOTH, 2], [BOTH, 3], [BOTH, 4], [BOTH, 5]]) {
    const { lies } = table(step, done(count));
    const spots = [...lies].flatMap((name) => THINGS[name]?.legs ?? (WIRES[name].bare ? [WIRES[name].ends[0]] : [])); // where metal is bare
    const pin = spots.find((one) => one.endsWith("22"));
    for (const spot of spots) for (const [red, black] of [["F10", spot], [spot, pin]]) {
      const amps = Math.abs(measured(lies, { volts: 6.4, cells: 0.6, meter: { red, black, ohms: 2.43 } }).amps);
      worst = Math.max(worst, amps);
      assert.ok(amps < METER_FUSE / 5, `red on ${red}, black on ${black}: ${amps} A`);
    }
  }
  assert.ok(worst > 0.02, "nothing was tried");
});

test("the LED is joined between the middle wire and −, its long leg first, and the 330 Ω stays beside it", () => {
  const { lies, cells } = table(LAMP, done(3));
  const at = joints(lies);
  assert.deepEqual(THINGS.led.legs.map(at), THINGS.beside.legs.map(at));
  assert.deepEqual([at("F16"), at("F20"), cells], [at("F10"), at("battery −"), 4]);
  assert.ok(!lies.has("large"));
});

test("the text names the same holes as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const step of STEP) WORDS[tongue].build[step].ticks.forEach((words, n) => {
    const { add = [], probes } = STEPS[step].lines[n];
    const either = step === BOTH && n === 4; // the black probe may touch either of the two pins, so the text names none
    const meant = [...(either ? probes.slice(0, 1) : probes ?? []), ...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends)].filter((one) => /^[A-J]/.test(one));
    const said = words.match(/\b[A-J]\d+\b/g) ?? [];
    assert.ok(!said.some((one) => one.startsWith("I")), "I10 looks like 110");
    for (const one of said) assert.ok([...meant, "H10", "J10", "J22", "H22", "J15"].includes(one), `${tongue}, step ${step}, line ${n + 1} names ${one}`);
    const moves = add.some((name) => WIRES[name] && step >= WAY); // of a wire that moves only the end is named that moves
    for (const one of meant) assert.ok(said.includes(one) || moves, `${tongue}, step ${step}, line ${n + 1} does not name ${one}`);
  });
});
