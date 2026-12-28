// Run with: npm test
// Checks the numbers that the lesson shows, and those that its sentences say.

import assert from "node:assert/strict";
import { test } from "node:test";
import { BANDS, CORNERS, DRONE, GRAVITY, HEAVY, LAMP, MOON, PAIR, ROPE, THREE, TWO, along, eachRope, judgeClip, judgeHover, judgeSlope, rests, show, together, up } from "./force.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.05) => assert.ok(Math.abs(value - goal) <= off, `${value} is not near ${goal}`);
const says = (words) => { for (const tongue of ["bn", "en"]) assert.ok(JSON.stringify(WORDS[tongue]).includes(words), `${tongue} does not say ${words}`); };
const pair = (apart) => together([[PAIR.each, apart / 2], [PAIR.each, -apart / 2]]).newtons;

test("two robots with 10 N each: 10 N together at 120°, almost 20 close together", () => {
  near(pair(PAIR.apart), 10, 1e-9);
  assert.equal(show(pair(20)), "19.7");
  near(pair(180), 0, 1e-9);
});

test("4 and 3 N: 7 one way, 1 against each other, 5 at a right angle, and never 8", () => {
  const both = (apart) => together([[TWO[0], 0], [TWO[1], apart]]).newtons;
  assert.deepEqual([0, 90, 180].map((one) => show(both(one))), ["7", "5", "1"]);
  for (let apart = 0; apart <= 180; apart += 5) assert.ok(both(apart) <= 7 + 1e-9 && both(apart) >= 1 - 1e-9);
});

test("the squares on the short sides are as large as the one on the long side", () => {
  assert.deepEqual(Object.values(CORNERS).map(([a, b]) => [a * a, b * b, a * a + b * b, Math.hypot(a, b)]), [[16, 9, 25, 5], [64, 36, 100, 10]]);
});

test("kg and newton, on the earth and on the moon", () => {
  assert.equal(show(GRAVITY), "9.8");
  assert.equal(show(MOON), "1.6");
  near(GRAVITY / MOON, 6, 0.1); // a sixth
});

test("the rope at 30°: 17.3 N along and 10 N up, and both together are the 20 N again", () => {
  assert.equal(show(along(ROPE, 30)), "17.3");
  near(up(ROPE, 30), 10, 1e-9);
  near(Math.hypot(along(ROPE, 30), up(ROPE, 30)), ROPE, 1e-9);
});

test("the lamp on two ropes: they hold it, and the flatter they are the harder they pull", () => {
  for (let angle = 10; angle <= 80; angle += 10) {
    const pull = eachRope(LAMP, angle);
    near(together([[pull, angle], [pull, 180 - angle], [LAMP, 270]]).newtons, 0, 1e-9);
  }
  assert.equal(show(eachRope(LAMP, 30)), "10");
  assert.equal(show(eachRope(LAMP, 10)), "28.8");
  assert.equal(show(eachRope(LAMP, 80)), "5.1");
  assert.equal(show(eachRope(LAMP, 1), 0), "286");
  for (const one of ["28.8", "5.1", "286"]) says(one);
});

test("three robots at one crate, added up as a program does", () => {
  const { x, y, newtons, angle } = together(THREE);
  assert.deepEqual([x, y, newtons].map((one) => show(one)), ["4.8", "5", "6.9"]);
  assert.equal(show(angle, 0), "46");
  assert.deepEqual([show(along(6, 210)), show(up(6, 210))], ["−5.2", "−3"]);
  says("4.8² + 5²");
});

test("each answer is judged by what was done wrong", () => {
  assert.equal(show(DRONE * GRAVITY), "14.7");
  assert.deepEqual([14.7, 15, 1.5, 0.15, 6.5, 20].map(judgeHover), ["right", "right", "mass", "divided", "divided", "wrong"]);
  assert.equal(show(up(HEAVY.kg * GRAVITY, HEAVY.slope)), "9.8");
  assert.deepEqual([9.8, 10, 17, 19.6, 20, 1, 5].map(judgeSlope), ["right", "right", "cosine", "whole", "whole", "mass", "wrong"]);
  assert.deepEqual([0, 6, 15, 40, -3].map(judgeClip), ["right", "right", "near", "off", "off"]);
});

test("three equal rubber bands hold the clip on the dot, and when two move together it goes to them", () => {
  const [x, y] = rests(BANDS.even);
  near(Math.hypot(x, y), 0, 1e-6);
  const [aside, down] = rests(BANDS.turned);
  near(aside, 0, 1e-6);
  const pull = (x0, y0) => Math.hypot(x0 - aside, y0 - down) - BANDS.rest; // the lower two together, upwards, against the one above
  const [px, py] = [along(BANDS.pin, 300), up(BANDS.pin, 300)];
  near((2 * pull(px, py) * (down - py)) / Math.hypot(px, py - down), pull(0, BANDS.pin), 1e-6);
  assert.ok(down < -0.5 && down > -2); // cm, so that one sees it. The text gives no number, for it depends on the bands
  assert.ok(up(10, 90) + 10 / 2 <= 21 && 2 * along(10, 330) <= 29.7); // the three pins fit on a sheet of A4
});
