// Run with: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { apart, groups } from "../drawing/copper.js";
import { MOTOR_SCHEMATIC } from "../drawing/motor-schematic.js";
import { GAP, NETS, PARTS, SHAPES } from "../drawing/motor-switch.js";
import { doubts, netsOf } from "../drawing/schematic.js";
import { GOAL, Pen, WAY } from "./pen.js";
import * as own from "./track.js";
import { WORDS } from "./words.js";

const close = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const { BARE, COUNT, CROSS, DIODE, FAULTY, HIGH, LARGE, LIGHT, LIGHT_BOARD, MOTOR, NEARLY, OPEN, PAD, SUPPLY, TOO_NEAR, legAt, motorWith, thinLines } = own;

test("21 pins in 6 nets make 15 thin lines, one fewer in each net than it has pads", () => {
  const pads = BARE.shapes.filter((one) => one.net);
  assert.equal(pads.length, 21);
  const lines = thinLines(BARE.shapes);
  assert.equal(lines.length, 15);
  for (const net of NETS) assert.equal(lines.filter((one) => one.net === net).length, pads.filter((one) => one.net === net).length - 1);
});

test("all traces are drawn but one: a single thin line is left, that of SIGNAL", () => {
  assert.deepEqual(thinLines(NEARLY.shapes, NEARLY.pour).map((one) => one.net), ["SIGNAL"]);
  assert.equal(thinLines(SHAPES, NEARLY.pour).length, 0);
});

test("R2's wire pulled off the gate: seven nets, and one thin line fewer", () => {
  const wire = MOTOR_SCHEMATIC.wires.findIndex((one) => one[0].join() === "430,260");
  const off = new Set([wire]);
  assert.equal(netsOf(MOTOR_SCHEMATIC, off).length, 7);
  assert.deepEqual(netsOf(MOTOR_SCHEMATIC, off).find((one) => one.name === "GATE").pins, ["Q1.1", "R1.2"]);
  assert.equal(thinLines(own.padsAfter(MOTOR_SCHEMATIC, off)).length, 14);
  assert.equal(thinLines(own.padsAfter(MOTOR_SCHEMATIC, new Set())).length, 15);
});

/** The same circuit worked out node by node, without knowing beforehand which way the current takes. V at the gate's net and at the motor's −. */
function solved(order, signal) {
  const legs = own.reaches(order);
  const volts = { GND: 0, GATE: signal, "MOTOR-": SUPPLY };
  const through = () => { // A from the leg D to the leg S
    const [g, s, d] = ["G", "S", "D"].map((leg) => volts[legs[leg]]);
    const channel = Math.max(g - s, g - d) > 1.45 ? (d - s) / OPEN : 0;
    return channel - Math.max(0, s - d - DIODE) / 0.02;
  };
  for (let n = 0; n < 200000; n++) {
    const into = { GND: 0, GATE: (signal - volts.GATE) / 100 - volts.GATE / 10000, "MOTOR-": (SUPPLY - volts["MOTOR-"]) / MOTOR };
    const amps = through();
    into[legs.D] -= amps;
    into[legs.S] += amps;
    for (const node of ["GATE", "MOTOR-"]) volts[node] += 0.004 * Math.max(-20, Math.min(20, into[node]));
  }
  return SUPPLY - volts["MOTOR-"];
}
test("what the motor does with each symbol, against a sum node by node", () => {
  for (const order of ["GSD", "GDS", "SGD"]) for (const signal of [0, HIGH]) close(motorWith(order, signal).volts, solved(order, signal), 0.05);
  assert.deepEqual(["GSD", "GDS", "SGD"].map((order) => [0, HIGH].map((signal) => motorWith(order, signal).way)), [[null, "channel"], ["diode", "channel"], [null, null]]);
  const always = motorWith("GDS", 0);
  close(always.volts, 5.3);
  close(always.amps, 1.3, 0.05);
  close(always.watts, 1, 0.1);
});

test("a mirrored footprint gives G and S each other's net, as the symbol S G D does", () => {
  const [one, two, three] = [1, 2, 3].map((n) => SHAPES.find((shape) => shape.part === "Q1" && shape.n === n));
  close(one.middle[0], two.middle[0]);
  const { at: [, y] } = PARTS.find((part) => part.name === "Q1");
  close(one.middle[1] + two.middle[1], 2 * y);
  close(three.middle[1], y);
  assert.deepEqual(own.reaches("SGD"), { G: "GND", S: "GATE", D: "MOTOR-" });
});

test("KiCad's pad holds the smallest and the largest leg", () => {
  const [x] = PARTS.find((one) => one.name === "Q1").at;
  const { points, r } = SHAPES.find((one) => one.part === "Q1" && one.n === 1);
  const [across, down] = [0, 1].map((n) => points.map((one) => one[n]));
  close(Math.max(...down) - Math.min(...down) + 2 * r, PAD.wide);
  close(x - Math.min(...across) + r, PAD.to);
  close(x - Math.max(...across) - r, PAD.from);
  const [small, large] = [legAt(0), legAt(1)];
  close(small.ahead, 0.375, 1e-6);
  close(large.ahead, 0.175, 1e-6);
  close(small.aside, 0.15, 1e-6);
  close(large.aside, 0.05, 1e-6);
});

test("a 1206 on the pads of an 0805 sticks out", () => {
  const r1 = SHAPES.filter((one) => one.part === "R1").map((one) => one.middle[1]);
  close((r1[1] - r1[0]) / 2, LARGE.pad[0]);
  close(own.sticksOut, 0.175, 1e-6);
  close(LARGE.half - own.sticksOut, 1.425, 1e-6);
});

test("the pen: V+ stops it, two vias take it across, and what it draws is a good trace", () => {
  const pen = new Pen();
  assert.equal(pen.towards(GOAL), "V+");
  assert.ok(!pen.done);
  assert.equal(pen.dive(), null, "right at V+ it goes back a little, until a via fits");
  assert.equal(pen.towards([20, 13]), null);
  assert.equal(pen.dive(), "V+", "no via through V+");
  const good = new Pen();
  for (const one of WAY) assert.equal(one === "dive" ? good.dive() : good.towards([20, one]), null);
  assert.ok(good.done);
  const all = [...NEARLY.shapes, ...good.shapes];
  assert.equal(groups(all.filter((one) => one.net === "SIGNAL")).length, 1);
  for (const one of good.shapes) for (const other of NEARLY.shapes.filter((shape) => shape.net !== "SIGNAL" && (shape.side === "both" || one.side === "both" || shape.side === one.side))) assert.ok(apart(one, other) >= GAP - 1e-9);
});

test("the pen takes back a step and a via, and makes no via in the plug's pad", () => {
  const pen = new Pen();
  assert.equal(pen.dive(), null); // it leaves the plug's pad by itself
  assert.deepEqual(pen.head, { at: [20, 10.5], side: "bottom" });
  pen.dive();
  const long = pen.way.length;
  pen.step(0, 1);
  pen.step(0, -1);
  assert.equal(pen.way.length, long);
  pen.dive();
  assert.equal(pen.head.side, "bottom");
  pen.dive();
  assert.equal(pen.way.length, long);
  assert.equal(pen.towards([-5, 10.5]), "edge");
});

test("the four faults: only one is for the first check, and only one for the second", () => {
  assert.equal(own.FAULTS.loose.erc && own.FAULTS.near.drc, true);
  assert.ok(Object.values(own.FAULTS).filter((one) => !one.erc && !one.drc).length === 2);
  const near = Math.min(...FAULTY.shapes.filter((one) => one.net === "V+").map((one) => apart(one, TOO_NEAR)));
  close(near, 0.15);
  assert.ok(near < GAP);
  assert.equal(groups(FAULTY.shapes.filter((one) => one.net === "SIGNAL")).length, 1);
  close(own.throughLamp(own.LAMP.right), 0.004, 1e-9);
  close(own.throughLamp(own.LAMP.wrong), 0.4, 1e-9);
});

test("Practice: the drawings can be read in one way only", () => {
  for (const sheet of [LIGHT, CROSS, COUNT]) assert.deepEqual(doubts(sheet), { loose: [], touching: [] });
  const pins = netsOf(LIGHT).flatMap((one) => one.pins).sort();
  assert.deepEqual(LIGHT_BOARD.shapes.map((one) => `${one.part}.${one.n}`).sort(), pins);
});

test("Practice: which pads belong to LIGHT", () => {
  const judge = (...all) => own.judgePads(new Set(all), all.at(-1));
  assert.equal(judge(), "none");
  assert.equal(judge("R1.2"), "going");
  assert.equal(judge("R1.2", "R2.1", "C1.1"), "label");
  assert.equal(judge("R1.2", "R2.1", "C1.1", "J2.2"), "right");
  assert.equal(judge("R1.1"), "other");
  assert.equal(judge("J2.1"), "plug");
  assert.equal(judge("J2.1", "R1.2"), "still");
});

test("Practice: R1 is joined to R4 over the label, and to neither of the two it crosses", () => {
  const out = netsOf(CROSS).find((one) => one.name === "OUT").pins;
  assert.deepEqual(out, ["R1.2", "R4.1"]);
});

test("Practice: the two twins, and the number of nets", () => {
  assert.deepEqual(own.swapped, [1, 2]);
  assert.deepEqual([[], [1], [1, 3], [1, 2]].map((all) => own.judgeLegs(new Set(all))), ["none", "one", "anode", "right"]);
  assert.equal(netsOf(COUNT).length, 5);
  assert.deepEqual([5, 9, 6, 3, 8, 2].map(own.judgeCount), ["right", "grounds", "label", "nameless", "parts", "wrong"]);
});

/** Both languages say these numbers on this screen, or in the sentences that it shows by turns. */
function says(where, ...all) {
  for (const words of Object.values(WORDS)) {
    const [part, n] = where;
    for (const one of all) assert.ok(JSON.stringify(n === undefined ? words[part] : words[part][n]).includes(one), `${where} does not say ${one}`);
  }
}
test("the text has the numbers that are worked out here", () => {
  const always = motorWith("GDS", 0);
  says(["learn", 4], "21 − 6 = 15");
  says(["learn", 5], `${always.volts.toFixed(1)} V`, `${always.amps.toFixed(1)} A`, "1 W", `${DIODE}`);
  says(["learn", 7], `${PAD.wide} mm`, `${PAD.to} mm`);
  says(["learn", 8], "14", "0.5 mm", `${GAP} mm`);
  says(["learn", 9], `(6 − 2) V ÷ 10 Ω = ${own.throughLamp(own.LAMP.wrong)} A`, "100");
  says(["mistakes"], "1.6 − 1.425 = 0.175 mm", "3.2 mm");
  close(own.throughLamp(own.LAMP.wrong) / own.throughLamp(own.LAMP.right), 100, 1e-6);
});
