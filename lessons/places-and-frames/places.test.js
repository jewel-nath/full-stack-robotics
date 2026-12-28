// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ASKED, BALL, CAMERA, CARRIER, CHARGER, COMING, LONG, P1, P2, PAPER, QUARTER, SEEN, SPOTTED, TURNER, goTo, judgePaper, judgeQuarter, judgeSlanted, judgeTurn, misses, shorter, show, toRobot, toRoom } from "./places.js";

const say = (place, digits = 1) => place.map((one) => show(one, digits));

test("one ball, two pairs of numbers", () => {
  assert.deepEqual(say(toRobot({ ...TURNER, looks: 0 }, BALL)), ["2", "1.5"]);
  assert.deepEqual(say(toRobot({ ...TURNER, looks: 90 }, BALL)), ["1.5", "−2"]);
});

test("there and back is the same place", () => {
  for (const looks of [0, 30, 90, 135, 200, 345]) {
    const robot = { x: 1.2, y: -0.7, looks };
    assert.deepEqual(say(toRobot(robot, toRoom(robot, [2, -1])), 6), ["2", "−1"]);
  }
});

test("without a turn one adds, after a quarter turn one does not", () => {
  assert.deepEqual(say(toRoom({ x: 1, y: 0.5, looks: 0 }, SEEN)), ["3", "1.5"]);
  assert.deepEqual(say(toRoom(QUARTER, SEEN)), ["1", "3"]);
});

test("to the charger: 34°, 3.6 m", () => {
  const { lies, turn, far } = goTo({ ...COMING, looks: 60 }, CHARGER);
  assert.deepEqual([show(lies, 0), show(turn, 0), show(far)], ["34", "−26", "3.6"]);
});

test("the shorter way round", () => {
  assert.equal(LONG.to - LONG.from, -340);
  assert.deepEqual([shorter(LONG.to - LONG.from), shorter(ASKED.to - ASKED.from), shorter(180 - 1), shorter(-190)], [20, 20, 179, 170]);
});

test("camera, robot, room", () => {
  const forRobot = [SPOTTED[0] + CAMERA, SPOTTED[1]];
  assert.deepEqual(forRobot, [2, 0.5]);
  assert.deepEqual(say(toRoom(CARRIER, forRobot), 2), ["2.48", "2.43"]);
});

test("5° wrong at 4 m is 35 cm", () => assert.equal(show(misses(4, 5) * 100, 0), "35"));

test("the sums of Practice and Build", () => {
  assert.deepEqual(say(toRoom(P1, P1.seen)), ["2.5", "3"]);
  assert.deepEqual(say(toRoom(P2, P2.seen), 2), ["2.73", "2"]);
  assert.deepEqual(say(toRoom(PAPER, PAPER.ball)), ["13.2", "14.5"]);
  const { lies, turn, far } = goTo(PAPER, PAPER.charger);
  assert.deepEqual([show(lies, 0), show(turn, 0), show(far)], ["−34", "−64", "7.2"]);
  assert.deepEqual(say([18.7 - 10, 13 - 8].map((one) => one / Math.hypot(8.7, 5)), 2), ["0.87", "0.5"]); // the second dot of the paper lies at 30°
});

test("what the replies say", () => {
  assert.deepEqual([2.5, 5, 3.5, 3, 7].map(judgeQuarter), ["right", "added", "sign", "other", "wrong"]);
  assert.deepEqual([2, 2.73, 1, 3, 9].map(judgeSlanted), ["right", "cosine", "start", "added", "wrong"]);
  assert.deepEqual([20, -340, -20, 360, 5].map(judgeTurn), ["right", "long", "sign", "sum", "wrong"]);
  assert.deepEqual([13.2, 14.5, 16, 132, 9].map(judgePaper), ["right", "other", "added", "millimetres", "off"]);
});
