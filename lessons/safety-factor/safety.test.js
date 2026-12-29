// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { ARM, BATTERY, BORNE, HEAP, HOOK, LATE, MOTOR, PART, SHARP, asked, broken, deepest, dip, forgot, judgeFactor, judgeHeld, judgeLoad, knock, motors, needs, one, sag, show, snaps, stress, weighs } from "./safety.js";
import { WORDS } from "./words.js";


const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the arm of the lessons before", () => {
  close(stress({ radius: SHARP }), 14.4);
  close(stress(), 7.2);
  assert.deepEqual(BORNE, { worst: 51, daily: 5.1 });
  assert.equal(show(BORNE.worst / stress({ radius: SHARP })), "3.5");
  assert.equal(show(BORNE.worst / stress()), "7.1");
  assert.equal(show(BORNE.daily / stress()), "0.7");
});

test("a knock: twice when it is let go at once, three times from 1 cm", () => {
  close(sag(), 6.96, 0.01);
  assert.equal(knock(0), 2);
  assert.deepEqual([10, 20, 30].map((fall) => show(knock(fall))), ["3", "3.6", "4.1"]);
  assert.ok(stress({ radius: SHARP }) * knock(30) > BORNE.worst + 5); // the first screen: it breaks
  assert.deepEqual([0, 10, 15, 20, 30].map((fall) => snaps(fall) < 3), [false, false, false, true, true]);
  for (const fall of [0, 10, 30]) { // the energy that the load gives up is what the bent arm holds
    const deep = knock(fall) * sag();
    close(10 * (fall + deep), (10 / sag()) * (deep ** 2 / 2), 0.001);
  }
});

test("the swing goes as deep as the sum says, and comes to rest at 1", () => {
  for (const fall of [0, 10, 30]) {
    const all = Array.from({ length: 4000 }, (_, n) => dip(n / 500, fall));
    close(Math.max(...all), knock(fall), 0.01);
    close(dip(deepest(fall), fall), knock(fall), 0.001);
    assert.ok(deepest(fall) < 2);
    close(dip(0, fall), -fall / sag(), 0.001);
    assert.ok(all.every((value, n) => !n || Math.abs(value - all[n - 1]) < 0.05)); // without a jump
  }
  close(dip(120, 10), 1, 0.05);
});

test("what is not known, multiplied", () => {
  close(forgot(), 1.3);
  assert.deepEqual(needs(), { worst: 4.7, daily: 1.6 });
  assert.deepEqual(needs({ fall: 0, grams: 0 }), { worst: 2.4, daily: 1.2 });
});

test("the arm grows: at 18 mm it holds every day", () => {
  assert.deepEqual([10, 18].map((high) => [show(asked(high).worst, 0), show(asked(high).daily)]), [["34", "11.5"], ["21", "4.1"]]);
  assert.deepEqual([10, 12, 14, 16, 18, 20].map((high) => asked(high).daily <= BORNE.daily), [false, false, false, false, true, true]);
  for (const high of [10, 12, 14, 16, 18, 20]) assert.ok(asked(high).worst < BORNE.worst);
  assert.deepEqual([10, 18].map((high) => show(weighs(high), 0)), ["50", "89"]);
  assert.equal(show(knock(10, 18)), "5.2"); // stiffer, so the knock is harder
});

test("a heap of equal prints", () => {
  close(HEAP.reduce((a, b) => a + b) / 100, 51, 0.02);
  assert.equal(broken(51), 50);
  assert.equal(broken(45), 2);
  assert.equal(broken(51 / 1.2), 0);
});

test("motors grow faster than the factor", () => {
  assert.deepEqual([1, 3].map((factor) => Math.round(motors(factor).both)), [342, 1099]);
  close(motors(1).elbow, 110);
  assert.equal(show(MOTOR.asked * MOTOR.spare), "19.4");
  assert.ok(MOTOR.asked * MOTOR.spare < MOTOR.rated);
  assert.equal(BATTERY.label * BATTERY.share, 1700);
  assert.equal(ARM.kilo, 1);
});

test("Practice and Build", () => {
  assert.equal(HOOK.bears / HOOK.holds, 6);
  assert.equal(PART.bears / PART.factor, 15);
  assert.equal(one(BORNE.daily / LATE.daily), 0.8);
  assert.deepEqual([6, 75, 0.17, 5].map(judgeFactor), ["right", "minus", "upside", "wrong"]);
  assert.deepEqual([15, 240, 56, 20].map(judgeLoad), ["right", "times", "minus", "wrong"]);
  assert.deepEqual([5, 3, 6, 2.5].map(judgeHeld), ["right", "few", "wrong", "wrong"]);
});

test("the sums in the text are right", () => {
  for (const language of ["bn", "en"]) {
    const all = JSON.stringify(WORDS[language]).replace(/(\d),(\d{3})/g, "$1$2");
    const sums = [...all.matchAll(/(\d+(?:\.\d+)?(?: [×÷] \d+(?:\.\d+)?)+)(?: (?:N|kg|kg·cm|MPa|g))? = (?:প্রায় |about )?(\d+(?:\.\d+)?)/g)];
    assert.ok(sums.length > 6, `${sums.length} in ${language}`);
    for (const [whole, left, right] of sums) {
      const value = left.split(" ").reduce((sum, part, n, parts) => (n % 2 ? sum : n === 0 ? Number(part) : parts[n - 1] === "×" ? sum * Number(part) : sum / Number(part)), 0);
      const digits = right.split(".")[1]?.length ?? 0;
      assert.equal(value.toFixed(digits), Number(right).toFixed(digits), whole);
    }
  }
});
