// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. The worked example of the Robotics Wiki's page "Motor heat" stands in the servo's test.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain } from "../drawing/draw.js";
import { BATTERY, Circuit, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { FREE, HELD, OHMS, PARTS, RESISTOR, TOUCH, WIRES } from "./bench.js";
import { LAMP, LARGE, LIMIT, PLUG, ROOM, SMALL, STRETCHED, STUCK, Servo, ends, fate, heat, hottest, lasts, minutes, power } from "./heat.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("the lamp takes 3 W, the motor about 1 W, and the motor's bare wire 9 W", () => {
  near(power(BATTERY, LAMP), 3);
  near(power(BATTERY, BATTERY / MOTOR_OHMS), 9);
  const motor = Object.assign(new Circuit(), { bridge: false });
  for (let t = 0; t < 4; t += 1 / 60) motor.step(1 / 60);
  assert.equal(plain(power(BATTERY, motor.amps)), "0.96");
  assert.equal(plain(heat(motor.amps, MOTOR_OHMS)), "0.1"); // nearly all of it goes into motion
  motor.set({ held: true });
  motor.step(0.1);
  near(heat(motor.amps, MOTOR_OHMS), power(BATTERY, motor.amps)); // blocked, all of it is heat
});

test("twice the current makes four times the heat, three times makes nine times", () => {
  assert.deepEqual([0.5, 1, 1.5].map((amps) => heat(amps, MOTOR_OHMS)), [1, 4, 9]);
  for (const amps of [0.5, 1, 1.5]) near(power(amps * MOTOR_OHMS, amps), heat(amps, MOTOR_OHMS)); // both rules say the same
});

test("four resistors on 6 V, and what becomes of them", () => {
  const watts = [1000, 330, 100, 15].map((ohms) => power(BATTERY, BATTERY / ohms));
  assert.deepEqual(watts.map(plain), ["0.036", "0.11", "0.36", "2.4"]);
  assert.deepEqual(watts.map((one) => fate(one, SMALL)), ["cold", "warm", "over", "burnt"]);
  assert.deepEqual(watts.map((one) => fate(one, LARGE)), ["cold", "cold", "cold", "hot"]);
  assert.ok(LARGE.watts >= 2 * watts[3] && SMALL.watts >= 2 * watts[1], "both leave the double that the lesson asks for");
});

test("the resistor that people touch gets 62 °C at the very most, and the one that the text warns of far more", () => {
  assert.equal(Math.round(hottest(power(BATTERY, BATTERY / 330))), 62);
  assert.ok(hottest(power(6.6, 6.6 / (330 * 0.95))) < 75, "with fresh cells and 5 % less ohms");
  assert.ok(hottest(power(BATTERY, BATTERY / 100)) > 140);
});

test("a resistor of 10 Ω gets ten times the heat of one of 100 Ω on the same battery", () => {
  near(power(BATTERY, BATTERY / 10), 3.6);
  near(power(BATTERY, BATTERY / 100), 0.36);
});

test("the questions: 36 W in the stuck motor, 10 W in the loose plug, and 1 V lost there", () => {
  near(power(STUCK.volts, STUCK.amps), 36);
  near(heat(PLUG.amps, PLUG.ohms), 10);
  near(PLUG.amps * PLUG.ohms, 1);
  near(power(PLUG.volts, PLUG.amps), 120); // what the whole robot takes
});

test("how long an overload may last: the example of the wiki, 2.94 s for a maxon RE 26", () => {
  near(lasts((0.06 / 0.0277) ** 2, 0.5 ** 2, 15.9), 2.94);
  assert.equal(lasts(1, 0, 15.9), Infinity);
});

test("the servo holds its rated load for good, the box for minutes, and twice the load for less", () => {
  assert.equal(plain(STRETCHED), "1.3");
  near(STRETCHED, 1.29);
  near(STRETCHED ** 2, 1.66); // 29 % more load makes 66 % more heat
  assert.ok(ends(1) < LIMIT && ends(1) > LIMIT - 5);
  assert.equal(minutes(1), Infinity);
  for (const load of [STRETCHED, 2]) {
    const servo = new Servo();
    let gone = 0;
    while (!servo.hold(load, 0.01)) gone += 0.01;
    near(gone, minutes(load), 0.02);
  }
  assert.ok(minutes(STRETCHED) > 3 * minutes(2));
});

test("a servo that rests cools down to the room", () => {
  const servo = Object.assign(new Servo(), { degrees: LIMIT });
  servo.hold(0, 5);
  assert.ok(servo.degrees < 45 && servo.degrees > ROOM);
  servo.hold(0, 60);
  near(servo.degrees, ROOM);
});

test("the table is wired for what is done in each step", () => {
  assert.equal(OHMS, 330);
  for (const step of [TOUCH, FREE, HELD]) {
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const metal = (spot) => (/^[PN]\d+$/.test(spot) ? `rail ${spot[0]}` : spot);
    for (const { steps, from, to } of WIRES) if (steps.includes(step)) home.set(find(metal(from)), find(metal(to)));
    const [plus, minus, ten, common, red, black] = ["battery +", "battery −", "meter 10A", "meter COM", "motor 1", "motor 2"].map(find);
    assert.notEqual(plus, minus, "the battery is shorted");
    if (step === TOUCH) assert.deepEqual(RESISTOR.map((leg) => find(metal(leg))), [plus, minus], "the resistor lies between + and −, and nothing else does");
    else {
      assert.deepEqual([ten, black], [plus, minus], "the battery feeds the meter first, and the motor leads back to it");
      assert.equal(common, red, "from the meter it goes on to the motor");
      assert.notEqual(common, plus, "all of the current has to go through the meter");
    }
  }
  assert.ok(WIRES.every(({ steps }) => !steps.includes(PARTS)));
  const rail = (spot) => (Number(spot.slice(1)) - 1) % 6 !== 0; // where the rails have a hole
  for (const spot of [...RESISTOR, ...WIRES.flatMap(({ from, to }) => [from, to])].filter((one) => /^[PN]\d+$/.test(one))) assert.ok(rail(spot), `${spot} is no hole`);
});
