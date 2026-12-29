// Run with: npm test
// Checks the numbers that the lesson shows, what its text calculates, the curves of IPC-2221 against boards that were measured, and the circuit that it asks people to build.

import assert from "node:assert/strict";
import { test } from "node:test";
import { AMPS as BLOCKED, VIA } from "../drawing/motor-switch.js";
import { HOLES, strip } from "../drawing/parts.js";
import { CELL, COPPER, loadOhms } from "../fuse-and-wire/wire.js";
import { JOIN, MEASURE, NECK as CUT, STEPS, THINGS, TOUCHES, WIRES, table } from "./table.js";
import { AIR, AMPS, BARREL, BOARD, COUNT, FACTORY, FARTHEST, FEED, FIRST, FOIL, HOT, MAIN, MORE, NECK, OZ, READ, STRIP, STRONG, TESTED, THIN, TIGHT, WARMING, flows, foilSquare, judgeMilli, judgeSquares, judgeThick, judgeWidth, lostOn, milliohms, millivolts, neckAt, plain, show, square, squares, thickness, viasFor, warmer, wideFor } from "./trace.js";
import { warming } from "./warming.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const done = (count) => new Set(Array.from({ length: count }, (_, n) => n));

test("V+ is read from the board of the first lesson of this step", () => {
  assert.equal(MAIN.wide, 2);
  close(MAIN.long, 29.2, 0.001);
  assert.equal(AMPS, BLOCKED);
  for (const words of Object.values(WORDS)) { // the text names these two only through the picture, but for what it says of 0.1 mm
    const { lines, after } = words.learn[2];
    assert.ok(!JSON.stringify([lines, after]).includes("29.2"));
  }
});

test("the curves of IPC-2221 agree with traces that were measured: 0.69 mm wide, 1.5 oz", () => {
  // Brooks and Adam, signalintegrityjournal.com 1459, table 2: 66 °C with 4.75 A and 114 °C with 6.65. The room is not given there: between 20 and 25 °C
  for (const [amps, warm] of [[4.75, 66], [6.65, 114]]) for (const room of [20, 25]) close(warmer(amps, 0.69, 1.5 * OZ) + room, warm, 0.09 * warm);
});

test("a flat wire: 0.25 mm of 1 oz copper, 10 cm long", () => {
  close(NECK * OZ, 0.00875, 1e-9);
  close(2 * Math.sqrt((NECK * OZ) / Math.PI), 0.11, 0.005);
  close(milliohms(100, NECK) / 1000, 0.2);
  close((COPPER * 0.1) / 0.00875, 0.2);
  close(28.35 / 929.03 / 8.96 * 10000, 34, 0.1); // an ounce over a square foot, in µm
});

test("every square has the same ohms", () => {
  close(square(), 0.49, 0.002);
  close((COPPER * 1) / (1000 * OZ), 0.00049, 0.000002); // Ω of a square of 1 m × 1 m
  close(milliohms(3, 3), milliohms(1, 1), 1e-12);
  close(squares(MAIN.long, MAIN.wide), 14.6, 0.001);
  assert.equal(show(14.6 * 0.49, 1), show(milliohms(MAIN.long, MAIN.wide), 1));
  assert.equal(show(29.2 * 0.49, 1), show(milliohms(MAIN.long, 1), 1));
});

test("V+ made thinner: red below 0.17 mm, and past the end of the curves at 0.1", () => {
  close(milliohms(MAIN.long, FACTORY.least) / 1000, 0.14);
  assert.ok(warmer(AMPS, FACTORY.least) > FARTHEST);
  close(wideFor(AMPS, BOARD - AIR), 0.17);
  assert.ok(AIR + warmer(AMPS, 0.2) < BOARD && AIR + warmer(AMPS, 0.15) > BOARD);
  close(warmer(AMPS, 0.25) / warmer(AMPS, 0.5), 3, 0.2);
  close(warmer(AMPS, 0.5), 11, 0.2);
  close(warmer(AMPS, 0.25), 34, 0.1);
  close(warmer(AMPS, wideFor(AMPS, 20)), 20, 1e-6);
});

test("inside a board the curves give half the current", () => {
  for (const degrees of [10, 20]) close(warmer(1.5, 1, OZ, "inside"), warmer(3, 1), 1e-6 * degrees);
  assert.ok(wideFor(3, 10, OZ, "inside") > 2 * wideFor(3, 10));
});

test("how a thin trace warms comes from the simulation, and ends where the curves say", () => {
  const found = warming({ amps: AMPS, wide: THIN, thick: OZ, at: WARMING.map(([at]) => at) });
  WARMING.forEach(([at, degrees], n) => close(found[n], degrees, 0.4));
  const at = (time) => WARMING.find(([one]) => one === time)[1];
  close(warmer(AMPS, THIN), 25, 0.3);
  close(at(300), 24, 0.5);
  close(at(2), 9, 0.5);
  close(at(2) / warmer(AMPS, THIN), 1 / 3, 0.02);
  close(4 * at(2), 4 * 9, 2); // twice the current, four times the heat; the text counts with the rounded 9 and 24
  close(4 * at(300), 4 * 24, 2);
  assert.ok(4 * at(2) < BOARD - AIR && 4 * at(300) > BOARD - AIR);
});

test("a neck: hardly warm at 1 mm, a third of the way at 1 cm, nearly all at 3 cm", () => {
  close(warmer(AMPS, NECK), 34, 0.1);
  close(neckAt(1), 0.2, 0.05);
  close(neckAt(10) / warmer(AMPS, NECK), 1 / 3, 0.02);
  assert.ok(neckAt(30) > 0.85 * warmer(AMPS, NECK));
  close(neckAt(10, 5), 0, 1e-9); // its ends are as cool as the wide copper
});

test("the copper in a via", () => {
  assert.equal(VIA.hole, 0.3);
  close(BARREL.round, 1);
  close(BARREL.wide, 0.51);
  assert.equal(viasFor(MAIN.wide), 4);
  assert.equal(viasFor(2.5), 5);
  assert.ok(TESTED.via - TESTED.trace === 4 && TESTED.amps === 8.55);
  close((3 * BARREL.area) / OZ, 1.5, 0.05); // the three of Practice
});

test("cool, and yet too few volts", () => {
  close(warmer(FEED.amps, 0.25), 3, 0.25);
  close(lostOn(0.25), 0.29);
  close(FEED.volts * FEED.may, 0.15, 1e-9);
  assert.ok(lostOn(0.45) > 0.15 && lostOn(0.5) < 0.15);
  close(2 * square() * 5, 5, 0.1); // mV over two squares with 5 A
});

test("three ways to more copper", () => {
  const degrees = Object.fromEntries(Object.entries(MORE).map(([name, { wide, thick }]) => [name, Math.round(warmer(STRONG.amps, wide, thick))]));
  assert.deepEqual(degrees, { none: 53, wider: 9, thicker: 17, pour: 1 });
  close(FACTORY.least * (1 - FACTORY.off), 0.08, 1e-9);
});

test("Practice", () => {
  close(milliohms(FIRST.long, FIRST.wide), 39, 0.5);
  assert.deepEqual([39.3, 39, 0.039, 80, 19.7, 9.8, 5].map(judgeSquares), ["right", "right", "ohms", "count", "long", "long", "wrong"]);
  close(wideFor(READ.amps, READ.degrees), 0.9);
  assert.deepEqual([0.9, 1, 1.37, 0.5, 2.3].map(judgeWidth), ["right", "right", "cooler", "thin", "wide"]);
  close(neckAt(HOT.long, 0, HOT.wide, HOT.amps), 39, 0.6);
  close(neckAt(HOT.neck, 0, HOT.wide, HOT.amps), 0.2, 0.05);
  close(wideFor(TIGHT.amps, TIGHT.degrees), 3.6, 0.05);
  close(wideFor(TIGHT.amps, TIGHT.degrees, 2 * OZ), 1.8, 0.05);
  close(warmer(TIGHT.amps, TIGHT.room), 26, 0.5);
  close(warmer(TIGHT.amps, TIGHT.room, 2 * OZ), 8, 0.5);
});

test("the foil: 10 g for 1 m of a roll of 30 cm", () => {
  const micro = thickness(FOIL.grams, FOIL.roll);
  close(micro, 12.3, 0.05);
  close((thickness(10.5, 30) - thickness(9.5, 30)) / micro, 0.1, 0.001); // the scale shows whole grams
  assert.ok(micro / 1000 < OZ);
  close(foilSquare(micro), 29 / micro, 1e-9);
  assert.deepEqual(COUNT, { strip: 40, neck: 10, before: 2 });
  for (const one of [9, 10, 13]) close(flows(thickness(one, 30)), 0.2);
  close(flows(micro) ** 2 * (50 * foilSquare(micro)) / 1000, 0.005, 0.0005); // W in all of the strip
  close((50 * foilSquare(micro)) / 1000, 0.12);
  close(flows(micro) ** 2 * 10 * foilSquare(micro), 1, 0.1); // mW in the neck
  close(millivolts(micro, 40), 19, 0.2);
  close(CELL.volts / flows(micro), 7.9, 0.06);
  close(CELL.volts / flows(micro) - loadOhms, 0.6, 0.1);
  close((flows(micro) * loadOhms) ** 2 / 22, 0.1, 0.01); // W in each resistor, as in ../fuse-and-wire/
  close(STRIP.between / STRIP.wide, 40);
});

test("what the reader writes in Build", () => {
  const micro = thickness(10, 30);
  assert.deepEqual([12.3, 12, 33.3, 0.00123, 0.0123, 20].map((one) => judgeThick(one, 10, 30)), ["right", "right", "heavy", "unit", "unit", "wrong"]);
  assert.deepEqual([18.8, 19, 0.0188, 94, 0.47, 60].map((one) => judgeMilli(one, micro, 40)), ["right", "right", "volts", "ohms", "one", "wrong"]);
  assert.deepEqual([4.7, 5, 23.5, 0.47].map((one) => judgeMilli(one, micro, 10)), ["right", "right", "ohms", "one"]);
});

test("the circuit of Build is one loop, tick by tick, and the foil never lies straight across the cell", () => {
  const groups = (lies, cell) => { // what is joined with what, without the resistors
    const own = new Map();
    const of = (name) => (own.has(name) ? of(own.get(name)) : name);
    const join = (a, b) => of(a) !== of(b) && own.set(of(a), of(b));
    const where = (name) => (HOLES.includes(name) ? strip(name) : name);
    for (const [name, [a, b]] of Object.entries(WIRES)) if (lies.has(name)) join(where(a), where(b));
    if (lies.has("strip")) join("strip left", "strip right");
    return { same: (a, b) => of(a) === of(b), cell };
  };
  for (const [step, { lines }] of Object.entries(STEPS)) for (let count = 0; count <= lines.length; count += 1) {
    const { lies, cell } = table(Number(step), done(count));
    assert.ok(!groups(lies, cell).same("one +", "one −"), `a short in step ${step} after ${count}`);
  }
  const all = table(MEASURE, done(4));
  assert.ok(all.cell && all.touch === "outer");
  const { same } = groups(all.lies);
  assert.ok(same("one +", "+") && same("one −", "-"));
  for (const { legs } of Object.values(THINGS)) assert.deepEqual(legs.map(strip), ["+", "-"]);
  for (const one of Object.keys(STEPS)) assert.equal(table(Number(one), done(9)).cell, false, "in the end the cell is out");
  assert.equal(table(JOIN, done(5)).cell, false);
  assert.equal(table(CUT, done(1)).cell, false, "the cell is out while one cuts");
  const holes = [...Object.values(THINGS).flatMap(({ legs }) => legs), WIRES.over[1], WIRES.minus[1]];
  assert.ok(holes.every((one) => HOLES.includes(one)));
  assert.equal(new Set(holes).size, holes.length);
  assert.deepEqual(Object.keys(TOUCHES), ["inner", "outer", "neck"]);
  close(CELL.volts, 1.58);
});

test("numbers as one writes them", () => {
  assert.deepEqual([143.5, 14.349, 0.4914, 2.8].map(plain), ["144", "14.3", "0.49", "2.8"]);
});
