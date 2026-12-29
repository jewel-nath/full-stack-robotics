// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, AWAKE, CANS, FAR, GULP, GULPS, INSIDE, KIT, MEAN, NEEDS, PER_CM, PROBE, SHOWS, SUPPLY, WAYS, atChip, clock, gulp, judgeDip, judgeQuiet, judgeSize, keepsBack, late, long, pair, rings, show, shown, sinks, throughAir, warmth, wound } from "./decouple.js";
import { kept } from "./keeper.js";
import { BESIDE, CALM, CHIP, CLOCK, KEEPER, LEGS, SHAPES, STEPS, THINGS, WIRES, WOUND, reading, runs, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];

test("a gulp is 50 mA for 10 ns, and its mean 5 mA", () => {
  let sum = 0;
  for (let t = 0; t < GULP.every; t += 1e-11) sum += gulp(GULP.first + t).share * GULP.amps * 1e-11;
  close(sum, GULPS.fast.amps * GULPS.fast.seconds, 1e-12);
  close(MEAN, 0.005);
  assert.equal(1 / GULP.every, 1e7);
});

test("the dip grows with the loop: 0.2 V for a cm, 2 V for ten, less with the wires side by side", () => {
  const dip = (cm, how) => show(keepsBack(cm * PER_CM[how]));
  assert.deepEqual([dip(1, "wide"), dip(FAR, "wide"), dip(9, "wide"), dip(0.5, "wide"), dip(FAR, "close")], ["0.2", "2", "1.8", "0.1", "0.7"]);
  close(pair(0.1, 0.0015) / 10, PER_CM.close, 2e-10); // for 1 cm, by the formula for two wires
  close(pair(0.1, 0.02) / 10, PER_CM.wide, 3e-9); // 2 cm apart: near to the rough rule
  close((20e-9 / 2.54) * 2, PER_CM.wide, 5e-9); // Teledyne LeCroy: 20 nH for an inch
  close(atChip(GULP.first + 2e-9, FAR * PER_CM.wide), 1.3);
  close(atChip(GULP.first + 12e-9, FAR * PER_CM.wide), 5.3);
  assert.ok(SUPPLY - keepsBack(PER_CM.wide / 2) > AWAKE && SUPPLY - keepsBack(FAR * PER_CM.wide) < AWAKE);
});

test("the example of Texas Instruments: 8 outputs of 44 mA for 3 ns, and 0.1 V, take 0.01 µF", () => {
  close(sinks(8 * 0.044, 3e-9, 0.01e-6), 0.1, 0.006);
});

test("a small one is enough for a fast gulp and is emptied by a slow one", () => {
  const all = ["fast", "slow"].map((sip) => ["small", "large"].map((can) => long(sinks(GULPS[sip].amps, GULPS[sip].seconds, CANS[can]))));
  assert.deepEqual(all, [["0.005", "0.00005"], ["10", "0.1"]]);
  assert.deepEqual([late(INSIDE.small), late(INSIDE.large)].map((one) => show(one)), ["0.01", "0.25"]);
  assert.equal(show(SUPPLY - late(INSIDE.large)), "3.05");
  close(keepsBack(1e-8), 0.1); // a small one with legs of 1 cm
});

test("through the air: the nearer and the wider the loop, the more", () => {
  assert.deepEqual([0.4, 1, 5].map((gap) => show(throughAir(gap))), ["0.25", "0.14", "0.04"]);
  close(throughAir(1), 0.0139 * 10, 0.0005); // 2e-7 × 0.1 m × ln 2 = 13.9 nH, and 1 A in 0.1 µs
});

test("a long clip lead lets the scope show 5.2 V, a short spring hardly more than there is", () => {
  const top = (henry) => Math.max(...shown(henry).map(([, volts]) => volts));
  assert.deepEqual([top(PROBE.long), top(PROBE.spring)].map((one) => show(one, 1)), ["5.2", "3.5"]);
  close(rings(PROBE.long) / 1e6, 115, 1);
});

test("Practice, and what the goals ask", () => {
  close(keepsBack(ASKED.far * PER_CM.wide, ASKED.amps, ASKED.seconds), 0.5);
  close((NEEDS.amps * NEEDS.seconds) / NEEDS.drop, 15e-6);
  close(keepsBack(3 * PER_CM.wide, 0.04, 4e-9), 0.6); // goal b)
  close(sinks(0.2, 2e-6, 1e-6), 0.4); // goal c)
  assert.deepEqual([0.5, 0.25, 500, 2.8, 1].map(judgeDip), ["right", "once", "milli", "left", "wrong"]);
  assert.deepEqual([15, 22, 0.000015, 1.5, 150, 5000].map(judgeSize), ["right", "right", "farads", "small", "more", "wrong"]);
  assert.deepEqual([5.6, 4.4, 0, 2, 7.9, 60].map(judgeQuiet), ["right", "right", "none", "low", "high", "wrong"]);
});

test("the clock of Build, and what gets warm", () => {
  const { hertz, duty } = clock();
  close(hertz, 4800, 20);
  close(duty, 2 / 3);
  const { amps, each, chip, warmer } = warmth();
  assert.deepEqual([show(amps * 1000, 0), show(each), show(warmer, 0)], ["84", "0.12", "13"]);
  assert.ok(each < 0.25 / 2 && chip < 0.2);
  close(amps * duty + 0.005 + 0.0067 * duty + 0.002, 0.07, 0.003); // A from the battery: load, chip, LED, and what fills the capacitor
});

test("what the keeper shows, worked out moment by moment", () => {
  const { short, wound: pen, loose, twisted } = WAYS;
  const all = { short: { henry: short }, wound: { henry: pen }, loose: { henry: loose }, twisted: { henry: twisted }, near: { henry: pen, near: true }, both: { henry: pen, near: true, large: true } };
  for (const [name, own] of Object.entries(all)) close(kept(own).shows, SHOWS[name], 0.02);
  assert.equal(SHOWS.far, SHOWS.wound); // there the long wire still lies between the capacitor and the chip
  assert.ok(kept(all.wound).top < 16); // V that the 555 bears all the time
  close(kept({ henry: pen, edge: 300e-9 / 0.6 }).shows, 6.2, 0.05); // the slowest chip
  close(kept(all.wound, { meter: 1e6 }).shows, 7.3, 0.05);
  const weak = { battery: 4.8, amps: 0.06, ohms: 0.3 }; // rechargeable cells
  close(kept({ henry: short, ...weak }).shows, 4.4, 0.05);
  close(kept({ henry: pen, ...weak }).shows, 6.0, 0.05);
  assert.deepEqual([pen, loose, twisted].map((one) => show(one * 1e6, 1)), ["4.5", "2.8", "0.7"]);
  close(wound(2).turns, 55, 0.5);
});

// ---- the wires of Build ----

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [CHIP, CLOCK, KEEPER, CALM, WOUND, SHAPES, BESIDE];
const holesOf = (name) => THINGS[name]?.legs ?? WIRES[name];
const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
/** All places that are one node with this one: joined by wires. */
function node(start, lies) {
  const near = new Set([start]);
  const pairs = [...lies].filter((name) => WIRES[name]).map((name) => WIRES[name].map(spot));
  for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  return near;
}
const all = (step) => table(step, done(STEPS[step].lines.length));

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap(holesOf);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || hole.startsWith("battery"), `there is no ${hole}`);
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
    if (add.length + take.length === 0) return;
    if (cells !== 4) return assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
    const out = { bn: /একটা battery (?:খোলো|খুলে)/, en: /One battery out/ };
    if (table(one, done(n)).cells === 4) for (const tongue of TONGUES) assert.match(WORDS[tongue].build[one].ticks[n], out[tongue]);
  });
});

test("the 555 is joined as its data sheet names its legs", () => {
  const { lies } = all(KEEPER);
  const [ground, trigger, output, reset, control, threshold, discharge, supply] = LEGS.map(strip); // Texas Instruments: GND, TRIG, OUT, RESET, CONT, THRES, DISCH, VCC
  const [low, high] = [node("battery −", lies), node("battery +", lies)];
  assert.ok(low.has(ground) && high.has(supply) && high.has(reset));
  assert.deepEqual([...node(control, lies)], [control]); // free
  const watched = node(trigger, lies);
  assert.ok(watched.has(threshold));
  const ends = (name) => THINGS[name].legs.map(strip);
  assert.ok(high.has(ends("first")[0]) && ends("first")[1] === discharge);
  assert.ok(ends("second")[0] === discharge && watched.has(ends("second")[1]));
  assert.ok(watched.has(ends("beat")[0]) && low.has(ends("beat")[1]));
  assert.ok(ends("saver")[0] === output && ends("saver")[1] === ends("led")[0] && low.has(ends("led")[1]));
  for (const name of ["loadOne", "loadTwo"]) assert.ok(ends(name)[0] === output && low.has(ends(name)[1]), name);
  assert.equal(1 / (2 / KIT.load), 50);
});

test("the keeper hangs at the chip's end, and each 0.1 µF where the text says", () => {
  const { lies } = all(BESIDE);
  const [low, high] = [node("battery −", lies), node("battery +", lies)];
  const ends = (name) => THINGS[name].legs.map(strip);
  assert.ok(high.has(ends("gate")[0]) && ends("gate")[1] === ends("holds")[0] && low.has(ends("holds")[1]));
  assert.deepEqual(ends("near"), [strip(LEGS[7]), strip(LEGS[0])]); // supply and ground of the chip
  assert.ok(high.has(ends("large")[0]) && low.has(ends("large")[1])); // its long leg is the higher one
  const cut = new Set([...lies].filter((name) => name !== "wound")); // without the long wire the two ends have nothing to do with each other
  assert.ok(node("battery +", cut).has(ends("far")[0]) && !node("battery +", cut).has(strip(LEGS[7])));
  assert.ok(!node("battery +", cut).has(ends("gate")[0]));
});

test("the meter shows what the step has made", () => {
  assert.deepEqual([[CLOCK, 6], [KEEPER, 4], [CALM, 1], [WOUND, 1], [WOUND, 3], [SHAPES, 1], [SHAPES, 2], [BESIDE, 2], [BESIDE, 3], [BESIDE, 4]].map(([step, count]) => reading(table(step, done(count)))),
    [null, null, "short", null, "wound", "loose", "twisted", "far", "near", "both"]);
  assert.ok(runs(all(CLOCK)) && !runs(table(CLOCK, done(5))));
});

test("the text names the same holes as the picture", () => {
  for (const tongue of TONGUES) for (const one of STEP) {
    const { ticks } = WORDS[tongue].build[one];
    assert.equal(ticks.length, STEPS[one].lines.length, `${tongue}, step ${one}`);
    ticks.forEach((words, n) => {
      const { add = [], probes = [] } = STEPS[one].lines[n];
      const said = [...new Set(words.match(/\b[A-J]\d+\b/g) ?? [])].sort();
      const where = `${tongue}, step ${one}, line ${n + 1}`;
      if (add.includes("chip")) return assert.deepEqual(said, ["E17", "E20", "F17", "F20"], where);
      assert.deepEqual(said, [...new Set([...add.flatMap(holesOf), ...probes].filter((hole) => /^[A-J]\d/.test(hole)))].sort(), where);
    });
  }
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const { learn, practice, build } = WORDS[tongue];
    const text = JSON.stringify([learn, practice, build]);
    for (const one of ["50 mA × 10 ns ÷ 100 ns", "16 V", "20 nH × 0.05 A ÷ 5 ns", "= 0.2 V", "1 Ω × 0.05 A", "3.05 V", "1.8 V", "5.2 V", "40 × 0.1 ÷ 8 = 0.5 V", "2.8 V", "15 µF", "5.6 V", "7.9 V", "6.9", "5.7", "5.9", "6.2 V", "7.3 V", "84 mA", "0.12 W", "13 °C", "4.5 µH"]) assert.ok(text.includes(one), `${tongue}: ${one}`);
  }
});
