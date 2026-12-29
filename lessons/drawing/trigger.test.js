// Run with: npm test
// The trigger of the oscilloscope: when it fires, and what each way of working does with the picture.

import assert from "node:assert/strict";
import { test } from "node:test";
import { BEFORE, Sweep, WIDE, crossing } from "./trigger.js";

const wave = (time) => 3 * Math.sin(2 * Math.PI * 100 * time); // 100 a second, 3 V up and down
const dip = (at) => (time) => (time > at && time < at + 0.001 ? 2 : 5); // 1 ms down from 5 V to 2 V
const near = (one, other, by = 1e-6) => assert.ok(Math.abs(one - other) <= by, `${one} is not ${other}`);
const run = (sweep, signal, set, from, to) => {
  for (let now = from; now <= to; now += 1 / 60) sweep.look(signal, now, set);
};

test("it fires where the signal passes the level, in the right direction only", () => {
  near(crossing(wave, { level: 0, rising: true }, 0.001, 0.02, 1e-4), 0.01);
  near(crossing(wave, { level: 0, rising: false }, 0.001, 0.02, 1e-4), 0.005);
  assert.equal(crossing(wave, { level: 3.1, rising: true }, 0, 0.1, 1e-4), null);
  assert.equal(crossing(wave, { level: -3.1, rising: false }, 0, 0.1, 1e-4), null);
});

test("a level inside the signal holds the picture, and one outside lets it run", () => {
  const phases = (level) => {
    const [sweep, seen] = [new Sweep(), new Set()];
    for (let now = 0.5; now < 6; now += 1 / 60) {
      sweep.look(wave, now, { seconds: 0.001, level, rising: true, single: false });
      if (sweep.start !== null) seen.add((((sweep.start * 100) % 1) + 1).toFixed(2).slice(-2));
    }
    return { count: seen.size, state: sweep.state };
  };
  const steady = phases(1);
  assert.equal(steady.count, 1);
  assert.equal(steady.state, "steady");
  assert.ok(phases(4).count > 5);
  assert.equal(phases(4).state, "free");
});

test("single waits, catches the dip, keeps it, and shows what was before it", () => {
  const [sweep, set] = [new Sweep(), { seconds: 0.0005, level: 4, rising: false, single: true }];
  run(sweep, dip(3), set, 0, 2.9);
  assert.equal(sweep.state, "waiting");
  assert.equal(sweep.start, null);
  run(sweep, dip(3), set, 2.9, 9);
  assert.equal(sweep.state, "stopped");
  near(sweep.start + BEFORE * set.seconds, 3);
  near(sweep.until - sweep.start, WIDE * set.seconds);
  sweep.arm(9);
  assert.equal(sweep.state, "waiting");
});

test("without single the dip is seen for a moment, and then written over", () => {
  const [sweep, set, states] = [new Sweep(), { seconds: 0.0005, level: 4, rising: false, single: false }, []];
  for (let now = 0; now < 6; now += 1 / 60) {
    sweep.look(dip(3), now, set);
    if (states.at(-1) !== sweep.state) states.push(sweep.state);
  }
  assert.deepEqual(states, ["free", "steady", "free"]);
});

test("a slow picture is drawn while the time runs", () => {
  const [sweep, set] = [new Sweep(), { seconds: 0.5, level: 0, rising: true, single: false }];
  sweep.look(wave, 1, set);
  sweep.look(wave, 3, set);
  assert.deepEqual([sweep.start, sweep.until], [1, 3]);
  sweep.look(wave, 9, set);
  assert.equal(sweep.start, 9);
});
