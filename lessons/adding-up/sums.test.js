// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ASKED, ERROR, READ, TREMBLE, TRIP, USES, counted, judgeBattery, judgeMinute, judgeReadings, metres, show, speed, strays, straysTwice, strips, summed, total, trembling, way } from "./sums.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a bent line: 2.67 m, less than half of 8", () => {
  assert.equal(speed(TRIP), 2);
  assert.equal(show(way(TRIP)), "2.67");
});

test("thinner strips come nearer, from below and from above", () => {
  assert.deepEqual([4, 8, 40].map((n) => show(total(strips(n)))), ["1.75", "2.19", "2.57"]);
  assert.deepEqual([4, 8, 40].map((n) => show(total(strips(n, true)))), ["3.75", "3.19", "2.77"]);
  for (const n of [4, 12, 40]) close(total(strips(n, true)) - total(strips(n)), 2 * (TRIP / n));
  close(total(strips(4000)), way(TRIP));
});

test("the way grows by the speed", () => close((way(2.001) - way(2)) / 0.001, speed(2)));

test("a loop that takes 0.12 s and believes 0.1", () => assert.deepEqual(counted(0.12), { times: 83, believes: 83 * 0.1 * 0.5, drove: 5 }));

test("battery, tank and energy", () => {
  for (const { parts, total: all } of Object.values(USES)) assert.equal(summed(parts), all);
  assert.deepEqual([summed(ASKED), READ.reduce((a, b) => a + b) * 0.5], [2, 4]);
});

test("a small mistake grows, and added up twice it grows with the square", () => {
  assert.equal(show(strays(0.02, 60)), "1.2");
  assert.deepEqual([10, 20, 60].map((one) => show(straysTwice(ERROR, one))), ["2.5", "10", "90"]);
});

test("trembling cancels out in the sum, and grows in the change", () => {
  const { reads, changes, ways } = trembling();
  assert.equal(TREMBLE.length, 40);
  close(TREMBLE.reduce((a, b) => a + b), 0, 0.3);
  close(ways.at(-1), 4, 0.03);
  assert.ok(Math.max(...changes.map(Math.abs)) > 4, "the change jumps by more than 4 m/s²");
  assert.ok(Math.max(...reads) < 1.3);
});

test("the minute of Build", () => close(metres([12, 25, 31, 28, 18, 6]), 333.3, 0.1));

test("what the replies say", () => {
  assert.deepEqual([2, 2000, 2.5, 6.25, 1, 9].map(judgeBattery), ["right", "milli", "added", "product", "first", "wrong"]);
  assert.deepEqual([4, 8, 2, 16, 5].map(judgeReadings), ["right", "sum", "mean", "divided", "wrong"]);
  assert.deepEqual([333, 1200, 33.3, 120, 0.333, 700].map((one) => judgeMinute(one, [12, 25, 31, 28, 18, 6])), ["right", "kmh", "seconds", "only", "kilometres", "wrong"]);
});
