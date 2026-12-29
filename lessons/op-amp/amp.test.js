// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, rings, strip } from "../drawing/parts.js";
import { BATTERY, BRAIN, CHIPS, DIVIDER, KIT, MOTOR, PIN, SHUNT, USB, WIRE, amplify, amps, ceiling, drive, gain, judgeAmps, judgeCeiling, judgeFor, judgeMotor, judgeOut, judgeRf, judgeTiny, middle, milli, show, spare, tiny } from "./amp.js";
import { CEILING, CHIP, LARGER, LEGS, LESS, MOTORED, RUN, STEPS, THINGS, TINY, WIRES, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];

test("the shunt turns the motor's current into 16 and 150 mV", () => {
  const [free, held] = [drive(false), drive(true)];
  assert.deepEqual([milli(free.volts), milli(held.volts), show(held.amps)], ["16", "150", "1.5"]);
  close(BATTERY / MOTOR.ohms, 1.5, 0.05); // what Adafruit measured without a shunt, in two digits
  assert.ok(free.volts < PIN.least && held.volts <= PIN.least + 1e-9);
  assert.ok(drive(true, 1).left < 5 && drive(true, 1).watts > 6 * held.watts, "a larger one robs the motor and gets hot");
});

test("it rests where a share of the output is as high as the input", () => {
  for (const [rf, rg] of [[1, 1], [2, 1], [3, 1], [4, 2], [4, 1]]) {
    const { out, minus } = amplify(1, gain(rf, rg));
    close((out * rg) / (rf + rg), 1); // as the voltage divider has it
    close(minus, 1);
    assert.ok(out <= USB, "no pair of the sliders reaches the ceiling");
  }
  close(amplify(1, gain(0, 1)).out, 1); // a follower
  assert.deepEqual([gain(1, 1), gain(2, 2), gain(15, 1), gain(39, 1)], [2, 2, 16, 40]);
});

test("a follower holds the divider's middle wire, a load alone pulls it down", () => {
  assert.deepEqual([show(middle(DIVIDER, false)), show(middle(DIVIDER, true))], ["3.33", "2.5"]);
  assert.equal(show((middle(DIVIDER, false) / DIVIDER.load) * 1000), "1.67");
});

test("the gains that fit the brain are 10 to 16", () => {
  const fits = Array.from({ length: 40 }, (_, n) => n + 1).filter((times) => drive(false).volts * times >= PIN.least && drive(true).volts * times <= PIN.most);
  assert.deepEqual([fits[0], fits.at(-1)], [10, 16]);
  assert.deepEqual([amps(2.4), show(drive(true).volts * 16)], [1.4999999999999998, "2.4"]);
});

test("the ceiling, the offset and the ground wire", () => {
  const [mcp, lm] = ["mcp", "lm"].map((chip) => amplify(drive(true).volts, 40, BRAIN, chip));
  assert.deepEqual([show(mcp.asked), mcp.out, show(lm.out), milli(mcp.minus)], ["6", BRAIN, "1.8", "82"]);
  assert.equal(show(amps(mcp.out, 40), 1), "0.8");
  assert.deepEqual([milli(CHIPS.mcp.offset * 16), milli(amps(CHIPS.mcp.offset * 16)), milli(CHIPS.ina.offset / SHUNT, 1)], ["72", "45", "1.5"]);
  close(CHIPS.mcp.offset / CHIPS.ina.offset, 30, 1e-6);
  const { amps: own } = drive(true);
  assert.deepEqual([milli(own * WIRE), show(amps(own * (SHUNT + WIRE) * 16), 1)], ["30", "1.8"]);
  assert.deepEqual([0.5, 1.5].map((all) => show(amps((0.5 * SHUNT + all * WIRE) * 16), 1)), ["0.6", "0.8"]); // Practice 5
});

test("Practice: what one writes, and the goals", () => {
  assert.deepEqual([0.8, 0.6, 0.05, 800, 3, 0].map(judgeOut), ["right", "one", "share", "milli", "wrong", "wrong"]);
  assert.deepEqual([0.5, 0.05, 8, 500, 2].map(judgeAmps), ["right", "ohms", "shunt", "milli", "wrong"]);
  close(amplify(0.2, gain(3, 1)).out, 0.8);
  close(amps(0.8), 0.5);
  close(amplify(2 * 0.05, gain(23, 1)).out, 2.4);
  assert.deepEqual([23, 22, 24, 2.3].map(judgeRf), ["right", "right", "one", "wrong"]);
  close(0.04 * gain(24, 1), 1);
  close(4 * 0.02 * gain(29, 1), 2.4);
  assert.deepEqual([amplify(0.2, 30).out, amplify(0.2, 30, USB, "lm").out], [5, 3.5]);
});

test("1 Ω is brown, black, gold", () => assert.deepEqual(rings(1), ["--ring-brown", "--ring-black", "--ring-gold", "--ring-gold"]));

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [CHIP, TINY, LARGER, LESS, CEILING, MOTORED, RUN];
const holesOf = (name) => THINGS[name]?.legs ?? WIRES[name];
const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
/** All places that are one node with this one: wires, and what `through` names besides. */
function node(start, lies, through = []) {
  const near = new Set([start]);
  const pairs = [...lies].filter((name) => WIRES[name] || through.includes(name)).map((name) => holesOf(name).map(spot));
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
      for (const hole of holes) assert.ok(HOLES.includes(hole) || /^(battery|pin|motor) /.test(hole), `there is no ${hole}`);
      const near = node("battery +", lies);
      assert.ok(!near.has("battery −"), `step ${one}, line ${count}: no resistor between + and −`);
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...table(one, done(lines.length)).lies].sort(), [...next.begins].sort(), `after step ${one}`);
    if (next) assert.equal(table(one, done(lines.length)).cells, next.cells, `the cells after step ${one}`);
  });
});

test("a thing is changed only while a cell is out", () => {
  for (const one of STEP) STEPS[one].lines.forEach(({ add = [], take = [] }, n) => {
    if (add.length + take.length && !add.includes("plus")) assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
  });
});

test("every leg of the LM358 is joined to what its data sheet says", () => {
  const [out, minus, plus, zero, otherPlus, otherMinus, otherOut, supply] = LEGS.map(strip);
  const check = (step, foot) => {
    const { lies } = table(step, done(STEPS[step].lines.length));
    const [low, high] = [node("battery −", lies), node("battery +", lies)];
    assert.ok(high.has(supply) && low.has(zero));
    assert.ok(node(otherOut, lies).has(otherMinus) && node(plus, lies).has(otherPlus));
    const [ends, feet] = ["rf", lies.has("rg") ? "rg" : "less"].map((name) => THINGS[name].legs.map(strip));
    assert.ok(ends.includes(out) && node(ends.find((one) => one !== out), lies).has(minus));
    assert.ok(node(minus, lies).has(feet[1]) && node(feet[0], lies).has(foot));
    return lies;
  };
  for (const step of [LARGER, LESS, CEILING]) check(step, "N");
  const lies = check(RUN, strip(THINGS.shunt.legs[1])); // the foot of Rg stands at the foot of the shunt
  assert.ok(node(strip(THINGS.shunt.legs[0]), lies).has("motor −") && node("battery +", lies).has("motor +") && node("battery −", lies).has(strip(THINGS.shunt.legs[1])));
});

test("what the meter shows is what the text foretells, and the reply for it is the right one", () => {
  const all = (step) => volts(table(step, done(STEPS[step].lines.length)));
  const plus = all(TINY).plus;
  assert.equal(show(plus), "0.19");
  assert.deepEqual([LARGER, LESS, CEILING, RUN].map((step) => show(all(step).out)), ["2.11", "1.15", "4.5", "1.76"]);
  assert.deepEqual([judgeTiny(plus), judgeFor(0.19, 11)(2.11), judgeFor(0.19, 6)(1.15), judgeCeiling(4.5), judgeMotor(1.76)], Array(5).fill("right"));
  assert.equal(show(plus * gain(KIT.rf, KIT.small), 1), "6");
});

test("a rechargeable or a new battery, resistors that are off and a poor chip get the right reply too", () => {
  for (const cell of [1.2, 1.6]) for (const off of [-1, 1]) {
    const own = (4 * cell * KIT.lower) / (KIT.upper + KIT.lower);
    assert.equal(judgeTiny(own), "right");
    assert.equal(judgeTiny(own * 1000), "right"); // a meter that shows mV
    for (const [rf, times] of [[10000, 11], [5000, 6]]) {
      const out = (own + off * CHIPS.lm.offset) * gain(rf * (1 + 0.05 * off), KIT.rg * (1 - 0.05 * off));
      assert.equal(judgeFor(tiny(own), times)(out), "right", `${out} V for ${times} times`);
    }
    assert.equal(judgeCeiling(ceiling(4 * cell, "lm")), "right");
  }
  assert.deepEqual([4.5, 0, 0.19, 1].map(judgeFor(0.19, 11)), ["top", "bottom", "same", "off"]);
  assert.deepEqual([0, 6, 20].map(judgeTiny), ["none", "whole", "off"]);
  assert.deepEqual([0, 0.4, 4.5, 9].map(judgeMotor), ["bottom", "low", "top", "off"]);
  assert.deepEqual([show(spare(0.19, 11), 1), show(spare(0.19, 6), 1)], ["0.3", "0.2"]);
});

test("the text names the same holes and rails as the picture", () => {
  for (const tongue of TONGUES) for (const one of STEP) WORDS[tongue].build[one].ticks.forEach((words, n) => {
    const { add = [], take = [] } = STEPS[one].lines[n];
    if (add.includes("chip")) return assert.deepEqual(words.match(/\b[A-J]\d+\b/g), ["E11", "E14", "F11", "F14"]);
    const moved = add.includes("near"); // of this wire only one end moves
    const names = [...add, ...(add.includes("output") || add.includes("less") || add.includes("rg") ? take : add.length ? [] : take)];
    const meant = new Set((moved ? ["A1", "B23"] : names.flatMap(holesOf)).filter((hole) => /^[A-J]\d/.test(hole)));
    assert.deepEqual([...new Set(words.match(/\b[A-J]\d+\b/g) ?? [])].sort(), [...meant].sort(), `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const { learn, build } = WORDS[tongue];
    const all = JSON.stringify([learn, build]);
    for (const one of ["82 mV", "0.8 A", "4.5 mV × 16 = 72 mV", "45 mA", `${MOTOR.free} A × ${SHUNT} Ω = 0.016 V`, "0.15 V × 40 = 6 V", `1.5 A × ${WIRE} Ω = 30 mV`, "6 V × 330 ÷ 10330 = 0.19 V", "0.16 V × 11 = 1.76 V", "1.67 mA", "0.08 V"]) assert.ok(all.includes(one), `${tongue}: ${one}`);
    close(CHIPS.lm.offset * 11, 0.08, 0.005);
  }
});
