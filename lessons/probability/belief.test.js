// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BAG, BLOCKED, DOORS, EVEN, EXAMPLE, FLEET, HALL, LEAD, MOVES, POSTER, again, alarms, bagBelief, comesBack, drive, fits, judgeBean, judgeFleet, judgeHall, look, over, played, scattered, shared, times } from "./belief.js";
import { Games } from "./games.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const percent = (values) => values.map((one) => Math.round(one * 100));
const sum = (values) => values.reduce((all, one) => all + one, 0);
const robots = (says) => percent(times(EVEN, fits(says))); // of 100, who stays at each place

test("a belief is always 1 together", () => {
  for (const belief of [EVEN, ...drive(), ...MOVES, ...BLOCKED, again(5), ...BLOCKED.flatMap((one) => drive(one))]) close(sum(belief), 1, 1e-9);
});

test("one reading: strike out, then share out anew", () => {
  assert.deepEqual(robots("door"), [1, 8, 1, 8, 1, 1, 1, 8, 1, 1]);
  assert.deepEqual([sum(robots("door")), sum(robots("wall")), robots("wall")[1], robots("wall")[0]], [31, 69, 2, 9]);
  assert.deepEqual(percent(look(EVEN, "door")).slice(0, 2), [3, 26]);
  close(look(EVEN, "door")[1], 8 / 31, 1e-9);
  for (const often of [0.1, 0.5, 1]) assert.deepEqual(look(EVEN, "door", { door: often, wall: often }).map((one) => one.toFixed(9)), EVEN.map((one) => one.toFixed(9))); // worth nothing
});

test("driving blurs", () => {
  assert.deepEqual(MOVES.map((belief) => Math.round(100 * Math.max(...belief))), [100, 80, 66, 56]);
  assert.deepEqual(MOVES.map((belief) => belief.indexOf(Math.max(...belief)) + 1), [2, 4, 6, 8]);
  assert.deepEqual(percent(MOVES[1]).slice(2, 5), [10, 80, 10]);
});

test("three hills become one", () => {
  const steps = drive().map(percent);
  assert.deepEqual([steps[1][1], steps[1][3], steps[1][7]], [26, 26, 26]);
  assert.deepEqual([steps[3][3], Math.max(...steps[3].filter((_, n) => n !== 3))], [62, 11]);
  assert.deepEqual([steps[2][3], steps[2][5], steps[2][9]], [21, 21, 30]);
  assert.equal(steps[5][7], 89);
  for (const language of ["bn", "en"]) {
    const told = WORDS[language].names.steps;
    assert.equal(told.length, steps.length);
    for (const [n, value] of [[1, 26], [2, 21], [2, 30], [3, 62], [3, 11], [5, 89]]) assert.match(told[n], new RegExp(`\\b${value}%`));
  }
});

test("alarms, counted", () => {
  assert.deepEqual(alarms(1), { real: 1, wrong: 10, all: 11, percent: 9 });
  assert.deepEqual([alarms(10).percent, alarms(50).percent], [50, 83]);
  assert.deepEqual(alarms(FLEET.broken, FLEET), { real: 9, wrong: 99, all: 108, percent: 8 });
  const [real, wrong] = [10 * 0.99, 10 * 999 * 0.01]; // of ten factories, then a second test that is just as good
  close((real * 0.99) / (real * 0.99 + wrong * 0.01), 10 / 11, 0.005);
  for (let broken = 1; broken <= 50; broken++) close(alarms(broken).percent, (99 * broken) / (0.99 * broken + 0.01 * (1000 - broken)), 1.1); // whole robots change it by about 1% at most
  assert.equal(new Set(scattered(1000, 5)).size, 1000);
});

test("the same again is no news", () => {
  assert.deepEqual([1, 2].map((count) => Math.round(1000 * again(count)[POSTER - 1])), [32, 5]);
  assert.ok(again(5)[POSTER - 1] < 0.0001);
});

test("from 0 nothing comes back", () => {
  assert.deepEqual(comesBack(0).slice(1), [0, 0, 0, 0, 0]);
  assert.deepEqual(comesBack(0.01).map((one) => (100 * one).toFixed(1)), ["30.0", "0.5", "4.5", "31.8", "82.2", "97.9"]);
  const [stuck, open] = BLOCKED.map((belief) => percent(drive(belief).at(-1)));
  assert.deepEqual([stuck[9], stuck[7], open[7]], [63, 28, 57]);
  assert.equal(Math.max(...open), open[7]);
});

test("Practice and goals.md", () => {
  const stay = fits("door", HALL, HALL.doors, HALL.places).map((one) => Math.round(one * HALL.robots));
  assert.deepEqual([stay[2], stay[0], sum(stay)], [18, 4, 34]);
  assert.equal(Math.round(100 * shared(stay)[2]), 53);
  assert.deepEqual([53, 52.9, 0.53, 90, 18, 34, 20, 70].map(judgeHall), ["right", "right", "right", "sensor", "count", "left", "old", "wrong"]);
  assert.deepEqual([8, 8.3, 0.083, 9, 9.1, 90, 1, 50].map(judgeFleet), ["right", "right", "right", "count", "count", "finds", "old", "wrong"]);
  assert.deepEqual([70, 0.7, 35, 50, 7, 30].map(judgeBean), ["right", "right", "count", "old", "beans", "wrong"]);
  assert.deepEqual([45 / (45 + 3 * 15), Math.round((100 * 19) / (19 + 49)), 6 / (6 + 2)], [0.5, 28, 0.75]);
});

test("two bags", () => {
  close(bagBelief(1, 0), 0.7, 1e-9);
  close(bagBelief(0, 1), 0.3, 1e-9);
  assert.deepEqual([bagBelief(2, 0), bagBelief(4, 1)].map((one) => (100 * one).toFixed(1)), ["84.5", "92.7"]);
  assert.equal(LEAD, 3);
  assert.deepEqual([over([true, false, true]), over([true, true, true]), over([false, false, true, false, false])], [false, true, true]);
  const many = played(100000, 11);
  const share = (yes) => many.filter(yes).length / many.length;
  close(share((one) => one.right), 0.927);
  close(sum(many.map((one) => one.draws)) / many.length, 6.4, 0.05);
  close(share((one) => one.draws <= 5), 0.6);
  assert.equal(EXAMPLE.filter((one) => one.right).length, 93);
  const choose = (n, k) => (k ? (choose(n - 1, k - 1) * n) / k : 1);
  const sure = bagBelief(3, 0);
  const row = (games, least) => sum(Array.from({ length: games - least + 1 }, (_, n) => choose(games, least + n) * sure ** (least + n) * (1 - sure) ** (games - least - n)));
  assert.deepEqual([row(5, 4), row(10, 8)].map((one) => Math.round(100 * one)), [95, 97]);
});

test("the games of the learner", () => {
  const games = new Games();
  for (const dark of [true, false, true, true]) games.draw(dark);
  games.end(true); // not over yet
  assert.deepEqual([games.over, games.done.length, games.dark], [false, 0, 3]);
  games.undo();
  for (const dark of [true, true, true, false]) games.draw(dark); // the last one comes too late
  assert.deepEqual([games.over, games.draws.length], [true, 5]);
  games.end(true);
  assert.deepEqual([games.done, games.draws, games.right], [[{ draws: 5, right: true }], [], 1]);
  while (!games.full) {
    for (let n = 0; n < LEAD; n++) games.draw(false);
    games.end(false);
  }
  games.draw(true);
  assert.deepEqual([games.done.length, games.draws.length, games.right], [BAG.games, 0, 1]);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const all = JSON.stringify(WORDS[language]);
    const sums = [...all.matchAll(/(?<![\d.] [+÷×] )(?<![\d.])(\d+(?:\.\d+)?) ([+÷×]) (\d+(?:\.\d+)?) = (\d+(?:\.\d+)?)(%?)/g)];
    assert.ok(sums.length > 6, `${sums.length} in ${language}`);
    for (const [, a, sign, b, result, share] of sums) {
      const value = sign === "+" ? Number(a) + Number(b) : sign === "×" ? a * b : (share ? 100 : 1) * (a / b);
      close(value, Number(result), 0.5);
    }
  }
  assert.equal(DOORS.length * 8, 24);
  assert.equal(Math.round(100 * MOVES[2][5]), 64 + 1 + 1);
  const [, , driven] = drive();
  const stay = times(driven, fits("door")).map((one) => 100 * one);
  assert.deepEqual([100 * driven[3], stay[3], sum(stay) - stay[3]].map(Math.round), [21, 17, 10]);
  close((100 * 17) / 27, 62, 1);
  assert.equal(3 * 2 + 7 * 9, sum(robots("wall")));
  close((100 * 0.3) / 63.3, 0.5, 0.05);
  close((100 * 49) / (49 + 9), 84.5, 0.05);
  close(3 * 25.8 + 7 * 3.2, 99.8, 1e-9);
});
