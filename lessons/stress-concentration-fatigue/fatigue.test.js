// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { A_DAY, BLUNT, CLIPS, HOLE, MANY, PART, PLAIN, PLATE, REF, SHARP, about, arm, bears, beside, corner, deep, factor, judgeDays, judgeHole, judgeLarge, judgeSmall, lasts, peak, show } from "./fatigue.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;

test("a hole: 3 times, and more the flatter it is", () => {
  assert.deepEqual([8, 4, 2, 1].map((high) => peak(high)), [3, 5, 9, 17]);
  for (const high of [1, 2, 5, 8]) close(beside(0, high), peak(high), 0.001);
});

test("beside a round hole it is what Kirsch found", () => {
  const kirsch = (r) => 1 + 1 / (2 * r ** 2) + 3 / (2 * r ** 4);
  for (const far of [0, 1, 4, 10]) close(beside(far, HOLE), kirsch(1 + far / (HOLE / 2)), 0.001);
  close(beside(4000, 1), 1, 0.001);
});

test("the pull that the hole does not carry goes through beside it", () => {
  for (const high of [2, 8]) {
    let more = 0;
    for (let far = 0.0005; far < 2000; far += far < 5 ? 0.001 : 0.05) more += (beside(far, high) - 1) * (far < 5 ? 0.001 : 0.05);
    close(more, HOLE / 2, 0.06);
  }
});

test("the corner: both halves of the formula meet, and a round one is half as bad", () => {
  close(corner(2.5), corner(2.4999), 0.002);
  assert.deepEqual([0.5, 1, 2, 5].map((radius) => show(corner(radius))), ["2.4", "1.9", "1.5", "1.2"]);
  // Pilkey's own fit for the same bar, as others print it
  [[0.5, 2.42], [1, 1.95], [2, 1.56], [5, 1.25]].forEach(([radius, factor]) => close(corner(radius), factor, 0.05));
});

test("the arm of the lesson", () => {
  close(PLAIN, 6);
  assert.equal(A_DAY, 2880);
  const [sharp, blunt] = [arm(SHARP), arm(BLUNT)];
  close(sharp.mpa, 14.4);
  close(blunt.mpa, 7.2);
  assert.deepEqual([sharp.cycles, blunt.cycles], [6600, 300000]);
  close(sharp.days, 2.3, 0.05);
  close(blunt.days, 104, 0.5);
});

test("the line of printed PLA", () => {
  close(lasts(5.1), 2e6, 1);
  close(lasts(10) / lasts(20), 45, 0.5);
  close(lasts(15) / lasts(20), 5, 0.2);
  assert.deepEqual([0.5, 1, 2, 5].map(factor), [2.4, 1.9, 1.5, 1.2]);
  close(bears(lasts(13)), 13);
  assert.deepEqual([REF.stress, 10, 15, 30].map((mpa) => about(lasts(mpa))), ["1,100", "49,000", "5,300", "120"]);
});

test("the crack is slow, then fast", () => {
  close(deep(0), 0);
  close(deep(0.5), 0.05);
  close(deep(0.9), 0.41);
  close(deep(1), 5);
});

test("what they bear often, as a share of what they bear once", () => {
  const share = ({ once, many }) => many / once;
  close(share(MANY.steel), 1 / 2);
  close(share(MANY.alu), 1 / 3, 0.03);
  close(share(MANY.pla), 1 / 10);
});

test("clips: half the bend, about 3.6 times as many", () => {
  close(mean(CLIPS[45]) / mean(CLIPS[90]), 3.6, 0.05);
  close(mean(CLIPS[90]) / mean(CLIPS[180]), 3.55, 0.05);
});

test("Practice and Build", () => {
  assert.equal(PLATE * peak(HOLE), 33);
  assert.equal(PART.bears / PART.hourly / PART.hours, 30);
  assert.deepEqual([33, 11, 3.7, 22].map(judgeHole), ["right", "plain", "upside", "wrong"]);
  assert.deepEqual([30, 300, 6000, 3].map(judgeDays), ["right", "hours", "hourly", "wrong"]);
  assert.deepEqual([70, 25, 400].map((value) => judgeSmall(value, 20)), ["right", "few", "many"]);
  assert.deepEqual([6, 5, 40, 10, 1].map((value) => judgeLarge(value, 20, 70)), ["right", "right", "more", "half", "wrong"]);
});
