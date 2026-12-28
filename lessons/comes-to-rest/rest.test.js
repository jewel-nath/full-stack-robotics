// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CUP, MEASURED, SCALES, TEA, falls, foretold, inSteps, judgeCup, judgeMotor, judgeTea, lag, left, show, smoothed, tauOf, teaAt } from "./rest.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the tea: half of its rest in each quarter of an hour", () => {
  assert.deepEqual([0, 15, 30, 45, 60].map((t) => show(teaAt(t))), ["85", "55", "40", "32.5", "28.8"]);
  assert.deepEqual([0, 15, 30].map((t) => show(falls(t))), ["2.8", "1.4", "0.7"]);
  close(tauOf(TEA.half), SCALES.tea.tau, 0.4);
});

test("τ: 37 % are left, then 14, 5 and 0.7", () => {
  assert.deepEqual([1, 2, 3, 5].map((t) => show(100 * left(t, 1), t === 5 ? 1 : 0)), ["37", "14", "5", "0.7"]);
  assert.deepEqual([1, 2, 5, 10, 50].map((n) => show(100 * inSteps(n))), ["0", "25", "32.8", "34.9", "36.4"]);
  close(inSteps(1e6), left(1, 1), 1e-5);
  for (const n of [1, 2, 3]) close(0.37 ** n, left(n, 1), 0.003);
});

test("63 % of 1 m/s after τ", () => close(1 - left(MEASURED.tau, MEASURED.tau), 0.632, 0.001));

test("smoothing: a small share trembles less and comes later", () => {
  const tremble = (share) => { const some = smoothed(share).filter(({ time }) => time > 0.5 && time < 2).map(({ out }) => out); return Math.max(...some) - Math.min(...some); };
  assert.ok(tremble(0.1) < tremble(0.5) / 2);
  assert.deepEqual([0.05, 0.1, 0.5].map((one) => show(lag(one), 2)), ["2", "1", "0.2"]);
  const arrives = (share) => smoothed(share).find(({ time, out }) => time >= 2 && out <= 100 - 0.63 * 50).time - 2;
  for (const share of [0.05, 0.1]) close(arrives(share), lag(share), 0.35);
  close(smoothed(0.1).at(-1).out, 50, 2);
});

test("the cup of the page fits what one works out", () => close(foretold(CUP), CUP.twenty, 0.6));

test("what the replies say", () => {
  assert.deepEqual([27.5, 7.5, 10, 20, 35, 50].map(judgeTea), ["right", "room", "whole", "cold", "early", "wrong"]);
  assert.deepEqual([7, 18.5, 0, 12.5, 43, 90].map(judgeMotor), ["right", "once", "straight", "half", "gone", "wrong"]);
  assert.deepEqual([45.5, 39, 20.5, 43.3, 60].map((one) => judgeCup(one, CUP)), ["right", "amount", "room", "whole", "wrong"]);
});
