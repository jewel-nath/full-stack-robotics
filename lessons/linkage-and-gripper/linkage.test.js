// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BARS, CARD, FINGER, HANGS, KNEE, LONG_CRANK, OTHER, SCISSORS, SERVO, TREADLE, TRY, beside, chain, cuts, dead, degrees, far, grips, judgeFinger, judgeHalf, judgeWays, knee, lifts, longer, rule, show, shows, stallNewton, stop, swings, tilts, treadle, ways } from "./linkage.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const round = Array.from({ length: 360 }, (_, n) => (n * Math.PI) / 180);
const goes = (bars) => round.filter((angle) => chain(bars, angle)).length / 360;

test("the count: 3 for each part, 2 less for each pin", () => {
  assert.deepEqual([[1, 0], [1, 1], [2, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]].map((one) => ways(...one)), [3, 1, 2, 0, 1, 2, 3, 1]);
});

test("bars keep their length wherever the crank stands", () => {
  for (const [bars, place] of [[BARS, {}], [{ ...BARS, crank: LONG_CRANK }, {}], [TRY, {}], [CARD, {}], [TREADLE.bars, TREADLE]]) for (const angle of round) {
    const now = chain(bars, angle, place);
    if (!now) continue;
    [[now.from, now.a, bars.crank], [now.a, now.b, bars.between], [now.b, now.to, bars.rocker], [now.from, now.to, bars.floor]].forEach(([p, q, long]) => close(far(p, q), long, 1e-9));
  }
});

test("the linkage of Practice 1 closes all the way round", () => {
  for (const angle of round) {
    const [o, a, b, d, top, over, end] = longer(angle);
    [[o, a, 3], [a, b, 9], [d, top, 7 * 1.4], [top, over, 11], [over, end, 9]].forEach(([p, q, long]) => close(far(p, q), long, 1e-9));
    close(far(d, b) + far(b, top), far(d, top), 1e-9); // one straight strip
  }
});

test("the rule says which crank goes right round", () => {
  for (const [bars, says, does] of [[{ ...BARS, crank: 3 }, true, 1], [BARS, true, 1], [{ ...BARS, crank: LONG_CRANK }, false], [TRY, true, 1], [{ crank: 3, between: 9, rocker: 6, floor: 8 }, true, 1], [{ ...CARD, floor: CARD.floor }, true, 1]]) {
    const { crank, between, rocker, floor } = bars;
    assert.equal(rule({ crank, between, rocker, floor }).round, says);
    assert.equal(goes(bars) === (does ?? 2), says);
  }
  const { crank, between, rocker, near } = CARD;
  const nearer = { crank, between, rocker, floor: near };
  assert.deepEqual([rule(nearer), goes(nearer) < 1], [{ ends: 16, others: 15, round: false }, true]);
  const { ends, others } = rule({ ...BARS, crank: LONG_CRANK });
  assert.deepEqual([ends, others], [19, 18]);
});

test("how far the rocker swings, and where the long crank stops", () => {
  assert.deepEqual([3, 5].map((crank) => show(degrees(swings({ ...BARS, crank }).reduce((from, to) => to - from)), 0)), ["54", "97"]);
  const long = { ...BARS, crank: LONG_CRANK };
  const { a, b, to } = chain(long, stop(long) + 1e-7);
  close(far(a, to), long.between - long.rocker, 1e-3); // folded together: 12 − 8
  close(far(b, a) - far(b, to), far(a, to), 1e-3);
  assert.equal(chain(long, stop(long) - 0.01), null);
});

test("two equal arms keep the finger upright, others do not", () => {
  for (const lean of [0, 10, 30, 55]) close(tilts(lean, FINGER.arm).tilt, 0, 1e-9);
  assert.ok(Math.abs(tilts(50, FINGER.short).tilt) > 10);
});

test("what is won in force is lost in way", () => {
  assert.deepEqual([8, 4, 2].map((at) => Object.values(cuts(at))), [[10, 4], [20, 2], [40, 1]]);
  for (const at of [2, 4, 8]) close(cuts(at).newtons * cuts(at).way, SCISSORS.push * SCISSORS.way, 1e-9);
  assert.deepEqual([45, 10, 5].map((lean) => show(knee(lean).newtons, 0)), ["5", "28", "57"]);
  for (const lean of [5, 10, 45]) {
    close(knee(lean).newtons * knee(lean).way, KNEE, 1e-9);
    const [at, step] = [(lean * Math.PI) / 180, 1e-6]; // the same from the places of the bars, a very small step further
    close((2 * (Math.cos(at) - Math.cos(at + step))) / (Math.sin(at + step) - Math.sin(at)), knee(lean).way, 1e-4);
  }
});

test("the gripper: force against way, and the servo's torque", () => {
  assert.deepEqual([5, 20, 35].map((open) => show(grips(open).newtons)), ["1.5", "1.7", "3.1"]);
  assert.deepEqual([5, 20, 35].map((open) => Object.values(lifts(open))), [[1.8, 0.9, 90], [2, 1, 100], [3.7, 1.85, 190]]);
  close(grips(35).lean, 61, 0.1);
  for (const open of [5, 20, 35]) { // the work of the servo is the work of the finger
    const [lean, step] = [(grips(open).lean * Math.PI) / 180, 1e-6];
    close(grips(open).newtons * FINGER.arm * (Math.sin(lean + step) - Math.sin(lean)), SERVO * step, 1e-9);
  }
  close(stallNewton / 3, SERVO, 1.5);
  close(OTHER.torque / OTHER.arm, 4);
});

test("at the dead point the rod pushes straight at the axis", () => {
  close(beside(treadle(dead())), 0, 1e-6);
  const all = round.map((angle) => beside(treadle(angle)));
  assert.ok(Math.max(...all) > 2.9 && Math.max(...all) <= 3 + 1e-9);
  assert.equal(all.length, 360);
});

/** Solves as many equations as there are unknowns. Each row holds the factors and then the result. */
function solve(rows) {
  const n = rows.length;
  for (let i = 0; i < n; i++) {
    const best = rows.slice(i).reduce((most, row, k) => (Math.abs(row[i]) > Math.abs(rows[most][i]) ? i + k : most), i);
    [rows[i], rows[best]] = [rows[best], rows[i]];
    for (let k = 0; k < n; k++) if (k !== i) {
      const times = rows[k][i] / rows[i][i];
      for (let j = i; j <= n; j++) rows[k][j] -= times * rows[i][j];
    }
  }
  return rows.map((row, i) => row[n] / row[i]);
}
/**
 * What the scale of Build bears, from the forces in all four pins. Two arms of 12 cm go from the box to the finger and lean by `lean` degrees above the level.
 * `where` is "arm", the middle of the lower one, or how far out on the finger the bag hangs. `rubs` is how much of its load the plate holds the foot back with, sideways.
 */
function pinned(thing, where, lean = 0, rubs = 0) {
  const [x, y] = [12 * Math.cos((lean * Math.PI) / 180), 12 * Math.sin((lean * Math.PI) / 180)];
  const { apart, foot } = HANGS;
  const [onArm, out] = where === "arm" ? [thing, 0] : [0, where];
  const onFinger = thing - onArm;
  // unknown: how the box pushes the lower arm (0, 1) and the upper one (2, 3), how the arms push the finger (4, 5 and 6, 7), and the scale (8)
  const row = (parts, result) => Array.from({ length: 10 }, (_, n) => (n === 9 ? result : parts[n] ?? 0));
  return solve([
    row({ 0: 1, 4: -1 }, 0), row({ 1: 1, 5: -1 }, onArm), row({ 4: y, 5: -x }, (onArm * x) / 2), // the lower arm: to the side, up, and round its pin in the box
    row({ 2: 1, 6: -1 }, 0), row({ 3: 1, 7: -1 }, 0), row({ 6: y, 7: -x }, 0), // the upper arm
    row({ 4: 1, 6: 1, 8: rubs }, 0), row({ 5: 1, 7: 1, 8: 1 }, onFinger), row({ 6: -apart, 8: foot * rubs }, onFinger * out), // the finger, round its lower pin
  ])[8];
}

test("the scale of Build, from the forces in the pins", () => {
  for (const lean of [0, 5, -5]) {
    close(pinned(100, "arm", lean), shows(100, "arm"), 1e-9);
    for (const out of [0, HANGS.near, HANGS.far]) close(pinned(100, out, lean), shows(100, out), 1e-9);
  }
  for (const rubs of [0.5, -0.5]) { // the foot stands on the plate and does not slide: level arms do not mind, slanting ones do a little
    close(pinned(100, "arm", 0, rubs), 50, 1e-9);
    for (const where of ["arm", HANGS.near, HANGS.far]) close(pinned(100, where, 5, rubs) / shows(100, where), 1, 0.05);
  }
  close(12 * Math.sin((5 * Math.PI) / 180), 1, 0.05); // 5 degrees are 1 cm at the end of an arm
});

test("Practice and Build", () => {
  assert.deepEqual([1, 4, 15, 2].map(judgeWays), ["right", "floor", "loose", "wrong"]);
  assert.deepEqual([4, 0.004, 3600, 3.6, 0.0036, 12].map(judgeFinger), ["right", "unit", "times", "times", "times", "wrong"]);
  assert.deepEqual([50, 100, 20, 200].map((value) => judgeHalf(value, 100)), ["right", "whole", "less", "wrong"]);
});

test("the sums of the text", () => {
  const words = JSON.stringify(WORDS);
  for (const [sum, value] of [["10 N × 4 cm = 40", cuts(8).newtons * cuts(8).way], ["60 N·mm ÷ 40 mm = 1.5", grips(0).newtons], ["120 ÷ 30 = 4", OTHER.torque / OTHER.arm], ["3 × 5 − 2 × 7 = 1", ways(5, 7)], ["5 + 14 = 19", rule(TRY).ends], ["9 + 11 = 20", rule(TRY).others], ["4 + 12 = 16", CARD.crank + CARD.between], ["7 + 8 = 15", CARD.near + CARD.rocker]]) {
    assert.ok(words.split(sum).length >= 3, `both languages say ${sum}`);
    close(value, Number(sum.split("= ")[1]), 1e-9);
  }
});
