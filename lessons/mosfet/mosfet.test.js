// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { ASKED, FULL, GUARD, HOTTEST, INNER, LAMP, LOAD, PARTS, PIN, ROOM, SAVER, THRESHOLD, WARMS, itself, judgeHalf, judgeHeat, judgeLoad, judgeOn, lets, meet, needs, promised, resists, show, under } from "./mosfet.js";
import { HALF, LOADED, OPEN, READ, STEPS, SWITCH, THINGS, WIRES, loop, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const { logic, plain, small } = PARTS;
const TONGUES = ["bn", "en"];

test("the lines run through what stands on the makers' graphs", () => {
  for (const [volts, amps] of [[2.24, 1], [2.56, 5.6], [3, 18]]) close(lets(logic, volts) / amps, 1, 0.06);
  for (const [volts, amps] of [[4.49, 9], [4.85, 19.4], [5, 23]]) close(lets(plain, volts) / amps, 1, 0.12);
  for (const part of [logic, plain]) assert.ok(part.opens >= part.starts[0] && part.opens <= part.starts[1]);
});

test("at 6 V both let far more through than Build asks for", () => {
  for (const part of [logic, plain]) assert.ok(lets(part, FULL) > 50);
});

test("a row at the brain's volts or fewer is a promise, and without one there is none", () => {
  assert.deepEqual([5, 3.3].map((volts) => promised(logic, volts)), [0.025, null]);
  assert.deepEqual([5, 3.3].map((volts) => promised(plain, volts)), [null, null]);
  assert.deepEqual([5, 3.3].map((volts) => promised(small, volts)), [0.032, 0.048]);
});

test("the lamp over the gate's volts: dark up to 2 V, and full 0.2 V later", () => {
  assert.equal(meet(logic, 2).amps, 0);
  assert.ok(meet(logic, 2.2).open > 0.99);
  close(meet(logic, 2.1).open, 0.4, 0.1); // about half
  assert.equal(LAMP.amps / THRESHOLD, 2000);
  assert.equal(FULL / LAMP.ohms, LAMP.amps);
});

test("its heat is largest half on, a quarter of battery times full current", () => {
  const half = meet(logic, needs(logic, LAMP.amps / 2));
  close(half.on, 3);
  close(half.watts, 0.75);
  assert.equal(show(half.watts * WARMS, 0), "47");
  for (let volts = 0; volts <= 5; volts += 0.01) assert.ok(meet(logic, volts).watts <= half.watts + 1e-9);
  assert.equal(meet(logic, 0).watts, 0);
  const on = meet(logic, PIN.volts);
  assert.deepEqual([show(on.on, 4), show(on.watts, 3)], ["0.0125", "0.006"]);
  close((FULL * 5) / 4, 7.5);
});

test("fully on it is a small resistor", () => {
  assert.deepEqual(Object.values(resists(0.025, 5)), [0.125, 0.625, 38.75]);
  assert.ok(ROOM + resists(0.025, 10).warmer > HOTTEST && ROOM + resists(0.025, 9).warmer < HOTTEST);
  const goal = resists(0.01, 8); // goal e)
  assert.deepEqual([show(goal.volts), show(goal.watts), show(goal.warmer, 0)], ["0.08", "0.64", "40"]);
});

test("the lamp below the source lifts it", () => {
  const { source, between, watts, amps } = under(logic, PIN.volts);
  assert.deepEqual([show(source, 1), show(between, 1), show(watts), show(FULL - source, 1)], ["2.9", "2.1", "0.75", "3.1"]);
  close(lets(logic, between), amps, 1e-6);
  assert.equal(show(amps), "0.24");
  close(3.1 * 0.24, 0.75, 0.01);
});

test("the diode inside, and the guard", () => {
  assert.equal(show((FULL - INNER) / LAMP.ohms), "0.44");
  assert.equal(show(FULL - INNER), "5.3");
  const { volts, watts } = resists(0.025, GUARD.amps);
  assert.deepEqual([show(volts), show(watts), show(GUARD.amps * GUARD.step)], ["0.05", "0.1", "1.2"]);
});

test("Practice: three parts of one name, and the last sum", () => {
  const { starts: [least, most] } = plain;
  for (const [opens, from, to] of [[3.6, 0, 0], [3.18, 0.2, 0.8], [2.5, 0.99, 1]]) {
    assert.ok(opens >= least && opens <= most);
    const { open } = meet({ ...plain, opens }, PIN.small);
    assert.ok(open >= from && open <= to, `${opens} V: ${open}`);
  }
  close(resists(ASKED.ohms, ASKED.amps).watts, 0.4);
  assert.deepEqual([0.4, 0.1, 16, 24, 400, 3].map(judgeHeat), ["right", "volts", "squares", "battery", "milli", "wrong"]);
});

test("half on by itself: about 2 V or 4 V, and never too hot to touch for a moment", () => {
  assert.deepEqual([logic, plain].map((part) => show(itself(part).on, 1)), ["2.1", "3.8"]);
  for (const part of [logic, plain]) for (const battery of [4.8, 6, 6.4]) for (const ohms of [18, LOAD.ohms, 33]) {
    const { on, watts } = itself(part, ohms, battery);
    assert.ok(watts * WARMS <= 36, `${part.name}, ${ohms} Ω: ${watts} W`);
    assert.equal(judgeHalf(on), "right");
  }
  for (const part of [logic, plain]) close(itself(part).watts, 0.4, 0.03);
  close(itself(plain).watts * WARMS, 25, 2);
  assert.deepEqual([show(FULL / LOAD.ohms), show(FULL ** 2 / LOAD.ohms, 1), show((FULL / LOAD.ohms) * 0.025, 3)], ["0.27", "1.6", "0.007"]);
  assert.ok(FULL ** 2 / 18 < LOAD.bears / 2);
});

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [SWITCH, OPEN, LOADED, HALF, READ];
const isHole = (name) => HOLES.includes(name);

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const { lies } = table(one, done(count));
      const holes = [...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
      assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole`);
      for (const hole of holes) assert.ok(isHole(hole) || /^(battery|end)/.test(hole), `there is no ${hole}`);
      const spot = (name) => (isHole(name) ? strip(name) : name);
      const pairs = [...lies].filter((name) => WIRES[name] || THINGS[name].kind === "fet" || THINGS[name].kind === "led").map((name) => (WIRES[name] ?? THINGS[name].legs.slice(-2)).map(spot)); // an open MOSFET joins drain and source
      const near = new Set(["battery +"]);
      for (let turn = 0; turn < 10; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
      assert.ok(!near.has("battery −"), `step ${one}, line ${count}: no resistor between + and −`);
    }
    const [now, next] = [table(one, done(lines.length)), STEPS[STEP[n + 1]]];
    if (next) assert.deepEqual([[...now.lies].sort(), now.cells], [[...next.begins].sort(), next.cells], `after step ${one}`);
  });
});

test("the loop is closed, from the + rail through the drain to the − rail", () => {
  for (const [step, count] of [[SWITCH, 7], [LOADED, 3], [HALF, 1]]) {
    const now = table(step, done(count));
    const ways = ["feed", ...loop(now), "fet", "out"].map((name) => (THINGS[name]?.legs.slice(-2) ?? WIRES[name]).map(strip));
    assert.deepEqual([ways[0][0], ways.at(-1)[1]], ["P", "N"]);
    ways.slice(1).forEach((way, n) => assert.equal(way[0], ways[n][1]));
  }
});

test("what the meter shows is what the text foretells, for both parts", () => {
  const reads = (step, count, part) => {
    const now = table(step, done(count));
    const { high } = volts(now, part);
    return high[now.probes[0]] - high[now.probes[1]];
  };
  for (const part of [logic, plain]) {
    const off = reads(SWITCH, 6, part);
    assert.ok(off >= 4 && off <= FULL);
    assert.equal(judgeOn(off), "off");
    assert.equal(judgeOn(reads(SWITCH, 7, part)), "right");
    close(reads(LOADED, 4, part), 0.007, 0.003);
    assert.equal(judgeLoad(reads(LOADED, 4, part)), "right");
  }
  assert.deepEqual([logic, plain].map((part) => show(reads(HALF, 2, part), 1)), ["2.1", "3.8"]);
});

test("the open gate: the LED stays on, a finger switches it, and with 10 kΩ it does not", () => {
  const shines = (count) => volts(table(OPEN, done(count))).amps > 0.01;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(shines), [true, true, true, false, true, false, false]);
  close((FULL - 1.9) / SAVER, 0.0124, 0.0001);
});

test("the text names the same holes and rails as the picture", () => {
  const RAILS = [["P", /\+ rail/], ["N", /− rail/]];
  for (const tongue of TONGUES) for (const one of STEP) (WORDS[tongue].build[one].ticks ?? []).forEach((words, n) => {
    const { add = [], probes, take = [] } = STEPS[one].lines[n];
    const meant = [...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(probes ?? [])].filter((hole) => isHole(hole));
    const named = words.match(/\b[A-J]\d+\b/g) ?? [];
    for (const hole of named) assert.ok(meant.includes(hole), `${tongue}, step ${one}, line ${n + 1}: ${hole}`);
    for (const hole of meant.filter((name) => /^[A-J]/.test(name) && !take.some((other) => WIRES[other]?.includes(name)))) assert.ok(named.includes(hole), `${tongue}, step ${one}, line ${n + 1} does not name ${hole}`);
    for (const [rail, name] of RAILS) if (meant.some((hole) => hole[0] === rail)) assert.match(words, name, `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const all = JSON.stringify(WORDS[tongue]);
    for (const one of ["2000", "0.0125 V × 0.5 A = 0.006 W", "3 V × 0.25 A = 0.75 W", "3 V × 2.5 A = 7.5 W", "5 − 2.1 = 2.9 V", "2 A × 0.025 Ω = 0.05 V", "2 V × 0.18 A = 0.4 W", "155 °C", "2.9 ÷ 12 = 0.24 A", "0.007 V × 0.27 A = 0.002 W", "(6 − 0.7) ÷ 12 = 0.44 A", `${logic.gate} V`, `${PARTS.logic.rows[1][1]} Ω`, `${HOTTEST} °C`, `${WARMS} °C`, "0.4 × 62 = 25 °C", "0.27 A", "1.6 W", "0.007 V", "5 ÷ 10000 = 0.0005 A"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
  }
});
