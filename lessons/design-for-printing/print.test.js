// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { holeOf, inertia, tube } from "../bending/bend.js";
import { ACROSS, ALONG, ARMS, CUBE, CUTS, HOLDER, LINE, PROPS, WAYS, arm, bears, gives, holderGrams, judgeLayers, judgeWall, layers, lies, lines, show, snaps, tip, underBridge } from "./print.js";
import { WORDS } from "./words.js";

test("three ways to lay the holder", () => {
  assert.deepEqual([ALONG, ACROSS], [51, 17]);
  assert.deepEqual([CUTS.plate, CUTS.foot].map((one) => show(one)), ["12.2", "16.7"]);
  assert.deepEqual(["stand", "flat", "side"].map((way) => [show(bears(way), 0), gives(way)]), [["75", "plate"], ["55", "foot"], ["165", "foot"]]);
  assert.equal(show(WAYS.side.plate, 0), "226");
  assert.equal(show(holderGrams(), 1), "6.3");
  assert.equal(HOLDER.tall, 33);
});

test("what hangs in the air", () => {
  assert.deepEqual([0, 30, 45, 60, 75].map((degrees) => show(lies(degrees) * 100, 0)), ["100", "74", "56", "23", "0"]);
  assert.deepEqual([5, 40].map((gap) => show(underBridge(gap), 1)), ["0.4", "3"]);
  assert.deepEqual(Object.values(PROPS).map((one) => show(one, one < 1 ? 2 : 1)), ["0.03", "0.02", "4", "1.3"]);
  assert.equal(show(tip(), 1), "1.7");
});

test("lines in a wall", () => {
  assert.deepEqual([0.4, 0.45, 0.9, 1, 1.35, 1.8, 2.25, 2.7].map((wall) => lines(wall).count), [0, 1, 2, 2, 3, 4, 5, 6]);
  assert.equal(show(lines(1).left), "0.1");
  assert.equal(show(lines(1.8).left), "0");
});

test("walls against infill", () => {
  const { infill, walls, plain, solid } = ARMS;
  assert.deepEqual([infill, walls, plain, solid].map(({ grams, stiff }) => [show(grams, 0), show(stiff * 100, 0)]), [["31", "75"], ["27", "82"], ["18", "57"], ["50", "100"]]);
  const hollow = arm(4, 0); // the same as the tube of the lesson on bending, for a rectangle
  assert.ok(Math.abs(hollow.stiff - (1 - inertia(20 - 8 * LINE.wide, 10 - 8 * LINE.wide) / inertia(20, 10))) < 1e-9);
  assert.equal(show(tube(20, holeOf(20)) / inertia(10, 10), 0), "7");
});

test("posts and layers", () => {
  assert.deepEqual([ACROSS, ALONG].map((mpa) => show(snaps(mpa), 0)), ["43", "128"]);
  assert.deepEqual([layers(HOLDER.wide), layers(CUBE), layers(HOLDER.wide, 0.3)], [180, 100, 120]);
});

test("Practice and Build", () => {
  assert.deepEqual([1.8, 1.6, 0.8, 18, 2].map(judgeWall), ["right", "nozzle", "layer", "point", "wrong"]);
  assert.deepEqual([100, 101, 10, 44, 4, 50].map(judgeLayers), ["right", "right", "ten", "width", "times", "wrong"]);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const sums = [...JSON.stringify(WORDS[language]).matchAll(/(\d+(?:\.\d+)?(?: [×÷] \d+(?:\.\d+)?)+)(?: mm)? = (?:প্রায় |about )?(\d+(?:\.\d+)?)/g)];
    assert.ok(sums.length > 5, `${sums.length} in ${language}`);
    for (const [whole, before, result] of sums) {
      const value = before.split(" ").reduce((sum, part, n, parts) => (n % 2 ? sum : n === 0 ? Number(part) : parts[n - 1] === "×" ? sum * Number(part) : sum / Number(part)), 0);
      assert.equal(value.toFixed(result.split(".")[1]?.length ?? 0), result, whole);
    }
  }
});
