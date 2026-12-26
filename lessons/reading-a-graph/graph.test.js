// The numbers of this lesson, and those that stand in its text. Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";

import { BATTERIES, BOTTLE, CELL, DOTS, EXAMPLE, HUMP, LEAST, MARKS, NEAR, NEXT, PALE, RISES, SHEET, SHOWN, STEEP, TIMES, TOP_SPEED, TRIP, area, at, filling, judgeForecast, judgeMark, judgeSpeed, judgeWay, off, ruler, short, slope, until, wideAt } from "./graph.js";
import { COMMON } from "../player/words.js";
import { WORDS } from "./words.js";

const near = (value, goal, within = 1e-9) => assert.ok(Math.abs(value - goal) <= within, `${value}, and not ${goal}`);
const both = (part, n) => ["bn", "en"].map((tongue) => JSON.stringify(WORDS[tongue][part][n]));
const says = (part, n, ...numbers) => both(part, n).forEach((text) => numbers.forEach((one) => assert.ok(text.includes(one), `${part} ${n + 1} does not say ${one}`)));

test("no word of a picture takes the name of a word of the page", () => { // such as next: then the button to go on says it
  for (const tongue of ["bn", "en"]) assert.deepEqual(Object.keys(WORDS[tongue]).filter((name) => name in COMMON[tongue]), []);
});

test("the trip: where it is, when, and how fast", () => {
  near(at(TRIP, 3), 1.5);
  near(at(TRIP, 2), 1);
  near(at(TRIP, 8), 1); // twice at 1 m
  near(at(TRIP, 4), 2);
  near(at(TRIP, 7), 2);
  near(slope(TRIP[0], TRIP[1]), 0.5);
  near(slope(TRIP[1], TRIP[2]), 0);
  near(slope(TRIP[2], TRIP[3]), -1);
  says("learn", 3, "1.5 m", "2 s", "8 s", "4 s", "7 s");
  says("learn", 5, "0.5 m/s", "−1 m/s", "0.2 m/s", "9 − 7 = 2");
  near(2 / 9, 0.2, 0.03);
});

test("a line before its beginning, after its end, and as far as the pencil has come", () => {
  near(at(TRIP, -1), 0);
  near(at(TRIP, 20), 0);
  assert.deepEqual(until(TRIP, 5), [[0, 0], [4, 2], [5, 2]]);
  assert.deepEqual(until(TRIP, 99), TRIP);
});

test("one line, two stories: 2 m away and back, or 8 m along", () => {
  near(at(HUMP, 6), 0);
  near(area(HUMP), 8);
  near(area(HUMP, 2), 2); // while it speeds up
  near(area(HUMP, 4) - area(HUMP, 2), 4);
  near(area(HUMP) - area(HUMP, 4), 2);
  says("learn", 6, "2 m");
  says("learn", 8, "2 + 4 + 2 = 8", "8 m");
});

test("three ways of 4 s", () => {
  assert.deepEqual([1, 2, 3].map((far) => short(far / TIMES)), ["0.25", "0.5", "0.75"]);
  says("learn", 4, `÷ ${TIMES} s`);
});

test("two pencils: the way is what lies below the speed", () => {
  near(SHOWN.reduce((all, [speed, seconds]) => all + speed * seconds, 0), 5);
  assert.ok(SHOWN.reduce((all, [, seconds]) => all + seconds, 0) <= SHEET);
  near(SHOWN[2][0] / SHOWN[0][0], 2); // twice as steep, twice as high
  says("learn", 7, "0.5");
});

test("a hand can follow the pale line", () => {
  PALE.slice(1).forEach((one, n) => assert.ok(Math.abs(slope(PALE[n], one)) < TOP_SPEED / 2));
  near(PALE.at(-1)[0], SHEET);
  const late = (seconds) => Array.from({ length: 1000 }, (_, n) => [n / 100, at(PALE, Math.max(0, n / 100 - seconds))]);
  near(off(late(0), PALE), 0);
  assert.ok(off(late(0.3), PALE) > 5 && off(late(0.6), PALE) < 25, "10 or 20 cm is not usual");
});

test("the battery and the ruler on its first four dots", () => {
  assert.deepEqual(DOTS, [[1, 3.88], [2, 3.7], [3, 3.55], [4, 3.42]]);
  const line = ruler(DOTS);
  near(line.slope, -0.153, 1e-6);
  near(line.at(2.5), 3.64, 0.005);
  near(at(CELL, 2.5), 3.62);
  near(line.at(5), 3.25, 0.006);
  near(at(CELL, 5), 3.04);
  near(1 + (LEAST - line.at(1)) / line.slope, 6.7, 0.05); // hours down to 3 V, by the ruler
  assert.ok(at(CELL, 5.05) < LEAST, "the cell goes on longer than 5 hours");
  near(at(CELL, 0) - at(CELL, 4), 0.71, 1e-6);
  near((at(CELL, 0) - at(CELL, 4)) / 4, 0.18, 0.005); // V in each hour, on both scales
  CELL.slice(1).forEach(([, volts], n) => assert.ok(volts < CELL[n][1], "it only falls"));
  says("learn", 9, "4.13 V", "3.42 V", "0.18 V", "3.4");
  says("learn", 10, "3.64 V", "3.62 V");
  says("learn", 11, "3.25 V", "3 V", "6.7", "0.2 V");
  near(line.at(4.5), at(CELL, 4.5), 0.03); // half an hour beyond the last dot it is almost right
  near(line.at(5) - at(CELL, 5), 0.2, 0.02); // after an hour it is so far off
});

test("how fast in the steep part", () => {
  near(slope(STEEP[1], STEEP[2]), 1.5);
  assert.equal(judgeSpeed(1.5), "right");
  for (const [value, name] of [[1, "clock"], [2.5, "height"], [0.6, "late"], [0.67, "upside"], [3, "metres"], [5, "metres"], [0.3, "low"], [1.2, "low"], [2, "high"], [0, "low"]]) assert.equal(judgeSpeed(value), name, String(value));
  says("practice", 1, "1.5 m/s", "5 − 2 = 3", "5 − 3 = 2");
});

test("how far below a slanted line of the speed", () => {
  near(area(RISES), 10.5);
  assert.equal(judgeWay(10.5), "right");
  for (const [value, name] of [[15, "all"], [9, "whole"], [12, "double"], [4.5, "part"], [6, "part"], [3, "height"], [1, "slope"], [8, "low"], [20, "high"], [0, "low"]]) assert.equal(judgeWay(value), name, String(value));
  says("practice", 2, "4.5", "10.5 m", "3 × 5");
});

test("two batteries: the calm line falls three times as fast", () => {
  const [first, second] = BATTERIES.map(({ line }) => slope(...line));
  near(first * 4, -0.2);
  near(second * 4, -0.6);
  near(second / first, 3);
  BATTERIES.forEach(({ line, from, to, marks }) => {
    [...marks, ...line.map((one) => one[1])].forEach((volts) => assert.ok(volts >= from && volts <= to));
    assert.ok(line[0][1] <= at(CELL, 0) && line[1][1] >= at(CELL, 4), "no cell of this kind does that in 4 hours");
  });
  says("practice", 3, "4.1", "3.9", "3.5", "0.6", "0.2");
});

test("the numbers that the test reader is asked for stand nowhere in the lesson", () => {
  const all = JSON.stringify([WORDS, TRIP, HUMP, STEEP, RISES]);
  for (const one of ["6 m in 4", "15 s", "4 m/s", "17, 22"]) assert.ok(!all.includes(one), one);
});

test("the water climbs evenly in the straight part and fast in the neck", () => {
  const line = filling();
  near(at(line, 10) - at(line, 0), 2, 1e-6);
  near(at(line, NEXT), 14, 1e-6); // still in the straight part
  assert.ok(at(line, NEXT) < BOTTLE.straight - 2);
  const time = line.find(([, high]) => high >= BOTTLE.straight)[0];
  assert.ok(at(line, time + 20) - at(line, time + 10) > 3, "in the neck it is no faster");
  assert.equal(wideAt(0), BOTTLE.wide);
  assert.equal(wideAt(25), BOTTLE.neck);
});

test("the lines on the tape, one after the other", () => {
  const typed = [];
  for (const one of EXAMPLE) {
    assert.equal(judgeMark(one, typed), typed.length === MARKS.length - 1 ? "right" : "next");
    typed.push(one);
  }
  assert.equal(judgeMark(0, []), "low");
  assert.equal(judgeMark(38, []), "long"); // 38 mm
  assert.equal(judgeMark(3.5, [4]), "down");
  assert.equal(judgeMark(61, [4]), "long");
  assert.equal(judgeMark(16, [4, 6]), "far");
  for (const rise of [1.1, 2.8]) [1, 2, 3, 4].forEach((n) => assert.notEqual(judgeMark(3 + n * rise, Array.from({ length: n }, (_, k) => 3 + k * rise)), "far")); // the thinnest stream that the lesson allows, and the thickest
});

test("what the graph foretells", () => {
  const goal = ruler(EXAMPLE.map((high, n) => [MARKS[n], high])).at(NEXT);
  near(goal, 14, 0.15);
  assert.equal(judgeForecast(14, EXAMPLE), "right");
  assert.equal(judgeForecast(goal + NEAR - 0.01, EXAMPLE), "right");
  assert.equal(judgeForecast(12, EXAMPLE), "last");
  assert.equal(judgeForecast(13, EXAMPLE), "low");
  assert.equal(judgeForecast(16, EXAMPLE), "high");
  assert.equal(judgeForecast(14, [4]), "alone");
  for (const tongue of ["bn", "en"]) for (const [n, names] of [[4, ["right", "next", "down", "far", "long", "low", "empty"]], [5, ["right", "last", "low", "high", "alone", "empty"]]]) for (const one of names) assert.ok(WORDS[tongue].build[n].replies[one], `${tongue} build ${n + 1} has no reply for ${one}`);
});
