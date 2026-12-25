// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows, and the wiring that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { SLIDES, WIRES } from "./bench.js";
import { Circuit, PAIRS } from "./circuit.js";

const run = (circuit, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) circuit.step(1 / 60);
};
const near = (value, goal, off = 0.02) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("the motor takes what Adafruit measured", () => {
  const circuit = new Circuit();
  circuit.set({ on: PAIRS.forward });
  run(circuit, 4);
  near(circuit.speed, 250);
  near(circuit.amps, 0.16);
  circuit.set({ held: true });
  run(circuit, 1);
  near(circuit.amps, 1.5);
  near(circuit.stall, 1.5);
});

test("a short takes 7.5 A and leaves the motor alone", () => {
  const circuit = new Circuit();
  circuit.set({ on: PAIRS.short });
  run(circuit, 1);
  near(circuit.amps, 7.5);
  assert.equal(circuit.speed, 0);
});

test("a brake stops much sooner than rolling", () => {
  const circuit = new Circuit();
  for (const way of ["coast", "brake"]) {
    circuit.set({ on: PAIRS.forward });
    run(circuit, 4);
    circuit.set({ on: PAIRS[way] });
    run(circuit, 6);
  }
  assert.ok(circuit.stops.coast > 3 * circuit.stops.brake, JSON.stringify(circuit.stops));
});

test("every one of the 16 switch settings is named rightly", () => {
  for (let bits = 0; bits < 16; bits++) {
    const on = [0, 1, 2, 3].map((n) => (bits >> n) & 1);
    const circuit = Object.assign(new Circuit(), { on });
    const { left, right } = circuit.wires;
    const want = (on[0] && on[2]) || (on[1] && on[3]) ? "short" : left === "plus" && right === "minus" ? "forward" : left === "minus" && right === "plus" ? "back" : left === "loose" ? "coast" : null;
    if (want) assert.equal(circuit.state, want, `S1 to S4 = ${on}`);
    else assert.ok(left === right && ["brake", "coast"].includes(circuit.state), `S1 to S4 = ${on}`);
  }
});

test("the breadboard is wired as the diagram says, and cannot be shorted", () => {
  for (const nubs of [[0, 0], [0, 2], [2, 0], [2, 2]]) { // each switch pushed left or right
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const join = (a, b) => home.set(find(a), find(b));
    const metal = (spot) => (/^[A-J]\d+$/.test(spot) ? `${spot[0] >= "F" ? "upper" : "lower"} column ${spot.slice(1)}` : /^[+-]\d+$/.test(spot) ? `rail ${spot[0]}` : spot);
    for (const { from, to, when } of WIRES) if (when !== "measured") join(metal(from), metal(to));
    SLIDES.forEach((pins, n) => join(metal(pins[1]), metal(pins[nubs[n]])));
    const [plus, minus] = [find("battery +"), find("battery −")];
    assert.notEqual(plus, minus, "the battery is shorted");
    const carries = (end) => ({ [plus]: "plus", [minus]: "minus" })[find(end)];
    const circuit = Object.assign(new Circuit(), { on: [nubs[0] === 0, nubs[1] === 0, nubs[0] === 2, nubs[1] === 2].map(Number) });
    assert.deepEqual([carries("motor 1"), carries("motor 2")], [circuit.wires.left, circuit.wires.right], `switches at ${nubs}`);
  }
});
