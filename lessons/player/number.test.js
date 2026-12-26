import assert from "node:assert/strict";
import { test } from "node:test";

import { number } from "./number.js";

test("a comma parts the thousands where the whole number is written that way", () => {
  for (const [typed, value] of [["2,200", 2200], ["5,00,000", 500000], ["1,234,567", 1234567], ["12,34,567.5", 1234567.5], ["২,২০০", 2200]]) assert.equal(number(typed), value, typed);
});

test("everywhere else a comma is a point", () => {
  for (const [typed, value] of [["3,5", 3.5], ["0,500", 0.5], ["0,02", 0.02], ["10,50", 10.5], ["1,2345", 1.2345]]) assert.equal(number(typed), value, typed);
});

test("what people type otherwise", () => {
  for (const [typed, value] of [["0.02", 0.02], [" 150 ", 150], ["১২", 12], ["500 000", 500000], ["-6.1", -6.1], [".5", 0.5], ["20 mA", 20]]) assert.equal(number(typed), value, typed);
  for (const typed of ["", "x", ","]) assert.ok(Number.isNaN(number(typed)), typed);
});
