// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOLT, LONGER, MADE, PART, ROD, TIE, bagStress, curve, judgeGrams, judgeLonger, judgeStress, longer, show, stays, strain, stress } from "./stress.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const { steel, alu, pla, petg } = MADE;

test("stress: the same pull on twice the width is half of it", () => {
  close(stress(200, 10, 4), 5);
  close(stress(200, 20, 4), 2.5);
});

test("the rod of the text: 10 MPa make 0.87 mm of PLA and 0.01 of steel", () => {
  const mpa = stress(ROD.newtons, ROD.wide, ROD.thick);
  close(mpa, 10);
  assert.deepEqual([pla, alu, steel].map(({ stiff }) => show(longer(mpa, stiff, ROD.long), 3)), ["0.87", "0.029", "0.01"]);
  assert.equal(show(100 * strain(mpa, pla.stiff)), "0.43");
  assert.equal(Math.round(steel.stiff / pla.stiff), 87);
  assert.equal(Math.round(alu.stiff / pla.stiff), 30);
});

test("yield: before it all comes back, after it a part stays", () => {
  assert.equal(stays(0.003, alu), 0);
  close(curve(0.004, alu), 276, 0.1);
  close(100 * stays(0.012, alu), 0.79, 0.01);
  for (const one of Object.values(MADE)) {
    const all = Array.from({ length: 200 }, (_, n) => curve((n / 199) * one.ends, one));
    assert.ok(all.every((value, n) => !n || value >= all[n - 1] - 1e-9)); // it never falls
    close(all.at(-1), one.most);
  }
  close(100 * strain(alu.gives, alu.stiff), 0.4);
  close((100 * pla.gives) / pla.stiff, 2.2, 0.05);
});

test("a bolt, and a print along and across its layers", () => {
  assert.equal(Math.round(BOLT.area * BOLT.gives), 3219);
  assert.equal(TIE.wide * TIE.thick * pla.gives, 2040);
  assert.equal(TIE.wide * TIE.thick * pla.across, 680);
  assert.equal(TIE.wide * TIE.thick * petg.across, 720);
});

test("Practice and Build", () => {
  close(stress(PART.newtons, PART.wide, PART.thick), 20);
  close(longer(LONGER.stress, pla.stiff, LONGER.long), 1);
  close(bagStress(200, 10, 0.02), 9.81);
  assert.deepEqual([20, 60, 4500, 37.5, 3].map(judgeStress), ["right", "side", "times", "plus", "wrong"]);
  assert.deepEqual([1, 0.01, 100, 7].map(judgeLonger), ["right", "strain", "upside", "wrong"]);
  assert.deepEqual([240, 0.24, 9000].map(judgeGrams), ["right", "kilo", "wrong"]);
});
