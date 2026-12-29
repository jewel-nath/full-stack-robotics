// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { rings } from "../drawing/bearing.js";
import { BEARINGS, BOX, FIRST, HOLDS, KGF, LEVER, MAKER, RUBS, STEP, WHEEL, bear, bends, boxSwing, gap, holeOf, hours, judgeOuter, judgeScale, judgeSwing, life, rolling, show, shows, swing } from "./carry.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the shaft stands still: forces and torques add up to 0", () => {
  for (const [apart, load] of [[10, WHEEL], [40, WHEEL], [50, FIRST], [15, { newtons: 12, out: 30 }]]) {
    const { outer, inner } = bear(apart, load);
    close(load.newtons + inner - outer, 0);
    close(load.newtons * (apart + load.out), outer * apart); // round the inner bearing
    close(load.newtons * load.out, inner * apart); // round the outer one
  }
});

test("the forces that the text names", () => {
  assert.deepEqual([10, 20, 40, 80].map((apart) => Object.values(bear(apart))), [[60, 40], [40, 20], [30, 10], [25, 5]]);
  assert.deepEqual(bear(FIRST.apart, FIRST), { outer: 12, inner: 4 });
  assert.deepEqual([show(MAKER.from), show(MAKER.to)], ["2.5", "4.9"]);
  close(KGF, 9.81);
});

test("rolling rubs 67 times less than sliding", () => {
  assert.deepEqual([show(RUBS.bushing * 20, 2), show(RUBS.ball * 20, 2)], ["2", "0.03"]);
  close(RUBS.bushing / RUBS.ball, 67, 0.5);
});

test("the swing is what the room in both seats allows", () => {
  assert.deepEqual([10, 20, 40, 50].map((apart) => show(swing(apart))), ["2.1", "1.1", "0.6", "0.5"]);
  for (const apart of [10, 35]) { // the steepest line through both seats, tried out
    let highest = 0;
    for (const a of [-0.05, 0, 0.05]) for (const b of [-0.05, 0, 0.05]) highest = Math.max(highest, a + ((a - b) * 100) / apart);
    close(2 * highest, swing(apart), 1e-9);
  }
});

test("a printed frame outgrows its shaft", () => {
  assert.equal(show(gap(30), 2), "0.07");
  assert.equal(show(gap(40), 2), "0.09");
});

test("the shaft that is bent to and fro", () => {
  assert.deepEqual([3, 4, 5, 6, 8].map((thick) => show(bends(thick), 0)), ["151", "64", "33", "19", "8"]);
  assert.equal(HOLDS, 200);
  assert.ok(bends(3) < HOLDS && bends(3) * STEP > HOLDS && bends(4) * STEP < HOLDS);
  assert.equal(show(hours(1e6), 0), "167");
});

test("names, holes and life", () => {
  for (const one of Object.values(BEARINGS)) assert.equal(holeOf(one.name), one.hole);
  assert.deepEqual(["6000", "6010", "626", "6204", "625"].map(holeOf), [10, 50, 6, 20, 5]);
  close(life(3297, 1648.5), 8);
  assert.ok(life(BEARINGS.n608.load, 60) > 160000);
  for (const one of Object.values(BEARINGS)) { // the balls have room between hole and outside, and beside each other
    const { middle, inner, outer } = rings(one);
    assert.ok(one.hole / 2 < inner && outer < one.outside / 2 && one.balls * one.ball < 2 * Math.PI * middle);
  }
  const { cage, ball } = rolling(BEARINGS.n608);
  close(cage, 0.367, 0.002);
  assert.ok(ball < -1);
});

test("Practice and Build", () => {
  assert.deepEqual([12, 4, 8, 24, 3].map(judgeOuter), ["right", "inner", "floor", "turned", "wrong"]);
  assert.deepEqual([shows(100, LEVER.far), shows(100, LEVER.near)], [200, 300]);
  assert.deepEqual([300, 270, 200, 150, 100, 600].map((value) => judgeScale(value, 100)), ["right", "right", "twice", "less", "alone", "wrong"]);
  close(swing(BOX.near, BOX.out, 1), 5);
  close(boxSwing(10), 4.67);
  assert.deepEqual([4.5, 10, 14, 1].map((value) => judgeSwing(value, 10)), ["right", "same", "more", "small"]);
});

test("the sums of the text", () => {
  const words = JSON.stringify(WORDS);
  for (const [sum, value] of [["8 × 75 ÷ 50 = 12", (8 * 75) / 50], ["32 × 20 × 20 ÷ (3.14 × 3 × 3 × 3) = 151", (32 * 400) / (3.14 * 27)], ["0.1 × (1 + 2 × 100 ÷ 10) = 2.1", swing(10)], ["2 × 151 = 302", STEP * bends(3)], ["80 × 30 × (41 − 12.5) ÷ 1,000,000 = 0.07", gap(30)]]) {
    assert.ok(words.split(sum).length >= 3, `both languages say ${sum}`);
    close(value / Number(sum.split("= ")[1]), 1, 0.03);
  }
});
