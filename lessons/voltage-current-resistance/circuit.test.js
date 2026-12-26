// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows and says, and the wiring that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { joined, digits as ringDigits, strip } from "../drawing/parts.js";
import { AMPS, GAP, LAMP, LEGS, OHMS, PROBES, RANGES, RESISTOR, STRIPS, VOLTS, WIRES, WIRING } from "./bench.js";
import { CELL, CELLS, Circuit, GOAL, INSIDE, LED, LONG_WIRE, PACE, SAVER, SERVO, digits, shown, solve, squares, turns } from "./circuit.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);
/** Ω of a copper wire at 20 °C, so many metres of so many AWG: the formula of the wiki's page on wires. */
const wire = (metres, awg) => (metres * 0.0172) / ((Math.PI / 4) * (0.127 * 92 ** ((36 - awg) / 39)) ** 2);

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
  assert.deepEqual([shown(6 / 330), shown(20)], ["18 mA", "20 A"]);
});

test("twice the push is twice the current, and twice the resistance half of it", () => {
  const flows = (cells, ohms) => digits(Object.assign(new Circuit(), { cells, ohms }).state.amps).milli;
  assert.deepEqual([flows(2, 300), flows(4, 300), flows(4, 600)], ["10", "20", "10"]);
});

test("the LED burns out without a resistor, and lives with 330 Ω", () => {
  const circuit = new Circuit();
  circuit.set({ led: true, ohms: 0 });
  assert.deepEqual(digits(circuit.state.amps), { amps: "0.31", milli: "310" }); // as in the sum on the screen that says why
  assert.equal(Math.round(circuit.state.amps / LED.limit), 15); // times the limit
  assert.deepEqual(circuit.state.levels.slice(-2), [6, 0]); // the LED gets all of it
  for (let t = 0; t < 2; t += 1 / 60) circuit.step(1 / 60);
  assert.ok(circuit.burnt);
  assert.equal(circuit.state.amps, 0);

  circuit.set({ led: true, ohms: SAVER, burnt: false });
  for (let t = 0; t < 60; t += 1 / 60) circuit.step(1 / 60);
  assert.ok(!circuit.burnt);
  near(circuit.state.amps, (6 - LED.keeps) / SAVER);
  assert.ok(circuit.state.amps < LED.limit);
  assert.deepEqual(digits(circuit.state.amps), { amps: "0.012", milli: "12" }); // as in the sum on the last screen of Learn
  near(circuit.state.levels[2], LED.keeps); // between resistor and LED
});

test("what holds the current back without a resistor: about 13 Ω", () => {
  const lamp = (2.66 - 2.22) / (0.078 - 0.04); // two points of the curve in Vishay's data sheet of the TLUR5400, figure 5
  for (const cell of [0.15, 0.3]) near(lamp + CELLS * cell, INSIDE, 0.07); // Ω of a new AA cell, from and to: Energizer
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

test("wires: 0.5 Ω in the long one, which takes 1 V from the servo, and 0.02 Ω in a short one", () => {
  near(wire(2 * 1.2, 28), LONG_WIRE, 0.03);
  assert.equal(SERVO * LONG_WIRE, 1);
  assert.equal(wire(0.12, 26).toFixed(2), "0.02"); // a jumper wire
});

test("the sums that the text does are right", () => {
  const sums = (words) => [...JSON.stringify(words).matchAll(/([\d.]+)(?: [VAΩ])? ([÷×−]) ([\d.]+)(?: [VAΩ])? = ([\d.]+)/g)];
  for (const tongue of ["bn", "en"]) {
    const found = sums(WORDS[tongue]);
    assert.ok(found.length >= 12, `only ${found.length} sums`);
    for (const [all, a, sign, b, result] of found) {
      const value = { "÷": a / b, "×": a * b, "−": a - b }[sign];
      assert.equal(Number(value.toPrecision(2)), Number(result), all);
    }
  }
  assert.equal(6 / GOAL, 150); // the answer to "how many ohms?"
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
  for (const step of [OHMS, WIRING, VOLTS, GAP, AMPS, LAMP]) {
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const metal = (spot) => (/^([A-J]\d+|[+-]\d+)$/.test(spot) ? strip(spot) : spot);
    for (const { steps, from, to } of WIRES) if (steps.includes(step)) home.set(find(metal(from)), find(metal(to)));
    const [plus, minus] = ["battery +", "battery −"].map(find);
    const [one, other] = RESISTOR.map((leg) => find(metal(leg)));
    assert.notEqual(plus, minus, "the battery is shorted");
    if (step === WIRING) assert.deepEqual([one, other], [plus, minus], "the resistor lies between the two ends of the battery");
    else if (step === LAMP) {
      const [long, short] = LEGS.map((leg) => find(metal(leg)));
      assert.deepEqual([long, short, other], [plus, one, minus], "the current goes in at the LED's long leg, and then through the resistor");
      assert.notEqual(short, plus, "the LED has its resistor in the way");
    } else if (step === GAP) assert.ok(one !== plus && one !== minus && other === minus, "the way is open before the resistor");
    else {
      const [red, black] = ["red", "black"].map((colour) => find(metal(PROBES[step][colour])));
      assert.notEqual(red, black, "the meter measures nothing");
      if (step === OHMS) assert.deepEqual([PROBES[OHMS], home.size], [{ red: "end 1", black: "end 2" }, 0], "ohms are measured on the loose resistor, with nothing joined to it");
      if (step === VOLTS) assert.deepEqual([red, black, one, other], [plus, minus, plus, minus], "the meter lies beside the resistor, + on the red probe");
      if (step === AMPS) assert.deepEqual([red, black, other], [plus, one, minus], "the current has to go through the meter first, then through the resistor");
      if (step === AMPS) assert.ok(one !== plus && one !== minus, "the end of the wire that the meter replaces is out");
    }
    for (const { steps, volts, from } of WIRES) if (steps.includes(step)) assert.equal(find(metal(from)), volts === "plus" ? plus : minus, `the wire from ${from} has the colour of another voltage`);
  }
});

test("the pin that goes halfway into another strip is alone there", () => {
  const all = [...RESISTOR, ...WIRES.filter(({ steps }) => steps.includes(AMPS)).flatMap(({ from, to }) => [from, to])].filter((spot) => /^[A-J]\d+$/.test(spot));
  assert.equal(all.filter((spot) => strip(spot) === strip(PROBES[AMPS].red)).length, 1);
  assert.equal(strip(PROBES[AMPS].red), strip(LEGS[0]), "the LED's long leg goes into the same strip in the end");
});

test("the number to take on the dial is the next above what is measured", () => {
  const size = (mark) => parseFloat(mark) * ({ k: 1000, m: 0.001 }[mark.at(-1)] ?? 1);
  for (const [mark, measured] of [["Ω", 1000], ["V", 6.5], ["mA", 6.5 / 1000]]) { // new AA cells give a little more than 6 V
    const [low, take, high] = RANGES[mark].map(size);
    assert.ok(low < measured && measured < take && take < high, `${measured} on ${RANGES[mark]}`);
  }
});

test("the LED on the table: 4 mA, so it lives, and its two legs fit into their holes", () => {
  const { amps } = solve(6, [{ keeps: LED.keeps }, { ohms: 1000 }]);
  assert.deepEqual(digits(amps), { amps: "0.004", milli: "4" });
  assert.ok(amps < LED.limit);
  const [long, short] = LEGS.map((one) => Number(one.slice(1)));
  assert.equal((short - long) * 2.54, 5.08); // mm between them. They are 2.54 mm apart when it is new, and bend easily
});

test("how many electrons one bead is", () => {
  const charge = 1 / (PACE / 36); // ampere-seconds: at 1 A so many units pass in a second, and the beads are 36 units apart
  assert.equal(charge, 0.01);
  near(charge / 1.602e-19, 620 * 1e14, 0.01); // 620 crore crore
  near(charge / 1.602e-19, 62e6 * 1e9, 0.01); // 62 million billion
});

test("what the text says of the breadboard is so", () => {
  assert.ok(joined("H10").includes("J10") && joined("H20").includes("J20"), "a wire in J reaches the leg in H");
  assert.ok(joined("H10").includes("G10"), "both legs in H10 and G10 are on one strip");
  assert.notEqual(...RESISTOR.map(strip));
  assert.deepEqual(joined(STRIPS.upper).sort(), ["F10", "G10", "H10", "I10", "J10"]);
  assert.deepEqual(joined(STRIPS.lower).sort(), ["A10", "B10", "C10", "D10", "E10"]);
});
