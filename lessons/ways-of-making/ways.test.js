// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { bent } from "./bent.js";
import { HOLDER, PRICES, SHEETS, allowance, beats, chips, crossing, cut, flat, grows, joint, judgeCross, judgeFlat, judgeTall, leans, leastRadius, needs, show, starts, stiffer, total } from "./ways.js";
import { WORDS } from "./words.js";

test("the mill", () => {
  assert.deepEqual([12, 30, 36].map(leastRadius), [4, 10, 12]);
  assert.equal(show(chips() * 100, 0), "77");
  assert.equal(HOLDER.under, 4);
});

test("a tab and its slot", () => {
  const { made, loose } = joint(0.2);
  assert.deepEqual([made.tab, made.slot, loose].map((one) => show(one)), ["9.8", "10.2", "0.4"]);
  const fits = joint(0.2, true);
  assert.deepEqual([fits.drawn.tab, fits.drawn.slot, fits.loose].map((one) => show(one)), ["10.2", "9.8", "0"]);
});

test("holes near a bend", () => {
  assert.deepEqual([2, 3].map((n) => show(needs(SHEETS[n]), 1)), ["7.1", "12.7"]);
  assert.equal(show(starts(SHEETS[2]).plate, 1), "7.7");
  assert.ok(Object.values(starts(SHEETS[2])).every((edge) => edge > needs(SHEETS[2])));
  assert.ok(Object.values(starts(SHEETS[3])).every((edge) => edge < needs(SHEETS[3])));
  assert.equal(show(stiffer(), 0), "9");
});

test("the flat piece", () => {
  const { straight, bend, whole } = flat(SHEETS[2], 33, 18);
  assert.deepEqual([...straight, bend, whole].map((one) => show(one)), ["30", "15", "3.05", "48.05"]);
  assert.equal(flat({ thick: 2, radius: 2, k: 0.42 }, 60, 30).whole.toFixed(3), "86.461"); // the wiki's example, which text-to-cad unfolds to 86.4611
  assert.equal((60 + 20 + allowance({ thick: 2, radius: 2, k: 0.4 })).toFixed(3), "84.398"); // the wiki's other one, unfolded by FreeCAD
  for (const [n, inch] of [[2, 0.116], [3, 0.216]]) assert.ok(Math.abs(2 * (SHEETS[n].thick + SHEETS[n].radius) - allowance(SHEETS[n]) - inch * 25.4) < 0.05); // the shop's own bend deduction

});

test("the sheet as it is drawn", () => {
  const shape = bent(SHEETS[2], 33, 18, 90);
  const [x, y] = shape.at(shape.whole, SHEETS[2].thick);
  assert.ok(Math.abs(x - 18) < 0.01 && Math.abs(y - 33) < 0.01);
  const [far, up] = bent(SHEETS[2], 33, 18, 0).at(shape.whole, 0);
  assert.ok(Math.abs(far - 48.05) < 0.02 && Math.abs(up - SHEETS[2].thick) < 0.02);
});

test("prices", () => {
  assert.deepEqual([1, 100].map((n) => show(total("sheet", n) / n)), ["38.04", "9.8"]);
  assert.deepEqual([1, 100].map((n) => show(total("mill", n) / n)), ["180", "30"]);
  assert.deepEqual([show(beats(), 0), show(beats("dear"), 0)], ["682", "12000"]);
  assert.equal(show(crossing({ start: 200, each: 4 }, { start: 20, each: 10 })), "30");
  assert.ok(total("mould", 10000) < total("print", 10000) && total("mould", 100) > total("print", 100));
  assert.deepEqual([PRICES.sheet.start, PRICES.mill.start].map((one) => show(one, 0)), ["29", "152"]);
});

test("the mould and the carton", () => {
  assert.equal(show(leans(2)), "0.56");
  assert.deepEqual([3, 0.5].map((thick) => show(grows(thick), 1)), ["3.9", "0.6"]);
  assert.deepEqual(cut(104), { more: 4, flat: 47, fold: 31 });
});

test("Practice and Build", () => {
  assert.equal(flat({ thick: 2, radius: 2, k: 0.42 }, 40, 30).whole.toFixed(2), "66.46");
  assert.deepEqual([66.46, 66.5, 70, 62, 65.1, 74.5, 70.5, 50].map(judgeFlat), ["right", "right", "outside", "straight", "inner", "added", "once", "wrong"]);
  assert.deepEqual([30, 33.3, 45, 18, 200].map(judgeCross), ["right", "start", "four", "ten", "wrong"]);
  assert.deepEqual([33, 32, 3.3, 35, 30, 60].map(judgeTall), ["right", "right", "cm", "more", "less", "wrong"]);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const sums = [...JSON.stringify(WORDS[language]).matchAll(/(\d+(?:\.\d+)?(?: [+−×÷] \d+(?:\.\d+)?)+) = (\d+(?:\.\d+)?)/g)];
    assert.ok(sums.length > 12, `${sums.length} in ${language}`);
    for (const [whole, before, result] of sums) {
      const value = Function(`return ${before.replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/")}`)();
      assert.equal(value.toFixed(result.split(".")[1]?.length ?? 0), result, whole);
    }
  }
});
