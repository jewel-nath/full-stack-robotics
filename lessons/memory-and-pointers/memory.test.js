// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { askGpp, hasGpp } from "../../tools/gpp.js";
import { ends, run } from "../drawing/machine.js";
import { APART, INT, NAMED, PICTURE, RAM, SCAN, STACK, TURN, counted, element, fullAfter, judgeApart, judgeFar, judgeFollow, judgeNamed, judgeScan, range, show } from "./memory.js";
import { BUILD, PROGRAMS, TYPES, array, declared } from "./programs.js";
import { WORDS } from "./words.js";

/** What g++ 13.3 printed at the end of each program on 2026-12-29. Those that go where nobody knows what happens are not among them. */
const GIVEN = {
  row: { left: 130, right: 80 }, copy: { left: 130, old: 120 }, address: { left: 120, right: 80 }, there: { left: 99, copy: 120 },
  copies: { left: 0, right: 0 }, pointers: { left: 640, right: 655 }, names: { left: 640, right: 655 },
  loop: { "readings[0]": 200, "readings[3]": 203 }, past: { "robot.readings[3]": 203, "robot.speed": 204 }, follow: { a: 8, b: 3 },
};

test("the pictures show what g++ gives", () => {
  for (const [name, gives] of Object.entries(GIVEN)) {
    const all = ends(run(PROGRAMS[name]));
    for (const [variable, value] of Object.entries(gives)) assert.equal(all[variable], value, `${name}: ${variable}`);
  }
});

test("g++ still gives the same", { skip: !hasGpp && "no g++ here" }, () => {
  const all = Object.entries(GIVEN);
  const said = askGpp(all.map(([name, gives]) => ({ source: PROGRAMS[name], names: Object.keys(gives) })));
  all.forEach(([name, gives], n) => assert.deepEqual(said[n], Object.values(gives), name));
});

test("what goes wrong, and where", () => {
  const last = (name) => run(PROGRAMS[name]).steps.at(-1);
  assert.deepEqual([last("gone").trouble, last("nowhere").trouble, last("crash").trouble, last("crash").line], ["gone", "null", "null", 6]);
  assert.deepEqual(last("gone").cells.map(({ label, value }) => [label, value]).filter(([label]) => label === "got"), [["got", 7]]); // the boxes of the other function lay in the same place
});

test("types: how many boxes, and what fits", () => {
  assert.deepEqual([range(1, false), range(2), range(4)], [[0, 255], [-32768, 32767], [-2147483648, 2147483647]]);
  const bytes = (which) => {
    const { cells: [{ at, size }], byte } = run(declared(which)).steps.at(-1);
    return Array.from({ length: size }, (_, n) => byte(at + n));
  };
  assert.deepEqual(Object.keys(TYPES).map(bytes), [[200], [220, 5], [220, 5, 0, 0], [205, 204, 236, 64]]);
  assert.equal(220 + 5 * 256, 1500);
  assert.equal(run("float x = 7.4;\nint* p = (int*)&x;\nint n = *p;").steps.at(-1).cells.at(-1).value, 1089260749); // the boxes of 7.4, read as an int
});

test("a count of 16 bits is full after 24.8 turns", () => {
  assert.equal(TURN, 4 * 11 * 30);
  assert.equal(fullAfter(2).toFixed(1), "24.8");
  assert.equal(Math.floor(fullAfter(4)), 1626881);
  assert.deepEqual([0, 24, 24.5, 25].map(counted), [0, 31680, 32340, -32536]);
  assert.equal(25 * TURN - 2 ** 16, -32536);
  assert.equal(range(2)[1] - range(2)[0] + 1, 65536);
  assert.equal(ends(run("int16_t count = 32767;\ncount = count + 1;")).count, -32768);
  assert.equal(run("int count = 32767;\ncount = count + 1;", { int: INT.uno }).steps.at(-1).trouble, "full");
});

test("an element lies at the start plus i times its size", () => {
  for (const type of ["int16_t", "int"]) for (const i of [0, 1, 2, 3]) {
    const { size, address, value } = element(type, i);
    assert.deepEqual([address, value], [1000 + i * size, ends(run(array(type, i))).one]);
  }
  assert.equal(element("int16_t", 3).address, 1006);
});

test("the memory of an ESP32", () => {
  assert.deepEqual([RAM.all, RAM.data, RAM.fixed, SCAN.boxes], [532480, 327680, 163840, 12000]);
  assert.equal(show(RAM.fixed), "163,840"); // as the reply in Practice says
  assert.ok(SCAN.boxes > STACK && SCAN.boxes / 2 < STACK);
  assert.equal(PICTURE, 153600);
  assert.equal(Math.round((PICTURE / RAM.data) * 100), 47);
});

test("Practice and Build", () => {
  assert.deepEqual([2024, 2006, 2012, 2020, 7].map(judgeFar), ["right", "plain", "short", "fromOne", "wrong"]);
  assert.deepEqual([8, 3, 5, 1000, 1004, 7].map(judgeFollow), ["right", "last", "first", "address", "address", "wrong"]);
  assert.deepEqual([12000, 3000, 6000, 96000, 1].map(judgeScan), ["right", "count", "uno", "bits", "wrong"]);
  assert.equal(APART, 12);
  assert.deepEqual([12, 3, 16, 4, 5].map(judgeApart), ["right", "count", "four", "one", "wrong"]);
  assert.equal(NAMED, 12);
  assert.deepEqual([12, 11, 14, 1].map(judgeNamed), ["right", "cause", "prints", "wrong"]);
  assert.equal(140735103817532 - 140735103817520, APART); // as Compiler Explorer printed them on 2026-12-29
});

test("the sums that stand in the text", () => {
  const minus = (words) => Number(words.replaceAll(",", "").replace("−", "-"));
  for (const words of Object.values(WORDS)) {
    const all = JSON.stringify(words).replace(/\{\w+\}/g, "");
    const sums = [...all.matchAll(/([−\d,.]+) ([+×−]) ([\d,.]+)(?: ([+×]) ([\d,.]+))? = ([−\d,]*\d)/g)];
    assert.ok(sums.length >= 5, `only ${sums.length} sums`);
    for (const [sum, a, sign, b, next, c, is] of sums) {
      const [x, y, z] = [a, b, c ?? "0"].map(minus);
      const value = next === "×" ? x + y * z : sign === "×" ? x * y : sign === "−" ? x - y : x + y;
      assert.equal(value, minus(is), sum);
    }
  }
});

test("numbers as people write them", () => assert.deepEqual([show(-32768), show(1320), show(640)], ["−32,768", "1,320", "640"]));

test("the programs that are to be copied stand in the text as they were run", () => {
  const shown = (source) => source.replaceAll("&", "&amp;").replaceAll("<", "&lt;").trimEnd();
  for (const { build } of Object.values(WORDS)) assert.deepEqual(build.map((one) => one.aside[1].includes(shown(Object.values(BUILD)[build.indexOf(one)]))), build.map(() => true));
});
