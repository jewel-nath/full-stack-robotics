// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { fit, zoomed } from "./whole.js";

const WINDOW = [390, 664];
const START = { zoom: 1, x: 0, y: 0 };

test("what lies under the fingers stays there while the picture grows", () => {
  const [px, py] = [120, 400];
  const one = zoomed(START, 2, [px, py], WINDOW);
  assert.deepEqual(one, { zoom: 2, x: -120, y: -400 });
  const two = zoomed(one, 1.5, [px, py], WINDOW);
  assert.ok(Math.abs((px - two.x) / two.zoom - px) < 1e-9 && Math.abs((py - two.y) / two.zoom - py) < 1e-9);
});

test("the picture always fills the window, however it is pushed", () => {
  assert.deepEqual(fit({ zoom: 2, x: 50, y: -5000 }, WINDOW), { zoom: 2, x: 0, y: -664 });
  assert.deepEqual(fit({ zoom: 1, x: -30, y: 12 }, WINDOW), START);
});

test("it is never smaller than the window, and not larger than it may be", () => {
  assert.equal(zoomed(START, 0.2, [0, 0], WINDOW).zoom, 1);
  assert.equal(zoomed(START, 100, [0, 0], WINDOW).zoom, 5);
  assert.equal(zoomed(START, 100, [0, 0], WINDOW, 2).zoom, 2);
});
