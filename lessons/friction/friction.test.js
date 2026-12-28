// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOX, CLIMB, HELD, PADS, PAIRS, ROBOT, TOWED, answers, carried, holdsUp, judgeAgain, judgeDrive, judgeGrip, judgeMu, limit, measured, show, sloped, slidesAt, squeezeFor } from "./friction.js";

const close = (a, b, off = 0.05) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a crate of 20 N on wood: friction follows the pull up to 10 N, then only 6 N are left", () => {
  assert.deepEqual(answers(4, BOX, PAIRS.wood), { friction: 4, slides: false, most: 10 });
  assert.equal(answers(10, BOX, PAIRS.wood).slides, false);
  assert.deepEqual(answers(12, BOX, PAIRS.wood), { friction: 6, slides: true, most: 10 });
});

test("twice the weight, twice the limit", () => assert.deepEqual([1, 2, 3].map((n) => limit(PAIRS.wood.holds, n * BOX)), [10, 20, 30]));

test("the robot moves the crate only with more weight on its wheels", () => {
  const needs = limit(PAIRS.wood.holds, TOWED.weight);
  assert.ok(limit(PAIRS.wet.holds, ROBOT) < needs);
  assert.ok(limit(PAIRS.wet.holds, ROBOT + TOWED.more) > needs);
  assert.deepEqual([needs, limit(PAIRS.wet.holds, ROBOT), limit(PAIRS.wet.holds, ROBOT + TOWED.more)].map((one) => show(one)), ["16", "14", "21"]);
});

test("the slope where it slides does not ask for the weight", () => {
  assert.equal(show(slidesAt(PAIRS.wood.holds)), "26.6");
  for (const weight of [1, 20, 500]) {
    const { along, press } = sloped(weight, slidesAt(0.5));
    close(along / press, 0.5, 1e-9);
  }
});

test("what the wheels carry, on the level and uphill", () => {
  assert.deepEqual(carried(10), { front: 8, rear: 12 });
  const { slope, middle, high } = CLIMB;
  const { front, rear } = carried(middle, { slope, high });
  close(front, 5.7); close(rear, 13.1);
  const { along } = sloped(ROBOT, slope);
  close(along, 6.84);
  assert.ok(PAIRS.wet.holds * front < along && PAIRS.wet.holds * rear > along); // so only the rear wheels bring it up
});

test("a cup of 6 N: 10 N with bare plastic, 5 N with soft pads", () => {
  close(squeezeFor(HELD, PADS.plastic), 10, 1e-9);
  close(squeezeFor(HELD, PADS.soft), 5, 1e-9);
  close(holdsUp(10, PADS.plastic), HELD, 1e-9);
});

test("what the replies say", () => {
  assert.deepEqual([18, 50, 30, 7].map(judgeDrive), ["right", "divided", "whole", "wrong"]);
  assert.deepEqual([15, 30, 4.8, 9.6, 6, 11].map(judgeGrip), ["right", "one", "times", "times", "half", "wrong"]);
  assert.equal(measured(20, 40), 0.5);
  assert.deepEqual([0.5, 2, 26.6, 0.8].map((one) => judgeMu(one, 20, 40)), ["right", "turned", "angle", "wrong"]);
  assert.deepEqual([21, 40, 0].map((one) => judgeAgain(one, 20)), ["right", "other", "wrong"]);
});
