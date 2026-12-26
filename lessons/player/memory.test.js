// Run with: npm test

import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

let kept;
globalThis.self = globalThis.top = globalThis;
globalThis.localStorage = { getItem: (name) => kept.get(name) ?? null, setItem: (name, value) => kept.set(name, String(value)) };
const { language, next, opened, progress, speak } = await import("./memory.js");

const [voltage, meter, heat, units] = ["voltage", "meter", "heat", "units"].map((folder) => ({ folder }));
const ALL = [voltage, meter, heat, units];
const WAY = [voltage, meter, heat]; // units is learned beside them
const KEYS = ["learn-0", "learn-1", "practice-0", "build-0", "build-1"];
const see = (one, ...keys) => keys.forEach((key) => opened(one.folder, key, KEYS));

beforeEach(() => (kept = new Map()));

test("whoever comes for the first time begins at the beginning", () => {
  assert.equal(next(ALL, WAY), voltage);
  see(voltage, "learn-0");
  assert.equal(next(ALL, WAY), voltage);
  assert.deepEqual(progress("voltage"), { at: null, done: false });
});

test("one goes on where one stopped", () => {
  see(voltage, ...KEYS);
  see(units, "learn-0", "learn-1"); // off the way, but open last
  assert.equal(next(ALL, WAY), units);
  assert.deepEqual(progress("units"), { at: "learn-1", done: false });
  see(units, "learn-0"); // by a plain link, for a moment
  assert.equal(progress("units").at, "learn-1");
});

test("a finished lesson leads to the next one", () => {
  see(voltage, ...KEYS);
  assert.ok(progress("voltage").done);
  assert.equal(next(ALL, WAY), meter);
});

test("a Build part that is left does not hold anybody up", () => {
  see(voltage, "learn-1", "practice-0", "build-0");
  assert.equal(next(ALL, WAY), voltage); // today one goes on with it
  see(meter, ...KEYS);
  assert.equal(next(ALL, WAY), heat); // but after the next lesson comes the one after that
  see(heat, ...KEYS);
  assert.equal(next(ALL, WAY), voltage); // and what was left in the end
});

test("when all on the way are finished, those beside it come, and then the first again", () => {
  WAY.forEach((one) => see(one, ...KEYS));
  assert.equal(next(ALL, WAY), units);
  see(units, ...KEYS);
  assert.equal(next(ALL, WAY), voltage);
});

test("lessons in the frames of the check leave no trace", () => {
  globalThis.top = {};
  see(voltage, ...KEYS);
  globalThis.top = globalThis;
  assert.equal(kept.size, 0);
});

test("a browser that forbids to remember breaks nothing", () => {
  const { localStorage } = globalThis;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get: () => { throw new Error("denied"); } });
  see(voltage, ...KEYS);
  speak("en");
  assert.equal(language(), null);
  assert.equal(next(ALL, WAY), voltage);
  Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: localStorage });
});
