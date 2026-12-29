// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the wires of Build.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PINS } from "../drawing/motion.js";
import { PLUG, WIRES } from "./bench.js";
import { ASKED, DT, EARTH, EXAMPLE, G, LSM, MPU, NOD, PRINTED, PUSH, RAMP, RISE, SHAKE, SHARE, SHOVED, SWAY, TIPPED, WIRE, drift, feels, held, join, joined, judgeDrift, judgeMinute, judgeRamp, memory, misled, miss, record, said, show, slope, stroll, tilt, wander, worst } from "./chip.js";
import { PROGRAM } from "./program.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.05) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const near = (value, digits = 1) => show(value, digits);

test("two numbers give the angle back, whatever it is, and a push makes it wrong by the same amount", () => {
  for (const lean of [-170, -30, 0, 11, 89, 90, 100, 175]) {
    close(tilt(feels(lean)), lean, 1e-9);
    if (Math.abs(lean) < 100) close(tilt(feels(lean, PUSH)), lean + tilt(feels(0, PUSH)), 1e-9);
  }
  assert.equal(near(tilt({ along: PUSH, up: G })), "11.5");
  assert.deepEqual([80, 90, 100].map((lean) => near(feels(lean).along, 2)), ["9.65", "9.8", "9.65"]);
  close((Math.atan(SHAKE) * 180) / Math.PI, 6, 0.3);
});

test("the offset adds up evenly, noise like a root", () => {
  assert.equal(drift(LSM.offset, 60), 60);
  assert.ok(drift(MPU.offset, 60) > 3 * 360 && drift(MPU.offset, 60) < 4 * 360);
  close(drift(LSM.warm * 5, 60), 3, 1e-9);
  assert.equal(near(wander(LSM.noise, 60), 2), "0.02");
  close(wander(LSM.noise, 240) / wander(LSM.noise, 60), 2, 1e-9);
  const ends = Array.from({ length: 400 }, (_, seed) => stroll(LSM.noise, 1, seed).at(-1)[1]);
  close(Math.sqrt(ends.reduce((sum, one) => sum + one ** 2, 0) / 400) / wander(LSM.noise, 60), 1, 0.1);
  const still = Array.from({ length: 60 }, (_, seed) => joined(record({ seconds: 60, real: () => 0, seed: 10 * seed }), 1).at(-1)[1]); // the same out of single readings
  close(Math.sqrt(still.reduce((sum, one) => sum + one ** 2, 0) / 60) / wander(LSM.noise, 60), 1, 0.25);
});

test("slowly or quickly, the same area lies below the gyro's line", () => {
  const all = record({ seconds: NOD.seconds, real: NOD.real, noise: 0 });
  const up = all.filter(({ t }) => t <= 2.5).reduce((sum, { rate }) => sum + rate * DT, 0);
  close(up, 20, 0.01);
  close(Math.max(...all.map((one) => one.rate)), 30, 0.1);
});

test("Learn 8: of all steps of the slider, 0.98 is the best", () => {
  const all = record(SWAY);
  const shares = Array.from({ length: 101 }, (_, n) => n / 100);
  const off = shares.map((share) => miss(all, joined(all, share)));
  assert.equal(shares[off.indexOf(Math.min(...off))], SHARE);
  assert.ok(off[98] < 0.85 && off[90] > 0.85 && off[0] > 5 && off[100] > 11);
});

test("Learn 9: what the share means as a time", () => {
  close(memory(SHARE), 0.5, 1e-9);
  close(misled(SHARE, memory(SHARE)) / tilt(feels(0, PUSH)), 0.63, 0.01);
  close(held(SHARE, 1), memory(SHARE), 0.02);
  assert.equal(near(join(5, 20 * 0.01, 8), 2), "5.26");
  const still = joined(record({ seconds: 20, real: () => 0, offset: 1, noise: 0 }), SHARE);
  close(still.at(-1)[1], held(SHARE, 1), 0.001);
  const pushed = joined(record({ seconds: 0.5, real: () => 0, push: (t) => (t > 0 ? PUSH : 0), noise: 0 }), SHARE);
  close(pushed.at(-1)[1], misled(SHARE, 0.5), 0.001);
});

test("Learn 10: with shoves 0.98 is 8° off at worst, and no share is good", () => {
  const all = record(SHOVED);
  assert.equal(near(worst(all, joined(all, SHARE)), 0), "8");
  for (let share = 0; share <= 1; share += 0.01) assert.ok(worst(all, joined(all, share)) > 5, `${share}`);
});

test("Learn 11: the wire beats the earth", () => {
  close(((2e-7 * WIRE.amps) / WIRE.metres) * 1e6, 50, 1e-6);
  assert.ok(WIRE.field > EARTH[0] && WIRE.field < EARTH[1]);
});

test("Practice", () => {
  const all = record(RISE);
  assert.ok(joined(all, 1).at(-1)[1] > 28, "the sum of the gyro creeps away");
  close(drift(ASKED.rate, ASKED.minutes * 60), 12, 1e-9);
  assert.deepEqual([0.98, 0.99, 0.995].map((share) => near(memory(share, ASKED.dt), 2)), ["0.25", "0.5", "1"]);
  const tipped = record(TIPPED);
  const wrong = joined(tipped, SHARE, { way: -1 }).map(([, angle]) => angle);
  assert.ok(Math.min(...wrong) < -5 && Math.abs(wrong.at(-1) - 12) < 0.5);
  assert.deepEqual([12, 0.2, 0.04, 2.4, 7].map(judgeDrift), ["right", "minutes", "rate", "one", "wrong"]);
});

test("what goals.md asks, by hand", () => {
  assert.equal(near(tilt({ along: 0.34, up: 0.94 }), 0), "20");
  assert.equal(near(tilt(feels(0, 3)), 0), "17");
  close(drift(0.03, 600), 18, 1e-9);
  close(join(10, 50 * 0.01, 14), 10.57, 1e-9);
  close(memory(0.995, 0.004), 0.8, 1e-9);
});

test("the numbers of Build", () => {
  const ramp = slope(RAMP.high, RAMP.far);
  assert.deepEqual([said(0), said(ramp), ramp].map((one) => near(one)), ["1.8", "11.6", "9.9"]);
  close(slope(MPU.zero, 1), 3, 0.2);
  assert.equal(EXAMPLE.rate * EXAMPLE.seconds, 21);
  assert.deepEqual([9.8, 11.6, 13.4, 5].map(judgeRamp), ["right", "whole", "added", "wrong"]);
  assert.deepEqual([21, 0.35, 0, 35].map(judgeMinute), ["right", "second", "none", "wrong"]);
  assert.equal(PRINTED.offset, EXAMPLE.rate);
});

test("text, picture and program name the same pins", () => {
  for (const { from, to, line } of WIRES) {
    assert.ok(PINS.includes(to));
    for (const tongue of ["bn", "en"]) {
      const { ticks } = WORDS[tongue].build.find((one) => one.step === "wire");
      assert.ok(ticks[line].startsWith(from) && ticks[line].includes(to), `${tongue}: ${ticks[line]}`);
      assert.match(ticks[PLUG], /USB/);
    }
  }
  const pin = (name) => WIRES.find((one) => one.to === name).from;
  assert.ok(PROGRAM.includes(`SDA_PIN = ${pin("SDA")}, SCL_PIN = ${pin("SCL")}`));
  assert.ok(PROGRAM.includes(`SHARE = ${SHARE}`) && PROGRAM.includes("TAKE_AWAY = false"));
});
