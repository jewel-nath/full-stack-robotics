// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows and says, and the replies to what is typed.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ANSWERS, BELT, DISTANCE, EXAMPLE, FARE, FEWEST, LOOSE, MOST, PLATE, PRINTER, SENSOR, TIME, TRIED, judgeAll, judgeBelt, judgePacket, judgePlate, judgeSensor, packed, sends, short } from "./formula.js";
import { SCENES } from "./scales.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 1e-9) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const plain = (words) => JSON.stringify(words).replaceAll("\u00a0", " ");
/** Whether both languages say it, on that screen. */
const said = (part, n, ...all) => {
  for (const tongue of ["bn", "en"]) for (const one of all) assert.ok(plain(WORDS[tongue][part][n]).includes(one), `${tongue} ${part}-${n} does not say "${one}"`);
};

test("the robot in the corridor", () => {
  assert.deepEqual(TRIED.map((speed) => DISTANCE / speed), [6, 3, 2]);
  assert.equal(ANSWERS.a, 1.5);
  said("learn", 3, "1.5 m/s");
  said("learn", 4, "1.5 × 4 = 6", "24 × 4 = 96", "0.67 × 4 = 2.68", "24 × 3600 = 86400", "86 km");
  assert.equal(ANSWERS.b * 3600, 86400);
  said("learn", 5, "6 m", "4 s", "1.5");
  said("learn", 6, "1.5 × 4 = 6", "6 ÷ 4 = 1.5");
  assert.equal(ANSWERS.a * TIME, DISTANCE);
  assert.equal(ANSWERS.b * TIME, 96);
  assert.equal(short(TIME / DISTANCE), String(ANSWERS.c));
  assert.equal(short(ANSWERS.c * TIME), "2.68");
  near(ANSWERS.b * 3.6, 86, 0.5); // km/h
});

test("below the line: first times v, then divided by t", () => {
  assert.equal((6 / 2) * 2, 6);
  assert.equal(DISTANCE / ANSWERS.a, TIME);
  said("learn", 7, "4 = 6 ÷ v", "6 ÷ 2 = 3", "3 × 2", "4 × v");
  said("learn", 8, "4 × v = 6", "6 ÷ 4 = 1.5", "6 ÷ 1.5 = 4");
  assert.equal(short(10 / 3), "3.33");
  assert.equal(short(3.33 * 3), "9.99");
  said("learn", 4, "10 ÷ 3", "3.33 × 3 = 9.99");
});

test("whatever is done to both sides, they stay equal", () => {
  for (const change of [(n) => n / 2, (n) => n / 4, (n) => n * 4, (n) => n - 1]) near(change(DISTANCE), change(ANSWERS.a * TIME));
  for (const d of [2, 5, 12]) for (const t of [2, 3, 8]) near((d / t) * t, d);
});

test("the balance never lies: = stands below it only when both pans are equal", () => {
  const yes = [false, true];
  const pairs = (a, b) => a.flatMap((one) => b.map((other) => [one, other]));
  const states = {
    "learn-1": yes.map((off) => ({ off })),
    "learn-2": pairs([1, 3, 5, 6, 12], [1, 3, 5, 6, 12]).map(([left, right]) => ({ left, right })),
    "learn-3": [null, 0, 1, 2].map((guess) => ({ guess })),
    "learn-5": pairs([2, 3, 6, 11, 12], [2, 3, 4, 7, 8]).map(([d, t]) => ({ d, t })),
    "learn-6": pairs([2, 3, 6, 11, 12], [2, 3, 4, 7, 8]).flatMap(([d, t]) => yes.map((divide) => ({ d, t, divide }))),
    "learn-7": yes.map((times) => ({ times })),
    "learn-8": yes.map((divide) => ({ divide })),
    "learn-9": pairs(yes, yes).map(([minus, divide]) => ({ minus, divide })),
    "learn-10": [null, 0, 1, 2].map((guess) => ({ guess })),
    "practice-2": [...[null, 0, 1, 2].map((line) => ({ line })), { line: null, guess: 1 }],
  };
  assert.deepEqual(Object.keys(states).sort(), Object.keys(SCENES).sort());
  const weigh = (side) => side.reduce((sum, { worth }) => sum + worth, 0);
  for (const [key, all] of Object.entries(states)) for (const state of all) for (const seconds of [0, 9]) for (const tongue of ["bn", "en"]) {
    const { things: [left, right], lines } = SCENES[key](state, WORDS[tongue], seconds);
    const equal = Math.abs(weigh(left) - weigh(right)) < 1e-6;
    assert.equal(equal, (lines.at(-1).sign ?? "=") === "=", `${key} ${JSON.stringify(state)}: ${weigh(left)} and ${weigh(right)}`);
    assert.ok(lines.length <= 3 && left.length <= 16 && right.length <= 16);
  }
});

test("the courier, in both orders", () => {
  const { start, each, money } = FARE;
  assert.equal((money - start) / each, 5);
  assert.equal(start + each * 5, money);
  assert.deepEqual([money / each, start / each].map(short), ["8.33", "3.33"]);
  near(money / each - start / each, 5);
  near(8.33 - 3.33, 5);
  said("learn", 9, "100 = 40 + 12 × d", "40 + 12 × 5 = 100", "8.33 = 3.33 + d");
});

test("the plate and the belt", () => {
  assert.equal(PLATE.room / PLATE.wide, 30);
  said("practice", 0, "600 ÷ 20 = 30", "20 × 30 = 600", "20 × 12000 = 240000", "20 × 580 = 11600");
  assert.deepEqual([30, 12000, 0.033, 0.0333, 580, 10, 0, 45].map(judgePlate), ["right", "times", "upside", "upside", "minus", "low", "low", "high"]);
  assert.equal(BELT.distance / BELT.time, 0.4);
  said("practice", 1, "2 ÷ 0.4 = 5", "2 ÷ 10 = 0.2", "2 ÷ 2.5 = 0.8");
  assert.deepEqual([0.4, 10, 2.5, 0.1, 0, 1].map(judgeBelt), ["right", "times", "upside", "low", "low", "high"]);
});

test("the wrong line: 14 fits from line 2 on, and not into line 1", () => {
  const { warm, each, all, found } = PRINTER;
  assert.notEqual(warm + each * found, all);
  assert.equal(each * found, all + warm); // the slip: added on the left, taken away on the right
  assert.equal(warm + each * 10, all);
  said("practice", 2, "60 = 10 + 5 × n", "70 = 5 × n", "14 = n", "50 = 5 × n", "n = 10", "70 ÷ 5 = 14");
});

test("the sensor, with every slip that is expected", () => {
  near(sends(25), SENSOR.read); // the data sheet itself: 750 mV at 25 °C
  near(sends(0), 0.5);
  near(sends(-10), 0.4);
  said("build", 4, "0.4");
  assert.deepEqual([25, 74.5, 75, 125, 0.25, 0.0025, 2.5, 250, 10, 60].map(judgeSensor), ["right", "order", "kept", "added", "half", "times", "point", "point", "low", "high"]);
  said("practice", 3, "0.25 = 0.01 × T", "0.5 + 0.01 × 25 = 0.75", "0.75 − 0.5", "0.06 ÷ 0.02");
});

test("the coins", () => {
  assert.equal(packed(EXAMPLE), 4);
  for (let each = FEWEST; each <= MOST; each++) {
    const mine = { all: LOOSE + 2 * each };
    assert.equal(judgeAll(mine.all), "right");
    assert.equal(judgeAll(mine.all + 1), each === MOST ? "many" : "odd");
    assert.equal(judgePacket(each, mine), "right");
    assert.equal(judgePacket(2 * each, mine), "both");
  }
  assert.deepEqual([5, 12, 7.5].map(judgeAll), ["few", "many", "odd"]);
  assert.deepEqual([5.5, 6, 1].map((value) => judgePacket(value, EXAMPLE)), ["kept", "kept", "off"]);
  assert.equal(LOOSE + 2 * MOST, 11);
  said("build", 2, "11");
  assert.equal(22, 2 * (LOOSE + 2 * MOST));
  assert.equal(22 - 2 * MOST, 14); // what is left when 8 went into the bowl: the 3 loose ones, and enough for the other side
  assert.equal(14, LOOSE + (LOOSE + 2 * MOST));
  said("build", 0, "22", "14", "4 + 4 + 3 = 11");
});

test("a ruler on a pencil tells one coin more from none", () => {
  const [flat, arm, ruler, coin, paper] = [0.7 / Math.sqrt(3), 13, 25, 5.5, 1.25]; // cm and g: a pencil 7 mm across, the marks 2 and 28, a ruler, a 2 taka coin, a quarter of an A4 sheet
  for (const [coins, papers] of [[1, 0], [4, 1], [8, 2], [11, 2]]) {
    const pile = coins * coin + papers * paper;
    const forgiven = (flat / 2) * (2 * pile + ruler); // so much may the two sides differ, in g cm, and it still lies level
    assert.ok(coin * arm > 1.8 * forgiven, "one coin more tips it");
    assert.ok(0.2 * 2 * pile < forgiven, "piles that are both 2 mm off, each to the worse side, still lie level");
  }
});
