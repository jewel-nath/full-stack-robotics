// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { strip } from "../drawing/parts.js";
import { doubts, netsOf } from "../drawing/schematic.js";
import { BEEP, BUILD, LIGHT, OWN, PAIRS, STEPS, THINGS, beeps, milli, pieces, table } from "./table.js";
import { WORDS } from "./words.js";

const after = (step, count = STEPS[step].lines.length) => table(step, new Set(Array.from({ length: count }, (_, n) => n)));

test("the breadboard has the nets of the schematic", () => {
  const own = Object.fromEntries(netsOf(OWN).map(({ name, pins }) => [name, pins]));
  assert.deepEqual(own, { PLUS: ["BT1.1", "S1.1"], A: ["R1.1", "S1.2"], B: ["D1.2", "R1.2"], MINUS: ["BT1.2", "D1.1"] });
  assert.deepEqual(doubts(OWN), { loose: [], touching: [] });
  const groups = pieces(after(BUILD));
  const where = { "BT1.1": "P", "BT1.2": "N", ...Object.fromEntries(Object.values(THINGS).flatMap(({ legs, pins }) => legs.map((leg, n) => [pins[n], strip(leg)]))) };
  const piece = (pin) => groups.findIndex((one) => one.has(where[pin]));
  const joined = (a, b) => where[a] === where[b] || (piece(a) >= 0 && piece(a) === piece(b));
  const pins = Object.values(own).flat();
  for (const a of pins) for (const b of pins) assert.equal(joined(a, b), Object.values(own).some((one) => one.includes(a) && one.includes(b)), `${a} and ${b}`);
});

test("which pairs beep: four of six, and the button's when it is pressed", () => {
  const now = after(BUILD);
  assert.deepEqual(PAIRS.map((one) => beeps(now, one)), [true, false, true, false, true, true]);
  assert.ok(beeps({ ...now, pressed: true }, PAIRS[1]));
});

test("the LED shines with 12 mA while the button is pressed, and without the last wire MINUS is in two pieces", () => {
  assert.equal(Math.round(milli(after(LIGHT, 2))), 12);
  assert.equal(milli(after(LIGHT, 1)), 0);
  const cut = after(LIGHT);
  assert.equal(cut.cells, 0);
  assert.ok(!beeps(cut, PAIRS[5]));
});

test("the batteries are out while the meter beeps, and the list has as many lines as the table", () => {
  for (const step of [BEEP, LIGHT]) for (let n = 0; n <= STEPS[step].lines.length; n++) assert.ok(!after(step, n).probes || after(step, n).cells === 0);
  for (const { build } of Object.values(WORDS)) for (const step of [BUILD, BEEP, LIGHT]) assert.equal(build[step].ticks.length, STEPS[step].lines.length, build[step].name);
});
