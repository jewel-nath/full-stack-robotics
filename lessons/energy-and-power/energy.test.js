// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIMB, HALF, HILL, HOIST, LOSSES, MOTOR, RAMPS, chain, judgeLift, judgeOwn, judgePower, judgeSlow, lifting, lifts, moving, own, pushing, ramp, reached, show, stopping, stored, work } from "./energy.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("steep or gentle, the same height takes the same work", () => {
  const [steep, gentle] = RAMPS.slopes.map((slope) => ramp(slope));
  assert.deepEqual([steep, gentle].map(({ back, long }) => [show(back, 1), show(long, 1)]), [["10", "2"], ["3.5", "5.8"]]);
  for (const slope of [5, 10, 20, 30, 45]) close(ramp(slope).work, 20, 1e-9);
});

test("the work that stops a robot is the energy of its motion", () => {
  assert.deepEqual([1, 2, 3].map((speed) => moving(2, speed)), [1, 4, 9]);
  assert.deepEqual([1, 2, 3].map((speed) => stopping(speed).energy), [1, 4, 9]);
  assert.deepEqual([1, 2].map((speed) => stopping(speed).way), [0.25, 1]);
  // the way to stop from the lesson on motion: speed² ÷ 2 ÷ (force ÷ mass)
  for (const [mass, speed, brake] of [[2, 1, 4], [4, 1, 4], [2, 3, 12]]) close(work(brake, speed ** 2 / 2 / (brake / mass)), moving(mass, speed), 1e-9);
});

test("height becomes speed", () => {
  close(reached(HILL.high), 3.13);
  close(moving(HILL.mass, reached(HILL.high)), HILL.mass * 9.8 * HILL.high, 1e-9);
});

test("the same lift, quick or slow", () => assert.deepEqual([1, 2, 4, 10].map((s) => lifting(s)), [20, 10, 5, 2]));

test("up a ramp: power is force times speed", () => {
  const { back } = ramp(CLIMB.slope);
  assert.deepEqual([show(back, 1), show(pushing(back, CLIMB.speed), 1)], ["3.5", "1.7"]);
  close((HOIST.weight * RAMPS.high) / (ramp(10).long / 0.5), pushing(back, 0.5), 1e-9);
  // the wiki's calculator, tools/calc/drive_motor.py: 36.9 N at 0.5 m/s on two wheels is 9.22 W for each
  close(pushing(36.9, 0.5) / 2, 9.22, 0.01);
});

test("less than half of what the battery gives arrives", () => {
  const { shaft, battery, heat } = chain(2);
  assert.deepEqual([shaft, battery, heat].map((one) => show(one, 1)), ["2.5", "4.2", "2.2"]);
  close(2 / battery, HALF, 1e-9); close(LOSSES.motor * LOSSES.gears, HALF, 1e-9);
});

test("strong or fast", () => assert.deepEqual([0.25, 0.5, 1, 2].map((speed) => MOTOR.watts / speed), [20, 10, 5, 2.5]));

test("a small cell holds enough to lift the robot over a kilometre", () => {
  close(stored(), 26640, 1e-6);
  assert.deepEqual([show(lifts(), 0), show(lifts(HALF), 0)], ["1332", "639"]);
});

test("what the replies say", () => {
  assert.deepEqual([58.8, 60, 6, 29.4, 30, 15].map(judgeLift), ["right", "right", "kilos", "force", "force", "wrong"]);
  assert.deepEqual([10, 5, 2.5, 20, 7].map(judgePower), ["right", "wheels", "less", "divided", "wrong"]);
  close(own(60, 3, 6), 294, 1e-9);
  assert.deepEqual([294, 30, 1764, 100].map((one) => judgeOwn(one, 60, 3, 6)), ["right", "kilos", "work", "wrong"]);
  assert.deepEqual([120, 290, 0].map((one) => judgeSlow(one, 294)), ["right", "same", "wrong"]);
});
