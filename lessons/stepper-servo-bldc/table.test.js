// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { KIT as OHMS } from "./motors.js";
import { CHIP, CLOCK, GLOWS, LEGS, LIGHT, MEASURE, QUICK, SERVO, STEPS, THINGS, TURN, WIRES, runs, table } from "./table.js";
import { WORDS } from "./words.js";

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const all = (step) => table(step, done(STEPS[step].lines.length));
const STEP = [CHIP, CLOCK, MEASURE, SERVO, TURN, QUICK];
const holesOf = (name) => THINGS[name]?.legs ?? WIRES[name];
const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
/** All places that are one node with this one: joined by wires. */
function node(start, lies) {
  const near = new Set([start]);
  const pairs = [...lies].filter((name) => WIRES[name]).map((name) => WIRES[name].map(spot));
  for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  return near;
}

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies, probes } = table(one, done(count));
      const holes = [...[...lies].flatMap(holesOf), ...(probes ?? []).filter((hole) => hole.startsWith("N"))];
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(battery|servo) /.test(hole), `there is no ${hole}`);
      assert.ok(!node("battery +", lies).has("battery −"), `step ${one}, line ${count}: a short`);
    }
    const next = STEPS[STEP[n + 1]];
    if (!next) return;
    const last = all(one);
    assert.deepEqual([...last.lies].sort(), [...next.begins].sort(), `after step ${one}`);
    assert.deepEqual([last.cells, last.dial, last.probes], [next.cells, next.dial ?? "OFF", next.probes ?? null], `after step ${one}`);
  });
});

test("a thing is changed only while a battery is out", () => {
  for (const one of STEP) STEPS[one].lines.forEach(({ add = [], take = [], cells }, n) => {
    if (add.length + take.length && cells !== 4) assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
  });
});

test("the capacitor fills through 1000 Ω, 10 kΩ, the knob and the diode, and empties through one resistor into leg 7", () => {
  for (const [step, rest] of [[MEASURE, "slow"], [QUICK, "quick"]]) {
    const { lies } = all(step);
    const [ground, trigger, output, reset, control, threshold, discharge, supply] = LEGS.map(strip); // Texas Instruments: GND, TRIG, OUT, RESET, CONT, THRES, DISCH, VCC
    const [low, high] = [node("battery −", lies), node("battery +", lies)];
    assert.ok(low.has(ground) && high.has(supply) && high.has(reset));
    assert.deepEqual([...node(control, lies)], [control]); // free
    const [watched, seven] = [node(trigger, lies), node(discharge, lies)];
    assert.ok(watched.has(threshold) && !watched.has(discharge));
    const ends = (name) => THINGS[name].legs.map(strip);
    assert.ok(high.has(ends("first")[0]) && ends("first")[1] === ends("fixed")[0]);
    assert.ok(ends("fixed")[1] === ends("knob")[0] && seven.has(ends("knob")[1])); // further to the right is more ohms
    assert.ok(seven.has(ends("fills")[0]) && watched.has(ends("fills")[1]));
    assert.ok(seven.has(ends(rest)[0]) && watched.has(ends(rest)[1]));
    assert.ok(watched.has(ends("small")[0]) && low.has(ends("small")[1]));
    assert.ok(ends("saver")[0] === output && ends("saver")[1] === ends("led")[0] && low.has(ends("led")[1]));
    assert.equal(runs(all(step)), OHMS[rest]);
  }
  assert.equal(runs(table(MEASURE, done(1))), null);
  assert.equal(runs(table(QUICK, done(2))), null);
});

test("the servo gets + and − from the rails, and its order from leg 3", () => {
  const { lies } = all(SERVO);
  assert.ok(node("battery +", lies).has("servo +") && node("battery −", lies).has("servo −") && node(strip(LEGS[2]), lies).has("servo signal"));
  const [long, short] = THINGS.helper.legs.map(strip);
  assert.ok(node("battery +", lies).has(long) && node("battery −", lies).has(short));
});

test("the two LEDs lie opposite ways round between the ends of the coil, behind their resistor, where the tester has nothing", () => {
  const [first, second] = GLOWS.lamps.map((legs) => legs.map(strip));
  assert.deepEqual(first, [...second].reverse());
  assert.ok(strip(GLOWS.saver[0]) === strip(GLOWS.coil[0]) && strip(GLOWS.saver[1]) === first[0] && first[1] === strip(GLOWS.coil[1]) && first[0] !== first[1]);
  const holes = [GLOWS.saver, ...GLOWS.lamps, GLOWS.coil].flat();
  const taken = new Set([...all(QUICK).lies].flatMap(holesOf).filter((hole) => HOLES.includes(hole)).map(strip));
  assert.ok(new Set(holes).size === holes.length && holes.every((hole) => !taken.has(strip(hole))));
  for (const tongue of ["bn", "en"]) assert.deepEqual([...new Set(WORDS[tongue].build[LIGHT].ticks.join(" ").match(/\b[A-J]\d+\b/g))].sort(), [...holes].sort());
});

test("the text names the same holes as the picture", () => {
  for (const tongue of ["bn", "en"]) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], take = [], probes } = STEPS[one].lines[n];
    const said = new Set(words.match(/\b[A-J]\d+\b/g) ?? []);
    const where = `${tongue}, step ${one}, line ${n + 1}`;
    if (add.includes("chip")) return assert.deepEqual([...said], ["E17", "E20", "F17", "F20"], where);
    const meant = new Set([...[...add, ...take].flatMap(holesOf), ...(probes ?? [])].filter((hole) => /^[A-J]\d/.test(hole)));
    assert.deepEqual([...said].sort(), [...meant].sort(), where);
  });
});
