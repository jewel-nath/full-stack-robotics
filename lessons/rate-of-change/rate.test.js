// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOTS, ENCODER, SPILLS, SQUARES, WALL, bent, coarse, judgeBrake, judgeFaster, judgeHeat, judgeLast, mean, place, reckoned, show, slowed, speed, steep, steps, trip } from "./rate.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("on average 1 m/s, but 2 m/s at the wall", () => {
  assert.equal(place(WALL) / WALL, 1);
  assert.equal(speed(WALL), 2);
});

test("the smaller the step, the nearer to the speed of that moment", () => {
  assert.deepEqual([2, 1, 0.5, 0.1].map((step) => show(mean(step), 3)), ["1.5", "1.25", "1.125", "1.025"]);
  close(mean(1e-6), speed(2), 1e-5);
});

test("the trip: 2 m, then 6 m, then 1 m, and its slope is its speed", () => {
  assert.deepEqual([2, 5, 6, 8].map((time) => trip(time).far), [2, 8, 9, 9]);
  assert.deepEqual([1, 3, 5.5, 7].map((time) => trip(time).fast), [1, 2, 1, 0]);
  for (const time of [0.7, 1.5, 3, 5.4, 7]) close((trip(time + 1e-6).far - trip(time - 1e-6).far) / 2e-6, trip(time).fast, 1e-5);
});

test("speed 2 and acceleration −1: it stands after 2 s, then comes back", () => {
  assert.deepEqual(slowed(2), { far: 3, fast: 0 });
  assert.deepEqual(slowed(3), { far: 2.5, fast: -1 });
});

test("the squares grow by the odd numbers, and these by 2", () => {
  assert.deepEqual(steps(SQUARES), [1, 3, 5, 7]);
  assert.deepEqual(steps(steps(SQUARES)), [2, 2, 2]);
});

test("a short window jumps by whole counts, a long one lags behind", () => {
  close(coarse(0.01), 0.05);
  const read = (window) => Array.from({ length: 60 }, (_, n) => reckoned(0.3 + n * 0.01, window));
  const spread = (all) => Math.max(...all) - Math.min(...all);
  assert.ok(spread(read(0.01)) > 0.049 && spread(read(0.2)) < 0.006);
  assert.ok(reckoned(ENCODER.jump + 0.05, 0.2) < 0.26 && reckoned(ENCODER.jump + 0.05, 0.02) > 0.29);
});

test("the steepest dot is the second", () => {
  const slopes = DOTS.map((time) => bent(time + 0.01) - bent(time - 0.01));
  assert.equal(slopes.indexOf(Math.max(...slopes)), 1);
});

test("the tea spills at 14°, from about 2.5 m/s²", () => {
  assert.equal(show(SPILLS, 0), "14");
  assert.ok(steep(2) < SPILLS && steep(2.5) > SPILLS);
});

test("in 10 ms the robot does 4.3 counts, and the code sees 4 or 5", () => {
  assert.equal(show((ENCODER.slow * 0.01) / ENCODER.count), "4.3");
  const seen = new Set(Array.from({ length: 60 }, (_, n) => show(reckoned(0.3 + n * 0.01, 0.01), 2)));
  assert.deepEqual([...seen].sort(), ["0.2", "0.25"]);
});

test("what the replies say", () => {
  assert.equal(show(steep(1), 0), "6");
  assert.deepEqual([3, 10.5, 12, 0.33, 8].map(judgeHeat), ["right", "whole", "change", "turned", "wrong"]);
  assert.deepEqual([-3, 3, -1.5, -0.75, 5].map(judgeBrake), ["right", "sign", "change", "times", "wrong"]);
  assert.deepEqual([30, 18, 54, 7].map((one) => judgeLast(one, [6, 24, 54])), ["right", "mean", "place", "wrong"]);
  assert.equal(judgeLast(5, [6, 24, 20]), "order");
  assert.deepEqual([12, 30, 5].map((one) => judgeFaster(one, [6, 24, 54])), ["right", "speed", "wrong"]);
  assert.equal(judgeFaster(0, [10, 20, 30]), "none");
});
