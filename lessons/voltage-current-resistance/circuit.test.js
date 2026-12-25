// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows, and the wiring that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { digits as ringDigits } from "../drawing/parts.js";
import { AMPS, OHMS, PROBES, RESISTOR, VOLTS, WIRES } from "./bench.js";
import { CELL, Circuit, LED, LONG_WIRE, SERVO, digits, shown, solve, squares, turns } from "./circuit.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("Ohm's law: every setting of the two sliders", () => {
  for (let cells = 1; cells <= 4; cells++) for (let ohms = 100; ohms <= 1000; ohms += 100) {
    const circuit = Object.assign(new Circuit(), { cells, ohms });
    const { amps, levels } = circuit.state;
    near(amps * ohms, cells * CELL);
    assert.deepEqual(levels.slice(0, 2), [cells * CELL, cells * CELL]); // the whole wire before the resistor has the battery's voltage
    assert.ok(Math.abs(levels[2]) < 1e-9); // and behind it nothing is left
  }
  assert.deepEqual(digits(6 / 300), { amps: "0.02", milli: "20" });
  assert.deepEqual(digits(4.5 / 700), { amps: "0.0064", milli: "6.4" });
  assert.deepEqual([shown(6 / 330), shown(20), shown(Infinity)], ["18 mA", "20 A", "> 20 mA"]);
});

test("the LED burns out without a resistor, and lives with 330 Ω", () => {
  const circuit = new Circuit();
  circuit.set({ led: true, ohms: 0 });
  assert.equal(circuit.state.amps, Infinity);
  for (let t = 0; t < 1; t += 1 / 60) circuit.step(1 / 60);
  assert.ok(circuit.burnt);
  assert.equal(circuit.state.amps, 0);

  circuit.set({ led: true, ohms: 330, burnt: false });
  for (let t = 0; t < 60; t += 1 / 60) circuit.step(1 / 60);
  assert.ok(!circuit.burnt);
  near(circuit.state.amps, (6 - LED.keeps) / 330);
  assert.ok(circuit.state.amps < LED.limit);
  assert.equal(digits(circuit.state.amps).milli, "12");
  near(circuit.state.levels[2], LED.keeps); // between resistor and LED
});

test("a broken wire: 6 V before it, 0 V behind it, wherever it is", () => {
  const things = [{}, { ohms: 330 }, {}, { keeps: 2 }];
  for (let broken = 0; broken < things.length; broken++) {
    const { amps, levels } = solve(6, things.map((one, n) => (n === broken ? { ...one, open: true } : one)));
    assert.equal(amps, 0);
    levels.forEach((volts, n) => assert.equal(volts, n <= broken ? 6 : 0));
  }
  const between = solve(6, [{ open: true }, { ohms: 330 }, { open: true }]);
  assert.deepEqual(between.levels, [6, null, null, 0]); // a piece that is joined to nothing has no voltage of its own
});

test("the long wire has 0.5 Ω and takes 1 V from the servo", () => {
  const area = (Math.PI / 4) * (0.127 * 92 ** ((36 - 28) / 39)) ** 2; // mm² of 28 AWG, and copper at 20 °C: the formula of the wiki's page on wires
  near((2 * 1.2 * 0.0172) / area, LONG_WIRE, 0.03);
  assert.equal(SERVO * LONG_WIRE, 1);
});

test("the groove winds as often as the ohms need", () => {
  near(turns(100), 2.5);
  for (const ohms of [100, 300, 1000]) near(squares(turns(ohms)) / squares(2.5), ohms / 100);
  assert.ok(turns(100) < turns(300) && turns(300) < turns(1000));
});

test("the rings of a resistor", () => {
  assert.deepEqual([100, 300, 330, 1000, 4700].map(ringDigits), [[1, 0, 1], [3, 0, 1], [3, 3, 1], [1, 0, 2], [4, 7, 2]]);
});

test("the table is wired for what is measured in each step", () => {
  for (const step of [OHMS, VOLTS, AMPS]) {
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const metal = (spot) => (/^[A-J]\d+$/.test(spot) ? `${spot[0] >= "F" ? "upper" : "lower"} column ${spot.slice(1)}` : /^[+-]\d+$/.test(spot) ? `rail ${spot[0]}` : spot);
    for (const { steps, from, to } of WIRES) if (steps.includes(step)) home.set(find(metal(from)), find(metal(to)));
    const [plus, minus] = ["battery +", "battery −"].map(find);
    const [one, other] = RESISTOR.map((leg) => find(metal(leg)));
    const [red, black] = ["red", "black"].map((colour) => find(metal(PROBES[step][colour])));
    assert.notEqual(plus, minus, "the battery is shorted");
    assert.notEqual(red, black, "the meter measures nothing");
    if (step === OHMS) assert.deepEqual([PROBES[OHMS], home.size], [{ red: "end 1", black: "end 2" }, 0], "ohms are measured on the loose resistor, with nothing joined to it");
    if (step === VOLTS) assert.deepEqual([red, black, one, other], [plus, minus, plus, minus], "the meter lies beside the resistor, + on the red probe");
    if (step === AMPS) assert.deepEqual([red, black, other], [plus, one, minus], "the current has to go through the meter first, then through the resistor");
    if (step === AMPS) assert.ok(one !== plus && one !== minus, "the wire that the meter replaces is out");
  }
});
