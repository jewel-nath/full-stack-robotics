// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, BATTERY, BEARS, BIG, BRAIN, BUCK, CELLS, DIODE, DROPOUT, KIT, LITTLE, MOTOR, NEEDS, ROOM, SMALL, TASKS, WEAK, after, bare, behind, breaks, changing, coil, duty, heat, judgeFirst, judgeHeat, judgeOhms, judgeTaken, judgeTwo, holdsTo, lifted, losses, made, needed, realDuty, regulated, ripple, show, speed, swing, taken, works } from "./regulator.js";
import { COMES, DROPS, FIRST, GOES, OWN, RUNS, STEPS, THINGS, TWICE, WIRES, node, reads, state, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];

test("a resistor fits one current only", () => {
  assert.deepEqual([needed(BRAIN.works), show(behind(BRAIN.sleeps)), show(needed(BRAIN.sleeps))], [7, "10.6", "35"]);
  assert.ok(behind(BRAIN.sleeps) > BRAIN.bears && behind(BRAIN.works) === BRAIN.volts);
});

test("what a small regulator may give is a question of heat", () => {
  assert.deepEqual([heat(BATTERY, BRAIN.volts, 1), heat(BATTERY, BRAIN.volts, 1) * SMALL.warms, show(BEARS, 1), show(BEARS / 7)], [7, 630, "1.1", "0.16"]);
  assert.equal(ROOM + BEARS * SMALL.warms, SMALL.hottest);
  assert.deepEqual([show(heat(9, 3.3, 0.3)), show(heat(9, 3.3, 0.3) * 50, 0)], ["1.71", "86"]); // goal b)
});

test("the output sinks with the battery once the dropout is reached", () => {
  assert.deepEqual(Object.values(DROPOUT).map((one) => show(holdsTo(one))), ["4.95", "4.4", "3.48"]);
  for (const keeps of Object.values(DROPOUT)) assert.ok(regulated(6, keeps) === LITTLE.volts && regulated(3, keeps) < 3);
  assert.equal(show(regulated(WEAK.from, DROPOUT.ams1117)), "2.9");
  assert.equal(regulated(WEAK.from, DROPOUT.mcp1700), 3.3);
});

test("the buck agrees with the example in the data sheet of the LM2596", () => { // TI, SNVS124G, 9.1.9: 5 V from 12 V, 33 µH, 0.1 Ω: about 0.62 A and 62 mV, read from a curve
  assert.deepEqual([show(swing()), show(ripple(swing()) * 1000, 0)], ["0.59", "59"]);
  close(swing(), 0.62, 0.04);
  close(ripple(swing()), 0.062, 0.004);
  close(swing(BATTERY, { ...BUCK, henry: 2 * BUCK.henry }), swing() / 2);
  close(swing(BATTERY, { ...BUCK, hertz: 2 * BUCK.hertz }), swing() / 2);
  close(changing(2 * BUCK.hertz), 2 * changing(BUCK.hertz));
});

test("the duty, ideal and real", () => {
  assert.deepEqual([12, 10].map((from) => show(duty(from) * 100, 0)), ["42", "50"]);
  assert.equal(show(realDuty(BATTERY) * 100, 0), "47");
  assert.equal(show(duty(20, 6), 1), "0.3"); // goal e)
});

test("the coil's current grows with the switch on, falls with it off, and its mean is what the brain takes", () => {
  const all = Array.from({ length: 2001 }, (_, n) => coil(n / 2000));
  assert.deepEqual([show(Math.min(...all), 1), show(Math.max(...all), 1)], ["0.7", "1.3"]);
  close(all.slice(1).reduce((sum, one) => sum + one, 0) / 2000, BRAIN.works, 1e-3);
  assert.ok(coil(0.1) < coil(0.4) && coil(0.5) > coil(0.9));
  const given = all.slice(1).reduce((sum, one, n) => sum + (n / 2000 < duty(BATTERY) ? one : 0), 0) / 2000;
  close(given, BRAIN.works * duty(BATTERY), 1e-3); // the battery's mean: 0.42 A
  close(BATTERY * given, BRAIN.volts * BRAIN.works, 0.01); // power in is power out as long as nothing is lost
});

test("without a capacitor the brain's volts tremble", () => {
  assert.deepEqual([show(Math.min(...bare()), 1), show(Math.max(...bare()), 1)], ["3.6", "6.5"]);
  let [amps, step] = [BRAIN.works, 1 / BUCK.hertz / 2000]; // the same, moment by moment
  let [low, high] = [9, 0];
  for (let n = 0; n < 40000; n++) {
    amps += (((n % 2000) / 2000 < duty(BATTERY) ? BATTERY : 0) - 5 * amps) * (step / BUCK.henry);
    if (n >= 38000) [low, high] = [Math.min(low, 5 * amps), Math.max(high, 5 * amps)];
  }
  close(low, Math.min(...bare()), 0.02);
  close(high, Math.max(...bare()), 0.02);
});

test("a buck passes on watts", () => {
  assert.deepEqual([12, 10].map((from) => show(taken(from), 3)), ["0.521", "0.625"]);
  close(taken(12, { efficiency: 0.9 }, 5, 5), 2.3, 0.05); // the Robotics Wiki: 25 W for a Raspberry Pi 5 from 12 V at 90 % take about 2.3 A
  assert.equal(show(taken(20, { efficiency: 0.75 }, 8, 1.5), 1), "0.8"); // goal g)
  const { all, through, back, rest, own } = losses();
  assert.deepEqual([all, through, back].map((one) => show(one)), ["1.25", "0.43", "0.26"]);
  close(all, through + back + rest + own);
  assert.ok(rest > changing(BUCK.hertz));
});

test("the four tasks, and what stands in their table", () => {
  const [sensor, computer, quiet] = [TASKS.sensor, TASKS.computer, TASKS.quiet].map(([from, to, amps]) => ({ ldo: heat(from, to, amps), buck: (to * amps) / BUCK.efficiency - to * amps }));
  const both = 5 * 0.2 * (1 / BUCK.efficiency - 1) + heat(5, 3.3, 0.2);
  const found = { sensor: [show(sensor.ldo, 3), show(sensor.buck + 5 * BUCK.own)], computer: [show(computer.ldo), show(computer.buck)], quiet: [show(quiet.ldo), show(quiet.buck), show(both)] };
  for (const tongue of TONGUES) for (const [task, watts] of Object.entries(found)) assert.deepEqual(WORDS[tongue].names.choices[task].rows.map(([, one]) => one), watts.map((one) => `${one} W`), `${tongue}, ${task}`);
});

test("Practice", () => {
  assert.equal(show(heat(ASKED.from, ASKED.to, ASKED.amps)), "1.2");
  assert.deepEqual([1.2, 3.2, 2, 3, 7].map(judgeHeat), ["right", "whole", "brain", "volts", "wrong"]);
  assert.deepEqual([heat(BIG.from, BIG.to, BIG.amps), show(BIG.from * taken(BIG.from, BUCK, BIG.to, BIG.amps) - 10), show((BIG.from - BIG.to) / BIG.amps)], [38, "2.5", "9.5"]);
});

test("the LM317 of Build", () => {
  assert.deepEqual([show(made(0)), show(made(KIT.ohms), 1), show(KIT.hold + lifted(550))], ["1.25", "2.5", "3.33"]);
  close(330 * (3.3 / 1.25 - 1), 541, 0.5);
  const [first, second] = [works(CELLS, 0), works(CELLS, KIT.ohms)];
  assert.ok(first.amps > 0.0035 && second.amps > 0.01); // the least load: 3.5 mA typical, and 10 mA at most from 2.5 V on
  const loaded = works(CELLS, KIT.ohms, true);
  assert.deepEqual([show(loaded.amps), show(loaded.watts, 1), show(loaded.warmer, 0)], ["0.17", "0.6", "23"]);
  assert.ok(speed(2.5) > 60);
  close((2.5 * MOTOR) / 0.75 / CELLS, 0.09, 0.002); // a small buck module
});

test("which diode is one too many follows from the battery", () => {
  assert.equal(show(NEEDS, 1), "4.2");
  assert.deepEqual([5, 5.6, 6, 6.4, 6.6].map(breaks), [2, 2, 3, 3, 0]);
  assert.deepEqual([after(CELLS, 2), after(CELLS, 3)].map((one) => show(one)), ["4.4", "3.6"]);
  assert.equal(show(works(after(CELLS, 3), KIT.ohms, true).out), "1.95");
  assert.equal(DIODE, 0.8);
});

test("what the learner measures and foretells gets the right reply", () => {
  assert.deepEqual([1.25, 1.31, 5.9, 0, 2.5].map(judgeFirst), ["right", "right", "whole", "none", "wrong"]);
  assert.deepEqual([0.17, 0, 0.09, 0.8, 5].map(judgeTaken), ["right", "none", "half", "stuck", "wrong"]);
  assert.deepEqual([541, 550, 871, 330, 100].map(judgeOhms), ["right", "right", "one", "same", "wrong"]);
  assert.deepEqual([2.5, 2.52, 1.25, 0.625, 6, 4].map(judgeTwo), ["right", "right", "same", "half", "whole", "wrong"]);
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [FIRST, TWICE, RUNS, GOES, COMES, DROPS, OWN];
const end = (step) => table(step, done(STEPS[step].lines.length));
const holesOf = (name) => THINGS[name]?.legs ?? WIRES[name];

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const set = table(one, done(count));
      const holes = [...set.lies].flatMap(holesOf);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(battery|motor) /.test(hole), `there is no ${hole}`);
      assert.ok(!node("battery +", set).has("battery −"), `step ${one}, line ${count}: a short`);
    }
    const next = STEPS[STEP[n + 1]];
    if (!next) return;
    const last = end(one);
    assert.deepEqual([...last.lies].sort(), [...next.begins].sort(), `after step ${one}`);
    assert.deepEqual([last.cells, last.dial, last.probes], [next.cells, next.dial ?? "OFF", next.probes ?? null], `after step ${one}`);
  });
});

test("a thing is changed only while a battery is out, but for the one end that may move", () => {
  for (const one of STEP) STEPS[one].lines.forEach(({ add = [], take = [], cells }, n) => {
    if (add.length + take.length && cells !== 4 && !add.some((name) => /^in[23]$/.test(name))) assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
  });
});

test("the LM317 is joined as its data sheet names its legs, and the diodes look the right way", () => {
  const set = end(RUNS);
  const [adj, out, enters] = THINGS.chip.legs.map(strip); // Texas Instruments, figure 5-2: ADJUST, OUTPUT, INPUT, with the writing in front
  const [low, high] = [node("battery −", set), node("battery +", set)];
  const ends = (name) => THINGS[name].legs.map(strip);
  assert.ok(high.has(enters));
  assert.ok(node(adj, set).has(ends("hold")[0]) && node(out, set).has(ends("hold")[1]));
  assert.ok(node(adj, set).has(ends("lift")[0]) && low.has(ends("lift")[1]));
  assert.ok(node(out, set).has(ends("load")[0]) && low.has(ends("load")[1]));
  assert.ok(high.has(ends("disc")[0]) && low.has(ends("disc")[1]));
  assert.ok(low.has(ends("guard")[0]) && node(out, set).has(ends("guard")[1])); // the stripe is at OUT
  assert.ok(node(out, set).has("motor 1") && low.has("motor 2"));
  const [one, two, three] = ["one", "two", "three"].map(ends);
  assert.ok(node("battery +", end(DROPS)).has(one[0]) && one[1] === two[0] && two[1] === three[0]);
  assert.ok(node(enters, end(DROPS)).has(three[1]));
});

test("the picture's meter shows what the text says", () => {
  assert.deepEqual([FIRST, TWICE, RUNS, DROPS].map((step) => reads(end(step))), ["1.25", "2.52", "2.52", "1.95"]);
  assert.deepEqual([reads(table(GOES, done(3))), reads(table(COMES, done(3)))], ["0.16", "0.17"]);
  assert.deepEqual([1, 3, 4, 5].map((count) => reads(table(DROPS, done(count)))), ["6.00", "2.52", "2.52", "1.95"]);
  assert.deepEqual([reads(table(OWN, done(1))), reads(table(OWN, done(2)))], ["3.60", "1.95"]);
  assert.equal(state(table(GOES, done(2))).runs, false);
  assert.equal(state(end(COMES)).runs, false); // a battery is out
});

test("the text names the same holes as the picture", () => {
  const moved = { motorHigh: { [RUNS]: ["C12"], [COMES]: ["C12"] }, motorCut: { [GOES]: ["C12", "C10"] }, feedCut: { [COMES]: ["B18", "B20", "A18"] }, feed: { [COMES]: ["B20", "B18"] }, in1: { [DROPS]: ["A18", "A22"] }, in2: { [DROPS]: ["A26"] }, in3: { [DROPS]: ["A30"] } };
  for (const tongue of TONGUES) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], take = [], probes } = STEPS[one].lines[n];
    const changed = [...add, ...(add.length ? [] : take), ...(one === TWICE ? take : [])];
    const shown = (probes ?? []).filter((hole) => !(hole === "D17" && !words.includes("D17"))); // the black one stays where it is
    const meant = new Set([...changed.flatMap((name) => moved[name]?.[one] ?? holesOf(name)), ...shown].filter((hole) => /^[A-J]\d/.test(hole)));
    assert.deepEqual([...new Set(words.match(/\b[A-J]\d+(?!\w)/g) ?? [])].sort(), [...meant].sort(), `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const { learn, practice, build } = WORDS[tongue];
    const all = JSON.stringify([learn, practice, build]);
    for (const one of ["0.2 A × 7 Ω = 1.4 V", "12 − 1.4 = 10.6 V", "7 V × 1 A = 7 W", "630 °C", "100 ÷ 90 = 1.1 W", "1.1 W ÷ 7 V = 0.16 A", "5 ÷ 12 = 42 %", "10 V × 0.42 = 4.2 V", "5 ÷ 10 = 50 %", "0.52 A", "0.42 A", "1.25 W", "0.43", "0.26", "3 V × 0.4 A = 1.2 W", "4 − 1.1 = 2.9 V", "(24 − 5) V × 2 A = 38 W", "10 ÷ 0.8 = 12.5 W", "1.25 ÷ 330 = 0.0038 A", "3.33 V", "(6 V − 2.5 V) × 0.17 A = 0.6 W", "23 °C", "6 V × 0.17 A = 1 W", "2.5 V × 0.16 A = 0.4 W", "0.09 A", "4.2 V", "1.65"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
  }
});
