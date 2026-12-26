// Run with: node --test "lessons/**/*.test.js"
// Checks what the meter shows, wrong settings too, the sums that the text does, and that three touches find every fault.

import assert from "node:assert/strict";
import { test } from "node:test";
import { digits as rings } from "../drawing/parts.js";
import { BATTERY, FUSE, METER, PARTS, Robot, across, digits, nearest, touches } from "./circuit.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);
const robot = (change) => {
  const one = new Robot();
  one.set(change);
  return one;
};
const shows = (one) => one.reading.text;

test("volts across each part of a robot that drives", () => {
  const one = robot({ on: true, dial: "V" });
  one.step(5);
  const seen = PARTS.map((part) => {
    one.set(across(part));
    return shows(one);
  });
  assert.deepEqual(seen, ["6.00", "0.00", "0.00", "0.00", "6.00", "0.00"]);
  near(one.state.amps, 0.16);
  one.set({ red: 0, black: 1 });
  assert.equal(shows(one), "−6.00");
  one.set({ ...across("switch"), on: false });
  one.step(5);
  assert.equal(shows(one), "6.00"); // an open switch has the whole of it
});

test("across the broken part stand the whole 6 V, and only there", () => {
  for (const fault of PARTS.slice(1)) {
    const one = robot({ on: true, fault, dial: "V" });
    one.step(1);
    for (const part of PARTS.slice(1)) {
      one.set(across(part));
      assert.equal(shows(one), part === fault ? "6.00" : "0.00", `${part}, when the ${fault} is broken`);
    }
  }
});

test("three touches find every fault: 6 V up to it, 0 V behind it", () => {
  assert.deepEqual([touches(6), touches(100)], [3, 7]);
  for (const fault of PARTS) {
    const one = robot({ on: true, fault, dial: "V", black: 0 });
    for (let red = 1; red < PARTS.length; red++) {
      one.set({ red });
      assert.equal(shows(one), red <= PARTS.indexOf(fault) ? "6.00" : "0.00", `place ${red}, when the ${fault} is broken`);
    }
    let [low, high, count] = [0, PARTS.length - 1, 0]; // the parts that it may still be
    for (; low < high; count++) {
      const red = Math.ceil((low + high) / 2);
      one.set({ red });
      if (shows(one) === "6.00") low = red;
      else high = red - 1;
    }
    assert.equal(PARTS[low], fault);
    assert.ok(count <= 3, `${fault} took ${count}`);
  }
});

test("the beep: what is joined, the motor too, and no number that means nothing", () => {
  const one = robot({ dial: "beep" });
  const beeps = (part) => {
    one.set(across(part));
    return one.reading.beeps;
  };
  assert.ok(!beeps("switch") && one.reading.lost); // the open switch has 6 V, as long as the battery is in
  one.set({ fault: "battery" }); // it is taken out
  assert.deepEqual(PARTS.slice(1).map(beeps), [false, true, true, true, true]); // now the open switch is silent, and that means something
  one.set({ ...across("switch") });
  assert.ok(!one.reading.lost && one.reading.over);
  one.set({ on: true });
  assert.ok(beeps("switch"));
  one.set({ on: false, ...across("fuse"), dial: "Ω" });
  assert.equal(shows(one), "000");
  one.set({ dial: "beep", fault: "fuse" });
  assert.equal(beeps("fuse"), false);
  assert.ok(METER.beep < 1000);
  one.set({ fault: null, on: true });
  assert.ok(!beeps("motor") && one.reading.lost); // the battery pushes too
  one.set({ on: false, red: null, dial: "Ω" });
  assert.deepEqual([shows(one), one.reading.over], ["1", true]); // in the air
});

test("amperes: at the open switch the current goes through the meter, and the robot drives", () => {
  const one = robot({ dial: "10A", hole: "10A", ...across("switch") });
  near(one.state.through, 1.5, 0.05); // the first moment
  one.step(5);
  assert.equal(shows(one), "0.16");
  one.set({ dial: "mA", hole: "VΩmA" });
  one.own = 0;
  assert.ok(one.step(0.2), "a starting motor is too much for mA");
});

test("on mA across the battery: 3 Ω, 2 A, 8 times the limit, and the fuse is gone in a hundredth of a second", () => {
  const one = robot({ dial: "mA", ...across("battery") });
  near(BATTERY / one.state.through, 3, 0.02);
  near(one.state.through, 2, 0.02);
  near(one.state.through / FUSE.amps, 8, 0.02);
  near(FUSE.melts / one.state.through ** 2, 0.01, 0.03);
  assert.ok(!one.step(0.008) && one.step(0.008));
  assert.equal(shows(one), "0.0");
  one.set({ dial: "V" });
  assert.equal(shows(one), "6.00"); // volts do not need the fuse
  for (const { learn } of Object.values(WORDS)) assert.ok(learn.some(({ sum }) => sum?.[0][0].startsWith("6 V ÷ 3 Ω = 2 A")));
});

test("with the red lead left in 10A the battery is shorted, whatever the dial says, and no fuse ends it", () => {
  const one = robot({ dial: "V", hole: "10A", ...across("battery") });
  near(one.state.through, 7.4);
  assert.ok(!one.step(1));
});

test("the circuit with the LED: dark with a blown fuse in the meter, 12 mA with a wire in the gap or with a good meter", () => {
  const one = robot({ led: true, dial: "mA", fuse: false, ...across("switch") });
  one.step(1);
  assert.equal(shows(one), "0.0");
  assert.ok(Math.abs(one.state.amps) < 1e-9);
  one.set({ on: true });
  near(one.state.amps, 0.012, 0.02);
  one.set({ on: false, fuse: true });
  assert.equal(shows(one), "12.0");
});

test("a battery that is in the wrong way round: a minus, and the robot drives back", () => {
  const one = robot({ battery: -5.9, dial: "V", ...across("battery") });
  assert.equal(shows(one), "−5.90");
  one.set({ on: true });
  one.step(5);
  assert.ok(one.own < -5);
});

test("the ranges: too small, right, coarse, and thousands on 20k", () => {
  assert.deepEqual([2, 20, 200].map((range) => digits(6, range).text), ["1", "6.00", "6.0"]);
  assert.deepEqual([200, 2000, 20000].map((range) => digits(1000, range).text), ["1", "1000", "1.00"]);
  assert.deepEqual([digits(12, 20).text, digits(4700, 20000).text, digits(330, 20000).text, digits(-0.0001, 20).text], ["12.00", "4.70", "0.33", "0.00"]);
});

test("the rings that a measured resistor should have", () => {
  assert.deepEqual([998, 1040, 326, 4720, 46.5, 9950].map(nearest), [1000, 1000, 330, 4700, 47, 10000]);
  assert.deepEqual(rings(nearest(998)), [1, 0, 2]);
});
