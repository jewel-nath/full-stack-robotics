// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CART, DRIVE, DROP, FIRST, HOLDS, KICK, PUSH, START, TYRES, covers, expected, falls, gains, grips, judgeGain, judgeHeavy, judgeMeasured, judgeWay, measured, needs, show, stops } from "./motion.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the same brake, twice the mass: twice as far", () => {
  const [light, heavy] = FIRST.masses.map((mass) => stops(FIRST.speed, FIRST.brake, mass));
  assert.deepEqual([light, heavy], [{ slows: 2, time: 0.5, way: 0.25 }, { slows: 1, time: 1, way: 0.5 }]);
});

test("a kicked crate stops on wood after 0.7 s, on ice after 4 s, in space never", () => {
  assert.deepEqual([HOLDS.wood, HOLDS.ice].map((one) => show(KICK / one, 1)), ["0.7", "4.1"]);
  assert.equal(HOLDS.space, 0);
});

test("twice the push, twice the acceleration; twice the mass, half of it", () => {
  assert.deepEqual([1, 2, 4].map((push) => gains(push, CART)), [0.5, 1, 2]);
  assert.deepEqual([1, 2, 4].map((mass) => gains(PUSH, mass)), [4, 2, 1]);
});

test("what is left over counts", () => assert.deepEqual([0, 2, 6].map((push) => gains(push - DRIVE.holds, DRIVE.mass)), [-1, 0, 2]));

test("time counts twice", () => {
  assert.deepEqual([1, 2, 4].map((time) => covers(1, time)), [0.5, 2, 8]);
  close(covers(0.5, 1.4), covers(1, 1), 0.02); // half the acceleration, 1.4 times the time
  close(covers(0.25, 2), covers(1, 1));
  close(covers(9.8, falls(DROP.high)), DROP.high);
});

test("1 kg and 5 kg fall equally fast", () => {
  assert.deepEqual(DROP.masses.map((mass) => gains(mass * 9.8, mass)), [9.8, 9.8]);
  assert.equal(show(falls(DROP.high), 1), "0.5");
});

test("what the floor allows does not ask for the mass", () => assert.deepEqual(Object.values(TYRES).map((mu) => show(grips(mu), 1)), ["9.8", "6.9", "1"]));

test("the motor of the example: 1 m/s in half a second", () => {
  const { gain, push, torque } = needs(0.5);
  assert.deepEqual([gain, push], [2, 5]);
  close(torque, 1.53); // 0.15 N·m
  // the wiki's calculator, tools/calc/drive_motor.py: 12 kg, 0.5 m/s² and 30.9 N that hold it back make a push of 36.9 N
  close(needs(1, { mass: 12, holds: 30.9, speed: 0.5, wheel: 5.05 }).push, 36.9, 0.01);
  assert.equal(START.mass, 2);
});

test("the example of the Build part", () => {
  close(measured(50, 1.75), 0.327);
  close(expected(10, 300), 0.327);
  close(Math.sqrt(expected(10, 300) / expected(10, 600)), Math.SQRT2);
});

test("what the replies say", () => {
  assert.deepEqual([2, 3, 4, 6, 7].map(judgeGain), ["right", "all", "added", "force", "wrong"]);
  assert.deepEqual([0.75, 1.5, 6, 0.5, 2].map(judgeWay), ["right", "whole", "slows", "time", "wrong"]);
  assert.deepEqual([0.33, 32.7, 0.163, 0.286, 0.9].map((one) => judgeMeasured(one, 50, 1.75)), ["right", "cm", "half", "speed", "wrong"]);
  assert.deepEqual([2.5, 1.8, 3.5, 0].map((one) => judgeHeavy(one, 1.75)), ["right", "quick", "slow", "wrong"]);
});
