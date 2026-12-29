// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuit that it asks people to build, tick by tick.
import assert from "node:assert/strict";
import { test } from "node:test";
import { step } from "../capacitor/fill.js";
import { HOLES, strip } from "../drawing/parts.js";
import { ARM, ASKED, BENCH, HUM, LOADED, METER, MOTOR, NEAR, PAIR, SELDOM, SIZES, TIDE, between, coded, cutoff, hertz, judgeCutoff, judgeHum, judgeSink, late, loaded, passes, percent, shareFor, show, signal, tauOf } from "./filter.js";
import { looksLike } from "../waves-and-frequency/waves.js";
import { LEADS, MOVE, PUT, QUICK, SAY, SLOW, STEPS, THINGS, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const cutOf = (micro, kilo = PAIR.kilo) => cutoff(tauOf({ kilo, micro }));
const ours = cutOf(PAIR.micro);

/** A resistor and a capacitor in small steps of time, without any formula of waves: the highest value of the last waves, and how late it comes. */
function simulated(f, { kilo, micro }) {
  const [every, waves] = [1 / f / 4000, 12];
  let [height, top, at] = [0, 0, 0];
  for (let t = 0; t < waves / f; t += every) {
    height = step(height, every, micro * 1e-6, [[Math.sin(2 * Math.PI * f * (t + every / 2)), kilo * 1000]]);
    if (t > (waves - 1) / f && height > top) [top, at] = [height, t + every - (waves - 1) / f - 0.25 / f];
  }
  return { top, at };
}

test("what gets through, and how late: the formulas say the same as a simulated resistor and capacitor", () => {
  for (const f of [1, 3.4, 40]) {
    const { top, at } = simulated(f, PAIR);
    close(top, passes(f, ours), 0.01);
    close(at, late(f, ours), 0.002 / f + 0.0005);
  }
  close(passes(ours, ours), 0.7071, 0.0001);
  close(passes(10 * ours, ours), 0.0995, 0.0001);
});

test("the numbers that the text of Learn says", () => {
  assert.equal(hertz(ours), "3.4");
  assert.deepEqual([ARM.hertz, ours, 2 * ours, 10 * ours, MOTOR.hertz].map((f) => percent(passes(f, ours))), ["96", "71", "45", "10", "8"]);
  assert.deepEqual([hertz(2 * ours), hertz(10 * ours)], ["6.8", "34"]);
  close(passes(3 * ours, ours), 1 / 3, 0.02);
  assert.equal(show(tauOf(PAIR) * 1000, 0), "47");
  assert.equal(show(1 / (2 * Math.PI), 2), "0.16");
  close(3.4 / 40, 0.085, 1e-9);
  assert.equal(show(100 * passes(MOTOR.hertz, ours)), "8.4");
  assert.ok(ours >= 3 * ARM.hertz && ours <= MOTOR.hertz / 10 && passes(ARM.hertz, 3 * ARM.hertz) > 0.94, "the rule to choose a cut-off");
  close(late(0.2, ours), tauOf(PAIR), 0.0005); // far below the cut-off it comes one τ late
  assert.deepEqual([32, 64].map((f) => percent(passes(f, ours))), ["11", "5"]);
  close((0.16 / 3.4 / 10000) * 1e6, 4.7, 0.01);
  close((0.16 / 6 / 10000) * 1e6, 2.7, 0.04);
  assert.deepEqual(SIZES.map((micro) => hertz(cutOf(micro))), ["16", "7.2", "3.4", "1.6", "0.72"]);
  assert.deepEqual(SIZES.filter((micro) => passes(MOTOR.hertz, cutOf(micro)) < 0.1 && passes(ARM.hertz, cutOf(micro)) > 0.9), [4.7], "only one does what the text asks for");
  assert.equal(percent(passes(MOTOR.hertz, cutOf(22))), "2");
  assert.equal(show(late(ARM.hertz, cutOf(22)), 2), "0.15");
});

test("the water: the slow wave goes through, the fast one hardly", () => {
  const far = (waves) => waves.reduce((all, { hertz: f, tall }) => all + tall * passes(f, cutoff(TIDE.tau)), 0);
  assert.ok(far(TIDE.slow) > 1.7 && far(TIDE.fast) < 0.4);
});

test("code with share = step ÷ τ makes the same line as the parts", () => {
  const waves = [ARM, MOTOR];
  const off = (share) => Math.max(...coded(waves, share).map(([t, v]) => Math.abs(v - signal(t, waves, ours))));
  assert.equal(show(shareFor(tauOf(PAIR)), 3), "0.021");
  assert.ok(off(0.021) < 0.01, `${off(0.021)}`);
  assert.ok(off(0.06) > 0.1);
});

test("99 Hz read 100 times a second looks like 1 Hz, and gets through a filter in code", () => {
  assert.equal(looksLike(SELDOM.hertz, SELDOM.readings), 1);
  close(signal(0.25, [SELDOM]), -SELDOM.tall, 0.001);
  assert.ok(passes(1, ours) > 0.95 && passes(SELDOM.hertz, ours) < 0.04);
});

test("the sums of Practice", () => {
  close(tauOf(ASKED), 0.015, 1e-9);
  assert.equal(show(cutoff(tauOf(ASKED))), "10.6");
  assert.equal(show(0.16 / 0.015), "10.7");
  close(HUM.tall * passes(HUM.hertz, 6), HUM.left, 0.001);
  close(HUM.tall * passes(HUM.hertz, 60), 0.35);
  assert.deepEqual([5, 1].map((cut) => [NEAR.moves, NEAR.shakes].map((f) => percent(passes(f, cut)))), [["71", "53"], ["20", "12"]]);
  close(loaded(LOADED.volts, 10000, LOADED.ohms), 0.2, 1e-9);
  close(loaded(LOADED.volts, 100, LOADED.ohms), 2, 1e-9);
});

test("the numbers of Build", () => {
  const long = (ohms) => ohms * BENCH.farads;
  assert.equal(show(cutoff(long(BENCH.slow)), 3), "0.016");
  assert.equal(show(cutoff(long(BENCH.quick)), 2), "0.48");
  assert.equal(show(0.25 / cutoff(long(BENCH.slow)), 0), "16");
  assert.equal(show(0.025 / cutoff(long(BENCH.slow))), "1.6");
  assert.deepEqual(between(2, long(BENCH.slow)).map((one) => show(one)), ["2.7", "3.3"]);
  assert.deepEqual(between(20, long(BENCH.slow)).map((one) => show(one)), ["0.7", "5.3"]);
  assert.deepEqual(between(2, long(BENCH.quick)).map((one) => show(one)), ["0", "6"]);
  close(3 - step(3, 2, BENCH.farads, [[0, BENCH.slow]]), 0.54);
  close(step(0, 7, BENCH.farads, [[BENCH.full, BENCH.slow]]), 3, 0.05);
  assert.equal(show(Math.exp(-20 / long(BENCH.slow)), 2), "0.14");
  close(2 / long(BENCH.quick), 6, 0.1);
  assert.equal(show(BENCH.full * passes(0.25, cutoff(long(BENCH.slow)))), "0.4"); // as a smooth wave
  assert.equal(METER / BENCH.slow, 1000);
});

const STEP = [PUT, SAY, QUICK, SLOW, MOVE];
test("no two things are in one hole, and nothing is ever shorted", () => {
  for (const one of STEP) for (let count = 0; count <= STEPS[one].lines.length; count++) {
    const { lies } = table(one, done(count));
    const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
    assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
    for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(one|pin) /.test(hole), `there is no ${hole}`);
    assert.ok([...lies].filter((name) => WIRES[name] && !LEADS.includes(name)).length <= 3, "three wires are enough");
    assert.ok(!(lies.has("low") && lies.has("high")), "the hand wire is in one rail");
    const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
    const pairs = [...lies].filter((name) => WIRES[name]).map((name) => WIRES[name].map(spot));
    const near = new Set(["one +"]);
    for (let turn = 0; turn < 8; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
    assert.ok(!near.has("one −"), `step ${one}, line ${count}: shorted`);
  }
  assert.deepEqual([...table(PUT, done(STEPS[PUT].lines.length)).lies].sort(), [...STEPS[SAY].begins].sort());
});

test("it is a filter: the resistor between hand and capacitor, the meter at the capacitor", () => {
  const [plus, minus] = THINGS.can.legs.map(strip);
  assert.equal(minus, "-");
  for (const name of ["slow", "quick"]) {
    assert.equal(strip(THINGS[name].legs[0]), plus);
    for (const wire of ["low", "high"]) assert.equal(strip(WIRES[wire][1]), strip(THINGS[name].legs[1]));
  }
  assert.equal(strip(WIRES.red[0]), plus);
  assert.deepEqual([strip(WIRES.black[0]), strip(WIRES.low[0]), strip(WIRES.high[0])], ["-", "-", "+"]);
});

test("the text names the same holes and rails as the picture", () => {
  for (const tongue of ["bn", "en"]) WORDS[tongue].build[PUT].ticks.forEach((words, n) => {
    const { add = [] } = STEPS[PUT].lines[n];
    const meant = add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).sort(), meant.filter((hole) => /^[A-J]\d/.test(hole)).sort(), `${tongue}, line ${n + 1}`);
    if (add.length) for (const [rail, name] of [["+", /\+ rail/], ["-", /− rail/]]) assert.equal(name.test(words), meant.some((hole) => hole[0] === rail), `${tongue}, line ${n + 1}: ${name}`);
  });
  for (const tongue of ["bn", "en"]) for (const one of STEP) assert.equal(WORDS[tongue].build[one].ticks?.length ?? 0, STEPS[one].lines.length);
});

test("what the replies say", () => {
  assert.deepEqual([10.6, 10.7, 11, 15, 0.015, 66.7, 10700, 3].map(judgeCutoff), ["right", "right", "right", "tau", "tau", "turn", "zeros", "wrong"]);
  assert.deepEqual([6, 4, 60, 600, 1, 30].map(judgeHum), ["right", "low", "same", "above", "late", "wrong"]);
  assert.deepEqual([0.6, 0.54, 3, 1.2, 2.4, 0.2, 0.5, 9].map(judgeSink), ["right", "right", "all", "whole", "left", "share", "right", "wrong"]);
});
