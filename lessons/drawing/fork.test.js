// Run with: node --test "lessons/**/*.test.js"
// Beads that divide and meet again: none gets lost, none is added, and nobody sees one jump.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Way, order, places } from "./fork.js";

const trunk = new Way([[612, 648], [132, 648], [132, 62], [392, 62]]);
const branches = [new Way([[392, 62], [392, 116], [415, 238], [369, 482], [392, 604], [392, 648]]), new Way([[392, 62], [612, 62], [612, 604], [612, 648], [392, 648]])];
const near = ([x, y], [toX, toY]) => Math.hypot(x - toX, y - toY) < 0.01;

test("the order spreads them evenly", () => {
  assert.deepEqual([[1], [1, 1], [2, 1], [1, 0]].map(order), [[0], [0, 1], [0, 1, 0], [0]]);
  for (const shares of [[5, 6], [1, 1, 2, 1]]) assert.deepEqual(shares.map((_, b) => order(shares).filter((one) => one === b).length), shares);
});

test("in a branch that is cut they stand still, and none is in the gap", () => {
  const [, , still] = places(trunk, branches, [1, 0], 100, [undefined, [1, 2]]);
  assert.deepEqual(places(trunk, branches, [1, 0], 107.4, [undefined, [1, 2]])[2], still);
  assert.ok(still.length > 0 && still.every(([x, y]) => x < 612 || y > 604 || y === 62));
});

for (const shares of [[1, 1], [2, 1], [3, 1], [5, 6], [1, 6]]) test(`shares ${shares}: as many beads at every moment, and each goes on where it was`, () => {
  const round = shares[0] + shares[1];
  const count = (gone) => places(trunk, branches, shares, gone).flat().length;
  for (let gone = 100; gone < 100 + 2 * round; gone += 0.02) assert.equal(count(gone), count(100), `at ${gone}`);
  for (let bead = 0; bead < round; bead++) { // where a branch ends, the trunk begins at the same moment
    const [, ...late] = places(trunk, branches, shares, 200 + bead - 1e-6);
    const [stem] = places(trunk, branches, shares, 200 + bead);
    assert.ok(late.flat().some((one) => near(one, [392, 648])), "a bead reaches the end of a branch");
    assert.ok(stem.some((one) => near(one, [612, 648])), "and one sets out at the beginning of the trunk");
  }
});
