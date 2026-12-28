// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuits that it asks people to build, tick by tick.

import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { AMPS, BENCH, DARK, DRIVER, LEFT, RIGHT, SENSOR, SIGNAL, WAYS, WIRES as LONG, believes, boards, lifts, plain, shows } from "./ground.js";
import { JOIN, LAMP, LEADS, MEASURE, MOTOR, STEPS, THINGS, TWO, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("a worked example of others: 1 A through 200 mΩ lifts ground by 0.2 V", () => { // TI, How Ground Shifts Cause Logic Errors, SBAA822, page 2
  near(lifts(1 - AMPS.brain, "shared", 0.2).brain, 0.2);
});

test("a wire of 1 m has as many Ω as the text says: copper, from its diameter", () => {
  const ohms = (gauge) => (1.724e-8 * 4) / (Math.PI * (0.000127 * 92 ** ((36 - gauge) / 39)) ** 2);
  assert.equal(ohms(28).toFixed(3), "0.213");
  assert.equal(ohms(18).toFixed(3), "0.021");
  near(LONG.thin, ohms(28), 0.07);
  near(LONG.thick, ohms(18), 0.07);
});

test("a meter shows how much higher the red probe is", () => {
  assert.deepEqual([shows(6, 0), shows(6, 3), shows(6, 6), shows(0, 6), shows(5, 9)].map(plain), ["6", "3", "0", "−6", "−4"]);
  for (const zero of [0, 3]) assert.equal(shows(6 - zero, 1.5 - zero), 4.5, "wherever one counts from");
});

/** The same two boards, solved as a circuit: a leak of so many Ω joins the grounds, and the smaller it is the more it is a wire. */
const solved = (says, leak) => (says * SIGNAL * DRIVER.ohms) / (DRIVER.ohms + leak);

test("the driver feels the signal only with a ground wire", () => {
  for (const says of [0, 1]) {
    near(boards(says, true).feels, solved(says, 0.02), 1e-5);
    assert.ok(Math.abs(boards(says, false).feels - solved(says, 1e15)) < 1e-6);
    assert.equal(boards(says, false).floor, boards(says, false).signal, "without it the driver rises with the signal");
  }
  assert.deepEqual([boards(1, false).turns, boards(1, true).turns, boards(0, true).turns], [false, true, false]);
  near(boards(1, true).amps, 0.000022);
});

test("where the brain's ground is lifted, and what it believes then", () => {
  assert.deepEqual([0, 0.5, 1, 1.5, 2, 2.5, 3].map((amps) => plain(amps * LONG.thin)), ["0", "0.1", "0.2", "0.3", "0.4", "0.5", "0.6"], "each stop of the slider");
  const reads = (motors, ...more) => believes(lifts(motors, ...more).brain);
  assert.deepEqual([reads(0), reads(AMPS.start), reads(AMPS.drive)].map(plain), ["1.3", "0.7", "1.2"]);
  assert.ok(reads(AMPS.start) < DARK && reads(AMPS.drive) > DARK && reads(0) > DARK, "the lights flash only while the wheels start");
  assert.ok(reads(AMPS.start, "own") > DARK && reads(AMPS.start, "shared", LONG.thick) > DARK, "both cures work");
  near(lifts(AMPS.start, "own").brain, 0.02);
  assert.equal(plain(lifts(AMPS.start, "own").motor), "0.6");
  assert.deepEqual(WAYS.filter((way) => believes(lifts(AMPS.start, way).brain) > DARK), ["own"]);
  assert.ok(SENSOR > DARK);
  const lifted = SIGNAL - lifts(AMPS.start, "own").motor;
  assert.ok(plain(lifted) === "2.7" && lifted >= DRIVER.sure, "the driver at the motors' end still feels a 1");
});

test("every calculation in the text is right", () => {
  const number = "\\d+(?:\\.\\d+)?";
  const unit = "(?: ?(?:mA|V|A|k?Ω))?";
  const line = new RegExp(`(${number}${unit}(?: [+−×÷] ${number}${unit})+) = (−?${number})`, "g");
  let found = 0;
  for (const tongue of ["bn", "en"]) for (const [, left, right] of JSON.stringify(WORDS[tongue]).matchAll(line)) {
    const [first, sign, second] = left.replace(/ ?(mA|V|A|k?Ω)(?= |$)/g, "").split(" ");
    const result = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b }[sign](Number(first), Number(second));
    assert.equal(result.toFixed(right.split(".")[1]?.length ?? 0).replace("-", "−"), right, left);
    found += 1;
  }
  assert.ok(found >= 18, `only ${found} calculations were found`);
});

// ---- the table ----

const STEP = [TWO, JOIN, LAMP, MOTOR, MEASURE];
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const VOLTS = { one: LEFT.cells * LEFT.each, two: RIGHT.cells * RIGHT.each };

/** What is joined with what: gives back a function that names the strip or the lead which a place is joined to in the end. */
function joints(lies, things = []) {
  const home = new Map();
  const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
  const metal = (spot) => (HOLES.includes(spot) ? strip(spot) : spot);
  const join = (a, b) => home.set(find(metal(a)), find(metal(b)));
  for (const name of lies) if (WIRES[name]) join(...WIRES[name]);
  for (const name of things) if (lies.has(name)) join(...THINGS[name].legs);
  return (spot) => find(metal(spot));
}

/** What the meter shows between its two clips when no current flows in the wires: only where a way of wires and batteries leads from one to the other. */
function reads(lies) {
  const at = joints(lies);
  const heights = new Map([[at("pin black"), 0]]);
  const cells = Object.entries(VOLTS).map(([name, volts]) => [at(`${name} −`), at(`${name} +`), volts]);
  for (let round = 0; round < 4; round++) for (const [low, high, volts] of cells) {
    if (heights.has(low)) heights.set(high, heights.get(low) + volts);
    else if (heights.has(high)) heights.set(low, heights.get(high) - volts);
  }
  return heights.get(at("pin red")) ?? 0; // no way, no current through the meter: it shows 0
}

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((step, n) => {
    const { lines } = STEPS[step];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(step, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
      assert.equal(new Set(holes).size, holes.length, `step ${step}, line ${count}: two things in one hole`);
      for (const one of holes) assert.ok(HOLES.includes(one) || /^(one|two|pin) /.test(one), `there is no ${one}`);
      const at = joints(lies);
      for (const name of ["one", "two"]) assert.notEqual(at(`${name} +`), at(`${name} −`), `step ${step}, line ${count}: battery ${name} is shorted`);
      assert.ok([...lies].filter((name) => WIRES[name] && !LEADS.includes(name)).length <= 3, "the learner has three wires for this");
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(step, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${step}`);
  });
});

test("the meter shows 0 between two batteries, and all of battery 1 once their grounds are joined", () => {
  assert.equal(reads(table(TWO, done(4)).lies), 0);
  assert.equal(reads(table(JOIN, done(1)).lies), VOLTS.one);
});

test("the LED shines as long as the ground wire is in, its long leg towards the +, and bears it", () => {
  const closed = (count) => {
    const { lies } = table(LAMP, done(count));
    const at = joints(lies, ["front"]);
    return lies.has("led") && at("one +") === at(THINGS.led.legs[0]) && at(THINGS.led.legs[1]) === at("one −");
  };
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(closed), [false, false, false, false, false, true, false]);
  for (const volts of [4.8, VOLTS.one, 6.4]) assert.ok((volts - BENCH.light) / BENCH.front < 0.02, "less than the 20 mA that an LED bears");
});

test("the motor's current comes back through the ground wire alone, and the meter sits at its two ends", () => {
  const { lies, cells } = table(MEASURE, done(2));
  assert.equal(cells, 4);
  const at = joints(lies);
  assert.equal(at("+16"), at("one +"));
  assert.equal(at("N16"), at("one −"));
  assert.equal(at("pin red"), at("pin black"));
  const without = joints(new Set([...lies].filter((name) => name !== "ground")));
  assert.notEqual(without("N16"), without("one −"));
  assert.equal(without("pin red"), without("N16"));
  assert.equal(without("pin black"), without("one −"));
  assert.equal(Math.round(BENCH.turns * BENCH.way * 1000), 10);
  assert.equal(Math.round((AMPS.start / 2) * BENCH.way * 1000), 90, "one blocked motor");
  for (let count = 1; count < 4; count++) assert.equal(table(MOTOR, done(count)).cells, 3, "a cell is out while things change places");
});

test("the text names the same holes and rails as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const step of STEP) WORDS[tongue].build[step].ticks.forEach((words, n) => {
    const { add = [] } = STEPS[step].lines[n];
    const meant = add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).sort(), meant.filter((one) => /^[A-J]\d/.test(one)).sort(), `${tongue}, step ${step}, line ${n + 1}`);
    const rails = { "+": /upper \+ rail|ওপরের \+ rail/, "-": /upper − rail|ওপরের − rail/, P: /lower \+ rail|নিচের \+ rail/, N: /lower − rail|নিচের − rail/ };
    if (add.length) for (const [rail, name] of Object.entries(rails)) assert.equal(name.test(words), meant.some((one) => one[0] === rail && /\d$/.test(one)), `${tongue}, step ${step}, line ${n + 1}: ${name}`);
  });
});
