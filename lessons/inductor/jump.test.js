// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, and the circuit that it asks people to build, tick by tick: that both LEDs are there
// whenever current can flow through the coil, and that no part gets more than its maker allows.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, BENCH, COIL, FULL, LED, SNAP, SPARK, STOPPED, across, bench, energy, grows, judgeJump, judgeMilli, judgeTau, jump, show, step, tau } from "./jump.js";
import { FLASH, OHMS, PLAIN, PUT, REST, STEPS, THINGS, WIRES, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const both = (one) => ["bn", "en"].forEach((tongue) => one(WORDS[tongue], tongue));

test("τ = L ÷ R, and the line of the current", () => {
  close(tau(COIL.henry, COIL.ohms) * 1000, 10, 1e-9);
  close(tau(ASKED.henry, ASKED.ohms) * 1000, 2.5, 1e-9);
  close(grows(1, COIL), 0.6);
  close(grows(0.01, COIL) / 0.6, 0.632, 0.001);
  close(across(0, COIL), FULL, 1e-9);
  close(across(1, COIL), 0);
  let amps = 0;
  for (let n = 0; n < 50; n++) amps = step(amps, 0.0002, 0.01, 0.6);
  close(amps, grows(0.01, COIL), 1e-9);
});

test("the example of OpenStax, University Physics 2, 14.4: 2 V, 4 Ω and 4 H", () => {
  const circuit = { volts: 2, ohms: 4, henry: 4 };
  close(tau(4, 4), 1, 1e-9);
  close(grows(2, circuit), 0.43);
  close(across(2, circuit), 0.27);
});

test("the jump, and what the text says of it", () => {
  for (const [ms, volts] of [[10, 6], [5, 12], [1, 60], [SNAP, 600]]) close(jump(COIL.henry, 0.6, ms / 1000), volts, 1e-6);
  close(jump(1, 1, 1), 1, 1e-9);
  close(jump(STOPPED.henry, STOPPED.amps, STOPPED.ms / 1000), 150, 1e-6);
  assert.equal(show(energy(COIL.henry, 0.6), 3), "0.018");
  assert.ok(SPARK > 320 && SPARK < 335, "about 330 V");
});

const STEP = [PUT, OHMS, REST, FLASH, PLAIN];
const joins = (name) => (THINGS[name]?.legs ?? WIRES[name]).map((one) => (HOLES.includes(one) ? strip(one) : one === "leg" ? strip("J3") : one));

test("each step begins with what the one before has left, no two things are in one hole, and the cell is never shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((hole) => !/^(one|free|leg)/.test(hole));
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole), `there is no ${hole}`);
      const near = new Set(["one +"]);
      for (let turn = 0; turn < 4; turn++) for (const name of lies) if (WIRES[name] && joins(name).some((spot) => near.has(spot))) joins(name).forEach((spot) => near.add(spot));
      assert.ok(!near.has("one −") && !near.has("+"), `step ${one}, line ${count}: the 22 Ω are passed by`);
    }
    if (!STEP[n + 1]) return;
    const [end, next] = [table(one, done(lines.length)), table(STEP[n + 1], done(0))];
    const same = ({ lies }) => [...lies].filter((name) => name !== "loose" && name !== "brush").sort();
    assert.deepEqual(same(end), same(next), `after step ${one}`);
    assert.equal(end.cell, next.cell, `the cell after step ${one}`);
  });
});

test("whenever the cell is in and the coil too, both LEDs lie across it, one each way, and the meter is gone before the wire is pulled", () => {
  for (const one of STEP) for (let count = 0; count <= STEPS[one].lines.length; count++) {
    const { lies, cell, touch } = table(one, done(count));
    if (cell && lies.has("coil")) assert.ok(lies.has("with") && lies.has("against"), `step ${one}, line ${count}`);
    if (cell && !lies.has("plus") && one !== REST) assert.ok(!touch, `step ${one}, line ${count}`);
  }
  assert.deepEqual(joins("coil"), ["+", "-"]);
  assert.deepEqual(joins("spare"), ["+", "-"]);
  assert.deepEqual(joins("with"), ["+", "-"]); // the long leg on the + rail: only the cell could light it
  assert.deepEqual(joins("against"), ["-", "+"]); // the current that leaves the coil at the − rail goes in at its long leg
  assert.deepEqual(joins("front"), [strip("F3"), "+"]);
});

test("no part of Build gets more than it bears", () => {
  for (const coil of [12, 24.5, 39]) for (const volts of [1.2, 1.5, 1.65]) for (const henry of [0.0047, 0.01, 0.022]) {
    const own = bench(coil, { ...BENCH, volts, henry });
    assert.ok(own.amps < LED.peak / 3, "the peak of the LED");
    assert.ok(own.rests < 1.2, "it stays dark at rest");
    assert.ok(own.joule < 0.00006, "less than the weakest spark that one feels");
  }
  assert.ok(LED.volts < LED.backwards);
  const [few, many] = [bench(12), bench(39)];
  assert.deepEqual([few, many].map(({ amps }) => show(amps * 1000, 0)), ["44", "25"]);
  assert.deepEqual([few, many].map(({ flash }) => show(flash * 1000, 2)), ["0.13", "0.07"]);
  assert.deepEqual([show(few.looks, 3), show(many.looks, 4)], ["0.003", "0.0007"]);
  close(few.bare, 620, 5);
  close(many.bare, 350, 5);
  close(BENCH.volts / (2 * BENCH.ohms), few.amps, 0.012); // about as much through the second 22 Ω
});

test("the text names the same holes and rails as the picture", () => both(({ build }, tongue) => {
  for (const one of STEP) build[one].ticks.forEach((words, n) => {
    const { add = [] } = STEPS[one].lines[n];
    if (!add.length || add.includes("spare") || add.includes("loose")) return;
    const meant = add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).map((hole) => (hole === "leg" ? "J3" : hole));
    assert.deepEqual((words.match(/\b[A-J]\d+\b/g) ?? []).sort(), meant.filter((hole) => /^[A-J]\d/.test(hole)).sort(), `${tongue}, step ${one}, line ${n + 1}`);
    for (const [rail, name] of [["+", /\+ rail/], ["-", /− rail/]]) assert.equal(name.test(words), meant.some((hole) => hole[0] === rail), `${tongue}, step ${one}, line ${n + 1}: ${name}`);
  });
}));

test("both languages say as many ticks as the picture has", () => both(({ build }) => {
  for (const one of STEP) assert.equal(build[one].ticks.length, STEPS[one].lines.length);
}));

test("what the replies say", () => {
  assert.deepEqual([2.5, 0.0025, 1000, 0.4, 12.5, 7].map(judgeTau), ["right", "seconds", "times", "turned", "five", "wrong"]);
  assert.deepEqual([150, 0.15, 1500, 7].map(judgeJump), ["right", "milli", "zeros", "wrong"]);
  assert.deepEqual([44, 0.044, 125, 7].map((one) => judgeMilli(one, 12)), ["right", "amps", "half", "wrong"]);
});
