// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BORNE, PASTA, PIN, POST, SHAFT, TWISTS, bears, crushes, cut, folds, judgePasta, judgePost, judgeShaft, pastaFolds, plain, polar, round, skin, slit, twist } from "./three.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("a bolt that is cut in one place or in two", () => {
  assert.equal(cut(PIN.newtons, PIN.area), 120);
  assert.equal(cut(PIN.newtons, PIN.area, 2), 60);
  assert.equal(Math.round(bears()), 1920);
  assert.equal(Math.round(bears(2)), 3840);
});

test("a shaft: twice as thick, an eighth of the stress and a sixteenth of the twist", () => {
  close(skin(1, 4), 79.6, 0.05);
  close(skin(1, 4) / skin(1, 8), 8);
  close(skin(1, 3) / skin(1, 9), 27); // the thickness counts three times, and four times in the twist
  close(twist(1, 100, 3) / twist(1, 100, 9), 81);
  close(twist(SHAFT.torque, SHAFT.long, 4) / twist(SHAFT.torque, SHAFT.long, 8), 16);
  close(twist(SHAFT.torque, SHAFT.long, 4), 2.87, 0.01);
  close(twist(1, 200, 4), 2 * twist(1, 100, 4));
  close(polar(10, 5) / polar(10), 0.9375); // half the width taken out: 6% less stiff, 25% lighter
});

test("a slit takes nearly all of a tube's stiffness", () => close(slit(9.5, 1), 270.75));

test("a post folds long before it is crushed", () => {
  close(folds(POST.long, POST.thick, 2300), 1.0, 0.01);
  close(folds(150, 3, 2300), 4.01, 0.01);
  close(folds(100, 3, 2300) / folds(300, 3, 2300), 9);
  close(round(3), 3.98);
  close(Math.PI ** 2, 9.87);
  assert.equal(Math.round(crushes(3)), 360);
  close(folds(300, 6, 2300) / folds(300, 3, 2300), 16);
  close(folds(300, 3, 2300, 4) / folds(300, 3, 2300, 0.25), 16);
});

test("spaghetti: 25 cm folds at about 30 g, half of it at four times that", () => {
  close(pastaFolds(25), 31.5, 0.5);
  close(pastaFolds(12.5), 4 * pastaFolds(25), 0.01);
  assert.equal(PASTA.thick, 1.8);
  assert.equal(plain(pastaFolds(12.5)), "126");
});

test("Practice and Build", () => {
  close(TWISTS.torque * (TWISTS.to / TWISTS.from) ** 3, 16);
  close(BORNE.first * BORNE.times ** 2, 160);
  assert.deepEqual([16, 4, 8, 32, 7].map(judgeShaft), ["right", "twice", "times", "stiff", "wrong"]);
  assert.deepEqual([160, 80, 320, 10, 55].map(judgePost), ["right", "twice", "bend", "less", "wrong"]);
  assert.deepEqual([130, 60, 32, 400].map((value) => judgePasta(value, 30)), ["right", "twice", "same", "wrong"]);
});
