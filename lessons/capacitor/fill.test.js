// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuits that it asks people to build, tick by tick.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, BENCH, BURST, CIRCUIT, FULL, LAMP, SERVO, WIRES as BARE, energy, holds, judgeOwn, judgeServo, judgeTau, judgeTen, needs, show, sinks, step, tau, volts } from "./fill.js";
import { GLOW, LEADS, OWN, PUT, SLOW, STEPS, THINGS, WIRES, table, ways } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));

test("τ = R × C", () => {
  close(tau(CIRCUIT.ohms, CIRCUIT.farads), 1);
  close(tau(ASKED.ohms, ASKED.farads), 4.7);
  close(tau(BENCH.ohms, BENCH.farads), 10);
  assert.equal(show(volts(1, 1, FULL)), "3.8");
  assert.equal(show(volts(5, 1, FULL)), "6");
  assert.equal(show(volts(1, 1, 0, FULL)), "2.2");
});

test("what it holds", () => {
  close(holds(1000e-6, 5), 0.005, 1e-6); // 5 mA for a second
  assert.equal(show(energy(1000e-6, 6), 3), "0.018");
  close(energy(120e-6, 330), 6.5, 0.05); // the flash of a camera
  close(FULL / BARE, 30, 1e-9);
});

test("the burst, as in the wiki: 0.7 A for 1 ms with 0.3 V takes 2,300 µF", () => {
  close(needs(BURST.amps, BURST.long, BURST.volts - BURST.least) * 1e6, 2333, 1);
  assert.equal(show(sinks(BURST.amps, BURST.long, 1000e-6)), "0.7");
  assert.equal(show(sinks(BURST.amps, BURST.long, 2400e-6), 2), "0.29");
  close(needs(SERVO.amps, SERVO.long, SERVO.drop) * 1e6, 2000);
});

test("in small steps it runs along the same line", () => {
  let now = 0;
  for (let n = 0; n < 60; n++) now = step(now, 1 / 60, CIRCUIT.farads, [[FULL, CIRCUIT.ohms]]);
  close(now, volts(1, 1, FULL), 0.001);
});

const STEP = [PUT, GLOW, SLOW, OWN];
test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(one|pin) /.test(hole), `there is no ${hole}`);
      assert.ok([...lies].filter((name) => WIRES[name] && !LEADS.includes(name)).length <= 3, "three wires are enough");
      const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
      const pairs = [...lies].filter((name) => WIRES[name]).map((name) => WIRES[name].map(spot));
      const near = new Set(["one +"]);
      for (let turn = 0; turn < 8; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
      assert.ok(!near.has("one −"), `step ${one}, line ${count}: shorted`);
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(one, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${one}`);
  });
});

test("the can sits with its long leg on the +, and each way really leads there", () => {
  const spot = Object.fromEntries(Object.entries({ ...THINGS }).map(([name, { legs }]) => [name, legs.map(strip)]));
  const plus = spot.can[0];
  assert.equal(spot.can[1], "-");
  assert.ok([spot.front[0], spot.drain[0], spot.slow[0], strip(WIRES.feed[1]), strip(WIRES.red[0])].every((one) => one === plus), "all of them join its +");
  assert.equal(spot.drain[1], "-");
  assert.equal(spot.led[0], spot.front[1]);
  assert.equal(spot.led[1], "-");
  assert.equal(strip(WIRES.feedSlow[1]), spot.slow[1]);
  assert.equal(strip(WIRES.black[1 - 1]), "-");
});

test("the light fades for a second or two, and after ten seconds the meter shows 3.8 V", () => {
  const kinds = { full: FULL, bare: BARE, slow: BENCH.ohms, drain: BENCH.drain, lamp: LAMP.volts };
  let now = step(0, 2, LAMP.farads, ways(table(GLOW, done(1)), kinds));
  assert.ok(now > 5.9);
  now = step(now, 1, LAMP.farads, ways(table(GLOW, done(2)), kinds));
  assert.ok(now > 2.1 && now < 2.4, `${now}`);
  now = step(2, 10, BENCH.farads, ways(table(SLOW, done(4)), kinds));
  assert.ok(now < 0.01, "the drain empties it");
  now = step(0, 10, BENCH.farads, ways(table(SLOW, done(6)), kinds));
  assert.equal(show(now), "3.8");
  assert.ok((FULL - LAMP.volts) / LAMP.ohms < 0.02, "less than the 20 mA that an LED bears");
});

test("the text names the same holes and rails as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [] } = STEPS[one].lines[n];
    const meant = add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).sort(), meant.filter((hole) => /^[A-J]\d/.test(hole)).sort(), `${tongue}, step ${one}, line ${n + 1}`);
    if (add.length) for (const [rail, name] of [["+", /\+ rail/], ["-", /− rail/]]) assert.equal(name.test(words), meant.some((hole) => hole[0] === rail), `${tongue}, step ${one}, line ${n + 1}: ${name}`);
  });
});

test("what the replies say", () => {
  assert.deepEqual([4.7, 4700, 23.5, 0.0047, 3].map(judgeTau), ["right", "micro", "five", "kilo", "wrong"]);
  assert.deepEqual([2000, 0.002, 2000000, 1000, 77].map(judgeServo), ["right", "unit", "seconds", "half", "wrong"]);
  assert.deepEqual([3.8, 3, 0, 1.5, 5.6, 60].map(judgeTen), ["right", "right", "none", "early", "full", "wrong"]);
  assert.deepEqual([1000, 0.001, 100, 7].map((one) => judgeOwn(one, 10)), ["right", "farads", "point", "wrong"]);
});
