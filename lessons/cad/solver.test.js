// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { ALL, LOOSE, SAID, again, said } from "./holder.js";
import { diagnose, dragged, solve, standing } from "./solver.js";

const BOX = { left: -16, right: 52, foot: -7, top: 42 };
const near = (one, other, off = 1e-3) => assert.ok(one.length === other.length && one.every((value, n) => Math.abs(value - other[n]) <= off), `${one} is not ${other}`);
const free = (...names) => diagnose(said(...names), 8).free;

test("a loose sketch: each constraint takes away what it says, whatever the order", () => {
  assert.deepEqual([free(), free("level"), free("level", "upright"), free("level", "upright", "corner"), free("level", "upright", "corner", "width"), free("level", "upright", "corner", "width", "height")], [8, 6, 4, 2, 1, 0]);
  assert.equal(free("height", "corner", "upright"), 3);
});

test("a fixed sketch has one shape, wherever it is pulled from", () => {
  const shape = [0, 0, 36, 0, 36, 33, 0, 33];
  near(solve(LOOSE, ALL), shape);
  near(dragged(shape, ALL, 2, [50, 5], BOX), shape, 1e-2);
  assert.deepEqual(standing(ALL, 8), [true, true, true, true]);
  assert.deepEqual(standing(said("level", "upright", "corner"), 8), [true, false, false, false]);
});

test("a repeated constraint takes nothing away, and is named", () => {
  assert.deepEqual(diagnose([...ALL, again(36)], 8).repeats, ["again"]);
  assert.deepEqual(diagnose([...ALL, again(36)], 8).clash, []);
  near(solve(LOOSE, [...ALL, again(36)]), solve(LOOSE, ALL));
});

test("a clash names all that cannot be true together, and nothing else", () => {
  const { clash, repeats, free: left } = diagnose([...ALL, again(38)], 8);
  assert.deepEqual(clash.sort(), ["again", "left", "right", "width"]);
  assert.deepEqual([repeats, left], [[], 0]);
  assert.deepEqual(diagnose([...ALL.filter(({ name }) => name !== "right"), again(38)], 8).clash, [], "without the upright right side it fits");
});

test("a loose sketch follows the hand, and all of it moves as little as it can", () => {
  near(dragged(LOOSE, [], 1, [20, 10], BOX), [2, -1.5, 20, 10, 38.5, 30, -2.5, 34.5]);
  near(dragged([0, 0, 30, 0, 30, 20, 0, 20], said("level", "upright"), 2, [35, 25], BOX), [0, 0, 35, 0, 35, 25, 0, 25], 1e-2);
});

test("nothing is thrown out of the box, however far the hand goes", () => {
  const sets = [[], ["level"], ["level", "upright"], ["level", "upright", "width"], ["level", "upright", "width", "height"], ["corner"], Object.keys(SAID)];
  for (const names of sets) for (const far of [[400, 0], [-400, 300], [0, -400], [90, 90], [-90, -90]]) for (const n of [0, 1, 2, 3]) {
    let corners = solve(LOOSE, said(...names));
    for (let step = 1; step <= 10; step++) corners = dragged(corners, said(...names), n, far.map((one) => (one * step) / 10), BOX);
    corners.forEach((value, k) => assert.ok(value >= [BOX.left, BOX.foot][k % 2] - 0.01 && value <= [BOX.right, BOX.top][k % 2] + 0.01, `${names} ${far} ${n}: ${corners}`));
    near(solve(corners, said(...names)), corners, 0.01);
  }
});
