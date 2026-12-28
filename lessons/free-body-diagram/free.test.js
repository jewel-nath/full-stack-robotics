// Run with: npm test
// Checks the numbers that the lesson shows, and those that its sentences say.

import assert from "node:assert/strict";
import { test } from "node:test";
import { CRATE, DRIVE, FOAM, GRAVITY, HANDS, LOADED, PULL, ROBOT, SHAPE, TRAIN, along, carried, held, judgeCrate, judgeFinger, judgeThread, judgeWheels, newtons, parked, show, sinks, turns, up } from "./free.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 1e-9) => assert.ok(Math.abs(value - goal) <= off, `${value} is not near ${goal}`);
const says = (...all) => { for (const words of all) for (const tongue of ["bn", "en"]) assert.ok(JSON.stringify(WORDS[tongue]).includes(words), `${tongue} does not say ${words}`); };

test("the robot of 20 N has about 2 kg, and each pair of wheels carries half of it", () => {
  near(ROBOT / GRAVITY, 2, 0.05);
  const { front, rear, floor, friction } = held(0, 0);
  assert.deepEqual([front, rear, floor, friction], [10, 10, 20, 0]);
});

test("foam sinks in by 2 cm, a table by 0.04 mm", () => {
  assert.deepEqual([1, 2, 4].map((kg) => sinks(kg * GRAVITY, "foam")), [1, 2, 4]);
  assert.equal(show(sinks(ROBOT, "table") * 10, 2), "0.04");
  near(sinks(2 * FOAM, "foam"), 2);
  says("0.04 mm");
});

test("the rope: all arrows add up to 0, no wheel leaves the floor, and nothing turns", () => {
  for (let angle = 0; angle <= 50; angle += 5) {
    const { floor, front, rear, friction } = held(angle);
    near(floor + up(PULL, angle), ROBOT);
    near(friction, along(PULL, angle));
    near(front + rear, floor);
    assert.ok(front > 0 && rear > 0, `at ${angle}°`);
    assert.ok(friction / floor < 0.6); // rubber on wood holds that
    const [x, high] = SHAPE.hook;
    near(front * (SHAPE.front - x) + rear * (SHAPE.rear - x) + ROBOT * (x - SHAPE.middle) - friction * high, 0, 1e-6); // round the hook, which the rope goes through
  }
  assert.equal(show(held(30).floor), "15");
  assert.equal(show(held(30).friction), "8.7");
  assert.ok(held(50).front < held(0).front); // what the folded question says
});

test("the slope: its push is less than the weight, friction carries the rest, and nothing turns", () => {
  for (let slope = 0; slope <= 30; slope += 5) {
    const { floor, front, rear, friction } = parked(slope);
    near(Math.hypot(floor, friction), ROBOT);
    assert.ok(front > 0 && rear > 0, `at ${slope}°`);
    near(front * (SHAPE.front - SHAPE.middle) - rear * (SHAPE.middle - SHAPE.rear) + friction * SHAPE.high, 0, 1e-6);
  }
  assert.deepEqual([parked(20).floor, parked(20).friction].map((one) => show(one)), ["18.8", "6.8"]);
});

test("at 1 m/s as much holds the robot back as the floor pushes", () => {
  assert.equal(DRIVE.drag * 1, DRIVE.steady);
  assert.equal(DRIVE.more / DRIVE.drag, 1.5); // m/s, where it is even again
});

test("robot and cart: 4 N in front, 1 and 3 back, and 3 in the hook", () => {
  assert.equal(TRAIN.robot + TRAIN.cart, 4);
  says("4 − 1 = 3 N");
});

test("two hands: no torque in one line, 0.5 N·m when they are 10 cm apart", () => {
  assert.deepEqual([0, 10, 16].map(turns), [0, 0.5, 0.8]);
  says(`${HANDS} N × {metres} m`);
});

test("the wheels: both torques are equal, and both together carry all", () => {
  for (let middle = 3; middle <= 22; middle++) {
    const { front, rear } = carried(middle);
    near(front * 25, ROBOT * middle);
    near(front + rear, ROBOT);
  }
  assert.deepEqual(carried(10), { front: 8, rear: 12 });
  assert.deepEqual(carried(LOADED.middle, LOADED.weight, LOADED.base), { front: 7.5, rear: 22.5 });
  says("150 ÷ 20 = 7.5 N", "22.5 N");
});

test("each answer is judged by what was done wrong", () => {
  assert.equal(CRATE.weight - CRATE.lift, 18);
  assert.deepEqual([18, 42, 30, 12, 0, 5].map(judgeCrate), ["right", "added", "whole", "lift", "none", "wrong"]);
  assert.deepEqual([7.5, 22.5, 15, 150, 3].map(judgeWheels), ["right", "rear", "half", "torque", "wrong"]);
  assert.deepEqual([1.47, 1.5, 150, 4.41, 9].map((one) => judgeThread(one, 600, 450)), ["right", "right", "grams", "scale", "wrong"]);
  assert.deepEqual([10, 4, 0, 80, -5].map(judgeFinger), ["right", "right", "none", "much", "less"]);
});

test("grams as newtons, and the finger's 10 g", () => {
  near(newtons(1000), 9.8);
  assert.equal(show(newtons(100)), "1");
  assert.equal(show(newtons(10)), "0.1");
  near(Math.PI * 0.8 ** 2 * 5, 10, 0.1); // cm³, of which each weighs 1 g
});
