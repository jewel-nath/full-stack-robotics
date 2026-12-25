// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. What Adafruit and Pololu say of their motors, and the Robotics Wiki's calculator, are the measure.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain, short } from "../drawing/draw.js";
import { BATTERY, Circuit, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { PER_NEWTON_METRE } from "../torque/torque.js";
import { WIRES } from "./bench.js";
import { BIGGER, COUNTED, MOST, SHOP, STALL_CURRENT, STALL_TORQUE, STICK, WANTED, carries, climb, hanging, inAmps, inRpm, measured, needs, own, power, runs, speed, stops, through } from "./motor.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("back-EMF: 5.36 V without a load, 1.3 V when the wheel goes round once in a second, and none when it stands", () => {
  assert.equal(short(own(FREE_SPEED)), "5.36");
  assert.equal(plain(own(60)), "1.3");
  near(own(120), 2 * own(60));
  assert.equal(short(through(BATTERY, own(FREE_SPEED))), "0.16");
  near(through(BATTERY, own(0)), STALL_CURRENT);
});

test("each 100 g takes 62.5 rpm away and adds the same current, until 400 g stop the motor", () => {
  const all = [0, 100, 200, 300, MOST].map((grams) => runs(hanging(grams)));
  assert.deepEqual(all.map(({ rpm }) => Number(rpm.toFixed(1))), [250, 187.5, 125, 62.5, 0]);
  assert.deepEqual(all.map(({ amps }) => Number(amps.toFixed(3))), [0.16, 0.495, 0.83, 1.165, 1.5]);
  assert.deepEqual(all.map(({ rpm }) => inRpm(rpm)), ["250", "188", "125", "63", "0"]);
  assert.deepEqual(all.map(({ amps }) => inAmps(amps)), ["0.16", "0.5", "0.83", "1.17", "1.5"]);
  near(hanging(MOST), STALL_TORQUE);
});

test("the motor in the picture finds the same speed and current by itself, whatever hangs on it", () => {
  for (const volts of [BATTERY, BATTERY / 2]) for (const grams of [0, 100, 200, 300, MOST]) {
    const motor = Object.assign(new Circuit(), { bridge: false, volts, load: needs(hanging(grams)) - FREE_CURRENT });
    for (let n = 0; n < 600; n++) motor.step(1 / 60);
    const { rpm, amps } = runs(hanging(grams), volts);
    assert.ok(Math.abs(motor.speed - rpm) < 0.5, `${grams} g on ${volts} V: ${motor.speed} rpm, not ${rpm}`);
    near(motor.amps, amps, 0.01);
    near(motor.own + motor.amps * MOTOR_OHMS, volts, 0.01); // both together are as high as the battery
  }
});

test("half the voltage: about half the speed without a load, and the same current for the same load", () => {
  assert.equal(Math.round(runs(0, 3).rpm), 110);
  near(runs(0, 3).rpm, 120, 0.1); // Adafruit measured 120 rpm at 3 V
  near(runs(0, 4.5).rpm, 185, 0.05); // and 185 rpm at 4.5 V
  near(stops(3), 0.4, 0.13); // the list on their page gives 0.4 kg·cm at 3 V
  near(stops(6), STALL_TORQUE);
  for (const volts of [3, 4.5, 6]) { // a hair less than that and it turns, a hair more and it stands
    assert.ok(runs(stops(volts) * 0.99, volts).rpm > 0);
    assert.ok(runs(stops(volts) * 1.01, volts).rpm < 1e-9);
  }
  near(runs(hanging(100), 3).amps, runs(hanging(100), 6).amps);
  assert.deepEqual([6, 3].map((volts) => inRpm(runs(hanging(100), volts).rpm)), ["188", "48"]);
  near(runs(hanging(200), 3).amps, 3 / MOTOR_OHMS); // too much for it: it stands still
  assert.equal(runs(hanging(200), 3).rpm, 0);
});

test("most power at half the stall torque: a quarter still gives three quarters of it, for a third of the heat", () => {
  const work = (grams) => power(hanging(grams), runs(hanging(grams)).rpm);
  const heat = (grams) => runs(hanging(grams)).amps ** 2 * MOTOR_OHMS;
  for (let grams = 0; grams <= MOST; grams += 20) assert.ok(work(grams) <= work(MOST / 2) + 1e-9);
  assert.deepEqual([work(200), work(100)].map(plain), ["0.51", "0.39"]);
  assert.deepEqual([heat(200), heat(100)].map(plain), ["2.8", "0.98"]);
  near(work(100) / work(200), 3 / 4);
  near(heat(100) / heat(200), 1 / 3, 0.07);
});

test("the same rule gives the most power that Pololu prints: 12 W and 1.1 W", () => {
  const most = ({ free, stall }) => power(stall / 2, free / 2);
  near(most(SHOP.B), 12, 0.02);
  near(most(SHOP.A), 1.1, 0.02);
});

test("the slope: at 10° the wiki's calculator gives 0.0324 N·m for each wheel, and the robot stops at 28°", () => {
  near(climb(10) / PER_NEWTON_METRE, 0.0324);
  assert.ok(runs(climb(27)).rpm > 0);
  assert.equal(runs(climb(28)).rpm, 0);
  for (let degrees = 1; degrees <= 30; degrees++) { // the steeper, the slower, and the more current
    const [before, now] = [runs(climb(degrees - 1)), runs(climb(degrees))];
    assert.ok(now.rpm <= before.rpm && now.amps >= before.amps);
  }
});

test("the questions: 2.5 A in the larger motor, and only B can do what the wheel needs", () => {
  near(through(BIGGER.volts, BIGGER.back, BIGGER.ohms), 2.5);
  const enough = Object.keys(SHOP).filter((name) => speed(SHOP[name], WANTED.torque) >= WANTED.rpm);
  assert.deepEqual(enough, ["B"]);
  assert.ok(WANTED.torque < SHOP.B.stall / 4 && WANTED.torque > SHOP.A.stall && SHOP.C.free < WANTED.rpm);
});

test("a motor of one's own: 21 turns and 80 g are as usual, and two of them drive a robot of about 1 kg", () => {
  const motor = measured({ turns: 21, grams: 80 });
  near(motor.free, (21 * 60) / COUNTED);
  near(motor.stall, (80 * STICK) / 1000);
  assert.deepEqual(measured({ turns: null, grams: null }), { free: FREE_SPEED, stall: STALL_TORQUE });
  near(speed(motor, motor.stall / 4), (motor.free * 3) / 4);
  assert.equal(plain(carries(STALL_TORQUE / 4, 5)), "1.1");
  near((carries(STALL_TORQUE / 4, 5) * climb(5)), STALL_TORQUE / 4); // the slope's sum turned round, for a robot of 1 kg
});

test("the table is wired so that the motor lies between + and −", () => {
  const home = new Map();
  const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
  const metal = (spot) => (/^[PN]\d+$/.test(spot) ? `rail ${spot[0]}` : spot);
  for (const { from, to } of WIRES) home.set(find(metal(from)), find(metal(to)));
  const [plus, minus, red, black] = ["battery +", "battery −", "motor 1", "motor 2"].map(find);
  assert.notEqual(plus, minus, "the battery is shorted");
  assert.deepEqual([red, black], [plus, minus]);
  for (const spot of WIRES.flatMap(({ from, to }) => [from, to]).filter((one) => /^[PN]\d+$/.test(one))) assert.ok((Number(spot.slice(1)) - 1) % 6 !== 0, `${spot} is no hole`);
});
