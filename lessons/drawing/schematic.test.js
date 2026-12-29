// Run with: npm test
// A schematic says what is joined. These are the rules by which its nets are found, and the proof that the schematic of the motor switch and its board say the same.

import assert from "node:assert/strict";
import { test } from "node:test";
import { MOTOR_SCHEMATIC, SIZE } from "./motor-schematic.js";
import { NETS, PARTS } from "./motor-switch.js";
import { SIGNS, doubts, netsOf, pinsOf } from "./schematic.js";

const ohms = (name, x, y, turn = 0) => ({ name, kind: "R", at: [x, y], turn });
const four = { parts: [ohms("R1", 50, 100, 90), ohms("R2", 150, 100, 90), ohms("R3", 100, 50), ohms("R4", 100, 150)], wires: [[[80, 100], [120, 100]], [[100, 80], [100, 120]]] };
const pinsBy = (sheet, off) => netsOf(sheet, off).map((one) => one.pins.join(" ")).filter((one) => one.includes(" ")).sort(); // those of more than one pin

test("pins turn with their part, clockwise, and a part can stand on its head", () => {
  const at = (more) => pinsOf({ name: "R1", kind: "R", at: [100, 100], ...more }).map((one) => one.at.join());
  assert.deepEqual(at({}), ["100,70", "100,130"]);
  assert.deepEqual(at({ turn: 90 }), ["130,100", "70,100"]);
  assert.deepEqual(at({ turn: 270 }), ["70,100", "130,100"]);
  assert.deepEqual(at({ flip: true }), at({ turn: 180 }));
  assert.deepEqual(pinsOf({ name: "Q1", kind: "Q", at: [0, 0], pins: { G: 1, D: 2, S: 3 } }).map(({ n, name }) => `${n}${name}`), ["1G", "3S", "2D"]);
});

test("wires that cross are two nets, and with a dot they are one", () => {
  assert.deepEqual(pinsBy(four), ["R1.1 R2.2", "R3.2 R4.1"]);
  assert.deepEqual(pinsBy({ ...four, dots: [[100, 100]] }), ["R1.1 R2.2 R3.2 R4.1"]);
});

test("two places with one name are one net", () => {
  const apart = { parts: [ohms("R1", 0, 100), ohms("R2", 200, 100)], labels: [{ name: "A", at: [0, 130] }, { name: "B", at: [200, 70] }] };
  assert.equal(netsOf(apart).length, 4);
  const [first, second] = apart.labels;
  const joined = netsOf({ ...apart, labels: [first, { ...second, name: "A" }] });
  assert.deepEqual(joined.find((one) => one.name === "A").pins, ["R1.2", "R2.1"]);
});

test("a wire that is pulled off joins nothing", () => {
  assert.deepEqual(pinsBy(four, new Set([0])), ["R3.2 R4.1"]);
  assert.equal(netsOf(four, new Set([0])).length, netsOf(four).length + 1);
});

test("what a reader could take the wrong way is found", () => {
  assert.deepEqual(doubts(four), { loose: [], touching: [] });
  assert.deepEqual(doubts({ parts: [ohms("R1", 0, 30)], wires: [[[-20, 0], [20, 0]]] }), { loose: [[-20, 0], [20, 0]], touching: [[0, 0]] });
});

test("the motor switch: the schematic and the board have the same parts and the same nets", () => {
  const board = Object.fromEntries(NETS.map((net) => [net, PARTS.flatMap(({ name, nets }) => Object.entries(nets).filter(([, one]) => one === net).map(([n]) => `${name}.${n}`)).sort()]));
  assert.deepEqual(Object.fromEntries(netsOf(MOTOR_SCHEMATIC).map(({ name, pins }) => [name, pins])), Object.fromEntries(Object.entries(board)));
  assert.deepEqual(MOTOR_SCHEMATIC.parts.map((one) => one.name).sort(), PARTS.map((one) => one.name).sort());
  assert.deepEqual(doubts(MOTOR_SCHEMATIC), { loose: [], touching: [] });
});

test("its values are those of the board's file, and all stands on its paper", () => {
  assert.deepEqual(MOTOR_SCHEMATIC.parts.filter((one) => one.value).map(({ name, value }) => `${name} ${value}`).sort(), ["C1 10 µF", "Q1 AO3400A", "R1 100 Ω", "R2 10 kΩ", "R3 1 kΩ"]);
  for (const { kind, at: [x, y] } of MOTOR_SCHEMATIC.parts) assert.ok(kind in SIGNS && x > 0 && x < SIZE[0] && y > 0 && y < SIZE[1]);
});
