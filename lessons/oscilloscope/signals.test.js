// Run with: npm test
// The numbers of this lesson, the sums that its text does, and what each knob of Practice 2 is told.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Sweep, crossing } from "../drawing/trigger.js";
import { heard } from "./ear.js";
import { ASKED, BIT, BOUNCE, BRAIN, DROP, EIGHT, FIRST, LIMITS, LOOKS, METER, MOTOR, SAG, SENSOR, TONE, WEAK, bits, bounces, brain, filling, judgeKnobs, judgeOften, judgeWaves, knocks, mean, perSecond, poor, sensor, starting, tone } from "./signals.js";
import { WORDS } from "./words.js";

const near = (one, other, by = 0.01) => assert.ok(Math.abs(one - other) <= by, `${one} is not ${other}`);
const both = (part, n) => [WORDS.bn, WORDS.en].map((one) => JSON.stringify(one[part][n]));
const says = (part, n, ...parts) => both(part, n).forEach((words) => parts.forEach((one) => assert.ok(words.includes(one), `${one} is not in ${part} ${n + 1}`)));

test("Learn 1: the brain dips to 2.6 V, below the 3.0 V that it needs, and the meter does not see it", () => {
  near(DROP, 0.7, 1e-9);
  const signal = brain(0.1);
  const lowest = Math.min(...Array.from({ length: 4000 }, (_, n) => signal(0.1 + n * 1e-6)));
  near(lowest, 2.6, 0.001);
  assert.ok(lowest < BRAIN.least);
  const shown = mean(signal, 0);
  assert.equal(shown.toFixed(2), "3.30");
  near(BRAIN.volts - shown, 0.003, 0.0005);
  assert.equal(Math.round(METER), 3);
  says("learn", 0, "2.6 V", "0.003 V", "3.30 V");
  says("learn", 9, "0.7 A × 1 ms ÷ 1000 µF = 0.7 V", "2.8", "4.4 V");
});

test("Learn 3 and 4: 3 V, and 4 ms are 250 Hz", () => {
  assert.equal(Math.max(...Array.from({ length: 400 }, (_, n) => sensor(n * 1e-5))), 3);
  near(crossing(sensor, { level: 1.5, rising: true }, 0.0015, 0.02, 1e-5), SENSOR.every, 1e-6);
  assert.equal(perSecond(SENSOR.every), 250);
  says("learn", 3, "4 ms = 0.004 s");
});

test("Learn 6: up the capacitor fills, down it empties", () => {
  const [up, down] = [true, false].map((rising) => crossing(filling, { level: 3, rising }, 0.0201, 0.0601, 1e-5));
  assert.ok(filling(up + 0.003) > 5.5 && filling(down + 0.003) < 0.5);
});

test("Learn 9: the analyzer takes the dip for high and the weak pulse for low", () => {
  assert.ok(SAG.volts > LIMITS.high && WEAK.volts < LIMITS.high);
  assert.equal(poor(0.0038), 2.6);
  assert.equal(poor(0.0052), 1.5);
  for (const { from, to } of [SAG, WEAK]) assert.equal(bits(BIT)((from + to) / 2), BIT.volts); // both are bits that should be high
  assert.equal(LOOKS / 4, 6e6);
  says("learn", 8, "2.6 V", "1.5 V");
  for (const row of EIGHT) assert.equal(row.length, BIT.row.length);
  assert.equal(mean(bits(BIT), 0, BIT.row.length * BIT.long).toFixed(2), "1.86");
  says("practice", 3, "1.86 V");
});

test("Practice 1: five squares of 0.5 ms are 400 Hz, and each mistake is told", () => {
  near(ASKED.every / ASKED.seconds, 5, 1e-9);
  assert.equal(judgeOften(perSecond(ASKED.every)), "right");
  assert.deepEqual([2.5, 0.4, 2000, 200, 7].map(judgeOften), ["period", "milli", "one", "squares", "wrong"]);
});

test("Practice 2: every knob that is wrong gets its own hint, and the right ones catch the dip", () => {
  const right = { volts: 1, seconds: 0.001, level: 5, rising: false, single: true };
  const judge = (set, state = "waiting") => judgeKnobs({ ...right, ...set }, state, 1);
  assert.deepEqual([{ volts: 0.5 }, { volts: 5 }, { seconds: 0.0005 }, { seconds: 0.02 }, { level: 6 }, { level: 3.5 }, { single: false }, {}].map((one) => judge(one)), ["cut", "flat", "narrow", "thin", "above", "below", "auto", "waiting"]);
  assert.equal(judge({}, "stopped"), "caught");
  assert.equal(judge({ rising: true }, "stopped"), "late");
  for (const rising of [false, true]) for (const volts of [1, 2]) for (const seconds of [0.001, 0.002, 0.005]) for (const level of [4, 5, 5.5]) {
    const sweep = new Sweep();
    for (let now = 0; now < 3; now += 1 / 60) sweep.look(starting(FIRST), now, { ...right, rising, volts, seconds, level });
    assert.equal(sweep.state, "stopped");
    near(sweep.fired, FIRST, MOTOR.long + 3 * MOTOR.back);
  }
  for (const name of Object.keys(WORDS.en.practice[1].replies)) assert.ok(["start", "cut", "flat", "narrow", "thin", "above", "below", "auto", "waiting", "late", "caught"].includes(name));
});

test("Build: 500 Hz are 5 waves on ten squares of 1 ms, and a knock passes the level once it comes", () => {
  assert.equal(0.01 * TONE, 5);
  assert.equal(judgeWaves(5), "right");
  assert.deepEqual([10, 2, 20, 7].map(judgeWaves), ["ten", "period", "over", "wrong"]);
  near(crossing(tone, { level: 0, rising: true }, 0.001, 0.01, 1e-5), 0.002, 1e-6);
  const knock = knocks(1);
  assert.equal(crossing(knock, { level: 0.1, rising: true }, 0, 0.99, 1e-4), null);
  near(crossing(knock, { level: 0.1, rising: true }, 0, 1.1, 1e-4), 1, 0.001);
});

test("Build 6: the button bounces no longer than the mean of the switches that were measured", () => {
  near(Math.max(...Array.from({ length: 700 }, (_, n) => (bounces(n * 1e-5) ? 0 : n * 0.01))), BOUNCE.mean, 0.02);
  says("build", 5, "1.6 ms", "6.2 ms", "157 ms", "5.25 V");
  assert.ok(2 * 1.6 < LIMITS.most && 2 * 1.5 > LIMITS.high && 4 * 1.6 > LIMITS.most); // V of two cells and of four, fresh ones
});

test("the microphone's samples are a signal: the newest is now, and outside of them it is quiet", () => {
  const signal = heard(new Float32Array([0, 1, 0.5]), 10, 2);
  assert.deepEqual([1.7, 2, 2.1].map(signal), [0, 0.5, 0]);
  near(signal(1.8), 0, 1e-6);
  near(signal(1.85), 0.5, 1e-6);
  near(signal(1.9), 1, 1e-6);
});

test("nothing in the microphone's file can keep or send the sound", async () => {
  const { readFileSync } = await import("node:fs");
  const code = ["ear.js", "bench.js", "lesson.js"].map((one) => readFileSync(new URL(one, import.meta.url), "utf8")).join("\n");
  for (const word of ["MediaRecorder", "fetch(", "sendBeacon", "localStorage", "sessionStorage", "indexedDB", "WebSocket", "XMLHttpRequest", "RTCPeer", "tell.js", "count.js"]) assert.ok(!code.includes(word), word);
});
