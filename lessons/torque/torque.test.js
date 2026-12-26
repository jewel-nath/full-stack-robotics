// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. The worked example of the Robotics Wiki's page "Size the joint of an arm" stands in the third test.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain } from "../drawing/draw.js";
import { ARM, ARM_MASS, BOX, CELL, DOOR, GRAVITY, MOON, PER_NEWTON_METRE, POSES, RESERVE, SERVOS, choose, harder, reach, shared, torque } from "./torque.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("the door: eight times as hard near its hinge, and the hand's way eight times as short, so the work is the same", () => {
  assert.equal(harder(DOOR.handle), 1);
  assert.equal(harder(DOOR.hinge), 8);
  const work = (far) => harder(far) * far; // push times way, for one and the same angle
  assert.equal(work(DOOR.hinge), work(DOOR.handle));
});

test("twice as far out is twice the torque, twice the weight too, and both together four times", () => {
  const cells = (mass, far) => (mass / CELL.mass) * (far / CELL.far);
  assert.deepEqual([[0.2, 10], [0.2, 20], [0.4, 10], [0.4, 20]].map(([mass, far]) => Math.round(cells(mass, far))), [2, 4, 4, 8]);
  for (const [mass, far] of [[0.2, 10], [0.4, 20], [0.2, 40], [0.5, 35]]) near(cells(mass, far), torque(mass, far)); // a cell is 1 kg·cm
  assert.deepEqual([10, 20, 40].map((far) => torque(0.5, far)), [5, 10, 20]);
  near(torque(0.5, 40, 60), 10);
});

test("a raised arm is as hard to hold as a level one that reaches just as far to the side, wherever it stands", () => {
  for (let angle = 0; angle <= 90; angle += 5) near(torque(0.5, 40, angle), torque(0.5, torque(1, 40, angle)));
  near(torque(0.5, 40, 60), torque(0.5, 20));
});

test("torques one knows: 1 kg in the hand is 30 kg·cm at the elbow and 60 at the shoulder", () => {
  assert.deepEqual([30, 60].map((far) => torque(1, far)), [30, 60]);
  for (const tongue of ["bn", "en"]) assert.deepEqual(WORDS[tongue].sizes.torque.rows.map(([, value]) => value), ["10 kg·cm", "30 kg·cm", "60 kg·cm"]);
});

test("the SO-101 stretched out: 1.27 N·m, 12.9 kg·cm, 129 % of its servo, as the wiki's calculator says", () => {
  near(ARM.reduce((all, part) => all + part.long, 0), 41);
  near(ARM_MASS, 0.385);
  const { own, box, total, middle, end } = reach(POSES.far, BOX);
  near(end, 41);
  near(middle / end, 0.56, 0.01);
  assert.equal(plain(middle), "22.9");
  assert.deepEqual([own, box, total].map(plain), ["8.8", "4.1", "12.9"]);
  near(total / PER_NEWTON_METRE, 1.27);
  assert.equal(Math.round((total / SERVOS.usual.rated) * 100), 129);
  assert.equal(Math.round((own / SERVOS.usual.rated) * 100), 88);
});

test("the box alone does not explain the tube: three times as far would be 100 %, and it says 129 %", () => {
  const [folded, stretched] = [reach(POSES.near, BOX), reach(POSES.far, BOX)];
  assert.equal(Math.round(folded.end), 14);
  assert.equal(Math.round((folded.total / SERVOS.usual.rated) * 100), 34);
  near(stretched.end / folded.end, 3, 0.03);
  near((folded.total / SERVOS.usual.rated) * (stretched.end / folded.end), 1, 0.02); // what one would expect
  assert.ok(stretched.total / folded.total > 3.7);
  near(ARM_MASS / BOX, 4, 0.05); // "almost four times the box"
});

test("a pose is added up as one would by hand", () => {
  const pose = [90, 0, 0]; // the upper arm straight up
  const { long: a } = ARM[1];
  near(reach(pose, BOX).own, ARM[1].mass * ARM[1].middle + ARM[2].mass * (a + ARM[2].middle));
  near(reach(pose, BOX).end, a + ARM[2].long);
});

test("no number on the screen is anything but a plain number, wherever the sliders stand", () => {
  const plainly = (value, where) => assert.match(plain(value), /^\d+(\.\d+)?$/, `${where}: ${plain(value)}`);
  for (let angle = 0; angle <= 90; angle += 5) for (const mass of [1, 0.5]) plainly(torque(mass, 40, angle), `${angle}°`);
  assert.equal(torque(0.5, 40, 90), 0); // it was 1.2e-15 once
  for (let lift = 0; lift <= 500; lift += 25) for (let far = 15; far <= 60; far += 5) for (let arm = 100; arm <= 1000; arm += 50) {
    const all = choose(lift / 1000, far, arm / 1000);
    for (const [name, value] of Object.entries(all)) plainly(value, `${name} of ${lift} g, ${far} cm, ${arm} g`);
  }
});

test("the servos: rated is a third to a quarter of stall, and only the larger ones hold the arm with a reserve", () => {
  for (const { name, rated, stall } of Object.values(SERVOS)) assert.ok(stall / rated >= 3 && stall / rated <= 4.3, name);
  const need = reach(POSES.far, BOX).total;
  assert.equal(plain(need * RESERVE), "19.4");
  assert.deepEqual(Object.values(SERVOS).filter(({ rated }) => rated >= need).map(({ name }) => name), ["STS3250", "STS3095", "SM8512BL"]);
  assert.deepEqual(Object.values(SERVOS).filter(({ rated }) => rated >= need * RESERVE).map(({ name }) => name), ["STS3095", "SM8512BL"]);
});

test("kg and newton: an apple, a litre of water, a sack of rice, and the moon", () => {
  assert.deepEqual([0.1, 1, 50].map((mass) => plain(mass * GRAVITY)), ["0.98", "9.8", "490"]);
  assert.equal(plain(0.1 * MOON), "0.16");
  near(GRAVITY / MOON, 6, 0.01);
  near(9.8 * 0.1, 0.98); // N·m, and the same torque is
  assert.equal(torque(1, 10), 10); // kg·cm
  near(10 / PER_NEWTON_METRE, 0.98);
  assert.equal(plain(12.9 / PER_NEWTON_METRE), "1.3");
});

test("the questions: 8 before and after, 6 on both sides, 0.4 kg and 0.27 with the reserve, and 20 kg·cm in 2 N·m", () => {
  near(torque(0.2, 40), torque(0.4, 20));
  near(torque(0.2, 30), torque(0.3, 20));
  near(SERVOS.usual.rated / 25, 0.4);
  assert.equal(plain(SERVOS.usual.rated / RESERVE / 25), "0.27");
  near(SERVOS.usual.stall / 25, 1.2); // more than that it cannot hold for a moment
  near(2 * PER_NEWTON_METRE, 20.4);
  near((2 / 0.98) * 10, 20.4); // as the reply explains it
});

test("the ruler on the scale: a third, a half and the whole weight, and the same torque on both sides", () => {
  assert.deepEqual([10, 15, 30].map((mark) => Math.round(shared(200, mark))), [67, 100, 200]);
  for (const mark of [10, 15, 30]) near(shared(240, mark) * 30, 240 * mark);
  assert.equal(shared(240, 10), 80);
  assert.equal(shared(26, 15), 13); // half of the ruler lies on the scale, before it is set to 0
});

test("a motor for an arm of one's own: the sum that stands on the last screen", () => {
  const { lifted, own, hold, rated } = choose(0.1, 40, 0.4);
  assert.deepEqual([lifted, own, hold, rated].map(plain), ["4", "8", "12", "18"]);
  near(choose(0.1, 41, 0.385).hold, 0.1 * 41 + 0.385 * 20.5);
});

test("every sum in the texts is right", () => {
  const sum = /(\d+(?:\.\d+)?(?: (?:kg|cm|N|m|g))?(?: [×÷+−] \d+(?:\.\d+)?(?: (?:kg|cm|N|m|g))?)+) = (\d+(?:\.\d+)?)/g;
  const found = [...JSON.stringify(WORDS).matchAll(sum)];
  assert.ok(found.length > 20, `only ${found.length} sums found`);
  for (const [all, left, right] of found) {
    const parts = left.replace(/ (?:kg|cm|N|m|g)\b/g, "").split(" ");
    const signs = { "×": "*", "÷": "/", "+": "+", "−": "-" };
    const value = Function(`return ${parts.map((one) => signs[one] ?? one).join(" ")}`)();
    const step = 10 ** -(right.split(".")[1] ?? "").length;
    assert.ok(Math.abs(value - Number(right)) <= step / 2 + 1e-9, `${all}: it is ${value}`);
  }
});
