// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { AGAIN, CHIP, COUNTS, EXAMPLE, INSIDE, LEVEL, LIFT, LINE, LOADS, OUTSIDE, RANGES, ROBOT, SAG, SHAPES, TAPE, TRUTH, at, best, fan, judgeInside, judgeLength, judgeOutside, judgeSlope, judgeSpread, leftovers, mean, nearer, off, places, squares, stretched, trembles, usual, withWild } from "./line.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const line = ({ start, slope }) => [start, slope];

test("the best line through the five, step by step", () => {
  assert.deepEqual([LINE.x, LINE.y, LINE.product, LINE.square, LINE.slope, LINE.start], [4, 36, 100, 10, 10, -4]);
  assert.deepEqual(LINE.steps.map((one) => one.product), [46, 5, 0, 7, 42]);
  assert.deepEqual(LINE.steps.map((one) => one.square), [4, 1, 0, 1, 4]);
  assert.deepEqual(LINE.steps.map(({ right, up, square }) => (right ? square * (up / right) : 0)), [46, 5, 0, 7, 42]); // the slope of each dot, counted right × right times
  assert.deepEqual(leftovers(LINE, ROBOT), [-3, 5, 0, -3, 1]);
  assert.equal(squares(LINE, ROBOT), 44);
  assert.deepEqual([at(LINE, 3.5), at(LINE, 0), at(LINE, 12)], [31, -4, 116]);
  close(usual(LINE, ROBOT), 3.83);
});

test("no other line has a smaller sum", () => {
  const moved = (up, slope) => squares({ slope, start: LINE.y + up - slope * LINE.x }, ROBOT);
  assert.deepEqual([moved(0, 9), moved(0, 11), moved(2, 10), moved(3, 8)], [54, 54, 64, 129]);
  for (const off of [1, 2, 3]) assert.deepEqual([moved(0, 10 + off), moved(off, 10)], [44 + 10 * off * off, 44 + 5 * off * off]);
  for (const up of [-3, -0.1, 0, 0.1, 3]) for (const slope of [5, 9.9, 10, 10.1, 15]) if (up || slope !== 10) assert.ok(moved(up, slope) > 44);
  assert.deepEqual(leftovers(LEVEL, ROBOT), [-23, -5, 0, 7, 21]); // they add up to 0, and yet the line is bad
  assert.equal(squares(LEVEL, ROBOT), 1044);
});

test("the second drives lie nearer to the line than to the zigzag", () => {
  assert.deepEqual(AGAIN.map((one) => one[1]), [14, 23, 39, 53, 56]);
  const { line: near, zigzag } = off(ROBOT, AGAIN);
  close(near, 3.0);
  close(zigzag, 4.6);
  assert.equal(nearer(1000), 758);
  assert.ok(Math.abs(nearer(20000) / 20000 - 0.75) < 0.01); // about three of four, however many one tries
});

test("a wild dot sinks the line from the middle and turns it from the end", () => {
  assert.deepEqual(line(best(withWild("middle", -30))), [-10, 10]);
  assert.deepEqual(line(best(withWild("end", -30))), [14, 4]);
  const sticks = (which) => leftovers(best(withWild(which, -30)), withWild(which, -30));
  assert.deepEqual([sticks("middle"), sticks("end")], [[3, 11, -24, 3, 7], [-9, 5, 6, 9, -11]]); // at the end its stick is hardly the longest
});

test("the chip's leftovers make a bow", () => {
  assert.equal(CHIP.length, 35);
  assert.deepEqual([CHIP[0][0], CHIP.at(-1)[0]], [0.1, 1.8]);
  const rest = leftovers(best(CHIP), CHIP).map(Math.round);
  assert.deepEqual([rest[0], Math.min(...rest), rest.at(-1)], [25, -21, 14]);
  assert.ok(rest.slice(0, 7).every((one) => one > 0) && mean(rest.slice(8, 22)) < -5 && rest.slice(-8).every((one) => one > 0));
});

test("far apart beats many", () => {
  const all = Object.keys(RANGES).flatMap((range) => COUNTS.map((count) => trembles(places(count, range)).toFixed(1)));
  assert.deepEqual(all, ["1.4", "1.3", "0.8", "5.7", "5.1", "3.3"]);
  for (const range of Object.keys(RANGES)) for (const count of COUNTS) {
    const slopes = fan(count, range).map((one) => one.slope);
    const wide = Math.sqrt(mean(slopes.map((one) => (one - mean(slopes)) ** 2)));
    assert.ok(Math.abs(wide / trembles(places(count, range)) - 1) < 0.1); // the hundred tries of the picture agree with the rule
    close(mean(slopes), TRUTH.slope, trembles(places(count, range)) / 3);
  }
});

test("Practice", () => {
  assert.equal(LIFT.dot[1] - at(LIFT.line, LIFT.dot[0]), -3);
  assert.deepEqual([...line(best(SAG)), best(SAG).product, best(SAG).square], [2, 3, 30, 10]);
  for (const shape of SHAPES) assert.deepEqual(line(best(shape.map((y, x) => [x, y]))).map((one) => Math.round(one * 1000) || 0), [0, 0]); // what a best line leaves over
  close(best(TAPE).slope, 1, 0.01);
  assert.deepEqual([3, 30, 10, 2, 3.5, 0.33, 7].map(judgeSlope), ["right", "products", "squares", "start", "ends", "upside", "wrong"]);
});

test("the sums of goals.md", () => {
  assert.equal(24 - at({ start: 7, slope: 4 }, 5), -3);
  assert.deepEqual(line(best([[2, 5], [4, 12], [6, 15], [8, 24]])), [-1, 3]);
});

test("the example band follows its rule, but for a reading error of 1 mm", () => {
  LOADS.forEach((grams, n) => close(EXAMPLE.lengths[n], stretched(grams), 1.2));
  close(EXAMPLE.inside, stretched(INSIDE), 1.2);
  OUTSIDE.forEach((grams, n) => close(EXAMPLE.outside[n], stretched(grams), 1.2));
  const dots = LOADS.map((grams, n) => [grams, EXAMPLE.lengths[n]]);
  const own = best(dots);
  assert.deepEqual([own.x, own.y, own.product, own.square], [175, 124, 13450, 43750]);
  const rest = leftovers(own, dots);
  assert.ok(rest[0] > 3 && rest.at(-1) > 3 && rest[2] < -3 && rest[3] < -3); // a bow with plus at both ends
  assert.deepEqual([3.5, 12.25, 2.86, 7].map((mm) => judgeSpread(mm, own, dots)), ["right", "square", "all", "wrong"]);
  assert.ok(Math.abs(at(own, INSIDE) - EXAMPLE.inside) < usual(own, dots)); // inside it holds
  assert.ok(EXAMPLE.outside.every((mm, n) => mm - at(own, OUTSIDE[n]) > 2.5 * usual(own, dots))); // outside it does not
});

test("what somebody types while building", () => {
  const all = EXAMPLE.lengths;
  assert.deepEqual([judgeLength(89), judgeLength(8.9), judgeLength(0), judgeLength(80, [89]), judgeLength(300, [89, 101]), judgeLength(166, all.slice(0, 5))], ["next", "cm", "low", "down", "far", "right"]);
  assert.deepEqual([138, 120, 150, 13.8].map((mm) => judgeInside(mm, all)), ["right", "less", "more", "cm"]);
  assert.deepEqual([judgeOutside(253, all, []), judgeOutside(160, all, []), judgeOutside(80, all, [253]), judgeOutside(95, all, [253])], ["next", "full", "right", "bare"]);
});

test("the sums in the text are true", () => {
  for (const words of Object.values(WORDS)) {
    const said = JSON.stringify(words).replace(/<[^>]*>/g, "").replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/");
    const sums = [...said.matchAll(/(?<![\d.*/=)] ?)(-?\d[\d.]*(?: [-+*/] \d[\d.]*)+) = (-?[\d.]*\d)/g)];
    assert.ok(sums.length > 15);
    for (const [whole, sum, value] of sums) close(Function(`return ${sum}`)(), Number(value), 0.05 + 1e-9, whole);
  }
});
