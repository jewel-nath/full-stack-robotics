// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { groups } from "../drawing/copper.js";
import { LEG, SPOKE, VIA } from "../drawing/motor-switch.js";
import { FOUR, LIMITS, NEAREST, PAPER, PUZZLE, THICK, joined, judgeVias, ounce, ringOf, sameNet, spanAt } from "./inside.js";
import { WORDS } from "./words.js";

const close = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
/** Both languages say these numbers on this screen, outside of its sources. */
function says(part, n, ...all) {
  for (const { [part]: screens } of Object.values(WORDS)) {
    const { sources, ...own } = screens[n];
    for (const one of all) assert.ok(JSON.stringify(own).includes(one), `${part} ${n} does not say ${one}`);
  }
}

test("copper is thin: 46 times into the board, a third of a sheet of paper", () => {
  assert.equal(Math.round(THICK.board / THICK.copper), 46);
  close(THICK.copper / PAPER, 1 / 3, 0.03);
  close(ounce(), 34, 0.1); // the trade says 35
  says("learn", 2, "46", "35 µm", "1.6 mm");
});

test("the slider goes from the whole edge of 30 mm to a piece in which copper can be seen", () => {
  assert.ok(spanAt(0) > 30);
  const units = (800 / spanAt(NEAREST)) * THICK.copper;
  assert.ok(units > 11 && (800 / spanAt(0)) * THICK.copper < 1);
  assert.ok((800 / spanAt(NEAREST)) * THICK.board < 560, "the whole thickness is still seen");
});

test("four layers make 1.6 mm too", () => {
  close(FOUR.reduce((a, b) => a + b), 1.6, 0.02);
});

test("spokes leave a quarter of the way for the heat", () => {
  close(joined.full, 8.2, 0.05);
  close(joined.spokes, 2);
  close(joined.spokes / joined.full, 1 / 4, 0.01);
  says("learn", 8, "3.14 × 2.6 = 8.2 mm", "2 mm");
});

test("the ring round a leg's hole, and the limits", () => {
  close(ringOf(LEG.wide, LEG.hole), 0.65);
  assert.ok(ringOf(LEG.wide, LEG.hole) > LIMITS.ring && SPOKE.wide > LIMITS.track);
  assert.equal(LIMITS.gap, LIMITS.web);
  says("learn", 7, `${LIMITS.gap.toFixed(2)} mm`, `${LIMITS.hole} mm`, `${LIMITS.ring} mm`, "(2.6 − 1.3) ÷ 2 = 0.65 mm");
});

test("Practice: A is joined to C alone, and B to D", () => {
  assert.deepEqual(["B", "C", "D"].map((one) => sameNet("A", one)), [false, true, false]);
  assert.ok(sameNet("B", "D"));
  assert.equal(groups(PUZZLE.shapes).length, 2);
  const { options, right } = WORDS.en.practice[1];
  assert.equal(options[right], "C");
});

test("Practice: what is said to each number of vias", () => {
  assert.deepEqual([2, 1, 0, 4, 1.5, -1].map(judgeVias), ["right", "one", "none", "many", "wrong", "wrong"]);
});

test("the wall of a via has as much copper as a trace of half a millimetre", () => {
  const wall = Math.PI * VIA.hole * THICK.wall;
  close(wall, 0.017, 0.0005);
  close(wall / THICK.copper, 0.5, 0.03);
  says("learn", 5, "3.14 × 0.3 mm × 0.018 mm = 0.017 mm²", "0.017 ÷ 0.035 = 0.5 mm");
});
