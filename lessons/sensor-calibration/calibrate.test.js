// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the program and the jar of Build.
import assert from "node:assert/strict";
import { test } from "node:test";
import { WIRES } from "../imu/bench.js";
import { SIDES } from "./bench.js";
import { APPLE, ASKED, AXES, AXIS, BADLY, CELL, CHIP, EXAMPLE, EYE, FOUR, JAR, KNOWN, MAKER, MENDS_NOT, MPU, OTHER, POURED, SLANT, SLIP, TARED, TURNED, between, bowed, fromTurning, holds, judgeAxis, judgeGrams, judgeHeight, judgeNeck, judgeRise, judgeUnknown, judgeZero, larger, missed, pointsOf, says, short, show, signed, through, together, truly, unloaded, usual, worst } from "./calibrate.js";
import { PROGRAM } from "./program.js";
import { CARD } from "./scenes.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const both = (part, n) => ["bn", "en"].map((tongue) => JSON.stringify(WORDS[tongue][part][n]));
const contain = (part, n, ...words) => both(part, n).forEach((all) => words.forEach((one) => assert.ok(all.includes(one), `${part} ${n}: ${one}`)));

test("there and back again: the gripper", () => {
  assert.deepEqual(through(...KNOWN), CELL);
  assert.equal(says(CELL, APPLE), 745);
  assert.equal(truly(CELL, 745), APPLE);
  for (const reading of [120, 500, 1370]) close(says(CELL, truly(CELL, reading)), reading);
  contain("learn", 5, "(1370 − 120) ÷ 500 g", `${CELL.scale}`);
  assert.ok(CARD.includes(`ZERO = ${CELL.zero};`) && CARD.includes(`SCALE = ${CELL.scale};`));
});

test("Learn 2: a reference four times as good", () => {
  assert.deepEqual([1, 4, 10].map((times) => show(100 * (larger(times) - 1), 1)), ["41.4", "3.1", "0.5"]);
  assert.deepEqual([short(8, 1), short(8.25, 1), short(0.2, 3), short(0, 1), short(10, 1)], ["8", "8.3", "0.2", "0", "10"]);
});

test("Learn 4 and 5: the wrong program", () => {
  assert.equal(says(BADLY, 0), 40);
  assert.equal(says(TARED, 500), 600);
  assert.deepEqual([0, 500].map(bowed), [0, 500]);
  assert.ok(says(TARED, bowed(250)) - says(TARED, 250) > 50);
  assert.deepEqual([signed(40), signed(-3.04, 1), signed(0)], ["+40", "−3.0", "0"]);
});

test("Learn 7: the bent ADC", () => {
  assert.deepEqual([2, 3, 5, 7].map((count) => short(worst(count), 1)), ["18", "8.5", "5", "4.5"]);
  assert.deepEqual(pointsOf(5).slice(1, 3), [[500, 976], [950, 2010]]);
  close(between(pointsOf(5), ASKED), 725);
  close((ASKED - 976) / (2010 - 976), 0.5);
  for (const [mv, off] of missed(7)) if (pointsOf(7).some(([one]) => one === mv)) close(off, 0);
  const slope = (CHIP.at(-1)[1] - CHIP[0][1]) / 1700; // numbers for one mV
  close(EYE / slope, 4, 0.5);
  contain("learn", 6, "= 725 mV", "4 mV");
});

test("Learn 8: the chip turned over", () => {
  const [up, down] = [says(AXIS, 1), says(AXIS, -1)];
  assert.deepEqual([up, down].map((one) => show(one, 2)), ["1.05", "−0.97"]);
  const found = fromTurning(up, down);
  close(found.zero, AXIS.zero);
  close(found.scale, AXIS.scale);
  close(100 * (1 - Math.cos((5 * Math.PI) / 180)), 0.4, 0.02);
  contain("learn", 7, "(1.05 + (−0.97)) ÷ 2", "= 0.04 g", "= 1.01");
});

test("Learn 9: what the makers allow", () => {
  close(SLIP, 2.5);
  close(Math.max(...Array.from({ length: 51 }, (_, n) => unloaded(n / 10))), SLIP);
  assert.deepEqual([unloaded(0), unloaded(MAKER.full)], [0, 0]);
  close((Math.atan(MPU.warm) * 180) / Math.PI, 2, 0.05);
});

test("Practice", () => {
  const [grams, says200] = OTHER.known;
  close(says(OTHER, grams), says200);
  assert.deepEqual([350, 450, 1050, 300, 12].map(judgeGrams), ["right", "zero", "above", "share", "wrong"]);
  assert.deepEqual([-0.03, 0.03, -0.06, 0.99, 1].map(judgeZero), ["right", "sign", "sum", "scale", "wrong"]);
  close(fromTurning(TURNED.up, TURNED.down).scale, 0.99);
  const spread = (points) => Math.max(...points.map(([g, one]) => Math.max(...points.filter(([other]) => other === g).map(([, two]) => Math.abs(one - two)))));
  assert.deepEqual(FOUR.map((points) => spread(points) > 50), [0, 1, 2, 3].map((n) => n === MENDS_NOT));
  for (const tongue of ["bn", "en"]) assert.equal(WORDS[tongue].practice[1].right, MENDS_NOT);
});

test("what goals.md asks, by hand", () => {
  const line = through([100, 212], [400, 812]);
  assert.deepEqual([line.zero, line.scale, truly(line, 512)], [12, 2, 250]);
  close(between([[40, 1200], [30, 1600]], 1500), 32.5);
  const chip = fromTurning(1.07, -0.95);
  assert.deepEqual([show(chip.zero, 2), show(chip.scale, 2)], ["0.06", "1.01"]);
});

test("the jar of the example is one that can be", () => {
  const read = (grams) => { // the height at so many g
    let mm = JAR.foot;
    while (holds(JAR, mm) < grams) mm += 0.1;
    return mm;
  };
  POURED.forEach((grams, n) => close(read(grams), EXAMPLE.heights[n], 0.5));
  close(holds(JAR, EXAMPLE.unknown[0]), EXAMPLE.unknown[1], 1.5);
  close(holds(JAR, EXAMPLE.neck[0]), EXAMPLE.neck[1], 1.5);
  const line = through(...EXAMPLE.heights.map((mm, n) => [POURED[n], mm]));
  close(line.zero, JAR.foot);
  close(line.scale, 0.2);
  assert.ok(EXAMPLE.neck[0] < JAR.high);
  assert.equal(show(truly(line, EXAMPLE.neck[0])), "595");
  const state = (before) => ({ before, heights: EXAMPLE.heights, line });
  assert.deepEqual([judgeUnknown(71, state([])), judgeUnknown(20, state([])), ...[327, 345, 650].map((g) => judgeUnknown(g, state([71])))], ["next", "outside", "right", "off", "far"]);
  assert.deepEqual([judgeNeck(125, state([])), judgeNeck(80, state([])), ...[559, 594, 300].map((g) => judgeNeck(g, state([125])))], ["next", "low", "right", "straight", "light"]);
});

test("how far off the jar usually is: the formula agrees with 4000 jars", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bell = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  const real = { zero: 6, scale: 0.2 };
  const off = Array.from({ length: 4000 }, () => {
    const line = through(...POURED.map((grams) => [grams + bell(), says(real, grams) + 0.5 * bell()]));
    return truly(line, says(real, 325) + 0.5 * bell()) - 325 - bell();
  });
  const spread = Math.sqrt(off.reduce((sum, one) => sum + one ** 2, 0) / off.length);
  close(spread / usual(real, 325), 1, 0.05);
  assert.equal(show(2 * usual(real, 325)), "7");
  assert.equal(show(2.7 * Math.sqrt(1 + 0.75 ** 2 + 0.25 ** 2), 1), show(usual(real, 325), 1), "the way by hand that the page shows");
});

test("what somebody types at the jar", () => {
  assert.deepEqual([judgeHeight(2.6), judgeHeight(26), judgeHeight(400), judgeHeight(8.6, [26]), judgeHeight(20, [26]), judgeHeight(86, [26])], ["low", "next", "far", "down", "down", "right"]);
  assert.deepEqual([0.2, 5, 60, 0.215, 1].map((one) => judgeRise(one, EXAMPLE.heights)), ["right", "upside", "rise", "whole", "wrong"]);
});

test("a chip at a slant: together 1 g, but only when it is calibrated", () => {
  const raw = Object.keys(AXES).map((axis) => says(AXES[axis], SLANT[axis]));
  close(together(Object.values(SLANT)), 1);
  assert.equal(show(together(raw), 2), "1.05");
  assert.equal(show(raw[0], 3), "0.525");
  assert.deepEqual([0.48, 0.485, 0.52, 0.5].map(judgeAxis), ["right", "zero", "scale", "wrong"]);
  for (const { zero, scale } of Object.values(AXES)) assert.ok(Math.abs(zero) <= 0.08 && Math.abs(scale - 1) <= MPU.scale, "a chip that its maker allows");
});

test("text, picture and program name the same pins, sides and words", () => {
  for (const tongue of ["bn", "en"]) {
    const { lines: [first], ticks } = WORDS[tongue].build.find((one) => one.step === "six");
    for (const { from, to } of WIRES) assert.match(first, new RegExp(`${from} (থেকে|to) ${to}`));
    assert.ok(ticks[1].includes(`${SIDES[0][0]} up`));
  }
  const pin = (name) => WIRES.find((one) => one.to === name).from;
  assert.ok(PROGRAM.includes(`SDA_PIN = ${pin("SDA")}, SCL_PIN = ${pin("SCL")}`));
  assert.equal(SIDES.length, 6);
  assert.ok(PROGRAM.includes("missing = 6") && PROGRAM.includes('"down" : "up"') && PROGRAM.includes("Still missing") && PROGRAM.includes("calibrated"));
});
