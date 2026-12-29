// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLOCK, EXAMPLE, FIVE, GROUPS, LOOSE, MEANS, NINE, READINGS, SCALE, SENSOR, SHEETS, TWENTY, WISH, byHand, calmer, cost, enough, inGroups, judgeByHand, judgeCount, judgeSpread, mean, median, spread, within } from "./spread.js";
import { Stops } from "./stops.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("mean, median and spread of a few", () => {
  assert.deepEqual([mean(FIVE), median(FIVE), spread(FIVE)], [520, 520, 10]);
  assert.equal(mean(FIVE.map((one) => Math.abs(one - 520))), 8);
  assert.deepEqual([mean(SCALE), spread(SCALE)], [100, 5]);
  assert.deepEqual([50, 38, 46, 42, 44].reduce((_, one, n, all) => [mean(all), median(all), spread(all)], 0), [44, 44, 4]); // goals.md
  assert.deepEqual([mean([...NINE, 1520]), median([...NINE, 1520]), mean(NINE)], [620, 520, 520]);
  close(Math.sqrt(20 / 19) - 1, 0.026, 0.001); // n or n − 1: less than 3%
});

test("the 100 readings are those of which the text speaks", () => {
  assert.deepEqual(READINGS.slice(0, 4), [524, 521, 523, 539]);
  assert.deepEqual([Math.round(mean(READINGS)), Math.round(spread(READINGS)), median(READINGS)], [520, 10, 520]);
  assert.deepEqual([1, 2, 3].map((times) => within(READINGS, times)), [68, 95, 100]);
  assert.equal(READINGS.filter((one) => one >= 518 && one <= 522).length, 21);
  const outside = (share, limit) => READINGS.filter((one) => Math.abs(one - 520) * share > limit).length;
  assert.deepEqual([outside(1, 10), outside(0.5, 10), outside(1 / 3, 10)], [30, 5, 0]);
  assert.deepEqual([outside(0.5, SHEETS.limit), outside(1, SHEETS.limit)], [0, 14]);
  assert.ok(!LOOSE.some((one) => one > 516 && one < 527)); // two tops and nothing between them
  assert.ok(within(LOOSE, 1) < 60 && within(LOOSE, 2) === 100);
});

test("a mean of n trembles √n times less", () => {
  assert.deepEqual(GROUPS.map((size) => calmer(SENSOR.spread, size)), [10, 5, 2.5, 1]);
  for (const size of GROUPS) close(spread(MEANS[size]), calmer(SENSOR.spread, size), 0.1);
  assert.deepEqual([5, 2.5, 1].map((wanted) => enough(SENSOR.spread, wanted)), [4, 16, 100]);
  assert.equal(enough(WISH.spread, WISH.wanted), 16);
  assert.equal(enough(18, 3), 36); // goals.md
  assert.deepEqual([4, 16, 100].map((count) => cost(count).way.toFixed(2)), ["0.07", "0.26", "1.65"]);
});

test("four coins: the mean of four is half as far off", () => {
  const ways = Array.from({ length: 16 }, (_, n) => mean([1, 2, 4, 8].map((bit) => (n & bit ? 10 : -10))));
  assert.deepEqual([10, 5, 0].map((off) => ways.filter((one) => Math.abs(one) === off).length), [2, 8, 6]);
  assert.equal(spread(ways), 5);
});

test("the twenty readings of Practice", () => {
  const good = TWENTY.filter((one) => one !== 1010);
  assert.equal(good.length, 19);
  assert.deepEqual([mean(TWENTY), spread(TWENTY), mean(good), spread(good)].map(Math.round), [810, 46, 800, 6]);
  close(spread(good) / Math.sqrt(19), 1.4, 0.07);
  assert.ok(spread(TWENTY) / spread(good) > 7.5 && spread(TWENTY) / spread(good) < 8);
  assert.ok(within(good, 2) >= 18);
});

test("what somebody types gets its reply", () => {
  assert.deepEqual([5, 25, 100, 4, 14, 7, 8].map(judgeSpread), ["right", "square", "sum", "plain", "far", "far", "wrong"]);
  assert.deepEqual([16, 4, 17, 100, 9].map(judgeCount), ["right", "root", "more", "more", "wrong"]);
  const { spread: own, middle, square } = byHand(EXAMPLE);
  assert.deepEqual([own, own / 100, middle, square, 1].map((one) => judgeByHand(one, EXAMPLE)), ["right", "right", "mean", "square", "wrong"]);
});

test("the example of Build looks as usual", () => {
  const all = EXAMPLE.slice(0, CLOCK.all);
  assert.equal(inGroups(all).length, 10);
  const ratio = spread(inGroups(all)) / spread(all);
  assert.ok(ratio > 0.45 && ratio < 0.6);
  const last = mean(EXAMPLE.slice(CLOCK.all)) - (mean(all) - CLOCK.goal);
  assert.ok(Math.abs(last - CLOCK.goal) < spread(all));
});

test("the stop watch", () => {
  const stops = new Stops(3);
  for (const now of [10, 10.2, 15.1, 15.3, 16, 21.5]) stops.press(now); // started, touched twice, stopped, touched twice, started, stopped
  assert.deepEqual(stops.kept, [510, 550]);
  stops.press(30);
  assert.equal(stops.since, 30);
  stops.press(35);
  stops.press(40); // all three are in
  assert.deepEqual([stops.times.length, stops.since], [3, null]);
  stops.times[1].out = true;
  assert.deepEqual(stops.kept, [510, 500]);
  stops.forget(1);
  assert.equal(stops.times.length, 1);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const all = JSON.stringify(WORDS[language]);
    const sums = [...all.matchAll(/(?<![\d.] [×÷] )(\d+(?:\.\d+)?) ([×÷]) (\d+(?:\.\d+)?)(?: m\/s)? = (\d+(?:\.\d+)?)/g)];
    const roots = [...all.matchAll(/(?<!÷ )√(\d+) = (\d+)/g)];
    assert.ok(sums.length > 3 && roots.length > 2, `${sums.length} and ${roots.length} in ${language}`);
    for (const [, square, root] of roots) assert.equal(root ** 2, Number(square));
    for (const [, a, sign, b, result] of sums) close(sign === "×" ? a * b : a / b, Number(result));
  }
});
