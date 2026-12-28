// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ARM, DRONE, HANG, HEAVIER, MOTOR, MOVE, PULLED, RUBBER, beatOf, judgeHeavier, judgePulled, judgeTen, left, off, own, show, stretch, ten, through, times, trembles } from "./springs.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a spring: twice the pull, twice as far", () => {
  close(stretch(10, HANG.stiff), 0.05);
  close(stretch(5, HANG.stiff) * 2, stretch(10, HANG.stiff));
});

test("its own beat: four times the mass is half as fast, four times as stiff is twice as fast", () => {
  close(own(400, 1), 3.18);
  close(own(400, 4), own(400, 1) / 2);
  close(own(1600, 1), own(400, 1) * 2);
  close(1 / (2 * Math.PI), 0.159, 0.001); // the text divides by 6.28
});

test("what is left obeys the law of a spring with damping, for each kind", () => {
  for (const damp of [0.05, 0.6, 1, 1.8]) {
    const [w, h] = [2 * Math.PI * 2, 1e-4];
    close(left(0, 2, damp), 1);
    for (const t of [0.1, 0.4, 0.9]) {
      const [a, b, c] = [t - h, t, t + h].map((one) => left(one, 2, damp));
      close((a - 2 * b + c) / h ** 2 + (2 * damp * w * (c - a)) / (2 * h) + w * w * b, 0, 0.01);
    }
  }
  const past = (damp) => Math.min(...Array.from({ length: 200 }, (_, n) => left(n / 100, 2, damp)));
  assert.ok(past(0.05) < -0.8 && past(1) > -1e-6);
});

test("resonance: most in its own beat, less with more damping", () => {
  close(times(ARM.hertz, ARM.hertz, ARM.damp), 5);
  close(times(ARM.hertz, ARM.hertz, 0.05), 10);
  close(times(3, 3, 0.25), 2);
  close(times(0.001, 3, 0.1), 1);
  close(times(3, 6, 0.1), 1.33, 0.01);
  close(times(3, 2, 0.1), 0.78, 0.01);
});

test("a soft mount: above 1.4 times its own beat less gets through", () => {
  close(through(Math.SQRT2 * 10, 10, 0.3), 1);
  close(100 * through(MOTOR, 10, RUBBER), 14.5, 0.1);
  assert.ok(through(MOTOR, 30, RUBBER) > 5);
  close(100 * through(DRONE, 30, RUBBER), 14.5, 0.1);
  close(through(DRONE, 90, RUBBER), 5.1, 0.01);
  close(through(DRONE, 270, RUBBER), 1.12, 0.01);
});

test("a move as long as one period leaves almost no trembling", () => {
  assert.ok(trembles(0.5) < 0.6, `${trembles(0.5)}`);
  assert.ok(trembles(0.1) > 8);
  assert.ok(trembles(0.7) > 2 * trembles(0.5));
  close(off(0, 0.5), 0);
  assert.equal(1 / MOVE.hertz, 0.5);
});

test("the beat from the way it sinks", () => {
  close(beatOf(2.5), 3.15, 0.01);
  for (const cm of [1, 2.5, 4]) close(ten(cm), 2 * Math.sqrt(cm), 0.02); // the formula of the text
  close(Math.sqrt(8), 2.83, 0.01); // half as long, eight times as stiff
});

test("what the replies say", () => {
  close(HEAVIER.hertz / Math.sqrt(HEAVIER.times), 2);
  close((PULLED.ask / PULLED.newtons) * PULLED.cm, 5);
  assert.deepEqual([2, 1, 8, 4, 3].map(judgeHeavier), ["right", "quarter", "faster", "same", "wrong"]);
  assert.deepEqual([5, 45, 3, 11, 9].map(judgePulled), ["right", "round", "stiff", "plus", "wrong"]);
  assert.deepEqual([4, 2, 8, 0.4, 30].map((value) => judgeTen(value, 4)), ["right", "half", "double", "one", "wrong"]);
  assert.equal(show(-2), "−2");
});
