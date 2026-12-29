// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { mean, spread } from "../mean-and-spread/spread.js";
import { HOLE } from "../screws-and-inserts/screws.js";
import { BEARING, COINS, EXAMPLE, JOBS, MAKERS, PAIRS, PLACE, RING, RINGS, ROBOTS, ROW, SHIFT, STRIPS, TEN, THREE, TWENTY, WEDGE, WIDE, air, beside, fit, goesIn, inZone, judgeRow, judgeThree, kept, off, place, printed, row, show, usual, wide, worst } from "./fits.js";
import { WORDS } from "./words.js";

const close = (a, b, away = 0.005) => assert.ok(Math.abs(a - b) <= away, `${a} is not ${b}`);

test("the 100 rings have the mean and the spread that were published, and none is 10.00", () => {
  close(mean(RINGS), RING.mean);
  close(mean(RINGS) - RING.drawn, -0.12);
  assert.ok(spread(RINGS) >= 0.03 && spread(RINGS) <= 0.04);
  assert.ok(Math.max(...RINGS) < RING.drawn);
  assert.deepEqual([0.02, 0.06, 0.12].map(kept), [53, 95, 100]);
  assert.deepEqual([0.02, 0.06, 0.12].map(printed), [189, 105, 100]);
});

test("zones: how much air there is, and which fit that makes", () => {
  assert.deepEqual(air(TEN.H7, TEN.g6), { least: 5, most: 29 });
  assert.deepEqual(air(TEN.H7, TEN.h6), { least: 0, most: 24 });
  assert.deepEqual(air(TEN.H7, TEN.p6), { least: -24, most: 0 });
  assert.deepEqual(air(BEARING.hole, BEARING.ring), { least: 0, most: 30 });
  assert.deepEqual(air(TWENTY.H7, TWENTY.k6), { least: -15, most: 19 });
  assert.deepEqual(air([0, 12], [-12, -4]), { least: 4, most: 24 }); // goals.md
  assert.deepEqual(["g6", "h6", "k6", "p6"].map((shaft) => fit(TEN.H7, TEN[shaft])), ["clearance", "clearance", "transition", "press"]);
  assert.equal(fit(TWENTY.H7, TWENTY.k6), "transition");
  assert.equal(WIDE, TEN.g6[1] - TEN.g6[0]);
  assert.deepEqual([SHIFT.from, SHIFT.to].map((from) => fit(TEN.H7, [from, from + WIDE])), ["clearance", "press"]);
  assert.deepEqual(Object.values(JOBS).map(({ words }) => words), ["10 H7/g6", "10 H7/h6", "10 H7/p6", "22 H7", "0.2 mm"]);
  const tight = (from) => PAIRS.filter(([one, other]) => inZone(TEN.H7, one) < inZone([from, from + WIDE], other)).length;
  assert.deepEqual([-20, 2, 15].map(tight), [0, 4, 10]);
});

test("the ways of making, in µm", () => {
  assert.deepEqual(MAKERS.printer, [2 * 100, 2 * 300]);
  assert.deepEqual(MAKERS.mill, [2 * 20, 2 * 100]);
  close(MAKERS.laser[0], (0.25 - 0.18) * 1000);
  assert.equal(MAKERS.h7[0], TEN.H7[1] - TEN.H7[0]);
});

test("a row: the worst case, what is usual, and an offset", () => {
  close(worst(ROW.count), 1);
  close(usual(ROW.count), 0.45);
  close(worst(4, 0.4), 1.6); // goals.md
  close(usual(4, 0.4), 0.8);
  close(ROW.count * ROW.offset, -0.6);
  const far = (robots, limit) => robots.filter((one) => Math.abs(one) > limit).length;
  assert.deepEqual([far(ROBOTS.centred, usual(ROW.count)), far(ROBOTS.centred, 0.9)], [0, 0]);
  close(mean(ROBOTS.centred), 0, 0.02);
  close(mean(ROBOTS.shifted), -0.6, 0.02);
  assert.ok(far(ROBOTS.shifted, usual(ROW.count)) > 190);
  close(off(5, "chain"), 1);
  assert.equal(off(5, "datum"), 0.2);
});

test("the hole goes round the screw inside the circle, not in the corner of the square", () => {
  assert.equal(PLACE.hole, HOLE);
  assert.equal(PLACE.zone, 0.4);
  close(beside(0.2, 0.2), 0.28);
  assert.deepEqual([goesIn(0.14, 0.14), goesIn(0.2, 0), goesIn(0.2, 0.2)], [true, true, false]);
});

test("the wedge says how long a strip is", () => {
  assert.deepEqual([0, 150, 240].map(wide), [25, 30, 33]);
  close(wide(1) - wide(0), 0.033, 0.001);
  close(wide(Math.round(place(COINS.pound))), COINS.pound);
  assert.ok(Object.values(COINS).every((size) => place(size) > 0 && place(size) < WEDGE.long));
});

test("the examples of Build look as the text says", () => {
  const [eye, stop] = [EXAMPLE.eye, EXAMPLE.stop].map((all) => all.map(wide));
  assert.deepEqual([eye.length, stop.length], [STRIPS.count, STRIPS.count]);
  assert.ok(spread(stop) < spread(eye) / 2);
  const own = row(eye);
  close(own.middle, 5 * mean(eye));
  close(own.aside, 2 * Math.sqrt(5) * spread(eye));
});

test("what somebody types gets its reply", () => {
  assert.equal(THREE.reduce((sum, one) => sum + one.long, 0), 77);
  assert.deepEqual([0.5, 0.33, 0.3, 1, 77, 0.2].map(judgeThree), ["right", "usual", "largest", "both", "long", "wrong"]);
  const sizes = EXAMPLE.eye.map(wide); // 151.7 ± 1.5
  assert.deepEqual([152, 15.2, 155, 149, 30].map((one) => judgeRow(one, sizes)), ["right", "right", "longer", "shorter", "wrong"]);
  const alike = [30, 30.05, 30, 29.95, 30, 30.05, 29.95, 30, 30, 30]; // so much alike that a ruler cannot show it
  assert.deepEqual([150, 150.5, 151].map((one) => judgeRow(one, alike)), ["calm", "calm", "longer"]);
  assert.deepEqual([show(-5), show(0.45), show(-0.0001)], ["−5", "0.45", "0"]);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const all = JSON.stringify(WORDS[language]).replaceAll("−", "-");
    const products = [...all.matchAll(/(?<![\d.}] [-+×÷] |√|[\d.])(\d+(?:\.\d+)?) ([×÷]) (\d+(?:\.\d+)?) = (\d+(?:\.\d+)?)/g)];
    const sums = [...all.matchAll(/(?<![\d.] [-+×÷] |[\d.])(-?\d+(?:\.\d+)?) ([-+]) (?:\((-?\d+(?:\.\d+)?)\)|(\d+(?:\.\d+)?)) = (\d+(?:\.\d+)?)/g)];
    const roots = [...all.matchAll(/√(\d+) × (\d+\.\d+) = (\d+\.\d+)/g)];
    assert.ok(products.length >= 4 && sums.length >= 4 && roots.length === 1, `${products.length}, ${sums.length} and ${roots.length} in ${language}`);
    for (const [, a, sign, b, result] of products) close(sign === "×" ? a * b : a / b, Number(result));
    for (const [, a, sign, b, c, result] of sums) close(Number(a) + (sign === "+" ? 1 : -1) * Number(b ?? c), Number(result));
    for (const [, count, limit, result] of roots) close(Math.sqrt(count) * limit, Number(result));
  }
});
