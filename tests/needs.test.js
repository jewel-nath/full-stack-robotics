import assert from "node:assert/strict";
import { test } from "node:test";

import { STEPS } from "../lessons/list.js";
import { NEEDS, called, path } from "../lessons/needs.js";

const all = STEPS.flatMap((step) => step.groups.flatMap((group) => group.lessons));

test("each lesson of the course says what it needs, and nothing else does", () => {
  assert.equal(Object.keys(NEEDS).length, all.length);
  assert.equal(new Set(Object.keys(NEEDS).map((name) => called(name, all))).size, all.length);
});

test("no lesson needs what is taught later", () => {
  const way = path(STEPS).map((one) => one.en);
  assert.equal(new Set(way).size, all.length);
  const at = (name) => way.indexOf(called(name, all).en);
  for (const [name, before] of Object.entries(NEEDS)) for (const one of before) assert.ok(at(one) < at(name), `${name} comes before ${one}`);
});

test("a need that comes too late is found", () => {
  const swapped = structuredClone(STEPS);
  [swapped[5].groups, swapped[4].groups] = [swapped[4].groups, swapped[5].groups]; // motor control before the microcontroller
  assert.throws(() => path(swapped), /"PID" needs/);
});
