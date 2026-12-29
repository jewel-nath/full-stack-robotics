// Run with: npm test
// The small machine against g++. What stands here as `gives` was printed by g++ 13.3 on 2026-12-29, and where there is a g++ it is asked again.

import assert from "node:assert/strict";
import { test } from "node:test";
import { askGpp, hasGpp } from "../../tools/gpp.js";
import { ends, run } from "./machine.js";

const PROGRAMS = [
  { source: "int left = 120;\nint old = left;\nleft = 130;\nint* p = &left;\n*p = *p + 9;", gives: { left: 139, old: 120 } },
  { source: "void swap(int* a, int* b) {\n  int kept = *a;\n  *a = *b;\n  *b = kept;\n}\nvoid lost(int a) {\n  a = 5;\n}\nvoid same(int& a) {\n  a += 100;\n}\nint x = 1;\nint y = 2;\nswap(&x, &y);\nlost(x);\nsame(y);", gives: { x: 2, y: 101 } },
  { source: "int16_t a[4] = {10, 20, 30};\nint16_t* p = &a[1];\n*(p + 2) = 77;\np[1] = a[0] - 50;\nint n = a[1] / 3 * 2 + a[1] % 3;", gives: { "a[0]": 10, "a[1]": 20, "a[2]": -40, "a[3]": 77, n: 14 } },
  { source: "struct Robot {\n  int16_t readings[4];\n  int16_t speed;\n};\nRobot robot = {{0, 0, 0, 0}, 50};\nfor (int i = 0; i <= 4; i++) {\n  robot.readings[i] = 200 + i;\n}", gives: { "robot.readings[3]": 203, "robot.speed": 204 } }, // without -O2, that is: C++ promises nothing here
  { source: "float volts = 7.4;\nint whole = volts;\nfloat half = whole / 2;\nfloat real = whole / 2.0;\nbool more = volts > 7.4f;", gives: { volts: 7.4, whole: 7, half: 3, real: 3.5, more: 0 } },

  // what is too large is cut to its last bits
  { source: "int16_t count = 32767;\ncount = count + 1;\nuint8_t b = 250;\nb += 10;\nint8_t s = 200;\nuint16_t w = 0x12345;\nuint32_t u = 0;\nu = u - 1;\nuint8_t c = (uint8_t)300;\nint d = (int8_t)0xF0;", gives: { count: -32768, b: 4, s: -56, w: 9029, u: 4294967295, c: 44, d: -16 } },

  // bits
  { source: "uint8_t r = 0b00001100;\nr |= 0x80;\nr &= ~(1 << 2);\nint on = (r >> 3) & 1;\nint off = r >> 2 & 1;\nint turned = ~5;\nuint16_t both = (0x12 << 8) | 0x34;\nr ^= 0xFF;\nuint8_t shifted = r << 1;\nint back = -16 >> 2;\nint top = 1 << 31;", gives: { r: 119, on: 1, off: 0, turned: -6, both: 4660, shifted: 238, back: -4, top: -2147483648 } },
  { source: "uint8_t high = 0xFF;\nuint8_t low = 0x38;\nint16_t both = (high << 8) | low;\nint wide = (high << 8) | low;\nuint32_t word = 0xDEADBEEF;\nuint8_t third = word >> 16;\nuint32_t much = word * 3;\nint mask = word & 0xF;", gives: { both: -200, wide: 65336, third: 173, much: 2617851085, mask: 15 } },
  { source: "int ones = 0;\nuint8_t b = 0xB5;\nwhile (b != 0) {\n  if (b & 1) {\n    ones++;\n  }\n  b >>= 1;\n}\nchar letter = 'A';\nletter++;", gives: { ones: 5, b: 0, letter: 66 } },
];

const near = (value) => (Number.isInteger(value) ? value : Number(value.toPrecision(6))); // as many digits as g++ prints

test("the machine gives what g++ gave", () => {
  for (const { source, gives } of PROGRAMS) {
    const all = ends(run(source));
    assert.deepEqual(Object.fromEntries(Object.keys(gives).map((name) => [name, near(all[name])])), Object.fromEntries(Object.entries(gives).map(([name, value]) => [name, near(value)])), source);
  }
});

test("g++ still says the same", { skip: !hasGpp && "no g++ here" }, () => {
  const said = askGpp(PROGRAMS.map(({ source, gives }) => ({ source, names: Object.keys(gives) })));
  PROGRAMS.forEach(({ source, gives }, n) => assert.deepEqual(said[n].map(near), Object.values(gives).map(near), source));
});

test("a step is what one sees after a line", () => {
  const { steps } = run("int left = 120;\nint* p = &left;\n*p = 99;");
  assert.deepEqual(steps.map(({ line }) => line), [-1, 0, 1, 2]);
  assert.deepEqual(steps.map(({ wrote }) => wrote), [null, [1000, 4], [1004, 4], [1000, 4]]);
  const [left, p] = steps[2].cells;
  assert.deepEqual([left.at, left.size, left.value, p.at, p.type, p.to], [1000, 4, 120, 1004, "int*", 1000]);
  assert.deepEqual(steps.map(({ read }) => read), [[], [], [], [1004]]); // to go where p points one has to read p
  assert.deepEqual([1000, 1001, 1008].map(steps[3].byte), [99, 0, null]);
});

test("a function has its own boxes, and a reference only one more name", () => {
  const program = (sign) => `void f(int${sign} a) {\n  a = 7;\n}\nint x = 1;\nf(x);`;
  const copied = run(program("")).steps;
  assert.deepEqual(copied[3].cells.map(({ label, of, value }) => [label, of, value]), [["x", "", 1], ["a", "f", 7]]);
  assert.deepEqual(copied[4].cells.map(({ value, gone }) => [value, gone]), [[1, false], [7, true]]);
  const [, , , named] = run(program("&")).steps;
  assert.deepEqual(named.cells.map(({ label, value, also }) => [label, value, also]), [["x", 7, [{ name: "a", of: "f" }]]]);
});

test("what C++ leaves open is trouble, and has no value", () => {
  const last = (source, options) => run(source, options).steps.at(-1);
  const full = last("int n = 2147483647;\nn = n + 1;");
  assert.deepEqual([full.trouble, full.cells[0].value], ["full", null]);
  assert.equal(last("int n = 32767;\nn++;", { int: 2 }).trouble, "full"); // an Uno
  assert.equal(last("int n = 32767;\nn++;").trouble, null); // an ESP32
  assert.equal(last("int* p = nullptr;\n*p = 1;\nint never = 1;").trouble, "null");
  assert.equal(last("int n;\nint m = n + 1;").trouble, "unknown");
  assert.equal(last("int n = 1 << 32;").trouble, "shift");
  const past = run(PROGRAMS[3].source).steps.find(({ trouble }) => trouble);
  assert.deepEqual([past.trouble, past.cells.filter((one) => one.hurt).map((one) => one.label)], ["past", ["robot.speed"]]);
  assert.equal(last("int* f() {\n  int v = 42;\n  return &v;\n}\nint* p = f();\nint got = *p;").trouble, "gone");
});

test("what the machine does not know, it says", () => {
  assert.throws(() => run("left = 1;"), /nobody has declared/);
  assert.throws(() => run("int left = 1"), /";" should stand/);
  assert.throws(() => run("while (true) {\n  int a = 1;\n}"), /does not end/);
});
