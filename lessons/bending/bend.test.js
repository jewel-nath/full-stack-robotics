// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { MADE } from "../stress-and-strain/stress.js";
import { ARM, FIRST, PLATE, RIBS, RULER, SOLID, THICKER, armSinks, between, holeOf, inertia, judgeLong, judgeSag, judgeThick, outer, plain, ribbed, show, sinks, tube } from "./bend.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the arm of the lesson", () => {
  close(armSinks(ARM), 3.48);
  close(armSinks({ ...ARM, long: 100 }) * 8, armSinks(ARM));
  close(armSinks({ ...ARM, high: 20 }) * 8, armSinks(ARM));
  close(armSinks({ ...ARM, wide: 40 }) * 2, armSinks(ARM));
  close(armSinks({ ...ARM, newtons: 10 }), 2 * armSinks(ARM));
  assert.deepEqual(["pla", "petg", "alu", "steel"].map((name) => plain(armSinks(ARM, MADE[name].stiff))), ["3.5", "5.3", "0.12", "0.04"]);
});

test("the formula agrees with adding up the bend piece by piece", () => {
  const [stiff, second] = [MADE.pla.stiff, inertia(ARM.wide, ARM.high)];
  let [slope, down] = [0, 0];
  const step = ARM.long / 20000;
  for (let x = step / 2; x < ARM.long; x += step) {
    slope += ((ARM.newtons * (ARM.long - x)) / (stiff * second)) * step;
    down += slope * step;
  }
  close(down, armSinks(ARM), 0.001);
});

test("a ruler on its edge: 144 times as stiff", () => assert.equal(Math.round(inertia(RULER.high, RULER.wide) / inertia(RULER.wide, RULER.high)), 144));

test("the outer fibre: twice the height is a quarter of the stress", () => {
  close(outer(ARM.newtons, ARM.long, ARM.wide, ARM.high), 3);
  close(outer(ARM.newtons, ARM.long, ARM.wide, 5), 12);
  close(outer(ARM.newtons, ARM.long, ARM.wide, 20), 0.75);
  close(outer(ARM.newtons, ARM.long, ARM.wide, ARM.high, 100), 1.5);
});

test("a tube of the same weight", () => {
  const times = (side) => tube(side, holeOf(side)) / inertia(SOLID, SOLID);
  close(times(10), 1);
  close(times(20), 7);
  close(times(30), 17);
  close(holeOf(20), 17.32);
  close((20 - holeOf(20)) / 2, 1.34);
  close((30 - holeOf(30)) / 2, 0.86);
  for (const side of [12, 20, 28]) close(side ** 2 - holeOf(side) ** 2, SOLID ** 2);
});

test("two ribs: 20 times as stiff for 45% more weight", () => {
  const { area, second } = ribbed(PLATE, RIBS);
  close(area / (PLATE.wide * PLATE.high), 1.45);
  close(second / inertia(PLATE.wide, PLATE.high), 20, 0.3);
});

test("held at both ends: 16 times as stiff", () => close(sinks(5, 200, 2300, 1000) / between(5, 200, 2300, 1000), 16));

test("Practice and Build", () => {
  close(FIRST.sinks * (FIRST.twice / FIRST.long) ** 3, 16);
  close(THICKER.sinks / (THICKER.to / THICKER.from) ** 3, 1);
  assert.deepEqual([16, 4, 8, 3].map(judgeLong), ["right", "twice", "times", "wrong"]);
  assert.deepEqual([1, 4, 2, 64, 9].map(judgeThick), ["right", "half", "quarter", "more", "wrong"]);
  assert.deepEqual([15, 4, 8, 40].map((value) => judgeSag(value, 2)), ["right", "twice", "four", "wrong"]);
  assert.equal(show(0.434, 2), "0.43");
});
