// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, BATTERY, CHANGE, FAST, FIRST, GATE, HALF, HIGH, HOTTEST, KIT, LOAD, MOTORS, ON, QUARTER, ROOM, STEADY, Spin, WARMS, across, changes, clock, currents, dash, jerks, judgeForetold, judgeMean, judgeMeter, mean, percent, settled, show, speed, written } from "./pwm.js";
import { CHIP, CLOCK, HAND, LEGS, QUICK, RUN, STEPS, THINGS, TIME, WIRES, runs, table } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];

test("half on it burns, fully on it stays cool", () => {
  assert.deepEqual([HALF, show(HALF * WARMS), show(ON * MOTORS ** 2 * WARMS, 1)], [3, "186", "1.6"]);
  assert.ok(ROOM + HALF * WARMS > HOTTEST);
});

test("a duty of 25, 50 and 75 % is as much as one, two and three cells", () => {
  assert.deepEqual([0.25, 0.5, 0.75].map((duty) => mean(duty)), [1.5, 3, 4.5]);
});

test("half the duty gives less than half the speed, as the shop's page says too", () => {
  assert.deepEqual([show(FIRST), show(speed(3), 0), show(speed(6), 0), show((3 - FIRST) / (6 - FIRST))], ["0.64", "110", "250", "0.44"]);
  close(speed(3) / speed(6), 90 / 200, 0.02); // Adafruit, product 3777: 90 rpm on 3 V, 200 on 6 V, each 10 % off
  assert.equal(speed(mean(0.1)), 0);
});

test("the mean rule holds while the current lasts through the pause, and only then", () => {
  const all = Object.fromEntries([100, 1000, FAST].map((hertz) => [hertz, settled(hertz)]));
  close(all[FAST].rpm, speed(3, LOAD), 0.1);
  assert.ok(Math.min(...all[FAST].amps) > 0.4);
  assert.deepEqual([all[100].rpm, all[1000].rpm, all[FAST].rpm].map((rpm) => show(rpm, 0)), ["88", "52", "47"]);
  for (const hertz of [100, 1000]) assert.equal(Math.min(...all[hertz].amps), 0);
  close(settled(1000, 0.5, 0).rpm, 180, 10); // what the last sources of Build say
  close(settled(FAST, 0.5, 0).rpm, 110, 0.5);
});

test("when the current runs out, the motor's own volts count in the mean", () => {
  const all = [100, 1000, 5000, FAST].map((hertz) => across(hertz));
  assert.deepEqual(all.map(({ mean: one }) => show(one, 1)), ["3.9", "3.1", "3", "3"]);
  assert.deepEqual(all.map(({ rpm }) => show(rpm, 0)), ["88", "52", "47", "47"]);
  assert.deepEqual(all.slice(0, 2).map(({ own }) => show(own, 1)), ["1.9", "1.1"]);
  for (const { volts, mean: one } of all) close(volts.slice(1).reduce((sum, value) => sum + value, 0) / (volts.length - 1), one, 0.04); // the area below the line is the same mean
  assert.ok(Math.min(...settled(5000).amps) > 0.3);
});

test("moment by moment the motor comes to the same speed", () => {
  const spin = Object.assign(new Spin(LOAD), { rpm: 60 });
  let sum = 0;
  for (let n = 0; n < 6000; n++) {
    spin.step(n % 2 === 0, 0.0005);
    if (n >= 5000) sum += spin.rpm / 1000;
  }
  close(sum, settled(1000).rpm, 2);
  const { rpm } = jerks(2, 2).reduce((low, [, one]) => (one < low.rpm ? { rpm: one } : low), { rpm: 999 });
  assert.deepEqual([show(rpm, 0), show(Math.max(...jerks(2, 2).map(([, one]) => one)), 0)], ["56", "123"]);
});

test("each change takes 2.4 µs, and too many of them are as hot as half on", () => {
  close(CHANGE, 2.4e-6);
  close((GATE.charge * 1e9) / (GATE.amps * 1e3), 2.4);
  assert.deepEqual([20, 150, 200].map((khz) => changes(khz * 1000)).map(({ share, watts, warmer }) => [percent(share), show(watts), show(warmer, 0)]), [["9.6", "0.29", "18"], ["72", "2.16", "134"], ["96", "2.88", "179"]]);
  const { share, watts } = changes(50000, 0.5e-6, 24); // goal f): 12 V, 4 A
  assert.deepEqual([percent(share), show(watts)], ["5", "1.2"]);
});

test("the eye, the program and the first question of Practice", () => {
  assert.deepEqual([dash(100), STEADY], [20, 80]);
  assert.deepEqual([percent(written(128)), show(BATTERY / 255, 3), show(mean(written(20))), show(mean(written(120)))], ["50", "0.024", "0.47", "2.82"]);
  assert.equal(Math.round((255 * 9) / 12), 191); // goal g)
  assert.ok(speed(mean(written(20))) === 0 && speed(mean(written(120))) > 0);
  assert.equal((ASKED.volts * ASKED.on) / ASKED.round, 2);
  assert.deepEqual([2, 0.4, 40, 2.5, 3.33, 10, 7].map(judgeMean), ["right", "duty", "duty", "half", "pause", "sum", "wrong"]);
});

test("the clock: 10.3 s and 1.03 ms, and the duty depends on the knob alone", () => {
  const [slow, fast] = [clock(QUARTER), clock(QUARTER, KIT.fast)];
  assert.deepEqual([show(slow.round, 1), show(fast.round * 1000), show(slow.on, 1), show(HIGH)], ["10.3", "1.03", "3.4", "4.6"]);
  for (const turned of [0, 0.3, 1]) {
    close(clock(turned).duty, clock(turned, KIT.fast).duty);
    close(clock(turned).round, slow.round);
  }
  assert.deepEqual([percent(clock(0).duty), percent(clock(1).duty)], ["11", "97"]);
  assert.deepEqual([0.8, 1.25].map((off) => show(slow.round * off, 0)), ["8", "13"]);
  close(HIGH * slow.duty, 1.51, 0.005);
});

test("moment by moment the capacitor needs the times of the formula, and each current has only its own way", () => {
  for (const turned of [0, QUARTER, 1]) for (const on of [true, false]) {
    let [volts, time] = on ? [2, 0] : [4, 0];
    while (on ? volts < 4 : volts > 2) {
      const { amps } = currents(turned, volts, on);
      volts += ((on ? amps : -amps) * 0.0005) / KIT.slow;
      time += 0.0005;
    }
    close(time, clock(turned)[on ? "on" : "off"], 0.01);
  }
  const [fills, empties] = [currents(0.5, 3, true).at, currents(0.5, 3, false).at];
  assert.ok(fills.seven > fills.left && fills.left > fills.finger && fills.finger > 3 && fills.right < fills.seven);
  assert.ok(empties.seven === 0 && empties.right < empties.finger && empties.finger < 3);
});

test("what the learner foretells and measures gets the right reply", () => {
  const own = { on: 3.4, round: 10.3, high: 4.6 };
  const right = (4.6 * 3.4) / 10.3;
  assert.deepEqual([right, 1.5, 0.33, 33, 4.6, 1.98, 9].map(judgeForetold(own)), ["right", "right", "duty", "duty", "high", "battery", "wrong"]);
  assert.deepEqual([1.51, 1.3, 0, 4.6, 2.6, 12].map(judgeMeter(right)), ["right", "right", "none", "stays", "off", "wrong"]);
  assert.equal(judgeMeter(HIGH * clock(1).duty)(4.5), "right"); // a knob turned to its end
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [HAND, CHIP, CLOCK, TIME, QUICK, RUN];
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
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap(holesOf);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(battery|motor|end) /.test(hole), `there is no ${hole}`);
      assert.ok(!node("battery +", lies).has("battery −"), `step ${one}, line ${count}: a short`);
    }
    const next = STEPS[STEP[n + 1]];
    if (!next) return;
    const last = table(one, done(lines.length));
    assert.deepEqual([...last.lies].sort(), [...next.begins].sort(), `after step ${one}`);
    assert.deepEqual([last.cells, last.dial, last.probes], [next.cells, next.dial ?? "OFF", next.probes ?? null], `after step ${one}`);
  });
});

test("a thing is changed only while a battery is out", () => {
  for (const one of STEP) STEPS[one].lines.forEach(({ add = [], take = [], cells }, n) => {
    if (add.length + take.length && cells !== 4) assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
  });
});

test("the 555 is joined as its data sheet names its legs, and its capacitor fills and empties through the knob", () => {
  const { lies } = table(CLOCK, done(STEPS[CLOCK].lines.length));
  const [ground, trigger, output, reset, control, threshold, discharge, supply] = LEGS.map(strip); // Texas Instruments, table 4-1: GND, TRIG, OUT, RESET, CONT, THRES, DISCH, VCC
  const [low, high] = [node("battery −", lies), node("battery +", lies)];
  assert.ok(low.has(ground) && high.has(supply) && high.has(reset));
  assert.deepEqual([...node(control, lies)], [control]); // free
  const watched = node(trigger, lies);
  assert.ok(watched.has(threshold));
  const ends = (name) => THINGS[name].legs.map(strip);
  const [left, finger, right] = ends("knob");
  const [plus, empties] = ends("first");
  assert.ok(high.has(plus) && empties === discharge);
  assert.deepEqual(ends("fills"), [discharge, left]); // from leg 7 to the left end of the knob
  assert.deepEqual(ends("empties"), [right, discharge]); // and from its right end back to leg 7
  assert.ok(watched.has(ends("wiper")[0]) && ends("wiper")[1] === finger);
  for (const name of ["can", "small"]) assert.ok(watched.has(ends(name)[0]) && low.has(ends(name)[1]), name); // the long leg is the higher one
  assert.ok(ends("saver")[0] === output && ends("saver")[1] === ends("led")[0] && low.has(ends("led")[1]));
});

test("the motor hangs between + and the drain, its stripe looks to the +, and the clock leads to the gate", () => {
  for (const [step, gate, count] of [[HAND, "end gate", 5], [RUN, strip(LEGS[2]), 4]]) {
    const { lies } = table(step, done(count));
    const [g, d, s] = THINGS.fet.legs.map(strip);
    const [low, high] = [node("battery −", lies), node("battery +", lies)];
    assert.ok(low.has(s) && high.has("motor 1") && node(d, lies).has("motor 2"));
    assert.ok(node(d, lies).has(strip(THINGS.guard.legs[0])) && high.has(strip(THINGS.guard.legs[1])));
    assert.ok(node(g, lies).has(gate) && node(g, lies).has(strip(THINGS.leak.legs[0])) && low.has(strip(THINGS.leak.legs[1])));
  }
  const helper = THINGS.helper.legs.map(strip);
  const { lies } = table(RUN, done(3));
  assert.ok(node("battery +", lies).has(helper[0]) && node("battery −", lies).has(helper[1]));
  assert.deepEqual([[CLOCK, 7], [CLOCK, 8], [QUICK, 1], [QUICK, 3], [RUN, 3], [RUN, 5]].map(([step, count]) => runs(table(step, done(count)))), [null, "slow", null, "fast", "fast", null]);
});

test("the text names the same holes as the picture", () => {
  for (const tongue of TONGUES) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], probes, spots } = STEPS[one].lines[n];
    const said = new Set(words.match(/\b[A-J]\d+\b/g) ?? []);
    const where = `${tongue}, step ${one}, line ${n + 1}`;
    if (add.includes("chip")) return assert.deepEqual([...said], ["E17", "E20", "F17", "F20"], where);
    const holes = add.flatMap((name) => (name === "gateClock" ? ["B19"] : holesOf(name))); // of this wire only one end moves
    const meant = new Set([...holes, ...(probes ?? []), ...(one === QUICK ? spots ?? [] : [])].filter((hole) => /^[A-J]\d/.test(hole)));
    assert.deepEqual([...said].sort(), [...meant].sort(), where);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const { learn, practice, build } = WORDS[tongue];
    const all = JSON.stringify([learn, practice, build]);
    for (const one of ["3 V × 1 A = 3 W", "186 °C", "6 V × 0.25 = 1.5 V", "110 rpm", "0.16 A", "4 Ω", "0.64 V", "5.36 V", "2.36 V", "44 %", "47 rpm", "3.9 V", "88 rpm", "48 ÷ 20 = 2.4 µs", "0.024 V", "5 V × 0.4 = 2 V", "6 V × 0.3 = 1.8 V", "6 V × 0.7 = 4.2 V", "3 V × 0.3 = 0.9 V", "6.7 µs", "72 %", "2.2 W", "0.47 V", "2.82 V", "10.3 s", "1.03 ms", "4.6 V"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
  }
});
