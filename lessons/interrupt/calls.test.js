import assert from "node:assert/strict";
import { test } from "node:test";

import { BUILD as CIRCUIT } from "../two-jobs/programs.js";
import { WIRES } from "../two-jobs/table.js";
import { A_SECOND, A_TURN, BACK, BEAT, COST, EDGES, EVERY, HARD, IN, INSIDE, LOOKS, PRINT, QUIET, ROUND, ROUNDS, SUM, TAPS, TEARS, TIMER, TORN, WHEEL, beside, busy, counted, filled, gaps, high, judgeHalf, judgeLooked, judgeMany, judgeMissed, judgeQuiet, judgeTorn, polled, pulses, readings, served, show, torn } from "./calls.js";
import { BUILD, ISR, SHOWN } from "./programs.js";
import { WORDS } from "./words.js";

const near = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const said = (part, n) => JSON.stringify(WORDS.en[part][n]);
const tenths = (from, to) => Array.from({ length: Math.round((to - from) * 10) + 1 }, (_, n) => from + n / 10);

test("the wheel gives 330 pulses a turn, 808 a second, one every 1.24 ms", () => {
  assert.equal(A_TURN, 330);
  near(A_SECOND, (WHEEL.speed / (Math.PI * 0.065)) * 330, 1e-9);
  near(A_SECOND, 808, 0.5);
  near(EVERY, 1.24);
  near(EVERY / 2, 0.62);
  near((Math.PI * WHEEL.across) / A_TURN, 0.62); // mm of way for each pulse
  assert.match(said("learn", 3), /every 1.24 ms, 808 times a second/);
});

test("with rounds of 7 ms one of 17 pulses is counted, and all as soon as a round is shorter than half a pulse", () => {
  assert.equal(pulses().length, 17);
  assert.deepEqual(polled(ROUND).looks, [0, 7, 14, 21]);
  assert.deepEqual(polled(ROUND).counts, [7]);
  for (const round of tenths(0.1, 0.6)) assert.equal(polled(round).counts.length, 17, `${round} ms`);
  for (const round of tenths(0.7, 7)) assert.ok(polled(round).counts.length < 17, `${round} ms`);
  for (const at of pulses()) assert.ok(high(at + 0.01) && !high(at - 0.01));
});

test("a call costs 82 beats of an Uno, 11 of them by the chip itself", () => {
  near(IN + BACK, 82 * BEAT, 1e-9);
  assert.equal(COST, 5.125);
  assert.equal(HARD.reduce((sum, one) => sum + one), 11);
  near(busy(A_SECOND), 4.1, 0.05);
  near(busy(A_SECOND) / 10, 0.4, 0.05);
  near(1e6 / COST, 195000, 200);
  near(busy(100000) / 1000, 0.5, 0.02);
});

test("what is done at once loses nothing, and what is slow loses pulses", () => {
  const lost = (what) => filled(what).lost.filter(({ who }) => !who).length;
  assert.equal(lost("count"), 0);
  assert.deepEqual([lost("sum"), lost("print")], [9, 12]);
  for (const what of ["count", "sum", "print"]) {
    const served = filled(what).runs.filter(({ who }) => !who).length;
    assert.ok([0, 1].includes(pulses().length - served - lost(what)), what); // one may still wait at the end
  }
  near(PRINT, 5.2, 0.01);
  assert.equal(filled("sum").runs.filter(({ who }) => who).length, 0); // the clock never gets its turn
  for (let at = 0; at < EVERY; at += 0.05) assert.ok([2, 3].includes(Math.floor((at + SUM) / EVERY))); // so many pulses come in 3 ms
  assert.deepEqual(Object.keys(INSIDE), ["count", "sum", "print"]);
});

test("one ISR runs at a time, and each pulse is either served or lost", () => {
  for (const what of ["count", "sum", "print"]) {
    const { runs } = filled(what);
    runs.slice(1).forEach((one, n) => assert.ok(one.from >= runs[n].to - 1e-9));
  }
  const { runs, lost } = served([{ times: [1, 1.2, 1.4], lasts: 0.1 }, { times: [1], lasts: 1 }], 5);
  assert.deepEqual(runs.map(({ who }) => who), [0, 1, 0]); // the first in the list goes first, and what waits is served once
  assert.deepEqual(lost, [{ at: 1.4, who: 0 }]);
});

test("beside a timer's ISR of up to 1.2 ms nothing is lost, beyond it something is", () => {
  for (const lasts of [0.2, 0.4, 0.6, 0.8, 1, 1.2]) assert.equal(beside(lasts).lost.length, 0, `${lasts} ms`);
  for (let lasts = 1.4; lasts <= 6; lasts += 0.2) assert.ok(beside(lasts).lost.length > 0, `${lasts} ms`);
});

test("one of five moments tears 255 into 511, and 1023 into 1279", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((at) => torn(TEARS, at)), [256, 511, 255, 255, 255]);
  assert.deepEqual([0, 1, 2, 3, 4].map((at) => torn(TORN, at)), [1024, 1279, 1023, 1023, 1023]);
  const real = new Uint32Array([TORN]);
  const [first] = new Uint8Array(real.buffer); // the low byte first, here as on an Uno
  real[0] += 1;
  const rest = new Uint8Array(real.buffer);
  assert.equal(new Uint32Array(new Uint8Array([first, ...rest.slice(1)]).buffer)[0], torn(TORN, 1));
});

test("a press is counted five times, twice, and once", () => {
  assert.deepEqual(["bare", "quiet", "half"].map((how) => counted(how).counts.length), [9, 2, 1]);
  assert.equal(counted("bare").counts.filter((at) => at < 100).length, 5);
  for (const [press, letGo] of [EDGES]) assert.ok(press[0].falls && !letGo[0].falls && press.at(-1).falls && !letGo.at(-1).falls);
  assert.ok(QUIET > 3 * 6.2); // the longest bounce of 18 switches
});

test("the timer reads every 10 ms, the loop when its round lets it, and each sum comes before the next reading", () => {
  assert.deepEqual(gaps(readings(true).reads), [TIMER, TIMER]);
  assert.deepEqual(gaps(readings(false).reads), [10, 15]);
  assert.ok(Math.max(...ROUNDS) < TIMER);
  const { reads, sums } = readings(true);
  sums.forEach((at, n) => assert.ok(at >= reads[n] && at < reads[n] + TIMER));
});

test("Practice and Build answer what people write", () => {
  assert.deepEqual([9, 10, 1, 450, 4].map(judgeMissed), ["right", "come", "seen", "second", "wrong"]);
  assert.deepEqual([1279, 1023, 1024, 255, 4, 7].map(judgeTorn), ["right", "whole", "whole", "part", "part", "wrong"]);
  assert.equal(LOOKS, 5);
  assert.equal(TAPS.count / TAPS.second, 5);
  assert.deepEqual([0, 1, 5, 6, 1.5, -1].map(judgeLooked), ["right", "right", "right", "many", "wrong", "wrong"]);
  assert.deepEqual([923, 11, 10, 9].map(judgeMany), ["right", "right", "clean", "few"]);
  assert.deepEqual([19, 20, 10, 8, 40].map(judgeQuiet), ["right", "right", "clean", "few", "many"]);
  assert.deepEqual([10, 9, 12, 20].map(judgeHalf), ["right", "near", "near", "wrong"]);
  for (const part of ["practice", "build"]) for (const { replies } of WORDS.en[part]) if (replies && !Array.isArray(replies)) assert.ok(replies.right && replies.empty);
});

test("the programs use the pins of the circuit, and every number that an ISR shares is volatile", () => {
  const pins = [WIRES.pinA, WIRES.pinB, WIRES.pinC, WIRES.pinKey].map(([pin]) => pin);
  for (const [name, source] of Object.entries(BUILD)) {
    assert.ok(source.includes(`A = ${pins[0]}, B = ${pins[1]}, C = ${pins[2]}, BUTTON = ${pins[3]}`), name);
    if (name === "looks") assert.ok(!source.includes("attachInterrupt"));
    else {
      assert.ok(/volatile uint32_t called/.test(source) && /noInterrupts\(\);\n( {2}if .*\n)? {2}uint32_t copy = called;\n {2}interrupts\(\);/.test(source), name);
      assert.ok(source.includes(ISR[name]), name);
      assert.doesNotMatch(ISR[name], /delay|Serial/);
    }
  }
  for (const pin of pins) assert.ok(CIRCUIT.parts.includes(`"esp:${pin}"`));
  assert.ok(BUILD.looks.includes(SHOWN.look));
});

test("numbers as people write them", () => assert.deepEqual([show(1000), show(100000), show(5.125, 1), show(51.25, 1)], ["1000", "100,000", "5.1", "51.3"]));
