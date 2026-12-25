// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. The worked example of the Robotics Wiki's page "Size the joint of an arm" stands in the second test.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain } from "../drawing/draw.js";
import { ARM, ARM_MASS, BOX, PER_NEWTON_METRE, POSES, SERVOS, choose, reach, shared, torque } from "./torque.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("twice as far out is twice the torque, and straight up it is none", () => {
  assert.deepEqual([10, 20, 40].map((far) => torque(0.5, far)), [5, 10, 20]);
  near(torque(0.5, 40, 60), 10);
  assert.ok(torque(0.5, 40, 90) < 1e-9);
});

test("the SO-101 stretched out: 1.27 N·m, 12.9 kg·cm, 129 % of its servo, as the wiki's calculator says", () => {
  near(ARM.reduce((all, part) => all + part.long, 0), 41);
  near(ARM_MASS, 0.385);
  const { own, box, total, middle, end } = reach(POSES.far, BOX);
  near(end, 41);
  near(middle / end, 0.56, 0.01);
  assert.deepEqual([own, box, total].map(plain), ["8.8", "4.1", "12.9"]);
  near(total / PER_NEWTON_METRE, 1.27);
  assert.equal(Math.round((total / SERVOS.usual.rated) * 100), 129);
  assert.equal(Math.round((own / SERVOS.usual.rated) * 100), 88);
});

test("the same box held near asks for about a quarter of that", () => {
  const { total, end } = reach(POSES.near, BOX);
  assert.ok(end > 12 && end < 16, `the box is ${end} cm out`);
  assert.ok(total > 2.5 && total < 4.5, `${total} kg·cm`);
});

test("a pose is added up as one would by hand", () => {
  const pose = [90, 0, 0]; // the upper arm straight up
  const { long: a } = ARM[1];
  near(reach(pose, BOX).own, ARM[1].mass * ARM[1].middle + ARM[2].mass * (a + ARM[2].middle));
  near(reach(pose, BOX).end, a + ARM[2].long);
});

test("the servos: rated is a third to a quarter of stall, and only the larger ones hold the arm with a reserve", () => {
  for (const { name, rated, stall } of Object.values(SERVOS)) assert.ok(stall / rated >= 3 && stall / rated <= 4.3, name);
  const need = reach(POSES.far, BOX).total;
  assert.deepEqual(Object.values(SERVOS).filter(({ rated }) => rated >= need).map(({ name }) => name), ["STS3250", "STS3095", "SM8512BL"]);
  assert.deepEqual(Object.values(SERVOS).filter(({ rated }) => rated >= need * 1.5).map(({ name }) => name), ["STS3095", "SM8512BL"]);
});

test("the questions: 6 on both sides, 0.4 kg, and 20 kg·cm in 2 N·m", () => {
  near(torque(0.2, 30), torque(0.3, 20));
  near(10 / 25, 0.4);
  near(2 * PER_NEWTON_METRE, 20.4);
});

test("the ruler on the scale: a third, a half and the whole weight", () => {
  assert.deepEqual([10, 15, 30].map((mark) => Math.round(shared(200, mark))), [67, 100, 200]);
  near(shared(200, 15) * 30, 200 * 15); // what holds is as much as what pulls
});

test("a motor for an arm of one's own", () => {
  const { hold, rated } = choose(0.1, 41, 0.385);
  near(hold, 0.1 * 41 + 0.385 * 20.5);
  near(rated, hold * 1.5);
});
