// Run with: npm test
// Whatever stands on a loop: once round one is back at the height where one began, wherever that is.

import assert from "node:assert/strict";
import { test } from "node:test";
import { levels } from "./walk.js";

const LOOPS = { "two resistors": [6, -2, -4], "a cell in backwards": [1.5, 1.5, -1.5, 1.5, -3], "without a battery": [-3, 3], "two batteries and a long wire": [6, -0.5, -2.5, 3, -5.5, -0.5] };

for (const [name, volts] of Object.entries(LOOPS)) test(`${name}: the same height at the start and at the end`, () => {
  const steps = volts.map((one) => ({ volts: one }));
  const first = levels(0, steps);
  for (let n = 0; n < steps.length; n++) {
    const all = levels(first[n], [...steps.slice(n), ...steps.slice(0, n)]);
    assert.ok(Math.abs(all.at(-1) - all[0]) < 1e-9);
    assert.deepEqual([...all].slice(0, -1).sort(), [...first].slice(0, -1).sort(), "each place has one height, wherever one begins");
  }
});
