// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ahead, box, fan, foot, near0, pieces, ray, towards } from "./rays.js";

const near = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const ROOM = box([0, 0], 4, 3);

test("in a room of 4 × 3 m each ray ends at the wall where it should", () => {
  for (const [degrees, far, slant] of [[0, 3, 0], [90, 2, 0], [180, 1, 0], [270, 1, 0], [45, 2 * Math.SQRT2, 45], [-30, 2, 60]]) {
    const hit = ray(ROOM, [1, 1], degrees);
    near(hit.far, far);
    near(hit.slant, slant, 1e-6);
  }
  assert.equal(ray(pieces([[2, 1], [2, 2]]), [0, 0], 0), null);
  assert.equal(ray(pieces([[1, 0], [2, 0]]), [0, 0], 0), null); // along the thing itself
});

test("what stands nearer hides what is behind it", () => {
  const things = [...ROOM, ...box([2, 0.5], 0.5, 1, "black")];
  assert.equal(ray(things, [1, 1], 0).what, "black");
  near(ray(things, [1, 1], 0).far, 1);
  near(ray(things, [3, 1], 180).far, 0.5);
});

test("a mirror throws a ray off as steeply as it came", () => {
  const wall = pieces([[2, -5], [2, 5]], "mirror");
  near(Math.abs(ray(wall, [0, 0], 0).thrown), 180);
  near(ray(wall, [0, 0], 30).thrown, 150);
  near(ray(pieces([[1, -1], [3, 1]]), [0, 0], 0).thrown, 90); // a wall at 45°
});

test("the nearest place of a wall, and a way there", () => {
  assert.deepEqual(foot({ from: [2, -1], to: [2, 4] }, [0, 1]), [2, 1]);
  assert.equal(foot({ from: [2, 2], to: [2, 4] }, [0, 1]), null);
  near(towards([1, 1], [4, 5]).far, 5);
  near(towards([0, 0], [-1, 1]).degrees, 135);
  ahead([1, 1], 90, 2).forEach((one, n) => near(one, [1, 3][n]));
});

test("directions", () => {
  assert.deepEqual([190, -190, 360, -20].map(near0), [-170, 170, 0, -20]);
  assert.deepEqual(fan(10, 20, 4), [2.5, 7.5, 12.5, 17.5]);
});
