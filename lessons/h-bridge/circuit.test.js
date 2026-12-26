// Run with: node --test "lessons/**/*.test.js"
// Checks the numbers that the lesson shows and says, and the wiring that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLES, strip } from "../drawing/parts.js";
import { PROBES, SLIDES, WIRES } from "./bench.js";
import { BATTERY, Circuit, FREE_SPEED, MOTOR_OHMS, PAIRS, SHORT_OHMS } from "./circuit.js";
import { WORDS } from "./words.js";

const run = (circuit, seconds) => {
  for (let t = 0; t < seconds; t += 1 / 60) circuit.step(1 / 60);
};
const near = (value, goal, off = 0.02) => assert.ok(Math.abs(value - goal) <= Math.abs(goal) * off, `${value} is not near ${goal}`);
const driving = () => {
  const circuit = new Circuit();
  circuit.set({ on: PAIRS.forward });
  run(circuit, 4);
  return circuit;
};
const settings = Array.from({ length: 16 }, (_, bits) => [0, 1, 2, 3].map((n) => (bits >> n) & 1)); // of four switches

test("the motor takes what Adafruit measured, and pushes back with the rest", () => {
  const circuit = driving();
  near(circuit.speed, FREE_SPEED);
  near(circuit.amps, 0.16);
  near(circuit.own, 5.36);
  near((BATTERY - circuit.own) / MOTOR_OHMS, 0.16);
  circuit.set({ held: true });
  run(circuit, 1);
  near(circuit.amps, 1.5);
  near(circuit.stall, 1.5);
  assert.equal(circuit.own, 0);
  assert.ok(1.5 / 0.16 > 9 && 1.5 / 0.16 < 10); // "over 9 times"
});

test("turned round at full speed it takes more than when it is blocked", () => {
  const circuit = driving();
  circuit.set({ on: PAIRS.back });
  circuit.step(0.0001);
  near(circuit.current, -2.84);
});

test("a short takes 7.5 A and leaves the motor alone, on either side", () => {
  for (const on of [PAIRS.short, [0, 1, 0, 1]]) {
    const circuit = new Circuit();
    circuit.set({ on });
    run(circuit, 1);
    near(circuit.amps, 7.5);
    assert.equal(circuit.speed, 0);
  }
  near(4 * 0.15 + 2 * 0.1, SHORT_OHMS); // four cells and two switches
});

test("a brake begins with 1.34 A the other way round, and stops as soon as the text says", () => {
  const stops = {};
  for (const way of ["coast", "brake"]) {
    const circuit = driving();
    circuit.set({ on: PAIRS[way] });
    circuit.step(0.0001);
    if (way === "brake") near(circuit.current, -1.34);
    else assert.equal(circuit.current, 0);
    run(circuit, 6);
    stops[way] = circuit.stops[way].toFixed(1);
  }
  for (const [tongue, seconds] of [["bn", "second"], ["en", "seconds"]]) {
    const [slow, soon] = WORDS[tongue].learn[4].replies;
    assert.ok(slow.includes(`${stops.coast} ${seconds}`) && soon.includes(`${stops.brake} ${seconds}`) && soon.includes(`${stops.coast} ${seconds}`), `${JSON.stringify(stops)} in ${tongue}`);
  }
});

test("without a battery the motor rolls, unless its two ends are joined", () => {
  for (const [way, amps] of [["forward", 0], ["brake", 0.32]]) {
    const circuit = new Circuit();
    circuit.set({ on: PAIRS[way], live: false, byHand: 60 }); // turned by hand, once in a second
    run(circuit, 1);
    assert.ok(Math.abs(circuit.amps - amps) < 0.005, `${way}: ${circuit.amps} A`);
  }
  near((1.29 / (MOTOR_OHMS + 0.2) + 0.16) / 0.16, 2.9); // so many times the force: "about three times"
});

test("every one of the 16 switch settings is named rightly, and 7 of them are a short", () => {
  for (const on of settings) {
    const circuit = Object.assign(new Circuit(), { on });
    const { left, right } = circuit.wires;
    const want = (on[0] && on[2]) || (on[1] && on[3]) ? "short" : left === "plus" && right === "minus" ? "forward" : left === "minus" && right === "plus" ? "back" : left === "loose" ? "coast" : null;
    if (want) assert.equal(circuit.state, want, `S1 to S4 = ${on}`);
    else assert.ok(left === right && ["brake", "coast"].includes(circuit.state), `S1 to S4 = ${on}`);
  }
  assert.equal(settings.filter((on) => Object.assign(new Circuit(), { on }).state === "short").length, 7);
});

test("the sums that the text does are right", () => {
  for (const tongue of ["bn", "en"]) {
    const found = [...JSON.stringify(WORDS[tongue]).matchAll(/([\d.]+)(?: [VAΩ])? ([÷×−+]) ([\d.]+)(?: [VAΩ])? = ([\d.]+)/g)];
    assert.ok(found.length >= 10, `only ${found.length} sums`);
    for (const [all, a, sign, b, result] of found) {
      const value = { "÷": a / b, "×": a * b, "−": a - b, "+": Number(a) + Number(b) }[sign];
      assert.ok(Math.abs(value - Number(result)) < 0.0051, all);
    }
  }
  assert.deepEqual([(6 - 3.2).toFixed(1), (6 - 1.8).toFixed(1)], ["2.8", "4.2"]); // V that an L298N leaves of a battery's 6
  assert.equal(Math.floor(1 / 450e-9 / 1e6), 2); // a dead time of 450 ns is the two-millionth part of a second
});

test("both languages have the same parts", () => {
  const shape = (one) => (Array.isArray(one) ? one.map(shape) : one && typeof one === "object" ? Object.fromEntries(Object.entries(one).map(([name, inside]) => [name, shape(inside)])) : typeof one === "string" ? [...one.matchAll(/\[(\w+):|\{(\w+)\}/g)].map(([, press, number]) => press ?? number) : one);
  assert.deepEqual(shape(WORDS.bn), shape(WORDS.en));
});

test("the breadboard is wired as the diagram says, and cannot be shorted", () => {
  for (const how of ["direct", "measured"]) for (const nubs of [[0, 0], [0, 2], [2, 0], [2, 2]]) { // without and with the meter, and each knob pushed left or right
    const home = new Map();
    const find = (one) => (home.has(one) && home.get(one) !== one ? find(home.get(one)) : one);
    const join = (a, b) => home.set(find(a), find(b));
    const metal = (spot) => (HOLES.includes(spot) ? strip(spot) : spot);
    const wires = WIRES.filter(({ when = how }) => when === how);
    for (const { from, to } of wires) join(metal(from), metal(to));
    if (how === "measured") join(metal(PROBES.red), metal(PROBES.black)); // measuring a current, a meter is almost a bare wire
    SLIDES.forEach((pins, n) => join(metal(pins[1]), metal(pins[nubs[n]])));
    const [plus, minus] = [find("battery +"), find("battery −")];
    assert.notEqual(plus, minus, "the battery is shorted");
    const carries = (end) => ({ [plus]: "plus", [minus]: "minus" })[find(end)];
    const circuit = Object.assign(new Circuit(), { on: [nubs[0] === 0, nubs[1] === 0, nubs[0] === 2, nubs[1] === 2].map(Number) });
    assert.deepEqual([carries("motor 1"), carries("motor 2")], [circuit.wires.left, circuit.wires.right], `knobs at ${nubs}`);
    for (const { part, from } of wires) assert.equal(carries(metal(from)), circuit.wires[part], `the wire from ${from} has the colour of another voltage`);
  }
});

test("while the meter waits for its probes, the way is cut", () => {
  const wires = WIRES.filter(({ when = "measured" }) => when === "measured");
  const used = [...SLIDES.flat(), ...wires.flatMap(({ from, to }) => [from, to])].filter((one) => HOLES.includes(one)).map(strip);
  assert.equal(used.filter((one) => one === strip(PROBES.red)).length, 1, "the battery's lead is alone on its strip");
  assert.equal(strip(PROBES.black), "+");
});

test("every hole is on the board, and the text names those of the picture", () => {
  const holes = WIRES.flatMap(({ from, to }) => [from, to]).filter((one) => !/^(battery|motor)/.test(one));
  for (const one of [...SLIDES.flat(), ...holes]) assert.ok(HOLES.includes(one), `there is no hole ${one}`);
  assert.equal(new Set(SLIDES.flat().map(strip)).size, 6, "each pin has a strip of its own");
  for (const pins of SLIDES) assert.deepEqual(pins.map((one) => Number(one.slice(1)) - Number(pins[0].slice(1))), [0, 1, 2]); // 2.54 mm apart, as in an SS12D00
  const named = (text) => (text.match(/\b[A-J]\d+\b/g) ?? []).sort();
  for (const tongue of ["bn", "en"]) {
    const [pins, plus, minus, motor] = WORDS[tongue].build[2].ticks.map(named);
    assert.deepEqual(pins, SLIDES.flat().sort());
    const ends = (test) => WIRES.filter(test).flatMap(({ from, to }) => [from, to]).filter((one) => /^[A-J]/.test(one)).sort();
    assert.deepEqual([plus, minus, motor], [ends(({ tick }) => tick === 1), ends(({ tick }) => tick === 2), ends(({ tick }) => tick === 3)]);
    const [gap, measure] = [5, 6].map((n) => WORDS[tongue].build[n].ticks.map(named));
    assert.deepEqual([gap[1], gap[2], measure[0]], [[PROBES.red], ["J9"], [PROBES.red]]);
    assert.equal(WIRES.find(({ from }) => from === PROBES.black).to, "J9", "the black probe touches the end of the wire to J9");
  }
});
