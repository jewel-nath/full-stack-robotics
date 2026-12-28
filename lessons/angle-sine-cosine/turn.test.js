// Run with: npm test
// Checks the numbers that the lesson shows, and those that its sentences say.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ARM, DOT, LINE, LOAD, PARTS, RADIAN, along, bySlope, high, judgeAngle, judgeDrawn, judgeHigh, judgeTorque, mistaken, radians, show, towards, turned } from "./turn.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.05) => assert.ok(Math.abs(value - goal) <= off, `${value} is not near ${goal}`);
const say = (tongue) => JSON.stringify(WORDS[tongue]);

test("half the angle is not half the height: 28 cm of 40", () => {
  assert.equal(show(high(ARM, 90)), "40");
  assert.equal(show(high(ARM, 45)), "28.3");
  near(high(ARM, 30), ARM / 2, 1e-9);
});

test("the arm of 1 m: the table of the lesson", () => {
  assert.deepEqual([0, 30, 60, 90].map((angle) => [show(along(1, angle), 2), show(high(1, angle), 2)]), [["1", "0"], ["0.87", "0.5"], ["0.5", "0.87"], ["0", "1"]]);
});

test("each third of the quarter turn lifts less than the one before: 20, 14.6 and 5.4 cm", () => {
  const lifts = [0, 30, 60].map((from) => high(ARM, from + 30) - high(ARM, from));
  assert.deepEqual(lifts.map((one) => show(one)), ["20", "14.6", "5.4"]);
  for (const tongue of ["bn", "en"]) for (const one of ["14.6", "5.4"]) assert.ok(say(tongue).includes(one), `${tongue} does not say ${one}`);
});

test("past the top the height is the same as before it, and the way along has a minus", () => {
  near(high(ARM, 150), high(ARM, 30), 1e-9);
  assert.equal(show(along(ARM, 150)), "−34.6");
  assert.deepEqual([210, 330].map((angle) => [show(along(ARM, angle)), show(high(ARM, angle))]), [["−34.6", "−20"], ["34.6", "−20"]]);
});

test("the cosine is the sine of an arm a quarter turn ahead", () => {
  for (let angle = 0; angle <= 360; angle += 15) near(along(1, angle), high(1, angle + 90), 1e-9);
});

test("one slope has two directions, and atan2 knows which", () => {
  near(20 / 30, -20 / -30, 1e-9);
  assert.equal(show(towards(30, 20)), "33.7");
  assert.equal(show(towards(-30, -20)), "−146.3");
  assert.equal(show(20 / 30, 2), "0.67");
  assert.deepEqual([bySlope(30, 20), bySlope(-30, -20)].map((one) => show(one)), ["33.7", "33.7"]); // so the robot turns its back to the ball
});

test("radians: the arm's length laid round the circle", () => {
  assert.equal(show(RADIAN), "57.3");
  assert.equal(show(radians(180), 2), "3.14");
  assert.equal(show(radians(360), 2), "6.28");
  assert.equal(show(radians(30), 2), "0.52");
  assert.equal(show(mistaken(1, 30), 2), "−0.99"); // what math.sin(30) gives
  near(30 / radians(360), 4.8); // almost five turns
});

test("90 taken for radians: 14 whole turns and 117° more, and 36 cm high", () => {
  const { whole, rest } = turned(90);
  assert.equal(whole, 14);
  near(rest, 116.6);
  near(high(ARM, rest), mistaken(ARM, 90), 1e-9);
  assert.equal(show(mistaken(ARM, 90)), "35.8");
  assert.equal(show(along(ARM, 90)), "0"); // were sine and cosine mixed up, it would be this
});

test("the arm of two parts reaches 45 cm", () => assert.equal(PARTS[0] + PARTS[1], 45));

test("each answer is judged by what was done wrong", () => {
  assert.deepEqual([15, 26, 0.5, -29.6, 12].map(judgeHigh), ["right", "along", "bare", "radians", "wrong"]);
  assert.equal(LOAD * along(ARM, 60).toFixed(6), 10);
  assert.deepEqual([10, 20, 17.3, 3].map(judgeTorque), ["right", "level", "sine", "wrong"]);
  assert.deepEqual([10, 9.6, 17.3, 20, 100, 5].map(judgeDrawn), ["right", "right", "other", "line", "millimetres", "off"]);
  assert.deepEqual([33.7, 34, 0.588, 56.3, 0.67, 45].map(judgeAngle), ["right", "right", "radians", "swapped", "slope", "wrong"]);
});

test("what is drawn fits on a sheet of A4, 29.7 × 21 cm", () => {
  assert.ok(along(LINE, 30) < 29.7 && high(LINE, 60) < 21 && DOT[0] < 29.7 && DOT[1] < 21);
  near(Math.hypot(...DOT), 18, 0.05);
});
