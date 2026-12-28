// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOUBLE, EYE, HAND, KINDS, LETTER, PAPER, PLACED, POINT, QUARTER, ROBOT, SAME, SEEN, SLANT, SPOTTED, WIDE, after, applied, back, judgePlace, judgeRow, judgeTip, rows, show, turning } from "./grid.js";
import { toRoom } from "../places-and-frames/places.js";

const say = (all, digits = 2) => all.map((one) => show(one, digits));

test("the columns say where one step goes", () => {
  for (const one of [SAME, WIDE, DOUBLE, QUARTER, SLANT, ...Object.values(KINDS)]) assert.deepEqual([applied(one, [1, 0]), applied(one, [0, 1])], one);
  assert.deepEqual(applied(SLANT, POINT), [1, 2]);
});

test("turning by 90° is 0 −1 / 1 0, and by 30° the numbers of the lesson before", () => {
  assert.deepEqual(rows(turning(90)), rows(QUARTER));
  assert.deepEqual(rows(turning(30)), [["0.87", "−0.5"], ["0.5", "0.87"]]);
});

test("the order counts", () => {
  assert.deepEqual(rows(after(QUARTER, WIDE)), [["0", "−1"], ["2", "0"]]); // first wide, then turned
  assert.deepEqual(rows(after(WIDE, QUARTER)), [["0", "−2"], ["1", "0"]]);
  for (const point of [[1, 0], [2, 3]]) assert.deepEqual(applied(after(QUARTER, WIDE), point), applied(QUARTER, applied(WIDE, point)));
});

test("four numbers never move the zero", () => assert.deepEqual(applied(SLANT, [0, 0]).map(Math.abs), [0, 0]));

test("camera, robot and room in one matrix, as in the lesson before", () => {
  const whole = after(PLACED, EYE);
  assert.deepEqual(rows(whole), [["0.87", "−0.5", "1.43"], ["0.5", "0.87", "1.25"], ["0", "0", "1"]]);
  assert.deepEqual(say(applied(whole, SPOTTED)), ["2.48", "2.43"]);
  assert.deepEqual(say(applied(PLACED, [2, 0.5])), say(toRoom({ x: 1, y: 1, looks: 30 }, [2, 0.5])));
});

test("and back again", () => {
  const undone = after(back(PLACED), PLACED);
  assert.deepEqual(rows(undone), [["1", "0", "0"], ["0", "1", "0"], ["0", "0", "1"]]);
  assert.deepEqual(rows(back([...turning(90), [3, 1]])), [["0", "1", "−1"], ["−1", "0", "3"], ["0", "0", "1"]]);
});

test("the axes of the hand are one long and at right angles", () => {
  const dot = (a, b) => a.reduce((sum, one, n) => sum + one * b[n], 0);
  const [x, y, z] = HAND;
  assert.deepEqual([dot(x, x), dot(y, y), dot(z, z), Math.abs(dot(x, y)), Math.abs(dot(y, z)), Math.abs(dot(x, z))], [1, 1, 1, 0, 0, 0]);
  assert.deepEqual([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]].map((one) => one || 0), z); // right-handed
});

test("the F of Build", () => {
  assert.deepEqual(LETTER.map((one) => say(applied(PAPER, one), 1)), [["0", "0"], ["−3", "4"], ["−0.6", "5.8"], ["−1.5", "2"], ["0.1", "3.2"]]);
  assert.equal(show((Math.atan2(0.6, 0.8) * 180) / Math.PI, 0), "37");
});

test("what the replies say", () => {
  assert.equal(applied([[3, 0], [1, 2]], [2, 1])[0], 7);
  assert.deepEqual([7, 2, 6, 5, 9].map(judgeRow), ["right", "second", "half", "crossed", "wrong"]);
  assert.equal(show(applied(ROBOT, SEEN)[0]), "2");
  assert.deepEqual([2, -1, 3, 4, 9].map(judgePlace), ["right", "still", "other", "sign", "wrong"]);
  assert.deepEqual([-0.6, 0.6, 5.8, 5.4, 9].map(judgeTip), ["right", "minus", "other", "sign", "wrong"]);
});
