// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. What Adafruit and Pololu say of their motors, and the Robotics Wiki's calculator, are the measure.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain, short } from "../drawing/draw.js";
import { HOLES } from "../drawing/parts.js";
import { BATTERY, Circuit, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { GRAVITY, PER_NEWTON_METRE } from "../torque/torque.js";
import { WIRES } from "./bench.js";
import { BIGGER, COUNTED, LOADS, MOST, SHOP, SPOOL, STALL_CURRENT, STALL_TORQUE, STICK, WANTED, WEAK, carries, climb, drives, hanging, inAmps, inRpm, inVolts, measured, needs, own, power, pushed, runs, speed, squares, stops, through } from "./motor.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("back-EMF: 5.36 V without a load, 1.3 V when the wheel goes round once in a second, and none when it stands", () => {
  assert.equal(short(own(FREE_SPEED)), "5.36");
  assert.equal(plain(own(60)), "1.3");
  near(own(120), 2 * own(60));
  assert.deepEqual([60, 120].map((rpm) => inVolts(own(rpm))), ["1.3", "2.6"]); // with two digits it would be 1.29 and 2.57, which are not seen to be twice as much
  assert.equal(short(through(BATTERY, own(FREE_SPEED / 2))), "0.83"); // at half the speed
  assert.equal(short(through(BATTERY, own(FREE_SPEED))), "0.16");
  near(through(BATTERY, own(0)), STALL_CURRENT);
});

test("each 100 g takes 62.5 rpm away and adds the same current, until 400 g stop the motor", () => {
  const all = LOADS.map((grams) => runs(hanging(grams)));
  assert.deepEqual(all.map(({ rpm }) => Number(rpm.toFixed(1))), [250, 187.5, 125, 62.5, 0]);
  assert.deepEqual(all.map(({ amps }) => Number(amps.toFixed(3))), [0.16, 0.495, 0.83, 1.165, 1.5]);
  assert.deepEqual(all.map(({ rpm }) => inRpm(rpm)), ["250", "188", "125", "63", "0"]);
  assert.deepEqual(all.map(({ amps }) => inAmps(amps)), ["0.16", "0.5", "0.83", "1.17", "1.5"]);
  near(hanging(MOST), STALL_TORQUE);
});

test("a magnet pushes a quarter turn clockwise, and twice that is half a turn: a wire that a battery moves pushes back against it", () => {
  const cross = ([x, y]) => [y, -x]; // v × B in a picture with y upwards and B towards us
  for (const [right, up] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.deepEqual(pushed([right, -up]).map((one) => one + 0), [cross([right, up])[0], -cross([right, up])[1]].map((one) => one + 0));
  assert.deepEqual(pushed([0, 1]).map((one) => one + 0), [-1, 0]); // pulled down by hand: to the left, so the left end is +
  for (const way of [1, -1]) {
    const wire = pushed([way, 0]); // the battery drives the charge along the wire, and the magnet takes the wire along
    assert.equal(wire[1], way); // down, or up with the battery turned round
    assert.equal(pushed(wire)[0], -way); // and in the wire that moves, back against the battery
  }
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
  assert.deepEqual([6, 4.5, 3].map((volts) => inRpm(runs(hanging(100), volts).rpm)), ["188", "118", "48"]);
  assert.equal(short(3 / MOTOR_OHMS), "0.75"); // the most that 3 V can drive
  for (const volts of [6, 4.5, 3]) near(volts - own(runs(hanging(100), volts).rpm), 2, 0.011); // 100 g take the same 2 V of every battery
  near(FREE_SPEED / own(FREE_SPEED), 47, 0.01); // 250 ÷ 5.36: each volt of back-EMF is about 47 rpm, so with what is left of the battery one works out the speed
  for (const volts of [6, 4.5, 3]) near((volts - 2) * 47, runs(hanging(100), volts).rpm, 0.02);
  assert.deepEqual([4 * 47, Math.round(2.5 * 47)].map(String), [6, 4.5].map((volts) => inRpm(runs(hanging(100), volts).rpm))); // the two rows come out as the picture has them
  const [full, weak] = [BATTERY, WEAK].map((volts) => ({ volts, ...runs(hanging(200), volts) })); // the question on a battery that lacks a cell
  assert.deepEqual([full, weak].map(({ rpm, amps }) => [inRpm(rpm), inAmps(amps)]), [["125", "0.83"], ["55", "0.83"]]);
  assert.deepEqual([full.amps * MOTOR_OHMS, own(full.rpm), own(weak.rpm)].map(short), ["3.32", "2.68", "1.18"]);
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
  assert.deepEqual(LOADS.map((grams) => squares(grams).reduce((a, b) => a * b)), [0, 3, 4, 3, 0]); // the squares under the line that one counts
  for (const grams of LOADS) near(work(grams), (squares(grams)[0] * squares(grams)[1] * work(200)) / 4, 1e-9);
  assert.equal(plain(work(200) / 4), "0.13"); // W in one square
  const lifted = ((62.5 / 60) * 2 * Math.PI * SPOOL) / 100; // m that the string goes up in a second
  assert.equal(plain(lifted), "0.13");
  near(0.1 * GRAVITY, 1, 0.02); // N that 100 g pull with
  for (const grams of [150, 250]) assert.equal(squares(grams).reduce((a, b) => a * b), 3.75); // no load beside the middle gives as much
  const taken = BATTERY * runs(hanging(200)).amps; // from the battery, and where it goes
  assert.deepEqual([taken, heat(200), work(200), taken - heat(200) - work(200)].map(plain), ["5", "2.8", "0.51", "1.7"]);
  near(heat(100) / heat(200), 1 / 3, 0.07);
});

test("the same rule gives the most power that Pololu prints: 12 W and 1.1 W", () => {
  const most = ({ free, stall }) => power(stall / 2, free / 2);
  near(most(SHOP.Y), 12, 0.02);
  near(most(SHOP.X), 1.1, 0.02);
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

test("the questions: 2.5 A in the larger motor, 0.24 A on a level floor, and only Y can do what the wheel needs", () => {
  near(through(BIGGER.volts, BIGGER.back, BIGGER.ohms), 2.5);
  const enough = Object.keys(SHOP).filter((name) => speed(SHOP[name], WANTED.torque) >= WANTED.rpm);
  assert.deepEqual(enough, ["Y"]);
  assert.ok(WANTED.torque < SHOP.Y.stall / 4 && WANTED.torque > SHOP.X.stall && SHOP.Z.free < WANTED.rpm);
  near(speed(SHOP.Y, WANTED.torque), 260, 0.01);
  assert.equal(inAmps(needs(climb(0))), "0.24");
});

test("a motor of one's own: 21 turns and 80 g are as usual, and two of them drive a robot of about 1 kg", () => {
  const motor = measured({ turns: 21, grams: 80 });
  near(motor.free, (21 * 60) / COUNTED);
  near(motor.stall, (80 * STICK) / 1000);
  assert.deepEqual(measured({ turns: null, grams: null }), { free: FREE_SPEED, stall: STALL_TORQUE });
  near(speed(motor, motor.stall / 4), (motor.free * 3) / 4);
  assert.equal(plain(carries(STALL_TORQUE / 4, 5)), "1.1");
  near((carries(STALL_TORQUE / 4, 5) * climb(5)), STALL_TORQUE / 4); // the slope's sum turned round, for a robot of 1 kg
  const { push, both, mass } = drives(STALL_TORQUE / 4); // the same step by step, as the text does it
  assert.deepEqual([short(push), short(both), plain(mass)], ["0.06", "0.12", "1"]);
  near(mass, carries(STALL_TORQUE / 4, 5), 0.03);
});

test("the table is wired so that the motor lies between + and −", () => {
  const home = new Map();
  const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
  const metal = (spot) => (/^[PN]\d+$/.test(spot) ? `rail ${spot[0]}` : spot);
  for (const { from, to } of WIRES) home.set(find(metal(from)), find(metal(to)));
  const [plus, minus, red, black] = ["battery +", "battery −", "motor 1", "motor 2"].map(find);
  assert.notEqual(plus, minus, "the battery is shorted");
  assert.deepEqual([red, black], [plus, minus]);
  for (const { volts, from } of WIRES) assert.equal(find(metal(from)), volts === "plus" ? plus : minus, `the wire from ${from} has the colour of another voltage`);
  for (const spot of WIRES.flatMap(({ from, to }) => [from, to]).filter((one) => /^[PN]\d+$/.test(one))) assert.ok(HOLES.includes(spot), `${spot} is no hole`);
});

test("both languages have the same screens, with the same parts and the same words to press", () => {
  const pressed = (own) => [...JSON.stringify(own).matchAll(/\[(\w+):[^\]]+\]/g)].map(([, name]) => name).sort();
  const shape = (own) => Object.entries(own).map(([name, one]) => `${name} ${Array.isArray(one) ? one.length : typeof one === "object" ? Object.keys(one) : typeof one}`);
  for (const part of ["learn", "practice", "build"]) {
    assert.equal(WORDS.bn[part].length, WORDS.en[part].length);
    WORDS.bn[part].forEach((own, n) => {
      assert.deepEqual(shape(own), shape(WORDS.en[part][n]), `${part}-${n}`);
      assert.deepEqual(pressed(own), pressed(WORDS.en[part][n]), `${part}-${n}`);
    });
  }
  for (const own of WORDS.bn.learn) assert.ok(own.remember, `${own.name} has nothing to remember`);
});

test("a wrong answer says that it is wrong, in both languages", () => {
  for (const [tongue, no, yes] of [["bn", /^না[,।]/, /^ঠিক/], ["en", /^No[,.]/, /^Right/]]) for (const own of WORDS[tongue].practice) {
    for (const [name, reply] of Object.entries(own.replies)) if (name !== "empty") assert.match(reply, String(own.right ?? "right") === name ? yes : no, reply);
  }
});
