// Run with: npm test
// The wire in the middle comes to rest where as much flows in as out, and from everywhere else it is on its way there.

import assert from "node:assert/strict";
import { test } from "node:test";
import { flows, settled } from "./middle.js";

const near = (value, goal) => assert.ok(Math.abs(value - goal) < 1e-9 + Math.abs(goal) * 1e-9, `${value} is not ${goal}`);
const CASES = [[6, { upper: 200, lower: 300, load: 600 }, 3], [6, { upper: 100, lower: 300, load: 600 }, 4], [5, { upper: 1000, lower: 2000 }, 10 / 3], [5, { upper: 1000, lower: 2000, load: 2000 }, 2.5], [12, { upper: 6, lower: 3, load: null }, 4]];

for (const [volts, ohms, height] of CASES) test(`${volts} V on ${Object.values(ohms).join(", ")} Ω: the middle comes to rest at ${height.toFixed(2)} V`, () => {
  near(settled(volts, ohms), height);
  const more = (at) => {
    const { comes, goes: [a, b] } = flows(volts, ohms, at);
    return comes - a - b;
  };
  near(more(height), 0);
  for (let part = 0; part < 1; part += 0.1) {
    if (Math.abs(part * volts - height) > 0.01) assert.ok(part * volts < height ? more(part * volts) > 0 : more(part * volts) < 0, `at ${part * volts} V it would go the wrong way`);
  }
});

test("a load beside the lower one always pulls it down, and a larger load does so less", () => {
  const at = (load) => settled(5, { upper: 1000, lower: 2000, load });
  const all = [2, 200, 2000, 20000, 200000].map(at);
  all.forEach((one, n) => assert.ok(one < at(null) && (n === 0 || one > all[n - 1])));
});
