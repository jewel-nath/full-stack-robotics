// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BUMP, DRONE, HUM, SEEN, SHAKES, judgeBump, judgeReadings, judgeSwings, looksLike, period, reads, share, shaking, show, smooth, square, sum, swing, wave } from "./waves.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a wave: back at the same place after one period", () => {
  close(wave(0.25, { hertz: 1 }), 1);
  close(wave(0.1, { hertz: 2 }), wave(0.1 + period(2), { hertz: 2 }));
  close(sum(0.3, [{ hertz: 2 }, { hertz: 2, phase: 180 }]), 0);
});

test("the search finds the two waves and nothing else", () => {
  const found = Array.from({ length: 12 }, (_, n) => show(share(n + 1, shaking)));
  assert.deepEqual(found, ["0", "1", "0", "0", "0", "0", "0", "0", "0.45", "0", "0", "0"]);
  close(share(2, (t) => wave(t, { hertz: 2, phase: 70 })), 1); // wherever it begins
});

test("odd waves make a square", () => {
  const off = (count) => { let far = 0; for (let t = 0.05; t < 0.45; t += 0.01) far += Math.abs(sum(t, square(count)) - 1); return far / 40; };
  assert.ok(off(1) > off(3) && off(3) > off(12));
  assert.ok(off(12) < 0.03);
  assert.deepEqual(square(3).map(({ hertz }) => hertz), [1, 3, 5]);
});

test("the smoothing takes the fast wave and leaves the slow one", () => {
  const through = (hertz) => { const all = smooth((t) => wave(t, { hertz }), 4, 0.01, 0.12).filter(([t]) => t > 2).map(([, v]) => v); return Math.max(...all); };
  assert.ok(through(2) > 0.68, `${through(2)}`);
  assert.ok(through(9) < 0.26, `${through(9)}`);
});

test("read too seldom, a fast wave looks slow", () => {
  assert.deepEqual([10, 12, 16, 20, 40].map((n) => looksLike(SEEN, n)), [1, 3, 7, 9, 9]);
  assert.equal(looksLike(HUM, 10), 0);
  for (const [, v] of reads(HUM, 10, 1)) close(v, reads(HUM, 10, 1)[0][1]);
});

test("the sums of Practice and Build", () => {
  close(BUMP.turns / BUMP.time, 1.5);
  assert.equal(DRONE / 60, 90);
  assert.deepEqual([25, 50, 100].map((cm) => show(swing(cm))), ["1", "1.42", "2.01"]);
  assert.equal(SHAKES.length, 2);
});

test("what the replies say", () => {
  assert.deepEqual([1.5, 0.67, 6, 3, 9].map(judgeBump), ["right", "period", "times", "count", "wrong"]);
  assert.deepEqual([100, 80, 40, 60, 90000].map(judgeReadings), ["right", "edge", "same", "few", "wrong"]);
  assert.deepEqual([10.2, 1, 5, 20, 14].map(judgeSwings), ["right", "one", "half", "double", "wrong"]);
});
