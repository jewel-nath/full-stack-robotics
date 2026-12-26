// Run with: node --test "lessons/**/*.test.js"
// Checks which holes of the breadboard are joined, against the drawing in the data sheet of a real one: BusBoard BB400, 400 holes, four rails.

import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, joined, strip } from "./parts.js";

test("the board has 400 holes, 300 of them in the middle and 25 on each rail", () => {
  assert.equal(new Set(HOLES).size, 400);
  assert.equal(HOLES.filter((one) => /^[A-J]\d+$/.test(one)).length, 300);
  for (const rail of "+-PN") assert.equal(HOLES.filter((one) => one[0] === rail).length, 25);
});

test("five holes with the same number are joined, but not across the groove in the middle", () => {
  for (let n = 1; n <= 30; n++) {
    assert.deepEqual(joined(`H${n}`).sort(), ["F", "G", "H", "I", "J"].map((row) => row + n));
    assert.deepEqual(joined(`C${n}`).sort(), ["A", "B", "C", "D", "E"].map((row) => row + n));
  }
});

test("a rail is one strip from end to end, and no rail is joined with another", () => {
  for (const rail of "+-PN") assert.deepEqual(joined(`${rail}2`), HOLES.filter((one) => one[0] === rail));
});

test("every hole is on one strip, and the board has 64 of them", () => {
  const strips = new Set(HOLES.map(strip));
  assert.equal(strips.size, 2 * 30 + 4);
  for (const one of HOLES) assert.ok(joined(one).includes(one));
});
