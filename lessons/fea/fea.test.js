// Run with: npm test
// The solver is checked against what is known by hand: a bar that bends, the hole in a plate, the factor of a round corner, and forces that balance.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inertia, sinks } from "../bending/bend.js";
import { corner } from "../stress-concentration-fatigue/fatigue.js";
import { ALONG, ARM, ASIDE, BEARS, COUNTS, FINE, FOUR, GENTLE, HAND, KILO, LIFTED, PICTURE, PIECES, PLASTIC, RISING, RULER, SNAPS, blunt, byHand, coinsFor, cornered, footed, foretold, judgeFactor, judgeHand, judgeMeasured, judgeShort, onEdge, plainBar, ruled, ruledByHand, settling, show, weighs, worst } from "./fea.js";
import { growing, squares } from "./mesh.js";
import { assemble, held, mises, misesOf, moved, pulls, stresses } from "./solver.js";
import { WORDS } from "./words.js";

const { newtons } = ARM;
const share = (one, other, most, what) => assert.ok(Math.abs(one / other - 1) < most, `${what}: ${one} beside ${other}`);

test("finer meshes come nearer to the sum by hand, from below", () => {
  assert.deepEqual(COUNTS.map((count) => show(plainBar(count).sinks * newtons, 2)), ["0.07", "0.14", "0.2", "0.22", "0.23"]);
  assert.deepEqual(COUNTS.map((count) => plainBar(count).triangles.length), [40, 160, 640, 2560, 10240]);
  const hand = byHand(newtons, 69000);
  assert.equal(show(hand, 2), "0.23");
  const off = COUNTS.map((count) => 1 - (plainBar(count).sinks * newtons) / hand);
  off.forEach((one, n) => assert.ok(one > 0 && (!n || one < off[n - 1])));
  assert.ok(off.at(-1) < 0.01);
  assert.equal(plainBar(1).nodes.length, 42);
});

test("the wiki's bar: 100 × 10 × 10 mm, 100 N, E = 70 GPa bends 0.571 mm by hand, and 0.572 in a program of others", () => {
  assert.equal(show(sinks(100, 100, 70000, inertia(10, 10)), 3), "0.571");
  share(plainBar(16, { long: 100, high: 10, wide: 10 }, 70000).sinks * 100, 0.572, 0.012, "wiki");
});

test("beside a round hole the stress is 3 times that of the plate", () => {
  const [HOLE, SIDE] = [4, 60]; // mm: a quarter of a plate, pulled upwards
  const [turns, away] = [Array.from({ length: 33 }, (_, n) => n / 32), growing(0, 1, 0.003, 1.2)];
  const { nodes, triangles } = squares(turns.map((_, n) => n), away.map((_, n) => n));
  const placed = nodes.map(([i, j]) => {
    const angle = (turns[i] * Math.PI) / 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const far = SIDE / Math.max(cos, sin);
    const at = HOLE + (far - HOLE) * away[j];
    return [cos * at, sin * at];
  });
  const mesh = { nodes: placed, triangles: triangles.map(([a, b, c]) => [a, c, b]) }; // the turn takes them the other way round
  const forces = new Float64Array(2 * placed.length);
  const top = placed.flatMap(([x, y], n) => (Math.abs(y - SIDE) < 1e-6 ? [[x, n]] : [])).sort(([a], [b]) => a - b);
  top.slice(1).forEach(([x, n], k) => { // 1 MPa on a plate 1 mm thick: half of each piece's pull to both its ends
    const [before, other] = top[k];
    for (const node of [n, other]) forces[2 * node + 1] += (x - before) / 2;
  });
  const fixed = placed.flatMap(([x, y], n) => (Math.abs(x) < 1e-6 ? [2 * n] : Math.abs(y) < 1e-6 ? [2 * n + 1] : []));
  const matrix = assemble(mesh, { thick: 1, stiff: 1000, fixed });
  const stress = stresses(matrix, moved(matrix, forces));
  const edge = placed.findIndex(([x, y]) => Math.abs(x - HOLE) < 1e-6 && Math.abs(y) < 1e-6);
  share(stress[edge][1], 3, 0.04, "hole");
});

test("a round corner has the stress that the formula of the books gives", () => {
  for (const [radius, size] of [[0.5, 0.025], [1, 0.025], [2, 0.1], [5, 0.2]]) share(worst(cornered(radius, size)) * newtons, 6 * corner(radius), 0.05, `radius ${radius}`);
  assert.equal(show(worst(blunt()) * newtons), "7.3");
  assert.equal(show(worst(blunt()) * newtons * 10, 0), "73");
  assert.equal(show(HAND), "7.2");
  assert.equal(show(BEARS / 7.3, 0), "7");
  assert.ok(SNAPS > 6.5 && SNAPS < 7);
  assert.equal(show(worst(blunt()) * 12 * KILO, 0), "88");
});

test("a sharp corner never settles, a round one does, and beside it nothing changes", () => {
  const sharp = PIECES.map((size) => worst(cornered(0, size)) * newtons);
  const round = PIECES.map((size) => worst(cornered(GENTLE, size)) * newtons);
  assert.deepEqual(sharp.map((one) => show(one, 0)), ["8", "11", "15", "21", "27"]);
  sharp.slice(1).forEach((one, n) => assert.ok(one / sharp[n] > 1.3)); // by the theory of such corners it is 1.37 for half the size
  assert.deepEqual(round.map((one) => show(one)), ["9", "10.5", "11.2", "11.5", "11.5"]);
  for (const size of PIECES) share(onEdge(cornered(0, size), ASIDE) * newtons, 5.8, 0.02, "beside");
});

test("holding and loading", () => {
  assert.equal(show(footed("whole").sinks * newtons), "6.9");
  assert.equal(show(footed("screws").sinks * newtons), "7.7");
  assert.equal(show((footed("screws").sinks / footed("whole").sinks - 1) * 100, 0), "12");
  assert.equal(LIFTED.newtons, 13);
  assert.equal(show(byHand(13, 2300), 0), "9");
  assert.equal(show(footed("whole").sinks * LIFTED.typed), "0.9");
  assert.equal(show(ALONG, 3), "0.006");
});

test("in the end the forces at every node balance", () => {
  const { matrix, way, nodes } = plainBar(4);
  const force = held(matrix, way);
  let [up, side] = [0, 0];
  nodes.forEach(([x], n) => {
    if (x === 0) up += force[2 * n + 1];
    else if (x < ARM.long) side = Math.max(side, Math.abs(force[2 * n]), Math.abs(force[2 * n + 1]));
  });
  assert.ok(Math.abs(up - 1) < 1e-6 && side < 1e-6, `${up} ${side}`);
  const rest = settling(newtons);
  rest.to(1);
  const before = Math.max(...rest.left().map(Math.abs));
  rest.to(6);
  const after = Math.max(...rest.left().map(Math.abs));
  assert.ok(before > 0.2 && after < before / 8, `${before} ${after}`);
  share(-rest.way.at(-1), plainBar(1).sinks * newtons, 0.05, "at rest");
});

test("many pulls become one number", () => {
  assert.equal(mises(10, 0), 10);
  assert.equal(mises(10, 10), 10);
  assert.equal(show(mises(10, -10)), "17.3");
  assert.equal(show(misesOf([0, 0, 10])), "17.3"); // plain shear is a pull and a push at right angles
  assert.deepEqual(Object.values(pulls([4, 1, 0])).map((one) => show(one)), ["4", "1", "0"]);
});

test("Practice", () => {
  assert.equal(show(FOUR.at(-1) - FOUR.at(-2)), "0.1");
  assert.equal(show(FOUR.reduce((sum, one) => sum + one) / 4), "5.3");
  assert.equal(BEARS / PICTURE.ends, 3);
  assert.deepEqual([3, 0.33, 34, 17].map(judgeFactor), ["right", "upside", "minus", "wrong"]);
  assert.ok(RISING[2] - RISING[1] > RISING[1] - RISING[0]);
});

test("Build: any flat ruler sinks far enough to be measured, and less than a tenth of its length", () => {
  const own = { wide: 30, thick: 2.5, gram: 6 };
  assert.equal(coinsFor(own), 9);
  assert.equal(show(weighs(own), 2), "0.53");
  const hand = ruledByHand(own);
  assert.equal(show(hand), "12.1");
  assert.deepEqual(FINE.map((count) => show(ruled(own, count))), ["3.6", "7.6", "10.5", "11.6"]);
  share(ruled(own, 8, PLASTIC / 2), 2 * ruled(own, 8), 1e-9, "half as stiff");
  for (let wide = 20; wide <= 45; wide += 5) for (let thick = 1.5; thick <= 4; thick += 0.5) for (let gram = 1; gram <= 12; gram += 1) {
    const sag = ruledByHand({ wide, thick, gram });
    assert.ok(sag > 3 && sag < RULER.long / 10, `${wide} ${thick} ${gram}: ${sag}`);
  }
  assert.deepEqual([hand, hand * 8, hand * 100, 5].map((one) => judgeHand(one, hand)), ["right", "height", "grams", "wrong"]);
  assert.deepEqual([12, 15, 9, 26, 2].map((one) => judgeMeasured(one, hand)), ["right", "more", "less", "far", "little"]);
  assert.deepEqual([6.3, 11.3, 8.4, 15].map((one) => judgeShort(one, 15)), ["right", "once", "twice", "wrong"]);
  assert.equal(show((2.7 / 2.5) ** 3, 2), "1.26");
  share(foretold(own, 15), 15 * 0.75 ** 3, 0.01, "15 cm");
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const text = JSON.stringify(WORDS[language]).replace(/(\d),(?=\d{3})/g, "$1");
    const sums = [...text.matchAll(/(\d+(?:\.\d+)?(?: [×÷+−] \d+(?:\.\d+)?)+) = (\d+(?:\.\d+)?)/g)];
    assert.ok(sums.length > 6, `${sums.length} in ${language}`);
    for (const [whole, before, right] of sums) {
      const value = Function(`return ${before.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-")}`)();
      assert.equal(value.toFixed(right.split(".")[1]?.length ?? 0), right, whole);
    }
  }
});
