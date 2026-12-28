// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CHIP, MOTOR, MOUNTS, bears, chip, judgeChip, judgeIce, judgeWatts, melts, motorAt, pushes, show, sink, through, warm } from "./heat.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the motor: 13.9 °C for each watt, and a little more than 7 W all day", () => {
  assert.equal(show(warm(5, MOTOR.outside)), "73.5");
  assert.equal(show(warm(5, MOTOR.inside, MOTOR.outside)), "94.5");
  close((MOTOR.most - 25) / (MOTOR.inside + MOTOR.outside), 7.19);
  assert.deepEqual(Object.values(MOUNTS).map((one) => show(warm(5, MOTOR.inside, one), 0)), ["95", "66", "146"]);
});

test("what lies in the way: metal nearly nothing, plastic very much", () => {
  assert.deepEqual(["aluminium", "steel", "plastic", "gap"].map((one) => show(through(one), 2)), ["0.02", "0.06", "24.04", "2.4"]);
});

test("a heat sink: the more fins, the cooler the chip", () => {
  assert.equal(show(chip(0), 0), "211");
  assert.ok(chip(0) > CHIP.most);
  assert.deepEqual([1, 2, 4, 8].map((n) => show(chip(n), 0)), ["114", "84", "62", "48"]);
  assert.deepEqual([2, 4, 8].map((n) => show(sink(n), 1)), ["17.9", "10.4", "5.7"]);
  assert.equal(show(chip(4, true), 0), "39");
});

test("two clocks: the winding within a minute, the housing in many", () => {
  const soon = motorAt(60, 5);
  close(soon.winding - soon.housing, 21, 0.6);
  close(soon.housing, 25 + 48.5 * (1 - Math.exp(-60 / 728)), 0.01);
  close(motorAt(5 * 728, 5).winding, 94.5, 0.4);
});

test("how long an overload may last, as the wiki's calculator has it", () => {
  close(bears(0.06 / 0.0277, 0.5), 2.94, 0.01);
  assert.deepEqual([1.5, 2, 3, 4].map((k) => show(bears(k))), ["9.3", "4.6", "1.9", "1"]);
});

test("five pushes of 1.5 s bear three times the torque with 14 s of rest, and not with 1 s", () => {
  const most = (off) => Math.max(...pushes(3, 1.5, off, 5).map(([, v]) => v));
  assert.ok(most(1) > 1.8);
  assert.ok(most(14) < 1.5);
  assert.ok(pushes(3, 1.5, 1, 1)[12][1] < 1, "one alone is fine");
});

test("the ice", () => {
  assert.equal(show(melts(20, 4), 0), "28");
  assert.equal(show(melts(20, 25), 1), "4.5");
});

test("what the replies say", () => {
  assert.deepEqual([90, 60, 85, 6.67, 40].map(judgeChip), ["right", "room", "other", "divided", "wrong"]);
  assert.deepEqual([7.5, 10.6, 480, 60, 3].map(judgeWatts), ["right", "room", "times", "half", "wrong"]);
  assert.deepEqual([27.8, 1670, 6680, 5].map((one) => judgeIce(one, 20, 4)), ["right", "minutes", "joules", "wrong"]);
});
