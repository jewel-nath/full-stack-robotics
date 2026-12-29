// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { MOTOR, OTHER, SAID, THICK, TYPED, WIDE, air, closed, flat, height, holes, inner, judgeFree, judgeGap, judgeMove, judgeScrew, judgeTool, leaves, profile, show, stack, tall } from "./holder.js";
import { diagnose } from "./solver.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 1e-9) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const texts = ["bn", "en"].map((tongue) => JSON.stringify(WORDS[tongue]));
const say = (...all) => texts.forEach((one) => all.forEach((words) => assert.ok(one.includes(words), `${words} stands nowhere`)));

test("the plate is as large as the sketch says", () => {
  near(tall(), 33);
  assert.equal(SAID.height[0].mm, 33);
  assert.equal(SAID.width[0].mm, WIDE);
  assert.equal(show(height(THICK)), "18.2");
  say("25.85", "14.8", "15.2", "18.2");
});

test("the typed height lets the heads of the screws into the motor, the formula does not", () => {
  near(air(THICK, TYPED), 0.78);
  near(air(4, TYPED), -0.22);
  for (const thick of [2, 3, 4.5, 6]) near(air(thick), 0.98);
  near(3 + 11.2 + 1, height(0));
  say("0.22 mm", "3", "11.2");
});

test("the holes that are measured from the edge leave the motor by as much as the plate grows", () => {
  assert.equal(leaves(42), 6);
  near(holes()[0].y - holes()[1].y, MOTOR.gap);
  near(OTHER.back, 31.1 - 11);
  say("17.5", "17.6", "20.1", "19.85");
});

test("a hole of 3 in a plate of 5 leaves 2, and the screw has to be longer", () => {
  assert.equal(closed(5), 2);
  assert.equal(closed(THICK), 0);
  near(stack(), 24);
  near(stack(5), 26);
  say("5 − 3 = 2 mm", "5 + 18.6 + 2.4 = 26 mm", "24 mm");
});

test("a slant adds an edge, and the inner corner gets another number", () => {
  assert.deepEqual([profile().length, inner(profile())], [6, 4]);
  assert.deepEqual([profile({ bevel: true }).length, inner(profile({ bevel: true }))], [7, 5]);
});

test("the more corners, the nearer to a circle", () => {
  assert.equal(show(flat(8)), "0.3");
  assert.ok(flat(64) < 0.005);
});

test("Practice and Build judge what is written", () => {
  assert.deepEqual([6, 12, 0, 9, 4, 2, 7].map(judgeFree), ["right", "none", "all", "half", "pinned", "corners", "wrong"]);
  assert.deepEqual([26, 24, 23.6, 29, 30, 7].map(judgeScrew), ["right", "old", "nut", "head", "shop", "wrong"]);
  assert.deepEqual([17.5, 18, 1.76, 20.6, 14.6, 40].map(judgeGap), ["right", "right", "cm", "outer", "inner", "wrong"]);
  assert.deepEqual([4, 8, 2, 0, 5].map(judgeTool), ["right", "none", "sizes", "all", "wrong"]);
  assert.deepEqual([1, 2, 0.5].map(judgeMove), ["right", "both", "wrong"]);
  const sides = [["level", 0, 1], ["upright", 1, 2], ["level", 2, 3], ["upright", 3, 4], ["level", 4, 5], ["upright", 5, 0]].map(([kind, a, b], n) => ({ name: String(n), kind, a, b }));
  assert.equal(diagnose(sides, 12).free, 6, "the six corners of the first question");
});

test("every number that somebody may write has a reply", () => {
  const kinds = { "practice-0": ["right", "none", "all", "half", "pinned", "corners"], "practice-2": ["right", "old", "nut", "head", "shop"], "build-1": ["right", "cm", "outer", "inner"], "build-4": ["right", "none", "sizes", "all"], "build-6": ["right", "both"] };
  for (const { practice, build } of Object.values(WORDS)) for (const [key, names] of Object.entries(kinds)) {
    const [part, n] = key.split("-");
    for (const name of [...names, "wrong", "empty"]) assert.ok({ practice, build }[part][n].replies[name], `${key} ${name}`);
  }
});
