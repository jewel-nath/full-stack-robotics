// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BUS, CURVE, DOOR, DRIVER, DRONE, EMPTIES, FILLS, HALVES, HEAD, HEAT, HIGH, HOBBY, KG_CM, KICK, KIT, LARGE, LOST, MOVES, Magnet, PAIRS, RATED, REACH, ROUND, STEP, STEPPER, STEPS, TAU, THREE, TOUCHED, TOUCHED_HEAT, TOUCHED_WARMER, ahead, clock, field, forEach, freeSpeed, judgeMean, judgeReach, judgeSteps, lags, lasts, makes, pulls, reached, reverses, rpmOf, show, three, torque, turnsTo } from "./motors.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("four presses turn the field once round, and with half steps there are eight places", () => {
  assert.deepEqual(ROUND.map((amps) => field(PAIRS, amps).angle), [0, 90, 180, 270]);
  assert.deepEqual(HALVES.map((amps) => Math.round(field(PAIRS, amps).angle)), [0, 45, 90, 135, 180, 225, 270, 315]);
  close(field(PAIRS, HALVES[1]).strong, Math.SQRT2); // both coils: 1.4 times one alone
  for (const angle of [0, 40, 200, 359]) {
    close(field(THREE, three(angle)).angle, angle, 1e-6);
    close(field(THREE, three(angle)).strong, 1);
  }
});

test("the magnet goes the shorter way, stays at a dead point, and stops at the field", () => {
  const goes = (from, to) => {
    const magnet = new Magnet(from);
    for (let n = 0; n < 160; n++) magnet.step({ angle: to }, 0.05);
    return Math.round(magnet.angle);
  };
  for (const [from, to, end] of [[0, 90, 90], [0, 270, -90], [0, 180, 0], [90, 180, 180]]) close(goes(from, to), end, 2); // it sticks a little before its place, as a real one does
  assert.deepEqual([pulls(90), Math.round(pulls(180)), ahead(270, 0), ahead(10, 350)], [1, 0, -90, 20]);
});

test("under a load it hangs behind until its torque is as large, and slips four steps at once when that cannot be", () => {
  const magnet = new Magnet(0);
  for (let n = 0; n < 200; n++) magnet.step({ angle: 0 }, 0.05, 0.5);
  close(magnet.angle, -30, 0.5);
  close(lags(STEPPER.holds / 2), 30);
  close(lags(STEPPER.holds) / STEPPER.teeth, STEP); // the most it can hang behind is one step
  assert.deepEqual([STEPS, STEP, LOST], [200, 1.8, 7.2]);
});

test("the largest load of the slider, put on gently, does not let the magnet slip", () => {
  for (const seconds of [0.016, 0.05, 0.1]) {
    const magnet = new Magnet(0);
    let [hangs, most] = [0, 0];
    for (let time = 0; time < 12; time += seconds) {
      hangs += (3.4 - hangs) * 3 * seconds; // as in fields.js
      magnet.step({ angle: 0 }, seconds, hangs / STEPPER.holds);
      most = Math.max(most, -magnet.angle);
    }
    assert.ok(most < 113, `${most}`);
    close(-magnet.angle, lags(3.4), 1);
  }
});

test("the stepper's figures: heat at rest, and the time that its current needs", () => {
  assert.deepEqual([show(HEAT, 1), show(TAU * 1000, 1), show(RATED / STEPPER.ohms, 1)], ["9.3", "1.9", "1.7"]);
  close(STEPPER.holds * KG_CM, 0.36, 0.005); // Pololu's 3.7 kg·cm are the 36 N·cm of the data sheet
  assert.deepEqual([30, 150, 750].map((rpm) => show(lasts(rpm) * 1000, 1)), ["10", "2", "0.4"]);
  assert.deepEqual([show(reverses(DRIVER) * 1000), reverses(RATED)], ["0.45", Infinity]);
  assert.deepEqual([show(reached(DRIVER, 750)), show(reached(RATED, 750), 1), show(reached(RATED, 30), 1)], ["1.68", "0.3", "1.7"]);
  assert.deepEqual([CURVE[0], CURVE[2], CURVE.at(-1)].map(([rpm, most]) => [show(rpm, 0), show(most, 1)]), [["30", "2.7"], ["105", "3.1"], ["750", "1.9"]]);
  close(torque(420), (22.5 / 100 / KG_CM + 22 / 100 / KG_CM) / 2 , 0.03);
});

test("servos: where a pulse sends them, how fast they are, and what they bear", () => {
  assert.deepEqual([1, 1.2, 1.5, 2].map(turnsTo).map((one) => Math.round(one)), [-45, -27, 0, 45]);
  close(turnsTo(1.25), -22.5); // goal e)
  assert.deepEqual([rpmOf(HOBBY.sixty), show(rpmOf(BUS.sixty), 0), BUS.stall / BUS.rated], [100, "45", 3]);
  assert.equal(show(360 / BUS.counts, 3), "0.088");
});

test("KV: fast or strong", () => {
  assert.equal(freeSpeed(DRONE.kv, DRONE.volts), 40000);
  assert.equal(freeSpeed(LARGE.kv, DRONE.volts), 400);
  close(forEach(LARGE.kv) * KG_CM, LARGE.torque, 0.015); // the sum gives 0.095, ODrive names 0.083
  assert.deepEqual([show(forEach(DRONE.kv), 2), show(LARGE.torque / KG_CM, 2)], ["0.01", "0.85"]);
  assert.equal(freeSpeed(900, 12), 10800); // goal f)
});

test("the clock of Build: pulses that a servo understands, and a mean that says nothing of the angle", () => {
  assert.deepEqual([show(FILLS), show(EMPTIES)], ["0.89", "0.69"]);
  assert.deepEqual([0, 0.5, 1].map((turned) => show(clock(turned).on)), ["0.98", "1.42", "1.86"]);
  assert.deepEqual([show(clock(0.5).off, 1), show(clock(0.5).hertz, 0), show(clock(0.5).mean)], ["15.2", "60", "0.39"]);
  const quick = clock(0.5, KIT.quick);
  assert.deepEqual([show(quick.off, 1), show(quick.hertz, 0), show(quick.mean), quick.on], ["6.9", "120", "0.78", clock(0.5).on]);
  close(REACH, 79, 1);
  close((HIGH * 1.4) / 16.6, 0.39, 0.005); // with the rounded numbers of the text
  close((1.86 - 0.98) * 90, 79, 0.5);
});

test("an old stepper on one AA cell", () => {
  assert.deepEqual([show(TOUCHED, 1), show(TOUCHED_HEAT, 1), show(TOUCHED_WARMER, 0), show(KICK * 1000, 0), show(DOOR * 1000, 0), show(MOVES, 1)], ["0.8", "1", "9", "1", "5", "3.1"]);
  assert.deepEqual([1, 2, 3].map((turns) => show(makes(turns), 1)), ["1", "1.9", "2.9"]);
});

test("what the learner writes gets its reply", () => {
  assert.equal((HEAD.degrees / STEP) * 2, 50);
  assert.deepEqual([50, 25, 100, 45, 400, 81, 7].map(judgeSteps), ["right", "full", "quarter", "degrees", "turn", "times", "wrong"]);
  assert.deepEqual([0.39, 0.085, 8.5, 4.6, 0.51, 3].map(judgeMean), ["right", "duty", "duty", "high", "battery", "wrong"]);
  assert.deepEqual([79, 80, 167, 88, 0.88, 20].map(judgeReach), ["right", "right", "one", "one", "milli", "wrong"]);
});

test("the numbers in the text are those of this file", () => {
  const minus = (value) => show(value, 1);
  const sums = [
    `360° ÷ 200 = ${STEP}°`, `${STEPPER.holds} kg·cm`, "1.68 × 1.68 × 1.65 = 4.7 W", `${minus(HEAT)} W`, `${STEPPER.warmer} °C`, `${LOST}°`, `3.2 mH ÷ 1.65 Ω = ${minus(TAU * 1000)} ms`, `${show(lasts(30) * 1000)} ms`, `${show(lasts(750) * 1000)} ms`,
    `${RATED} V`, `${DRIVER} V`, `${HOBBY.blocked} A`, `${BUS.stall} kg·cm`, `${BUS.rated} kg·cm`, "10,000 KV", `${show(LARGE.torque / KG_CM)} kg·cm`, "40,000 rpm", "45° ÷ 1.8° = 25", `${show(clock(0).on)} ms`, `${show(clock(1).on)} ms`, `${minus(clock(0.5).off)} ms`, `${minus(clock(0.5, KIT.quick).off)} ms`,
    "4.6 V × 1.4 ÷ 16.6 = 0.39 V", "4.6 V × 1.4 ÷ 8.3 = 0.78 V", "1.86 − 0.98 = 0.88 ms", "0.88 × 90° = 79°", "16 × 0.1 = 1.6 ms", `${minus(TOUCHED)} A`, `${show(KICK * 1000, 0)} mJ`, `${show(DOOR * 1000, 0)} mJ`, `${show(TOUCHED_WARMER, 0)} °C`, `${minus(makes(2))} V`,
  ];
  for (const tongue of ["bn", "en"]) for (const one of sums) assert.ok(JSON.stringify(WORDS[tongue]).includes(one), `${tongue}: ${one}`);
});
