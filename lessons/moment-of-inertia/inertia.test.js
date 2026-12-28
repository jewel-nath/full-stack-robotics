// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BAR, PLACES, SHAPES, TWIST, WEIGHT, arrives, inertia, judgeHarder, judgeInertia, judgeTimes, judgeTorque, lifts, quarter, rolls, show, spins, swing, tenSwings, twists } from "./inertia.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the same weights twice as far out are 4 times as hard to turn", () => {
  const [near, far] = PLACES.map((cm) => 2 * inertia(WEIGHT, cm / 100));
  close(near, 0.01, 1e-9); close(far, 0.04, 1e-9);
  close(spins(TWIST, near), 20, 1e-9); close(spins(TWIST, far), 5, 1e-9);
});

test("why 4 times: twice the way, so twice the force, on twice the lever", () => {
  const force = (cm) => BAR.mass * (cm / 100) * BAR.gain;
  assert.deepEqual([10, 20].map((cm) => show(force(cm))), ["0.5", "1"]);
  for (const cm of [10, 20, 30]) close(force(cm) * (cm / 100), twists(inertia(BAR.mass, cm / 100), BAR.gain), 1e-9);
});

test("the disc wins against the ring, whatever their mass", () => {
  close(rolls(SHAPES.ring), 0.85); close(rolls(SHAPES.disc), 1.13);
  assert.deepEqual([SHAPES.disc, SHAPES.ring].map((one) => show(arrives(one), 1)), ["1.6", "1.9"]);
});

test("the arm: stretched out 40 cm it takes 16 times what it takes at 10 cm", () => {
  assert.deepEqual([10, 20, 40].map((cm) => show(swing(cm))), ["0.02", "0.08", "0.32"]);
  close(swing(40) / swing(10), 16, 1e-9);
});

test("lifting: to hold, and to set it moving", () => {
  const { hold, start, all } = lifts(5);
  assert.deepEqual([hold, start, all].map((one) => show(one)), ["0.98", "0.2", "1.18"]);
  // the example of the wiki's page on arm joints: 0.1 kg at 0.41 m and an arm of 0.385 kg with its middle at 0.2296 m, 180 °/s²
  close((0.1 * 0.41 ** 2 + (4 / 3) * 0.385 * 0.2296 ** 2) * Math.PI, 1.41 - 1.27, 0.01);
});

test("a robot turns quicker with its batteries in the middle", () => {
  assert.deepEqual([0, 10, 20].map((cm) => show(quarter(cm).time, 1)), ["0.8", "1.1", "1.8"]);
});

test("the Build part: nearly twice the time, so nearly 4 times as hard", () => {
  const [near, far] = [7, 14].map((cm) => tenSwings(cm));
  close(near, 26, 0.6); close(far, 50, 0.9);
  close((far / near) ** 2, 3.7, 0.1);
});

test("what the replies say", () => {
  assert.deepEqual([0.072, 0.036, 0.24, 720, 1].map(judgeInertia), ["right", "one", "plain", "cm", "wrong"]);
  assert.deepEqual([0.4, 20, 0.2, 0.1, 3].map(judgeTorque), ["right", "gain", "speed", "times", "wrong"]);
  assert.deepEqual([9, 3, 6, 0.11, 5].map(judgeTimes), ["right", "plain", "twice", "part", "wrong"]);
  assert.deepEqual([3.7, 1.92, 0.27, 8].map((one) => judgeHarder(one, 26, 50)), ["right", "plain", "turned", "wrong"]);
});
