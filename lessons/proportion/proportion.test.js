// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows and says, and the replies to what is typed.

import assert from "node:assert/strict";
import { test } from "node:test";
import { BRAKE, CORRIDOR, DROPS, EXAMPLE, FAST, FASTER, KINDS, LAST, NOTICE, SLOW, STRONGER, TURN, braking, judgeFirst, judgeSecond, judgeStop, judgeWhole, rolled, rough, still, stop, takes, whole } from "./proportion.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.001) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);
const TONGUES = ["bn", "en"];

test("twice the speed: twice as long, twice as fast on average, four times as far", () => {
  assert.deepEqual(stop(SLOW), { time: 2, mean: 0.5, way: 1 });
  assert.deepEqual(stop(FAST), { time: 4, mean: 1, way: 4 });
  for (const speed of [SLOW, FAST, FASTER]) for (const brake of [BRAKE, 2 * BRAKE]) near(stop(speed, brake).way, speed ** 2 / (2 * brake)); // the formula of the last screens
  assert.equal(stop(SLOW, 2 * BRAKE).way, 0.5); // twice the brake, half the way
  assert.deepEqual(stop(FASTER), { time: 6, mean: 1.5, way: 9 }); // the robot on whose numbers the formula is found
});

test("the wiki's calculator says the same: tools/calc/tipping.py, stopping way", () => {
  near(stop(0.8, 2.18).way, 0.147, 0.005); // its worked example, Haller
});

test("the pale robot arrives with the braking one, and only then", () => {
  const { time, mean, way } = stop(FAST);
  for (const part of [0.1, 0.25, 0.5, 0.75, 0.9]) assert.ok(braking(FAST, part * time).way > mean * part * time);
  near(braking(FAST, time).way, way);
  near(mean * time, way);
  assert.equal(braking(FAST, 99).speed, 0); // it stays where it stopped
});

test("the whole way: twice before the brake, four times behind it", () => {
  const [slow, fast] = [whole(SLOW), whole(FAST)];
  assert.deepEqual([slow.before, slow.way, fast.before, fast.way].map(rough), ["0.2", "1.2", "0.4", "4.4"]);
  assert.equal(rough(fast.way / slow.way), "3.7");
  assert.deepEqual(braking(FAST, 0.1, BRAKE, NOTICE), { way: 0.2, speed: FAST }); // it does not brake yet
  near(braking(FAST, fast.time, BRAKE, NOTICE).way, fast.way);
  assert.deepEqual(braking(FAST, -0.5), { way: -1, speed: FAST }); // and before the line it comes along
});

test("half the way takes less than half the time, so less than half the speed is gone", () => {
  const seconds = 4 - Math.sqrt(8); // 2 m from 2 m/s
  near(braking(FAST, seconds).way, 2);
  assert.ok(seconds < stop(FAST).time / 2);
  assert.equal(rough(braking(FAST, seconds).speed), "1.4");
  assert.deepEqual([0, 1, 2, 3, 4].map((t) => braking(FAST, t).speed), [2, 1.5, 1, 0.5, 0]);
});

test("how fast it still is at the box", () => {
  assert.deepEqual([1, 2, 4].map((way) => rough(still(FAST, way))), ["1.7", "1.4", "0"]);
  for (const way of [0.5, 1, 2, 3]) {
    let t = 0;
    while (braking(FAST, t).way < way) t += 0.0001;
    near(braking(FAST, t).speed, still(FAST, way), 0.002);
  }
});

test("wheel, corridor, floor and light", () => {
  assert.deepEqual([1, 2, 3, 5, 8].map((turns) => turns * TURN), [20, 40, 60, 100, 160]);
  near(Math.PI * 6.5, TURN, 0.03); // cm: the rim of a wheel of 65 mm
  assert.deepEqual([1, 2, 3].map((speed) => CORRIDOR / speed), [6, 3, 2]);
  assert.deepEqual([2, 4, 6].map((side) => side ** 2), [4, 16, 36]);
  assert.deepEqual(KINDS.map((kind) => kind(2)), [2, 0.5, 4]);
  assert.equal(DROPS / 2 ** 2, 4);
});

test("a real robot, stopped by NIST, does what the formula says", () => {
  const brake = 5; // m/s in each second, and 0.113 s to react: table 2 of NISTIR 7851
  const measured = { 0.5: 0.0806, 1: 0.2151, 1.5: 0.4001, 2: 0.6281 }; // m, table 1
  for (const [speed, way] of Object.entries(measured)) near(whole(Number(speed), brake, 0.113).way, way, 0.02);
  const alone = (speed) => measured[speed] - speed * 0.113;
  near(alone(2) / alone(1), 4, 0.02);
  assert.deepEqual([alone(1), alone(2)].map((one) => Math.round(one * 100)), [10, 40]); // cm, as the sources say
});

test("the marble: twice the time, four times the way", () => {
  assert.equal(rolled(EXAMPLE, 2), 4 * EXAMPLE);
  assert.equal(takes(EXAMPLE, rolled(EXAMPLE, 2)), 2);
  assert.ok(takes(EXAMPLE, 110) > 2 && takes(EXAMPLE, 110) < 4 && takes(EXAMPLE, 110) < LAST); // at the end of a channel of 1.2 m
});

test("every number that is typed gets the reply that fits", () => {
  assert.deepEqual([4.5, 450, 1.5, 2, 9, 0, 3, 6, 100].map(judgeStop), ["right", "centimetre", "triple", "four", "times", "low", "low", "high", "high"]);
  assert.deepEqual([4.4, 440, 2.4, 4.8, 4, 1.2, 0, 9].map(judgeWhole), ["right", "centimetre", "double", "four", "braking", "low", "low", "high"]);
  assert.deepEqual([0, 5, 15, 20, 35, 60].map(judgeFirst), ["low", "low", "right", "right", "right", "high"]);
  assert.deepEqual([20, 40, 60, 66, 78, 94, 120].map((value) => judgeSecond(value, 20)), ["low", "double", "low", "right", "right", "right", "high"]);
  for (const tongue of TONGUES) {
    const { practice, build } = WORDS[tongue];
    for (const kind of ["right", "centimetre", "triple", "four", "times", "low", "high", "empty"]) assert.ok(practice[3].replies[kind], kind);
    for (const kind of ["right", "centimetre", "double", "four", "braking", "low", "high", "empty"]) assert.ok(practice[4].replies[kind], kind);
    for (const kind of ["right", "low", "high", "empty"]) assert.ok(build[2].replies[kind], kind);
    for (const kind of ["right", "double", "low", "high", "empty"]) assert.ok(build[3].replies[kind], kind);
  }
});

test("the sums that the text does are right", () => {
  assert.deepEqual([5, 10].map((km) => 50 + 20 * km), [150, 250]); // the taxi
  assert.deepEqual([(3 / 2) * 3, (3 * 3) / 2, 9 / 2 / BRAKE, 9 / (2 * BRAKE)], [4.5, 4.5, 9, 9]); // the formula, in whatever order
  near(32000 / 3600, 9, 0.02); // m/s at 32 km an hour
  const unit = "(?: ?(?:m/s|km|cm|ঘণ্টা|hours?|[ms A]+?|টা))?";
  const sum = new RegExp(`(\\d[\\d.]*)${unit} ([÷×]) (\\d[\\d.]*)${unit} = (\\d[\\d.]*)`, "g");
  for (const tongue of TONGUES) {
    const said = JSON.stringify(WORDS[tongue]).replaceAll("\u00a0", " ").replaceAll('","= ', " = "); // a sum in a table has its result in a cell of its own
    const found = [...said.matchAll(sum)];
    assert.ok(found.length >= 9, `only ${found.length} sums in ${tongue}: ${found.map((one) => one[0])}`);
    for (const [all, a, sign, b, result] of found) near(sign === "÷" ? a / b : a * b, Number(result), 0.001, all);
    const added = [...said.matchAll(/\d[\d.]*(?: \+ \d[\d.]*)+ = \d[\d.]*/g)].map(([all]) => all.split(" = "));
    assert.equal(added.length, 7); // three replies with two each, and the whole way
    for (const [parts, result] of added) near(parts.split(" + ").reduce((all, one) => all + Number(one), 0), Number(result), 0.001);
  }
});
