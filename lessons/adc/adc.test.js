// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { CHIPS, DOTS, GRIPPER, GUESSED, HALVES, INSIDE, JOINT, KIT, LOW, MOVES, PLANS, ROUNDS, SHUNT, STRAIGHT, TREMBLES, TRY, USB, WEAK, after, back, believed, caught, degrees, judgeBits, judgeHalf, judgeKnob, judgeNumber, judgeRuler, judgeVolts, milli, missing, passes, plan, questions, reaches, read, ruler, show, shown, stair, step, worst, worth } from "./adc.js";
import { CHIP, ENDS, FOOT, FOURTH, GAME, HALF, KNOB, LEGS, STAIRS, STEPS, THINGS, TOP, VOLTS, WIRES, asked, ends, table, volts } from "./table.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 1e-9) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const TONGUES = ["bn", "en"];
const bitsOf = (value, ref, bits) => questions(value, ref, bits).map((one) => one.bit);

test("asking for the middle finds the same number as dividing does", () => {
  for (const bits of [1, 3, 10, 12]) for (let value = 0.001; value < 3.3; value += 0.0371) assert.equal(worth(bitsOf(value, 3.3, bits)), read(value, 3.3, bits));
  assert.deepEqual(questions(GUESSED).map((one) => one.trial), [2, 3, 3.5]);
  assert.deepEqual(bitsOf(GUESSED), [1, 1, 0]);
  assert.deepEqual(ROUNDS.map((value) => worth(bitsOf(value))), [2, 4, 7, 0]);
  assert.deepEqual([read(9, 3.3, 12), read(-1, 3.3, 12)], [4095, 0]);
});

test("steps, and the way back into volts and degrees", () => {
  assert.deepEqual([3, 10, 12].map((bits) => 2 ** bits), [8, 1024, 4096]);
  assert.equal(milli(step(TRY.ref, 3)), "500");
  close(degrees(1), 0.07, 0.005);
  close(degrees(read(1.1, JOINT.ref, JOINT.bits)), 100, 0.1);
  close(back(614, 5, 10), 3, 0.005);
});

test("a ruler that sinks gives more steps for the same volts, and none for a knob", () => {
  assert.deepEqual([USB.full, USB.sunk].map((ref) => read(USB.sensor, ref, USB.bits)), [204, 227]);
  assert.equal(show(back(227, USB.full, USB.bits)), "1.11");
  assert.equal(read(2.5, 5, 10), read(2.25, 4.5, 10));
});

test("the gain: 186 steps, 2978, and the end of the ruler", () => {
  assert.deepEqual([1, 16, 30].map((gain) => read(SHUNT.volts * gain, JOINT.ref, JOINT.bits)), [186, 2978, 4095]);
  close(SHUNT.volts * 22, JOINT.ref);
});

test("real chips", () => {
  assert.deepEqual(CHIPS.map((one) => milli(one.wrong)), ["60", "50", "14", "4"]);
  assert.deepEqual(CHIPS.map((one) => milli(one.step, 3)), ["0.806", "0.806", "3.906", "0.125"]);
  assert.equal(milli(believed(LOW.number)), "37");
  assert.ok(DOTS.filter(({ mv }) => mv <= 500).every(({ mv, number }) => 1000 * believed(number) < mv), "all dots of the picture lie too low");
  assert.equal(DOTS.find(({ number }) => number === 4095).mv, STRAIGHT * 1000);
  assert.deepEqual(Object.values(TREMBLES).map(([low, high]) => high - low), [29, 8, 2]);
});

test("a weak source does not fill the small capacitor in time", () => {
  close(INSIDE.seconds, 7.5e-6, 1e-12);
  assert.ok(missing(1e4) < 1e-9);
  assert.deepEqual([1e4, 1e5].map((ohms) => read(caught(ohms), WEAK.ref, WEAK.bits)), [614, 609]);
  close(missing(1e6), 0.59, 0.005);
  assert.ok(caught(2e6) < caught(1e6) && caught(1e6) < WEAK.volts / 2, "more than half is missing");
  close(1e-7 / INSIDE.farads, 7000, 150);
  assert.deepEqual([after(HALVES.low).toFixed(2), after(HALVES.high).toFixed(2), show(shown, 1)], ["1.95", "3.70", "2.9"]);
});

test("ten times the cut-off leaves a tenth of the worst shaking", () => {
  assert.equal(MOVES.cut, 3 * MOVES.hertz);
  const { shakes, left } = worst(10 * MOVES.cut);
  assert.equal(shakes, 58);
  close(left, 0.1, 0.005);
  for (const t of [0, 1, 7, 30]) close(Math.sin((2 * Math.PI * shakes * t) / 60), -Math.sin((2 * Math.PI * MOVES.hertz * t) / 60), 1e-9); // read 60 times a second, 58 Hz are 2 Hz
  assert.equal(100 - GRIPPER.motor, 3);
  close(passes(GRIPPER.motor, 12), 0.12, 0.005);
  close(passes(GRIPPER.hertz, 1), 0.24, 0.005);
  const off = PLANS.map((one) => Math.max(...plan(one).filter(([t]) => t > 0.2).map(([t, value]) => Math.abs(value - Math.sin(2 * Math.PI * GRIPPER.hertz * t)))));
  assert.ok(off[1] < off[0] / 2 && off[1] < off[2] / 1.5, `the right plan is nearest to the gripper: ${off}`);
});

test("Practice, and the numbers of the goals", () => {
  assert.deepEqual([3, 2.998, 3000, 1.98, 0.6, 4].map(judgeVolts), ["right", "right", "milli", "other", "share", "wrong"]);
  assert.deepEqual([8, 7, 12, 200, 0].map(judgeBits), ["right", "few", "more", "steps", "wrong"]);
  assert.ok(2 ** 7 < 200 && 2 ** 8 >= 200);
  assert.deepEqual(bitsOf(2.7), [1, 0, 1]);
  close(1000 * step(1.6, 14), 0.098, 0.001);
  assert.deepEqual([show(back(900, 3.3, 10), 1), show((900 * 270) / 1024, 0)], ["2.9", "237"]);
  assert.deepEqual([read(1.2, 3.3, 12), read(1.2, 3, 12)], [1489, 1638]);
});

// ---- Build ----

const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));
const STEP = [STAIRS, ENDS, HALF, CHIP, KNOB, GAME, VOLTS, FOURTH];
const all = (one) => table(one, done(STEPS[one].lines.length));
const spot = (name) => (HOLES.includes(name) ? strip(name) : name);
const holesOf = (name, now) => THINGS[name]?.legs ?? ends(name, now);
/** All places that are one node with this one: only wires join them. */
function node(start, now) {
  const near = new Set([start]);
  const pairs = [...now.lies].filter((name) => WIRES[name]).map((name) => ends(name, now).map(spot));
  for (let turn = 0; turn < 12; turn++) for (const [a, b] of pairs) if (near.has(a) || near.has(b)) near.add(a).add(b);
  return near;
}
/** V of every node, worked out from the resistors alone: the knob is two of them, and the chip's inputs take nothing. */
function solve(now, battery = KIT.cells) {
  const names = new Map();
  const id = (place) => {
    const near = [...node(spot(place), now)].sort().join();
    if (!names.has(near)) names.set(near, names.size);
    return names.get(near);
  };
  const [low, high] = [id("battery −"), id("battery +")];
  const links = [...now.lies].filter((name) => THINGS[name]?.kind === "ohms" && name !== "saver").map((name) => [...THINGS[name].legs.map(id), THINGS[name].ohms]);
  if (now.lies.has("knob")) {
    const [a, b, c] = THINGS.knob.legs.map(id);
    links.push([a, b, KIT.knob * now.turned], [b, c, KIT.knob * (1 - now.turned)]);
  }
  const height = Array(names.size).fill(battery / 2);
  [height[low], height[high]] = [0, battery];
  for (let turn = 0; turn < 6000; turn++) for (let n = 0; n < height.length; n++) {
    const own = links.filter(([a, b]) => a === n || b === n);
    if (n === low || n === high || !own.length) continue;
    height[n] = own.reduce((sum, [a, b, ohms]) => sum + height[a === n ? b : a] / ohms, 0) / own.reduce((sum, [, , ohms]) => sum + 1 / ohms, 0);
  }
  return (place) => height[id(place)];
}

test("each step begins with what the one before has left, no two things are in one hole, and nothing is ever shorted", () => {
  STEP.forEach((one, n) => {
    const { lines } = STEPS[one];
    for (let count = 0; count <= lines.length; count++) {
      const now = table(one, done(count));
      for (const at of now.lies.has("trial") ? (one === GAME ? [1, 2, 3, 4, 5, 6, 7] : [now.asked]) : [null]) {
        const holes = [...now.lies].flatMap((name) => holesOf(name, { asked: at }));
        assert.equal(new Set(holes).size, holes.length, `step ${one}, line ${count}: two things in one hole, ${holes.filter((hole, k) => holes.indexOf(hole) !== k)}`);
        for (const hole of holes) assert.ok(HOLES.includes(hole) || /^battery /.test(hole), `there is no ${hole}`);
      }
      assert.ok(!node("battery +", now).has("battery −"), `step ${one}, line ${count}: no resistor between + and −`);
      for (const name of now.lies) if (THINGS[name] && name !== "chip") assert.equal(new Set(THINGS[name].legs.map(strip)).size, THINGS[name].legs.length, `${name} is joined with itself`);
    }
    const next = STEPS[STEP[n + 1]];
    if (next) assert.deepEqual([...all(one).lies].sort(), [...next.begins].sort(), `after step ${one}`);
    if (next) assert.equal(all(one).cells, next.cells, `the cells after step ${one}`);
  });
});

test("parts are changed only while a cell is out", () => {
  for (const one of STEP) STEPS[one].lines.forEach(({ add = [] }, n) => {
    if (add.length && !add.includes("plus")) assert.ok(table(one, done(n + 1)).cells < 4, `step ${one}, line ${n + 1}`);
  });
});

test("every leg of the LM358 is joined to what its data sheet says", () => {
  const [out, minus, plus, zero, otherPlus, otherMinus, otherOut, supply] = LEGS.map(strip);
  for (const one of [KNOB, VOLTS, FOURTH]) {
    const now = all(one);
    const [low, high] = [node("battery −", now), node("battery +", now)];
    assert.ok(high.has(supply) && low.has(zero));
    assert.ok(node(otherOut, now).has(otherMinus), "the second op-amp is a follower");
    const middle = strip(THINGS.knob.legs[1]);
    assert.ok(node(plus, now).has(middle) && node(otherPlus, now).has(middle), "both + get the knob");
    assert.ok(node(minus, now).has(strip(asked(now.asked))), "− gets the trial");
    const [from, to] = THINGS.saver.legs.map(strip);
    assert.ok(node(out, now).has(from) && to === strip(THINGS.led.legs[0]) && low.has(strip(THINGS.led.legs[1])), "output, resistor, long leg, short leg, −");
    assert.ok(low.has(strip(THINGS.knob.legs[0])) && node(strip(TOP), now).has(strip(THINGS.knob.legs[2])));
  }
});

test("the stairs have the volts that the picture shows, and the half stair too", () => {
  for (const one of [ENDS, KNOB, FOURTH]) {
    const now = all(one);
    const [own, shows] = [solve(now), volts(now).high];
    FOOT.forEach((column, n) => close(own(`A${column}`), shows[`A${column}`], one === FOURTH ? 0.02 : 0.005));
    close(own("H19"), shows.H19, one === FOURTH ? 0.02 : 0.005);
    if (one === FOURTH) close(own("J23"), shows.J23, 0.02);
  }
  assert.equal(show(ruler()), "4.14");
  assert.deepEqual([4.8, 6.4].map((battery) => show(ruler(battery))), ["3.31", "4.41"]);
});

test("the LM358 feels every stair, and with rechargeable cells nearly the whole knob", () => {
  for (const battery of [4.8, 6, 6.4]) assert.ok((ruler(battery) * 7) / 8 < reaches(battery));
  assert.ok(ruler() < reaches() && ruler(6.4) < reaches(6.4));
  close(ruler(4.8), reaches(4.8), 0.02); // the text says: stay a little below the end
  assert.equal(show(((reaches() - KIT.red) / KIT.each) * 1000, 1), "2.5");
});

test("the LED leads the three questions to the right number, wherever the knob stands", () => {
  for (let turned = 0.01; turned < 1; turned += 0.0173) {
    const bits = [];
    while (bits.length < 3) bits.push(volts({ ...all(GAME), asked: stair(bits), turned }).lit ? 1 : 0);
    assert.equal(worth(bits), Math.floor(turned * 8));
    assert.equal(judgeNumber(bits)(worth(bits)), "right");
    assert.equal(judgeKnob(ruler(), worth(bits))(turned * ruler()), "right");
  }
  assert.deepEqual([[], [0], [1], [0, 0], [0, 1], [1, 0], [1, 1]].map(stair), [4, 2, 6, 1, 3, 5, 7]);
  const now = all(FOURTH);
  assert.ok(volts({ ...now, asked: 6 }).lit && !volts({ ...now, asked: 7 }).lit && now.asked === 6.5);
});

test("resistors that are 5% off move a stair by a fifth of a step at the most", () => {
  const off = [1, 2, 3, 4, 5, 6, 7].map((n) => Math.abs((8 * 1.05 * n) / (1.05 * n + 0.95 * (8 - n)) - n));
  close(Math.max(...off), 0.2, 1e-9);
  for (const sign of [-1, 1]) assert.equal(judgeHalf(4.14)(((4 + sign * 0.2) / 8) * 4.14), "right");
});

test("the replies to what the meter shows", () => {
  assert.deepEqual([0, 3.31, 4.14, 4.41, 4.8, 5, 6, 1].map(judgeRuler), ["none", "right", "right", "right", "alone", "alone", "whole", "off"]);
  assert.deepEqual([2.07, 0, 1.55, 6].map(judgeHalf(4.14)), ["right", "none", "other", "above"]);
  assert.equal(judgeNumber([1, 0])(2), "early");
  assert.deepEqual([5, 101, 3].map(judgeNumber([1, 0, 1])), ["right", "digits", "wrong"]);
  assert.equal(judgeNumber([1, 1, 0])(3), "turned");
  assert.deepEqual([2.8, 3.3, 0.3, 6].map(judgeKnob(4.14, 5)), ["right", "near", "off", "above"]);
});

test("the text names the same holes as the picture", () => {
  for (const tongue of TONGUES) for (const one of STEP) (WORDS[tongue].build[one].ticks ?? []).forEach((words, n) => {
    const { add = [], probe = null, asked: at } = STEPS[one].lines[n];
    const named = [...new Set(words.match(/\b[A-J]\d+\b/g) ?? [])].sort();
    const holes = add.includes("chip") ? ["E1", "E4", "F1", "F4"] : add.flatMap((name) => holesOf(name, { asked: at }));
    const trial = at && !add.length ? [asked(at)] : [];
    const meant = [...new Set([...holes, ...trial, ...(probe ? [probe] : [])].filter((hole) => /^[A-J]\d/.test(hole)))].sort();
    assert.deepEqual(named, meant, `${tongue}, step ${one}, line ${n + 1}`);
  });
});

test("the numbers in the text are those of this file", () => {
  for (const tongue of TONGUES) {
    const words = JSON.stringify(WORDS[tongue]);
    for (const one of ["1 ÷ 5 × 1024 = 204.8", "1 ÷ 4.5 × 1024", "0.16 ÷ (1 MΩ × 0.1 µF) = 1.6 Hz", "6 × 4.4 ÷ 6.4 = 4.1 V", "614 × 5 V ÷ 1024 = 3.0 V", "2 m ÷ 1 cm = 200", "227 × 5 ÷ 1024 = 1.11 V", "3.3 ÷ 0.15 = 22", "8 × 10 ÷ 18 = 4.4", "2.5 mA"]) assert.ok(words.includes(one), `${tongue}: ${one}`);
    for (const ends of Object.values(TREMBLES)) for (const end of ends) assert.ok(words.includes(String(end)));
  }
});
