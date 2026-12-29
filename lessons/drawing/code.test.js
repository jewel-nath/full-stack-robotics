import assert from "node:assert/strict";
import { test } from "node:test";
import { printed, written } from "./bytes.js";
import { place } from "./program.js";

test("a byte in three ways of writing", () => {
  assert.deepEqual(["decimal", "hex", "bits"].map((as) => written(200, as)), ["200", "C8", "11001000"]);
  assert.deepEqual(["decimal", "hex", "bits"].map((as) => written(5, as)), ["5", "05", "00000101"]);
  assert.equal(written(null, "hex"), "?");
});

test("a value as C++ prints it", () => {
  assert.equal(printed({ type: "float", value: Math.fround(7.4) }), "7.4");
  assert.equal(printed({ type: "int16_t", value: -32768 }), "−32768");
  assert.equal(printed({ type: "char", value: 65 }), "'A'");
  assert.equal(printed({ type: "int", value: null }), "?");
});

test("a word of a line is found, also the second time", () => {
  const line = "left = left + 1;";
  assert.deepEqual([place(line, "left"), place(line, "left", 1), place(line, "left", 2), place(line, "right")], [0, 7, -1, -1]);
});
