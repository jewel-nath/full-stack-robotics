// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { BAT, CLAP, COLD, EYE, LIGHT, MEASURED, ROUND, ROUNDS, SEES, SONAR, SPINNER, THUMB, TICK, TRAY, WALL, across, believed, blind, byShift, cellOf, echo, far, found, hump, judgeFar, judgeSide, judgeWait, plain, says, shift, show, sound, spot } from "./echo.js";
import { STANDS, look } from "./light.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const words = JSON.stringify(WORDS.en);
const stands = (one) => assert.ok(words.includes(one), `the text does not say "${one}"`);

test("sound: 343 m/s at 20 °C, and there and back", () => {
  assert.equal(sound(), 343);
  close(sound(COLD), 331);
  close(echo(4) * 1000, 23.3, 0.05);
  for (const metres of [0.5, 2, 5]) close(far(echo(metres)), metres, 1e-9);
  for (const metres of [0.5, 1, 1.5, 2, 3.5, 5]) assert.equal(((343 * Number(plain(echo(metres), 4))) / 2).toFixed(2), metres.toFixed(2)); // the sum that stands on the screen
  close(1e6 / 343 / 100 * 2, 58.3, 0.05); // the maker of the HC-SR04 divides by 58 to get cm
  close(1000 / sound(), 2.9, 0.05);
  close(1609.344 / sound(), 5, 0.4); // the weather service: a mile in about 5 s
});

test("warm and cold air", () => {
  assert.equal(says(2, 40).toFixed(2), "1.93");
  assert.equal(says(2, COLD).toFixed(2), "2.07");
  close(says(2, 20), 2, 1e-9);
  close((2 - says(2, 30)) * 100, 3.4, 0.05);
  close((says(2, 10) - 2) * 100, 3.6, 0.05);
});

test("1 cm: 58 µs with sound, 67 ps with light", () => {
  assert.equal(show(echo(0.01) * 1e6, 0), "58");
  assert.equal(show(echo(0.01, LIGHT) * 1e12, 0), "67");
  close(echo(0.01) / echo(0.01, LIGHT) / 1000, 874, 1);
  close(TICK * 1e9, 0.25, 1e-9);
  close(LIGHT * TICK * 100, 7.5, 0.01);
});

test("too near and too soon", () => {
  assert.equal(show(blind(BAT.search)), "0.98");
  for (let ms = 0.3; ms <= 6; ms += 0.3) close((343 * Number(plain(ms / 1000))) / 2, blind(ms), 0.001);
  assert.equal(show(blind(BAT.last) * 100, 0), "5");
  assert.ok(blind(3.6) > 0.6 && blind(3.3) < 0.6);
  close((SONAR.waves / SONAR.hertz) * 1000, 0.2, 1e-9);
  close(blind(0.2) * 100, 3.4, 0.05);
  close((343 / SONAR.hertz) * 1000, 8.6, 0.05);
  close(echo(WALL) * 1000, 35, 0.05);
  assert.deepEqual([20, 25, 30, 35, 60].map((gap) => show(believed(WALL, gap), 1)), ["2.6", "1.7", "0.9", "6", "6"]);
  assert.ok(far(SONAR.wait / 1000) > SONAR.most);
  assert.equal(Math.floor(1 / echo(SONAR.most)), 42);
});

test("light by its beat: a whole turn is 15 m", () => {
  close(ROUND, 15, 0.02);
  assert.equal(show(shift(5), 0), "120");
  assert.equal(show(byShift(shift(16)), 1), "1");
  assert.equal(show(shift(16), 0), show(shift(1), 0));
  for (let metres = 1; metres <= 20; metres += 1) close((Number(show(shift(metres), 0)) / 360) * 15, byShift(shift(metres)), 0.05);
});

test("the sums that the text does", () => {
  close((343 * 0.01127) / 2, 1.93);
  close(4 / 355, 0.01127, 0.00001);
  close((343 * 0.01208) / 2, 2.07);
  close(4 / 331, 0.01208, 0.00001);
  close(1 - says(2, 40) / 2, 0.035, 0.002);
  for (const [seconds, metres] of [["0.015", "2.6"], ["0.010", "1.7"], ["0.005", "0.9"], ["0.035", "6"]]) assert.equal(show((343 * Number(seconds)) / 2, 1), metres);
  close(0.02 / 300e6 * 1e12, 67, 0.4);
  close(343 + 20 * 0.6, sound(40));
  assert.deepEqual([1, 16, 31].filter((one) => [4, 16, 28].includes(one)), [16]);
  close(5 / ROUND, 1 / 3);
  for (const metres of [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]) assert.equal(Math.round(10 / Number(plain(spot(metres), 3))), (metres * 1000) / EYE.base);
  assert.equal(Math.floor(1 / (SONAR.wait / 1000)), 16);
  assert.equal(343 + (40 - 20) * 0.6, sound(40));
  assert.equal(((343 * 0.0002) / 2).toFixed(3), "0.034");
});

test("light by an angle: twice as far, half the way of the dot", () => {
  assert.equal(cellOf(3.5), cellOf(4));
  assert.equal(new Set([0.5, 1, 1.5, 2, 2.5, 3, 4].map(cellOf)).size, 7);
  close(spot(1), 2 * spot(2), 1e-9);
  for (const metres of [0.5, 1, 4]) close(EYE.deep / spot(metres), (metres * 1000) / EYE.base, 1e-9);
});

test("a map: 500 dots in a turn, and none behind the box", () => {
  assert.equal(SPINNER.dots / SPINNER.turns, 500);
  close(360 / 500, 0.72, 1e-9);
  close(look(STANDS.left, Math.PI), 1.1, 1e-9);
  close(look([1, 2], 0), 1.8, 1e-9);
});

test("Practice", () => {
  close(far(MEASURED.ms / 1000), 1.715, 1e-9);
  assert.deepEqual([1.7, 1.715, 1.72, 3.43, 3.4, 1715, 171.5, 5, 17.15].map(judgeFar), ["right", "right", "right", "both", "both", "ms", "cm", "wrong", "wrong"]);
  close(echo(SEES) * 1000, 29.15, 0.01);
  assert.equal(Math.floor(1 / echo(SEES)), 34);
  assert.deepEqual([29, 29.2, 30, 14.6, 15, 0.029, 60, 8].map(judgeWait), ["right", "right", "right", "once", "once", "seconds", "long", "wrong"]);
});

test("Build: the wave in the tray", () => {
  assert.equal(show(hump(TRAY.deep), 0), "44");
  assert.equal(show(hump(1), 0), "31");
  close((2 * ROUNDS * TRAY.long) / hump(TRAY.deep), 9, 0.05);
  close((2 * ROUNDS * TRAY.wide) / hump(TRAY.deep), 6.3, 0.03);
  close(across(found(40, 9), 6.3), 28, 1e-9);
  assert.deepEqual([28, 27.7, 56, 280, 20].map((value) => judgeSide(value, found(40, 9), 6.3)), ["right", "right", "both", "rounds", "wrong"]);
  assert.equal(show((0.2 / 6) * 100, 0), "3");
  close((2 * CLAP.far) / 343, 0.29, 0.002);
  close((CLAP.beats * 2 * CLAP.far) / 343, 5.8, 0.05);
  assert.equal(THUMB * 40, 400);
});

test("the text says the numbers of this file", () => ["1.93 m", "58 µs", "67 ps", "5.7 ms", "3.4 cm", "8.6 mm", "23 ms", "7.5 cm", "29 ms", "0.72°", "1.93 m", "331 m/s", "0.29 s", "5.8 s"].forEach(stands));
