// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ADVISED, AGAINST, DRIVER, FLIP, FULL, GATE, HOLDS, INNER, INSIDE, LEAK, PARTS, PULL, divided, fight, guard, judgeAgainst, judgeDown, judgeOwn, judgeUp, maybe, pulled, reads, show, wanders } from "./level.js";
import { ALONE, DOWN, KNOB, STEPS, THINGS, TWO, UP, WIRES, promised, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const TONGUES = ["bn", "en"];
const { brain, guarded, uno, encoder, lights, shifter } = PARTS;

test("the lines of the data sheets, as the text names them", () => {
  assert.deepEqual([brain.high, brain.low, brain.one[0], brain.zero[1]].map((one) => show(one)), ["2.48", "0.83", "2.64", "0.33"]);
  assert.deepEqual([show(brain.one[0] - 2.48), show(brain.low - brain.zero[1])], ["0.16", "0.5"]);
  assert.deepEqual([reads(brain, 1.65), reads(brain, 2.5), reads(brain, 0.8)], [null, 1, 0]);
  assert.equal(show(guarded.bears), show(guarded.volts + 0.5));
});

test("5 V on a pin of 3.3 V: the guard diode, and how many ohms tame it", () => {
  assert.deepEqual([show(INNER), show(guard(0).pin), show(guard(0).amps * 1000)], ["40", "3.8", "30"]);
  assert.ok(guard(1200).amps < ADVISED && guard(1100).amps > ADVISED);
  assert.ok(guard(3000).pin > brain.bears);
  assert.equal(show(((5 - 3 - 0.5) / 500) * 1000), "3"); // goal c
});

test("the divider fits at both ends, and at the 0", () => {
  assert.deepEqual([5, 4.2, 0.4].map((one) => show(divided(one))), ["3.33", "2.8", "0.27"]);
  assert.ok(divided(5) < brain.bears && reads(brain, divided(encoder.one[0])) === 1 && reads(brain, divided(encoder.zero[1])) === 0);
  assert.equal(reads(brain, divided(4, 10000, 15000)), null); // goal d: 5 V fits, 4 V does not
  assert.ok(divided(5, 10000, 15000) < brain.bears);
});

test("3.3 V into parts with 5 V: promised, only lucky, and grey", () => {
  assert.deepEqual([shifter, uno, lights].map((part) => [reads(part, brain.one[0]), reads(part, brain.one[1])]), [[1, 1], [null, 1], [null, null]]);
  assert.equal(reads(lights, shifter.one[0]), 1);
});

test("an open pin holds next to nothing, and wanders through all three parts within three seconds", () => {
  assert.equal(show(((HOLDS * 3.3) / 0.012) * 1e9, 2), "0.55"); // half a billionth of a second of an LED's 12 mA
  assert.ok(GATE / HOLDS > 780 && GATE / HOLDS < 900);
  for (const near of [null, "hand", "cable"]) {
    const seen = new Set(Array.from({ length: 300 }, (_, n) => reads(brain, wanders(n / 100, near))));
    assert.equal(seen.size, 3, String(near));
    for (let time = 0; time < 60; time += 0.05) assert.ok(wanders(time, near) >= 0 && wanders(time, near) <= 3.3, `${near} at ${time}`);
  }
  assert.equal(new Set([0, 1, 2, 3].map((n) => maybe(n * FLIP))).size, 2);
});

test("a pull-up of any size", () => {
  assert.deepEqual([show(pulled(100).amps * 1000), show(pulled(1e6).volts), show(pulled(PULL).amps * 1000)], ["33", "2.3", "0.33"]);
  assert.equal(reads(brain, pulled(1e6).volts), null);
  assert.equal(show(INSIDE * LEAK, 3), "0.045");
  for (const ohms of [100, 1000, PULL, 1e5]) assert.equal(reads(brain, pulled(ohms).volts), 1);
  assert.deepEqual([show((3.3 / 2200) * 1000), show((3.3 / 47) * 1000, 0), show(2.2e6 * 0.5e-6)], ["1.5", "70", "1.1"]); // goals f and g
});

test("two outputs against each other", () => {
  assert.deepEqual([show(fight.amps, 1), show(fight.volts, 1), show(3.3 / fight.amps, 0)], ["0.1", "1.7", "34"]);
  assert.equal(reads(brain, fight.volts), null);
});

test("Practice", () => {
  const pin = divided(3.3, AGAINST.upper, AGAINST.lower);
  assert.equal(show(pin), "2.24");
  assert.equal(reads(brain, pin), null);
  assert.deepEqual([pin, 1.06, 3.3, 1.65, 14.7, 3].map(judgeAgainst), ["right", "turned", "all", "half", "sum", "wrong"]);
  assert.ok(reads(DRIVER, brain.one[0]) === 1 && reads(DRIVER, brain.zero[1]) === 0 && DRIVER.one[1] > brain.bears);
  assert.deepEqual([show(divided(DRIVER.one[0])), show(divided(DRIVER.one[1]))], ["3", "3.33"]);
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [ALONE, DOWN, UP, TWO, KNOB];
const isHole = (name) => HOLES.includes(name);

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted, whoever presses", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(isHole(hole) || hole.startsWith("battery"), `there is no ${hole}`);
      const spot = (name) => (isHole(name) ? strip(name) : name);
      const keys = [...lies].filter((name) => THINGS[name]?.kind === "key").map((name) => THINGS[name].legs.slice(0, 2));
      const knob = lies.has("knob") ? [["E2", "E4"]] : []; // turned to one end; the other end is only another wire
      const pairs = [...keys, ...knob, ...[...lies].filter((name) => WIRES[name] || ["fet", "led"].includes(THINGS[name].kind)).map((name) => WIRES[name] ?? THINGS[name].legs.slice(-2))].map((pair) => pair.map(spot));
      const near = new Set(["battery +"]);
      for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
      assert.ok(!near.has("battery −"), `step ${one}, line ${count}: no resistor between + and −`);
    }
    const [now, next] = [table(one, done(lines.length)), STEPS[STEP[n + 1]]];
    if (next) assert.deepEqual([[...now.lies].sort(), now.cells], [[...next.begins].sort(), next.cells], `after step ${one}`);
  });
});

test("the LED does what the text says", () => {
  const shines = (step, count, pressed) => {
    const now = table(step, done(count));
    return volts(now, pressed ?? now.pressed).amps > 0.001;
  };
  assert.deepEqual([6, 7, 8].map((count) => shines(ALONE, count)), [false, true, true]);
  assert.deepEqual([shines(DOWN, 1, []), shines(DOWN, 2, ["left"])], [false, true]);
  assert.deepEqual([shines(UP, 4, []), shines(UP, 4, ["left"])], [true, false]);
  assert.deepEqual([3, 4, 5, 6].map((count) => shines(TWO, count)), [true, false, false, false]);
  assert.deepEqual([4, 5].map((count) => shines(KNOB, count)), [false, true]);
});

test("what the meter shows is what the text foretells", () => {
  const read = (step, count, begins) => {
    const now = table(step, done(count));
    const { high } = volts(now, [], begins);
    return high[now.probes[0]] - high[now.probes[1]];
  };
  assert.deepEqual([read(DOWN, 3), read(UP, 5), read(KNOB, 6)], [0, FULL, 2]);
  assert.deepEqual([judgeDown(0), judgeUp(FULL), judgeUp(4.8), judgeOwn(2), judgeOwn(3.8)], Array(5).fill("right"));
  assert.deepEqual([judgeDown(6), judgeUp(0), judgeOwn(0.2), judgeOwn(6), judgeUp(9)], ["up", "down", "low", "high", "wrong"]);
  assert.equal(show((FULL / PULL) * 1000), "0.6");
  assert.deepEqual([promised(2)[0], promised(3.8)[0]], [{ name: "IRLZ44N", low: 1, high: 4 }, { name: "IRFZ44N", low: 2, high: 10 }]);
  assert.deepEqual([show(divided(FULL, 1000, 330), 1), show(divided(FULL, 330, 1000), 1)], ["1.5", "4.5"]); // without a knob
});

test("the text names the same holes and rails as the picture", () => {
  const RAILS = [["P", /\+ rail/], ["N", /− rail/]];
  for (const tongue of TONGUES) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], probes, take = [] } = STEPS[one].lines[n];
    const meant = [...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(probes ?? [])].filter(isHole);
    const named = words.match(/\b[A-J]\d+\b/g) ?? [];
    for (const hole of named) assert.ok(meant.includes(hole), `${tongue}, step ${one}, line ${n + 1}: ${hole}`);
    for (const hole of meant.filter((name) => /^[A-J]/.test(name) && !take.some((other) => (WIRES[other] ?? THINGS[other].legs).includes(name)))) assert.ok(named.includes(hole), `${tongue}, step ${one}, line ${n + 1} does not name ${hole}`);
    for (const [rail, name] of RAILS) if (meant.some((hole) => hole[0] === rail)) assert.match(words, name, `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const all = JSON.stringify(WORDS[tongue]);
    for (const one of ["3.3 × 0.75 = 2.48 V", "3.3 × 0.25 = 0.83 V", "0.16 V", "0.8 V ÷ 0.02 A = 40 Ω", "1.2 V ÷ 40 Ω = 0.03 A", "45000 Ω × 1 µA = 0.045 V", "3.3 ÷ 34", "3.3 × 10 ÷ 14.7 = 2.24 V", "6 ÷ 10000 = 0.0006 A", "6 × 330 ÷ 1330 = 1.5 V", "1200 Ω", "33 mA"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
  }
});
