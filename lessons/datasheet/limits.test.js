// Run with: npm test
// Checks the numbers taken from the makers' sheets against each other, what the text computes with them, and the answers of Practice and Build.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ASKED, ASKS, BAG, CHOICES, COLD, CURVES, DRILL, DRV, L298, LIMITS, MOTOR, ROOM, USUAL, WORST, compares, falls, inside, judgeCurve, judgeLeft, judgeLimit, judgeOwn, lost, on } from "./limits.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const both = (one) => ["bn", "en"].forEach((tongue) => one(JSON.stringify(WORDS[tongue]), WORDS[tongue]));

test("the motor is the yellow one of the earlier lessons", () => {
  assert.equal(MOTOR.volts, 6);
  close(MOTOR.blocked, 1.5);
  close(MOTOR.drives, 0.5, 0.01);
});

test("each part works well inside of what breaks it", () => {
  assert.ok(DRV.supply.least < DRV.supply.most && DRV.supply.most < DRV.supply.breaks && DRV.input.most < DRV.input.breaks && DRV.trip.min < DRV.trip.typ);
  assert.deepEqual([2, 6, 10.8, 11, 11.8, 12].map((volts) => falls(volts, DRV.supply)), ["few", "works", "works", "grey", "grey", "breaks"]);
});

test("RDS(on): the first page has the usual one, and the hot rows are the worst", () => {
  assert.deepEqual([USUAL, WORST], [0.36, 0.6]);
  close(inside(2.7, 85).ohms, 0.65);
  for (const volts of [5, 2.7]) for (const degrees of [25, 85]) assert.ok(on(CURVES[degrees], volts) / 1000 <= inside(volts, degrees).ohms + 0.02, `${volts} V, ${degrees} °C`);
  close(on(CURVES[25], 5) / 1000, USUAL, 0.015); // the graph agrees with the table
  close(on(CURVES[25], 2.7) / 1000, inside(2.7, 25).ohms, 0.005);
});

test("the lines of the L298 pass near the typical values of its table", () => {
  for (const which of ["upper", "lower"]) for (const amps of [1, 2]) close(on(L298[which], amps), L298.table[which][amps].typ, 0.03);
  close(lost(1.5).both, 3.1, 0.02);
  assert.equal(lost(0.5), null);
  assert.ok(lost(1).both > L298.loses[1].min && lost(1).both < L298.loses[1].max && lost(2).both < L298.loses[2].max);
});

test("both wheels blocked: A, W and °C as in the text", () => {
  const { l298, pw, pwp } = CHOICES;
  close(pwp.amps, 1.3, 0.01);
  close(pwp.watts, 2.04);
  close(pwp.degrees, 108, 0.5);
  close(pw.degrees, 235, 0.6);
  close(l298.degrees, 178, 0.6);
  close(l298.left, 3.5, 0.04);
  close(l298.keeps + l298.amps * MOTOR.ohms, MOTOR.volts, 1e-6);
  close(l298.keeps, lost(l298.amps).both, 1e-6);
  assert.ok(pwp.degrees < DRV.hottest && pw.degrees > DRV.hottest && l298.degrees > L298.hottest);
  for (const one of Object.values(CHOICES)) { // the page rounds, and its sums still hold
    const { amps, keeps, watts, degrees, warms } = one;
    const [a, w] = [amps.toFixed(3), watts.toFixed(2)].map(Number);
    const v = Number(one === l298 ? keeps.toFixed(2) : (a * WORST).toFixed(3));
    assert.equal((2 * a * v).toFixed(2), watts.toFixed(2));
    assert.equal((w * warms + ROOM).toFixed(0), degrees.toFixed(0));
  }
  close(lost(1).both + 4, 6.58);
});

test("ten invented chips keep the promise, and two of them switch off too early", () => {
  assert.equal(BAG.trips.length, 10);
  assert.equal(BAG.ohms.length, 10);
  assert.ok(Math.min(...BAG.trips) >= DRV.trip.min && Math.max(...BAG.ohms) <= WORST);
  assert.equal(BAG.trips.filter((one) => one < ASKED).length, 2);
});

test("Practice", () => {
  close(DRILL.volts - L298.loses[2].max, 7.1);
  close(DRILL.amps * L298.loses[2].max * L298.warms, 343);
  assert.deepEqual([7.1, 7, 4.9, 8.3, 8.8, 9.3, 3].map(judgeLeft), ["right", "right", "lost", "usual", "row", "one", "wrong"]);
  close(on(CURVES[85], COLD), 460, 2);
  assert.deepEqual([460, 0.46, 410, 360, 505, 600].map(judgeCurve), ["right", "ohms", "cool", "frost", "edge", "wrong"]);
  close(MOTOR.volts - 1 * USUAL, 5.64);
  close(MOTOR.volts - 1 * WORST, 5.4);
});

test("Build: five limits, and what is said to those from another row", () => {
  assert.deepEqual(Object.keys(LIMITS).map((name) => judgeLimit(name, LIMITS[name].value)), Array(5).fill("right"));
  close(LIMITS.one.value, 2.31);
  assert.equal(judgeLimit("one", 2.3), "right");
  for (const [name, { others }] of Object.entries(LIMITS)) for (const [number, kind] of Object.entries(others)) both((_, words) => {
    assert.equal(judgeLimit(name, Number(number)), kind);
    assert.ok(words.build[2].replies[kind], kind);
  });
  assert.equal(judgeLimit("breaks", 18), "wrong");
  assert.equal(judgeLimit("breaks", 18, true), "yours"); // another revision may have another number
  assert.equal(judgeLimit("breaks", 13.5, true), "works");
  assert.ok(MOTOR.volts / (MOTOR.ohms + 0.5) > 1.2, "with the driver's own resistance it is still too much");
});

test("Build: a part of one's own", () => {
  assert.equal(judgeOwn("works", 18, { breaks: 16 }), "swapped");
  assert.equal(judgeOwn("works", 12, { breaks: 16 }), "right");
  assert.equal(judgeOwn("volts", -3, {}), "minus");
  assert.deepEqual(compares({}), { supply: null, current: null, signal: null });
  assert.deepEqual(compares({ breaks: 16, works: 12, volts: 14, allDay: 1, amps: 2, one: 2, gives: 1.8 }), { supply: "grey", current: "grey", signal: "grey" });
  assert.deepEqual(compares({ breaks: 16, works: 12, volts: 17, allDay: 1, amps: 1, one: 2, gives: 3.3 }), { supply: "breaks", current: "works", signal: "works" });
  both((_, words) => assert.deepEqual(Object.keys(words.owns), ASKS));
});

test("the text says these numbers in both languages", () => both((all) => {
  for (const one of ["10.8 V", "11.8 V", "40.5 °C", "103.1", "360 mΩ", "3.1 V", "108", "12 − 4.9 = 7.1 V", "350 + 300 = 650 mΩ", "2 A × 4.9 V = 9.8 W", "343 °C", "0.7 × 3.3", "2.31"]) assert.ok(all.includes(one), one);
}));
