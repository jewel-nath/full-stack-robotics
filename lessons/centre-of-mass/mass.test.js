// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BRAKE, GENTLE, HALF, HIGH, LOW, MIDDLE, RAMP, WHEELS, average, behind, braked, centreOf, judgeCoin, judgeHeight, judgeTilt, middleOf, nearest, reached, show, tips } from "./mass.js";
import { SHAPE } from "./card.js";

const close = (a, b, off = 0.05) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("two things on a rod: the centre goes towards the heavier one", () => {
  assert.deepEqual([1, 2, 3, 4].map((kg) => show(average([[1, 0], [kg, 20]]))), ["10", "13.3", "15", "16"]);
});

test("the battery at the bottom, half way and at the top", () => {
  assert.deepEqual([LOW, MIDDLE, HIGH].map((up) => centreOf(0, up).high), [10, 16, 22]);
  assert.deepEqual([10, 16, 22].map((high) => Math.round(tips(HALF, high))), [45, 32, 24]);
});

test("the example of the wiki: 104 mm to the edge, 326 mm high, tips at 17.7°", () => close(tips(104, 326), 17.7));

test("on the edge nothing is left of the distance, and beyond it is less than nothing", () => {
  close(behind(tips(10, 16), 10, 16), 0, 1e-9);
  assert.ok(behind(30, 10, 16) > 0 && behind(35, 10, 16) < 0);
  assert.equal(show(behind(0, 10, 16)), "10");
});

test("three wheels instead of four: the nearest edge is less than half as far", () => {
  assert.equal(show(nearest([0, 0], WHEELS.four).far), "9");
  assert.equal(show(nearest([0, 0], WHEELS.three).far), "4.1");
  assert.equal(Math.round(tips(9, 16)), 29);
  assert.equal(Math.round(tips(4.104, 16)), 14);
  assert.ok(nearest([-4, 0], WHEELS.three).far > 5.5); // nearer to the two wheels it is safer
});

test("the arm reaches out: at 50 cm 1 kg brings the centre over the front wheels, 2 kg at 30 cm", () => {
  assert.equal(reached(1, 50), HALF);
  assert.equal(reached(2, 30), HALF);
});

test("braking: the high battery falls at 12 N, the low one does not", () => {
  assert.ok(braked(BRAKE, 22).falls && !braked(BRAKE, 10).falls);
  assert.equal(show(braked(6, 16).swing, 0), "17");
  close(RAMP + braked(6, 16).swing, (Math.atan((0.3 + Math.sin(Math.PI / 18)) / Math.cos(Math.PI / 18)) * 180) / Math.PI, 1.1); // braking on a slope: the degrees add up, to within about one
});

test("the ramp and the brake: with the battery on top it can bear hardly more, at the bottom twice as much", () => {
  const times = (up) => tips(HALF, centreOf(0, up).high) / (RAMP + GENTLE);
  assert.deepEqual([HIGH, 18, LOW].map((up) => show(times(up))), ["1.4", "2.1", "2.5"]);
});

test("the centre of a flat shape", () => {
  assert.deepEqual(middleOf([[0, 0], [4, 0], [4, 2], [0, 2]]), [2, 1]);
  const [x, y] = middleOf([[0, 0], [3, 0], [0, 3]]);
  close(x, 1); close(y, 1);
  const [cx, cy] = middleOf(SHAPE);
  assert.ok(Math.abs(cx) < 60 && Math.abs(cy) < 60); // it lies inside the card
});

test("what the replies say", () => {
  assert.deepEqual([12, 18, 48, 7].map(judgeHeight), ["right", "plain", "whole", "wrong"]);
  assert.deepEqual([36.9, 37, 53, 0.75, 0.64, 20].map(judgeTilt), ["right", "right", "turned", "ratio", "radians", "wrong"]);
  assert.deepEqual([0, 25, 90].map(judgeCoin), ["none", "right", "much"]);
});
