// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows. The worked example of the Robotics Wiki's page "Motor heat" stands in the servo's test.

import assert from "node:assert/strict";
import { test } from "node:test";
import { plain } from "../drawing/draw.js";
import { HOLES, strip } from "../drawing/parts.js";
import { BATTERY, Circuit, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { FREE, HELD, JOIN, OHMS, RESISTOR, TOUCH, WIRES } from "./bench.js";
import { BUY, CHARGER, HOME, LAMP, LARGE, LIMIT, PLUG, ROOM, SERVO, SMALL, SOLD, STRETCHED, STUCK, Servo, ends, fate, heat, holding, hours, lasts, minutes, power, warmer } from "./heat.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.005) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);

test("one unit of the bill: an hour for the iron, 13 hours and 20 minutes for the fan", () => {
  assert.equal(hours(HOME.iron), 1);
  near(hours(HOME.fan) * 60, 13 * 60 + 20);
  near((1 * 9.80665 * 1) / 10, 1, 0.02); // the bottle: 1 kg, 1 m, 10 s
});

test("the lamp takes 3 W, the charger gives 10 W, and the motor's bare wire makes 9 W", () => {
  near(power(BATTERY, LAMP), 3);
  assert.equal(BATTERY / LAMP, 12); // the ohms that stand beside the lamp
  near(power(CHARGER.volts, CHARGER.amps), 10);
  near(power(BATTERY, BATTERY / MOTOR_OHMS), 9);
});

test("a motor that turns freely: 0.96 W, of which 0.1 W heat its wire. Blocked, all 9 W do", () => {
  const motor = Object.assign(new Circuit(), { bridge: false });
  for (let t = 0; t < 4; t += 1 / 60) motor.step(1 / 60);
  assert.equal(plain(power(BATTERY, motor.amps)), "0.96");
  assert.equal(plain(heat(motor.amps, MOTOR_OHMS)), "0.1");
  near(motor.own, 5.36); // what it pushes back
  near((BATTERY - motor.own) / MOTOR_OHMS, motor.amps); // Ohm's law holds for what is left
  motor.set({ held: true });
  motor.step(0.1);
  near(heat(motor.amps, MOTOR_OHMS), power(BATTERY, motor.amps));
});

test("twice the current makes four times the heat, three times makes nine times", () => {
  assert.deepEqual([0.5, 1, 1.5].map((amps) => heat(amps, MOTOR_OHMS)), [1, 4, 9]);
  for (const amps of [0.5, 1, 1.5]) near(power(amps * MOTOR_OHMS, amps), heat(amps, MOTOR_OHMS)); // both rules say the same
});

test("four resistors on 6 V, how warm they get, and what becomes of them", () => {
  const watts = [1000, 330, 100, 15].map((ohms) => power(BATTERY, BATTERY / ohms));
  assert.deepEqual(watts.map(plain), ["0.036", "0.11", "0.36", "2.4"]);
  assert.deepEqual(watts.slice(0, 3).map((one) => Math.round(warmer(one))), [4, 12, 40]);
  assert.deepEqual(watts.map((one) => fate(one, SMALL)), ["cold", "warm", "over", "burnt"]);
  assert.deepEqual(watts.map((one) => fate(one, LARGE)), ["cold", "cold", "cold", "hot"]);
  assert.ok(LARGE.watts >= 2 * watts[3] && SMALL.watts >= 2 * watts[1], "both leave the double that the lesson asks for");
  near(watts[3] / SMALL.watts, 10, 0.05); // "almost ten times its limit"
});

test("whoever does the sums with the numbers on the screen gets the same", () => {
  for (const ohms of [1000, 330, 100, 15]) assert.equal(plain(BATTERY * Number(plain(BATTERY / ohms))), plain(power(BATTERY, BATTERY / ohms)), `${ohms} Ω`);
  for (const grams of [30, 100, 270]) {
    const { amps, watts } = holding(grams);
    near(amps * amps * SERVO.ohms, watts);
  }
});

test("every sum that is written out in the text is right, and both languages have the same ones", () => {
  const SUM = /(\d[\d.]*)(?: ?[VAΩW])?((?: [×÷−] \d[\d.]*(?: ?[VAΩW])?)+) = (\d[\d.]*\d|\d)/g;
  const DO = { "×": (a, b) => a * b, "÷": (a, b) => a / b, "−": (a, b) => a - b };
  const sums = (words) => [...JSON.stringify(words).replace(/<[^>]*>/g, "").matchAll(SUM)].map(([all, first, rest, end]) => {
    const value = [...rest.matchAll(/([×÷−]) (\d[\d.]*)/g)].reduce((now, [, sign, next]) => DO[sign](now, Number(next)), Number(first));
    assert.equal(value.toFixed(end.split(".")[1]?.length ?? 0), end, all); // rounded as finely as it is written
    return all.replace(/ ?[VAΩW]/g, "");
  });
  const [bangla, english] = [WORDS.bn, WORDS.en].map((words) => sums(words).sort());
  assert.ok(bangla.length > 30, `only ${bangla.length} sums found`);
  assert.deepEqual(bangla, english);
});

test("a resistor of 10 Ω gets ten times the heat of one of 100 Ω on the same battery, by both rules", () => {
  near(power(BATTERY, BATTERY / 10), 3.6);
  near(power(BATTERY, BATTERY / 100), 0.36);
  near(heat(0.6, 10), 3.6);
  near(heat(0.06, 100), 0.36);
});

test("150 Ω on 12 V take 0.96 W: of the three that the shop has, only the largest leaves the double", () => {
  const watts = power(BUY.volts, BUY.volts / BUY.ohms);
  near(watts, 0.96);
  assert.deepEqual(SOLD.map((limit) => limit >= 2 * watts), [false, false, true]);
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

test("the servo: its ohms and its amperes from the maker's sheet, its rated load with 30 g in the hand and twice of it with 270 g", () => {
  near(SERVO.ohms, 12 / 2.7, 0.02);
  assert.deepEqual([30, 100, 270].map((grams) => holding(grams).amps), [0.9, 1.2, 1.8]);
  assert.deepEqual([30, 100, 270].map((grams) => plain(holding(grams).watts)), ["3.6", "6.3", "14.3"]);
  near(holding(30).load, 1, 0.01);
  near(holding(100).load, STRETCHED);
  near(holding(270).load, 2, 0.01);
});

test("with 30 g it holds on for good, with 100 g for 5 minutes, with 270 g for a minute and a half", () => {
  assert.ok(ends(holding(30).load) < LIMIT && ends(holding(30).load) > LIMIT - 5);
  assert.equal(minutes(holding(30).load), Infinity);
  near(minutes(holding(100).load), 5, 0.05);
  near(minutes(holding(270).load), 1.5, 0.07);
  for (const grams of [100, 270]) {
    const { load } = holding(grams);
    const servo = new Servo();
    let gone = 0;
    while (!servo.hold(load, 0.01)) gone += 0.01;
    near(gone, minutes(load), 0.02);
  }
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
  const past = ([step, line], [now, done]) => step < now || (step === now && line <= done);
  for (const [name, now] of Object.entries({ touch: [TOUCH, 2], free: [FREE, 2], held: [HELD, 0] })) {
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const metal = (spot) => (HOLES.includes(spot) ? `strip ${strip(spot)}` : spot);
    const lies = WIRES.filter(({ since, until }) => past(since, now) && !(until && past(until, now)));
    for (const { from, to } of lies) home.set(find(metal(from)), find(metal(to)));
    for (const colour of ["red", "black"]) home.set(find(`${colour} tip`), find(`${colour} tail`)); // the metal of a probe
    const [plus, minus, ten, common, first, second] = ["battery +", "battery −", "meter 10A", "meter COM", "motor 1", "motor 2"].map(find);
    assert.notEqual(plus, minus, `${name}: the battery is shorted`);
    if (now[0] === TOUCH) assert.deepEqual(RESISTOR.map((leg) => find(metal(leg))), [plus, minus], "the resistor lies between + and −");
    else {
      assert.deepEqual([ten, second], [plus, minus], `${name}: the battery feeds the meter first, and the motor leads back to it`);
      assert.equal(common, first, `${name}: from the meter it goes on to the motor`);
      assert.notEqual(common, plus, `${name}: all of the current has to go through the meter`);
    }
    for (const { volts, from } of lies) if (volts) assert.ok((volts === "plus" ? [plus, common] : [minus]).includes(find(metal(from))), `${name}: the wire from ${from} has the colour of another voltage`);
  }
  for (const spot of [...RESISTOR, ...WIRES.flatMap(({ from, to }) => [from, to])].filter((one) => /^[A-JPN+-]\d+$/.test(one))) assert.ok(HOLES.includes(spot), `${spot} is no hole`);
});

test("the text names the holes that the picture uses", () => {
  for (const words of Object.values(WORDS)) {
    const said = JSON.stringify(words.build[TOUCH].ticks);
    for (const hole of [...RESISTOR, "A10", "A20"]) assert.ok(said.includes(hole), hole);
    assert.deepEqual([JOIN, FREE, HELD].map((step) => words.build[step].ticks.length), [3, 3, 2]);
  }
});
