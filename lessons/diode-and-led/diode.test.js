// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { COMPARE, COOLER, FRESH, FULL, LEDS, LIMIT, PARTS, SAVER, SMALL, SOLD, USED, choose, flash, flows, guard, judgeBack, judgeBlue, judgeLed, judgeRest, judgeThird, keeps, mA, settle, show } from "./diode.js";
import { BACK, FORTH, GLOW, GUARD, STEPS, THINGS, WIRES, WRONG, loop, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);

test("the curves meet what the makers' tables say", () => {
  assert.ok(keeps("rect", 1000) < PARTS.rect.most && keeps("schottky", 1000) < PARTS.schottky.most);
  close(keeps("red", LEDS.red.at), LEDS.red.step, 0.02);
  for (const part of ["rect", "schottky", "red"]) for (const milli of [2, 11, 60]) close(flows(part, keeps(part, milli)), milli, 1e-6);
});

test("the step of the 1N4007: a wall near 0.6 V, and a resistor is a straight line", () => {
  assert.equal(mA(flows("rect", 0.3)), "0");
  assert.equal(mA(flows("rect", 0.6)), "7");
  assert.equal(mA(flows("rect", 0.65)), "17");
  assert.ok(flows("rect", 0.65) > 2 * flows("rect", 0.6));
  assert.equal(1000 / COMPARE, 20);
});

test("0.2 V more almost double the current of an LED", () => {
  assert.equal(show(flows("red", 2.2), 0), "37");
  close(flows("red", 2), LIMIT, 1);
  assert.ok(flows("red", 2.2) / flows("red", 2) > 1.9);
});

test("with 330 Ω the battery may be new or used", () => {
  assert.deepEqual([USED, FRESH].map((cell) => mA(settle(4 * cell, SAVER, "red").milli)), ["9", "14"]);
  for (const [battery, ohms] of [[4.8, 150], [6, 330], [6.4, 1000]]) {
    const { milli, each, rest } = settle(battery, ohms, "red");
    close(each[0] + rest, battery, 1e-6); // KVL
    close(milli, flows("red", each[0]), 0.01); // and the dot lies on the line
  }
});

test("a higher step where a flash of light holds more energy, and never less than that", () => {
  const all = Object.values(LEDS);
  all.forEach(({ step, nm }, n) => {
    assert.ok(step > flash(nm), `${step} V for ${nm} nm`);
    if (n) assert.ok(step > all[n - 1].step && flash(nm) > flash(all[n - 1].nm));
  });
});

test("which resistor", () => {
  const { left, exact, sold, real } = choose(FULL, LEDS.red.step, 12);
  assert.deepEqual([left, Math.round(exact), sold, mA(real)], [4, 333, 390, "10"]);
  assert.equal(choose(9, 2.6, 16).sold, 470); // goal d)
  for (const { step } of Object.values(LEDS)) for (let want = 5; want <= 20; want++) {
    const own = choose(FULL, step, want);
    assert.ok(SOLD.includes(own.sold) && own.sold >= own.exact - 0.01 && own.real <= want + 0.01);
  }
});

test("on the maker's scale from 10 to 20 is as far as from 50 to 100", () => {
  close(Math.log10(3), 1 / 2, 0.03);
  close(Math.log10(20 / 10), Math.log10(100 / 50));
  close(Math.log10(2), 1 / 3, 0.04);
  close(Math.log10(5), 2 / 3, 0.04);
});

test("what the guard takes", () => {
  const [plain, other] = ["rect", "schottky"].map((one) => guard(one, 1));
  assert.deepEqual([show(plain.step), show(plain.left, 1), show(plain.watts)], ["0.9", "5.1", "0.9"]);
  assert.ok(other.step / plain.step < 0.5);
  assert.ok(guard("rect", 2).watts > 1.8 && guard("rect", 2).watts < 2.1);
});

test("Practice: blue in the place of red", () => {
  close(((FULL - LEDS.blue.step) / SAVER) * 1000, 8.18);
  close(((FULL - LEDS.red.step) / SAVER) * 1000, 12.1, 0.05);
  assert.deepEqual([8.2, 0.0082, 12, 18.2, 10, 3].map(judgeBlue), ["right", "amps", "red", "whole", "step", "wrong"]);
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [FORTH, BACK, GLOW, GUARD, WRONG];

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || hole.startsWith("battery"), `there is no ${hole}`);
      const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
      const pairs = [...lies].filter((name) => WIRES[name] || THINGS[name].kind !== "ohms").map((name) => (WIRES[name] ?? THINGS[name].legs).map(spot));
      const near = new Set(["battery +"]);
      for (let turn = 0; turn < 8; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
      assert.ok(!near.has("battery −"), `step ${one}, line ${count}: no resistor between + and −`);
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(one, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${one}`);
  });
});

test("the loop is closed: each part begins in the strip where the one before ends", () => {
  for (const [step, count] of [[FORTH, 4], [BACK, 3], [GLOW, 2], [GLOW, 4], [GUARD, 2]]) {
    const now = table(step, done(count));
    const strips = loop(now).map((name) => (THINGS[name]?.legs ?? WIRES[name]).map(strip));
    if (now.lies.has("turned")) strips[1].reverse(); // it lies in the same strips, but looks the other way
    assert.equal(strips[0][0], "+");
    for (const n of [1, 2]) assert.equal(strips[n][0], strips[n - 1][1]);
    assert.deepEqual(WIRES.out.map(strip), [strips[2][1], "-"]);
  }
});

test("what the meter shows is what the text foretells, and the reply for it is the right one", () => {
  const reads = (step, count) => {
    const now = table(step, done(count));
    const { high } = volts(now);
    return high[now.probes[0]] - high[now.probes[1]];
  };
  const [own, rest] = [reads(FORTH, 6), reads(FORTH, 7)];
  assert.deepEqual([show(own), show(rest)], ["0.65", "5.35"]);
  assert.equal(judgeRest(rest), "right");
  assert.deepEqual([reads(BACK, 4), reads(BACK, 5)], [0, FULL]);
  assert.equal(judgeBack(FULL), "right");
  assert.deepEqual([show(reads(GLOW, 3), 1), show(reads(GLOW, 5), 1)], ["1.9", "1.8"]);
  assert.equal(judgeLed(reads(GLOW, 5)), "right");
  const three = [3, 4, 5].map((count) => reads(GUARD, count));
  assert.equal(show(three[0]), "0.57");
  close(three.reduce((a, b) => a + b), FULL, 1e-6);
  for (const tongue of ["bn", "en"]) assert.ok(WORDS[tongue].build[GUARD].replies.right.includes(`diode ${show(three[0], 1)}, LED ${show(three[1], 1)}, resistor ${show(three[2], 1)} V`));
  assert.equal(judgeThird(three[2]), "right");
  assert.deepEqual([(6 - 1.9) / SAVER, (6 - 1.8) / SMALL].map((amps) => Math.round(amps * 1000)), [12, 4]);
  assert.deepEqual([0, 1, 2].map((count) => volts(table(WRONG, done(count))).milli > 0), [true, false, true], "nothing flows while the battery is backwards");
});

test("a rechargeable or a new battery gets the right reply too", () => {
  for (const cell of [USED, FRESH]) {
    const [one, small, both] = [settle(4 * cell, SAVER, "rect"), settle(4 * cell, SMALL, "red"), settle(4 * cell, SMALL, "rect", "red")];
    assert.deepEqual([judgeRest(one.rest), judgeBack(4 * cell), judgeLed(small.each[0]), judgeThird(both.rest)], ["right", "right", "right", "right"]);
    assert.deepEqual([judgeRest(one.each[0]), judgeThird(both.each[0]), judgeThird(both.each[1])], ["diode", "diode", "led"]);
  }
  for (const judge of [judgeRest, judgeBack, judgeLed, judgeThird]) assert.deepEqual([0, 60].map(judge), ["none", "off"]);
});

test("the text names the same holes and rails as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], probes, take } = STEPS[one].lines[n];
    const meant = [...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(probes ?? [])];
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).sort(), meant.filter((hole) => /^[A-J]\d/.test(hole)).sort(), `${tongue}, step ${one}, line ${n + 1}`);
    if (!take?.includes("feed")) for (const [rail, name] of [["+", /\+ rail/], ["-", /− rail/]]) assert.equal(name.test(words), meant.some((hole) => hole[0] === rail), `${tongue}, step ${one}, line ${n + 1}: ${name}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of ["bn", "en"]) {
    const { learn, practice } = WORDS[tongue];
    const all = JSON.stringify(learn);
    for (const { step } of Object.values(LEDS)) assert.ok(all.includes(`${step} V`));
    for (const one of ["37 mA", `${PARTS.rect.back} V`, `${PARTS.schottky.back} V`, `${PARTS.rect.leaks} mA`, `${4 * USED} V`, `${4 * FRESH} V`, `${COOLER} V`]) assert.ok(all.includes(one), one);
    assert.ok(practice[2].replies.right.includes("8.2 mA"));
  }
});
