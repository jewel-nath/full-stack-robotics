// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows, what its text calculates, and the three circuits that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { BLOCKED, DRIVES, FULL, LARGE, LED, OHMS, SPARE, lit, parallel, series, shares, two } from "./circuit.js";
import { PULL, ROW, SHARES, SIDE, STEPS, THINGS, WHOLE, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);
const all = (values, goals, off) => values.forEach((one, n) => near(one, goals[n], off));

test("the example of the textbook: 12 V on 1, 6 and 13 Ω", () => { // OpenStax, College Physics 2e, examples 21.1 and 21.2
  const [row, side] = [series(12, [1, 6, 13]), parallel(12, [1, 6, 13])];
  all([row.ohms, row.amps, ...row.volts], [20, 0.6, 0.6, 3.6, 7.8]);
  all([side.ohms, side.amps, ...side.each], [0.804, 14.92, 12, 2, 0.92], 0.004);
});

test("the two resistors in series and in parallel", () => {
  const [row, side] = [series(FULL, OHMS), parallel(FULL, OHMS)];
  all([row.ohms, row.amps, ...row.volts], [600, 0.01, 2, 4]);
  all([...side.each, side.amps, side.ohms], [0.03, 0.015, 0.045, 133], 0.003);
  assert.deepEqual(shares(OHMS), [2, 1]);
  assert.ok(FULL * side.each[0] < 0.25, "a small resistor would burn");
});

test("whatever the sliders say, the volts add up to those of the battery, and one bead more or less is never needed", () => {
  for (let a = 100; a <= 600; a += 100) for (let b = 100; b <= 600; b += 100) {
    const { volts } = series(FULL, [a, b]);
    near(volts[0] + volts[1], FULL);
    const [one, other] = shares([a, b]);
    near(one / other, b / a);
    assert.ok(Number.isInteger(one) && Number.isInteger(other));
  }
});

test("Practice: three of 330 Ω, and four motors", () => {
  assert.equal(series(FULL, [SPARE, SPARE, SPARE]).ohms, 990);
  assert.equal(4 * DRIVES, 2);
  assert.equal(4 * BLOCKED, 6);
});

test("on the table nothing gets too much, with old cells and with new ones", () => {
  near(lit(FULL, SPARE), 0.012, 0.02);
  near(lit(FULL, 2 * SPARE, 2), 0.003, 0.02);
  for (const volts of [4.8, FULL, 6.4]) {
    assert.ok(lit(volts, SPARE) < LED.limit && lit(volts, 2 * SPARE, 2) > 0.001, `${volts} V`);
    assert.ok(lit(volts, SPARE) ** 2 * SPARE < 0.125, "a resistor of 1/4 W has to stay below half of that");
  }
  const { amps, volts } = series(FULL, [SPARE, LARGE]);
  assert.deepEqual([two(amps), ...volts.map(two)], ["0.0045", "1.5", "4.5"]);
});

test("every calculation in the text is right", () => {
  const number = "\\d+(?:\\.\\d+)?";
  const unit = "(?: ?(?:mA|V|A|Ω))?";
  const line = new RegExp(`(${number}${unit}(?: [+−×÷] ${number}${unit})+) = (${number})`, "g");
  let found = 0;
  for (const tongue of ["bn", "en"]) for (const [, left, right] of JSON.stringify(WORDS[tongue]).matchAll(line)) {
    const parts = left.replace(/ ?(mA|V|A|Ω)(?= |$)/g, "").split(" ");
    let result = Number(parts[0]);
    for (let n = 1; n < parts.length; n += 2) result = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b }[parts[n]](result, Number(parts[n + 1]));
    assert.ok(Math.abs(result - Number(right)) <= Math.max(0.0005, Number(right) * 0.01), `${left} = ${right}, but it is ${result}`);
    found += 1;
  }
  assert.ok(found >= 40, `only ${found} calculations were found`);
});

const STEP = [ROW, PULL, SIDE, WHOLE, SHARES];
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));

/** What is joined with what on the table: gives back a function that names the strip or the lead which a hole is joined to in the end. */
function joints(lies) {
  const home = new Map();
  const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
  const metal = (spot) => (HOLES.includes(spot) ? strip(spot) : spot);
  for (const name of lies) if (WIRES[name]) home.set(...WIRES[name].ends.map((one) => find(metal(one))));
  return (spot) => find(metal(spot));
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

test("the current takes the way that the lesson says", () => {
  const follow = (lies, ...parts) => { // from + through one part after the other to −
    const at = joints(lies);
    let here = at("battery +");
    for (const name of parts) {
      const [from, to] = THINGS[name].legs;
      assert.equal(at(from), here, `${name} does not begin where the one before ends`);
      here = at(to);
    }
    assert.equal(here, at("battery −"), "it does not come back");
  };
  const { lies: row } = table(ROW, done(8));
  follow(row, "first", "left", "second", "right");
  const { lies: side } = table(SIDE, done(5));
  follow(side, "first", "left");
  follow(side, "second", "right");
  assert.equal(side.size - row.size, 1, "one wire more, and nothing else is added");
  const { lies: last } = table(WHOLE, done(5));
  follow(last, "first", "large");
  const at = joints(last);
  const probes = [table(WHOLE, done(5)), table(SHARES, done(1)), table(SHARES, done(2))].map((one) => one.probes.map(at));
  assert.deepEqual(probes, [[at("battery +"), at("battery −")], [at("H5"), at("H10")], [at("H10"), at("battery −")]], "the meter lies across both, then across each");
});

test("the text names the same holes as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const step of STEP) WORDS[tongue].build[step].ticks.forEach((words, n) => {
    const { add = [], take = [], probes = [] } = STEPS[step].lines[n];
    const meant = [...probes, ...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends)].filter((one) => /^[A-J]/.test(one));
    const said = words.match(/\b[A-J]\d+\b/g) ?? [];
    for (const one of meant) assert.ok(said.includes(one) || (take.includes("link") && one === "J15"), `${tongue}, step ${step}, line ${n + 1} does not name ${one}`);
    if (add.length === 1 && !take.length && !add.includes("large")) for (const one of said) assert.ok(meant.includes(one), `${tongue}, step ${step}, line ${n + 1} names ${one}`);
  });
});
