import assert from "node:assert/strict";
import { test } from "node:test";

import { STEPS, read, turned, value, written } from "../drawing/thousands.js";
import { ARM, DRIVERS, MOTOR, ORDER, ORDERED, PAPER, PEN, PITCH, SHEETS, UNTHINKING, WHEEL, believed, enough, sheet, speed } from "./units.js";
import { WORDS } from "./words.js";

const near = (a, b) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9, `${a} is not ${b}`);
const plain = (words) => words.replaceAll("\u00a0", " ");

test("a value reads right with the unit of each step", () => {
  assert.deepEqual(["", "m", "µ"].map((step) => plain(read(value(0.5, ""), step))), ["0.5", "500", "500 000"]);
  assert.deepEqual(["M", "k", ""].map((step) => plain(read(value(4.7, "k"), step))), ["0.0047", "4.7", "4700"]);
  assert.deepEqual(["", "m", "µ"].map((step) => plain(read(value(70, "µ"), step))), ["0.00007", "0.07", "70"]);
  assert.equal(read(value(20, "m"), ""), "0.02");
  assert.equal(read(0, "m"), "0");
});

test("the digits of a value stay where they are, and one step moves the point three places", () => {
  const seen = STEPS.map((step) => written(value(1.2, ""), step));
  assert.equal(new Set(seen.map(({ all }) => all)).size, 1);
  seen.slice(1).forEach(({ point }, n) => assert.equal(point - seen[n].point, 3));
});

test("a number turned into another unit is the same value", () => {
  for (const [number, from, to] of [[2.2, "k", ""], [20, "m", ""], [900, "µ", "m"], [0.3, "", "m"]]) assert.equal(value(turned(number, from, to), to), value(number, from));
  near(turned(2.2, "k", ""), 2200);
  near(turned(20, "m", ""), 0.02);
});

test("a number that is too long for the stairs does not break them", () => {
  assert.equal(written(value(1e12, "M"), "M").all.length, 15);
  assert.equal(written(-5, "").all, "0".repeat(15));
});

test("800 mA are too little for the motor, 1.2 A are enough", () => {
  assert.deepEqual(DRIVERS.map(enough), [false, true]);
  assert.deepEqual([MOTOR, ...DRIVERS].map((one) => read(one, "m")), ["1000", "800", "1200"]);
});

test("0.3 m and 50 mm are 350 mm, and 50.3 m would be two and a half cricket pitches", () => {
  assert.equal(read(ARM + PEN, "m"), "350");
  assert.equal(read(ARM + PEN, ""), "0.35");
  near(UNTHINKING, 50.3);
  near(Math.round((UNTHINKING / PITCH) * 1000) / 1000, 2.5);
});

test("way divided by time is the speed, at both ends of the sliders too", () => {
  assert.deepEqual([speed(2, 4), speed(1, 8), speed(4, 2), speed(2, 6)], [0.5, 0.125, 2, 0.333]);
});

test("the four currents stand in their order, and their numbers alone do not", () => {
  const values = ORDERED.map((one) => value(...ORDER[one]));
  assert.deepEqual(values, [...values].sort((a, b) => a - b));
  const numbers = ORDERED.map((one) => ORDER[one][0]);
  assert.notDeepEqual(numbers, [...numbers].sort((a, b) => a - b));
  assert.deepEqual(values.map((one) => read(one, "m")), ["0.9", "50", "200", "1500"]);
});

test("a wheel of 65 mm typed as 65 m makes 2 m into 2000", () => {
  near(believed(WHEEL), 2000);
  near(believed({ ...WHEEL, typed: 0.065 }), 2);
});

test("100 sheets of office paper can be read on a ruler, one cannot", () => {
  near(sheet(PAPER * SHEETS), PAPER);
  assert.ok(PAPER < 1 && PAPER * SHEETS > 10);
  assert.equal(read(value(PAPER, "m"), "µ"), "105");
});

test("the sums in the text are right", () => {
  const sums = JSON.stringify(WORDS).matchAll(/(?<![\d.] ?[×÷+] ?)(\d[\d.]*(?: [×÷+] \d[\d.]*)+) = (\d[\d.]*)/g);
  let count = 0;
  for (const [all, left, right] of sums) {
    const parts = left.split(" ");
    let result = Number(parts[0]);
    for (let n = 1; n < parts.length; n += 2) result = parts[n] === "×" ? result * parts[n + 1] : parts[n] === "÷" ? result / parts[n + 1] : result + Number(parts[n + 1]);
    count += 1;
    if (all === "0.3 + 50 = 50.3") continue; // the sum that the lesson warns of: right as a number, wrong as a length
    near(result, Number(right.replace(/\.$/, "")));
  }
  assert.ok(count >= 10, `only ${count} sums were found`);
});
