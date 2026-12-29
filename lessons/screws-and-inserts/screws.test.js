// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { MADE } from "../stress-and-strain/stress.js";
import { bears } from "../torsion-shear-buckling/three.js";
import { HEAD, HOLE, JOINT, KEY, LEFT, M3, M4, RUBS, TESTED, WASHER, after, frictionless, goes, holds, judgeNut, judgePull, judgeWay, left, presses, pullFrom, pullOf, shares, show, steep, stretched, tens, torque } from "./screws.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a turn of M3 is half a millimetre, on a slope of 3.4°", () => {
  assert.equal(goes(1), 0.5);
  close(steep(), 3.4, 0.05);
  close((Math.atan(RUBS.dry) * 180) / Math.PI, 8, 0.05); // where a thing begins to slide at that µ
});

test("1000 N make 20 mm of M3 longer by 0.02 mm, and stay below its yield", () => {
  close(stretched(JOINT.pull, JOINT.long), 0.02, 0.0002);
  close((stretched(JOINT.pull, JOINT.long) / M3.pitch) * 360, 14, 0.5);
  assert.ok(JOINT.pull / M3.area < 640);
  assert.ok(JOINT.pull < 2254); // the most that a maker's table, MISUMI's, advises for M3 in 8.8
});

test("friction holds 200 N, and the bolt's cut nearly ten times that", () => {
  assert.equal(holds(JOINT.pull), 200);
  close(bears(), 1920, 15);
});

test("from the hand to the pull, and what NASA's formula says of it", () => {
  assert.equal(torque(KEY.newtons), 0.6);
  close(pullOf(0.6), 1000, 0.001);
  close(frictionless(0.6), 7540, 1);
  close(shares(RUBS.dry).k, 0.2, 0.003);
  close(shares(RUBS.oil).k, 0.15, 0.003);
  assert.equal(tens(pullOf(0.6, shares(RUBS.oil).k)), "1310");
});

test("three parts of the hand's work, which are all of it", () => {
  for (const mu of Object.values(RUBS)) {
    const { head, thread, pull } = shares(mu);
    close(head + thread + pull, 1, 1e-9);
  }
  assert.deepEqual(["head", "thread", "pull"].map((one) => Math.round(shares(RUBS.dry)[one] * 100)), [51, 36, 13]);
  assert.deepEqual(["head", "thread", "pull"].map((one) => Math.round(shares(RUBS.oil)[one] * 100)), [49, 34, 17]);
  close(shares(RUBS.dry).pull * frictionless(0.6), pullOf(0.6), 15);
});

test("a longer bolt loses less when the parts settle", () => {
  assert.deepEqual([10, 20, 30, 40].map((long) => Math.round(left(long) / 10) * 10), [500, 750, 830, 870]);
  assert.equal(left(2), 0);
});

test("a bare head presses harder than PLA bears, a washer does not", () => {
  const circle = (wide) => (Math.PI / 4) * wide ** 2;
  assert.deepEqual([circle(HEAD.wide), circle(HOLE), circle(HEAD.wide) - circle(HOLE)].map((one) => show(one, 1)), ["23.8", "9.1", "14.7"]);
  close(presses(1000), 68, 0.5);
  close(presses(1000, WASHER), 34, 0.5);
  assert.ok(presses(1000) > MADE.pla.gives && presses(1000, WASHER) < MADE.pla.gives);
});

test("shaken: what the graphs say", () => {
  for (const points of Object.values(LEFT)) assert.deepEqual([points[0], points.at(-1)[0]], [[0, 1], 1000]);
  assert.ok([25, 50, 100, 200, 300].every((n) => after(LEFT.spring, n) < after(LEFT.plain, n)));
  close(after(LEFT.nylon, 1000), 0.05);
  close(after(LEFT.lock, 1000), 0.95);
});

test("Practice and Build", () => {
  close(goes(M4.turns, M4.pitch), 7, 1e-9);
  close(pullOf(M4.torque, 0.2, M4.thick), 1500, 1e-6);
  assert.deepEqual([7, 0.7, 14.3, 5, 9].map(judgeWay), ["right", "one", "divided", "three", "wrong"]);
  assert.deepEqual([1500, 1.5, 300, 2000, 90].map(judgePull), ["right", "metres", "friction", "three", "wrong"]);
  assert.deepEqual([10, 1, 8, 12.5, 30].map(judgeNut), ["right", "one", "five", "eight", "wrong"]);
  close(pullFrom(1000), 16.35, 0.01);
  assert.equal(show(0.1 + 0.2), "0.3");
});

test("the sums and results in the text are those of this file", () => {
  for (const { learn } of [WORDS.bn, WORDS.en]) {
    const all = JSON.stringify(learn);
    for (const { out, turn } of Object.values(TESTED)) {
      assert.ok(all.includes(`${out} kg`), `${out} kg`);
      assert.ok(all.includes(`${turn} N·m`), `${turn} N·m`);
    }
    for (const one of ["7500 N", "0.02 mm", "68 MPa", "34 MPa", "1900 N", "3.4°"]) assert.ok(all.includes(one), one);
  }
});
