// Run with: npm test
// Checks the solver against sums that one can do by hand and against makers' figures, the tables that came from it, and what the text calculates.

import assert from "node:assert/strict";
import { test } from "node:test";
import { AMPS, VIA as HOLE } from "../drawing/motor-switch.js";
import { heated, LEADS } from "./plate.js";
import { about, BAG, BEARS, blanket, BOARD, BY_SIDE, BY_VIAS, CARD, cutWarm, DRIVER, FIELDS, holeOf, hot, judgeVias, LAYOUTS, layout, LOOSE, LOST, MELTS, meltsIn, OFF, OTHER, ownWay, PATCH, POURED, REGULATOR, ROOM, SAME_CHIP, SIDE_BY_SIDE, sideWay, SMALLER, solder, SPOKED, SPOTS, STEP, STRIP, TAB, tabWay, TAKEN, taken, through, VIA, viaWay, wallOf, WARM, WATTS, wayOut, wayUp } from "./vias.js";
import { WORDS } from "./words.js";

const close = (a, b, off = 0.005) => assert.ok(Math.abs(a - b) <= off, `${a} is not ${b}`);
const english = (part, n) => JSON.stringify(WORDS.en[part][n]);
const all = () => true;

test("all the heat gets into the air, and copper all over is warm evenly", () => {
  const plain = { size: [20, 20], copper: 20, top: all, ground: all, chips: [{ x: 10, y: 10, wide: 20, high: 20, watts: 2 }] };
  const by = 2 / (10 * 2 * 0.02 * 0.02); // W ÷ (W for each m² and °C × both sides)
  close(heated(plain).mean, by, by * 1e-3);
  const pointed = heated({ ...plain, copper: 0.035, chips: [{ x: 8, y: 11, wide: 3, high: 3, watts: 2 }] });
  close(pointed.mean, by, by * 1e-3); // wherever it comes in
  assert.ok(pointed.pad() > pointed.mean && pointed.pad() > pointed.below());
});

test("heat straight down through the board is what one works out by hand", () => {
  const core = heated({ size: [20, 20], copper: 20, top: all, ground: all, chips: [{ x: 10, y: 10, wide: 20, high: 20, watts: 1 }] });
  close(core.pad() - core.below(), 1 / (10 * 0.02 * 0.02 + 2 / through(LEADS.core, 400)), 0.001); // two places, each with air, and the core between them
});

test("copper that leads heat out in a ring: the drop between two circles is as in the book", () => {
  const board = heated({ size: [60, 60], top: () => false, ground: all, chips: [{ x: 30, y: 30, wide: 3, high: 3, watts: 1 }], vias: SPOTS.slice(0, 6).map(([a, b]) => [30 + a, 30 + b]), via: 1, air: 0.01 });
  const line = board.row(30).warm;
  const warm = (x) => {
    const { n, share } = board.column(x);
    return line[n] + (line[n + 1] - line[n]) * share;
  };
  const left = Math.log(18 / 6) - (Math.PI * (18 ** 2 - 6 ** 2)) / (2 * 60 ** 2); // on its way from 6 to 18 mm each mm² of the board gives off its share
  const drop = left / (2 * Math.PI * ((LEADS.copper * 0.035) / 1000 + (LEADS.core * 0.8) / 1000));
  close(warm(36) - warm(48), drop, 0.03 * drop);
});

test("a via as its makers work it out, and boards of a maker", () => {
  close(1.65e-3 / (400 * Math.PI * (0.1524 ** 2 - 0.1349 ** 2) * 1e-6), 261, 1); // SNVA419: 0.5 oz in a hole of 12 mil
  close(viaWay({ hole: 0.3048 - 0.035, wall: 0.0175 }, 1.65) * (LEADS.copper / 400), 261, 9); // ours, with their sizes
  const vias = Array.from({ length: 40 }, (_, n) => [36.1 + (n % 5), 34.6 + Math.floor(n / 5)]);
  const theirs = (copper) => 1.9 + heated({ size: [76.2, 76.2], copper, top: (x, y) => Math.max(Math.abs(x - 38.1), Math.abs(y - 38.1)) < 5, ground: all, chips: [{ x: 38.1, y: 38.1, wide: 5.35, high: 8.54, watts: 1 }], vias, via: 1 / viaWay(), stops: { x: [33.1, 43.1], y: [33.1, 43.1] } }).pad();
  close(theirs(0.035), 34, 0.5); // they say 28.3
  close(theirs(0.07), 21.2, 5);
  assert.ok(theirs(0.035) > 28.3 && theirs(0.07) > 21.2, "our sum is too high, as the text says");
});

test("the tables come from the solver", () => {
  BY_VIAS.forEach((one, n) => close(wayOut({ spots: SPOTS.slice(0, n) }), one, 0.6));
  BY_SIDE.forEach((one, n) => close(wayOut({ size: BOARD.large, side: 10 + STEP * n }), one, 0.6));
  close(wayOut({ poured: true, spots: [] }), POURED.none, 0.6);
  close(wayOut({ poured: true }), POURED.twelve, 0.6);
  for (const [count, losses] of Object.entries(LOST)) {
    const own = heated(layout({ spots: SPOTS.slice(0, count), watts: 1 }));
    [DRIVER.inside, own.pad() - own.below(), own.below() - own.mean, own.mean].forEach((one, n) => close(one, losses[n], 0.6));
  }
  for (const [name, warm] of Object.entries(WARM)) close(hot(wayOut(LAYOUTS[name])), warm, 1);
  close(tabWay(SPOKED.side), SPOKED.whole, 0.6);
  close(tabWay(SPOKED.side, { spokes: true }), SPOKED.spokes, 0.6);
  for (const [area, , ours] of REGULATOR) close(TAB.inside + tabWay(Math.sqrt(area) * 10), ours, 1);
});

test("cuts and a second chip", () => {
  for (const [far, warm] of Object.entries(TAKEN.across)) close(hot(wayOut(taken("across", Number(far)))), warm, 1);
  for (const way of ["whole", "second", "along"]) close(hot(wayOut(taken(way, 3))), TAKEN[way], 1);
  close(cutWarm(10), 112.5, 0.01);
  close(TAKEN.across[3] - TAKEN.whole, 15);
  close(TAKEN.along - TAKEN.whole, 1);
  const across = [3, 20].map(cutWarm);
  assert.ok(across[0] > across[1] && across[1] > TAKEN.whole);
});

test("one chip switches off and the other does not, even if the air takes twice as much", () => {
  close(WATTS, 1.2, 1e-9);
  for (const air of [10, 20]) {
    assert.ok(hot(wayOut({ spots: [], air })) > OFF + 50);
    assert.ok(hot(wayOut({ air })) < OFF - 40);
    const warm = Object.entries(LAYOUTS).map(([name, one]) => [hot(wayOut({ ...one, air })), name]).sort(([a], [b]) => a - b);
    assert.equal(warm[0][1], "C"); // Practice 3
    assert.ok(warm[1][0] - warm[0][0] > 20);
  }
  assert.equal(about(hot(wayOut({ spots: [], air: 20 })), 10), 220);
  assert.deepEqual([0, 12].map((n) => about(hot(BY_VIAS[n]))), [235, 105]);
  assert.ok(english("learn", 0).includes("235 °C") && english("learn", 0).includes("105"));
  close(0.11 * 125, 14, 0.3); // the motor switch: AO3400A, at most 125 °C/W
  close(AMPS ** 2 * 0.048, 0.11, 0.003);
});

test("the sums on the way through the board", () => {
  assert.equal(VIA.hole, HOLE.hole);
  close(blanket, 0.0016 / (0.3 * 0.000009), 1e-6);
  close(viaWay(), 0.0016 / (390 * 0.000000018), 0.3);
  assert.deepEqual([about(blanket, 10), about(viaWay(), 10)], [590, 230]);
  close(wallOf(), 1 * 0.018, 0.0001);
  close(PATCH ** 2 / wallOf(), 500, 1);
  close(LEADS.copper / LEADS.core, 1300, 1e-9);
});

test("one via after another", () => {
  const warm = BY_VIAS.map((one) => hot(one));
  close(warm[0] - warm[1], 55, 3);
  assert.ok(warm[11] - warm[12] < 2);
  close(warm[3], OFF, 7);
  assert.ok(warm[2] > OFF && warm[6] < OFF - 25);
  assert.ok(warm.every((one, n) => !n || one < warm[n - 1]));
});

test("a larger ground, and the pour on the chip's own side", () => {
  assert.deepEqual([20, 40, 50, 80].map((side) => about(hot(sideWay(side)))), [150, 105, 100, 95]);
  assert.ok(sideWay(50) - sideWay(80) < 6);
  assert.ok(BEARS < hot(sideWay(20)) && ROOM === 25);
});

test("the regulator as its maker measured it: SNOS412Q, table 9-2", () => {
  const inches = [[0.0123, 136], [0.066, 123], [0.3, 84], [0.53, 75], [0.76, 69], [1, 66]];
  REGULATOR.forEach(([area, measured, ours], n) => {
    close(inches[n][0] * 6.4516, area, 0.01);
    assert.equal(inches[n][1], measured);
    assert.ok(ours > measured);
  });
  close(hot(TAB.inside + SPOKED.whole, 1), 105, 1);
  close(hot(TAB.inside + SPOKED.spokes, 1), 131, 1);
});

test("solder, holes, and vias beside it", () => {
  close(6 * holeOf(), 0.68);
  close(solder, 0.36);
  close(hot(wayOut({ spots: SPOTS.slice(6) })) - hot(wayOut({ spots: SPOTS.slice(0, 6) })), 5, 1.5);
  assert.ok(SPOTS.slice(0, 6).every(([x, y]) => Math.abs(x) < DRIVER.pad[0] / 2 && Math.abs(y) < DRIVER.pad[1] / 2) && SPOTS.slice(6).every(([, y]) => Math.abs(y) - VIA.hole / 2 > DRIVER.pad[1] / 2));
  const { soldered, least, most } = LOOSE;
  assert.ok(english("learn", 7).includes(`${soldered} °C/W with solder, ${least} to ${most} without`));
  const spokes = 1 / (4 * LEADS.copper * 0.035e-3); // °C/W of four bridges, each as long as it is wide
  const board = layout({});
  close(heated({ ...board, via: 1 / (viaWay() + spokes) }).pad() - heated(board).pad(), 1.2, 0.6);
});

test("whose °C/W", () => {
  assert.equal(about(BY_VIAS[12]), 65);
  assert.ok(BY_VIAS[12] > DRIVER.promised);
  assert.ok(english("learn", 9).includes(`From ${SAME_CHIP.two} to ${SAME_CHIP.full}`));
});

test("Practice", () => {
  close(viaWay(SMALLER), SIDE_BY_SIDE.each, 4);
  assert.deepEqual([55, 55.5, 1980, 330, 30].map(judgeVias), ["right", "right", "added", "one", "wrong"]);
  assert.equal(OTHER.reduce((sum, one) => sum + one, ROOM), 115);
  assert.equal(Math.max(...OTHER), OTHER[3]);
});

test("butter on foil: the order is sure, the minutes are rough", () => {
  assert.deepEqual(FIELDS.map((one) => Math.round(wayUp(one))), [33, 23, 14]);
  for (const one of FIELDS) close(meltsIn(one), MELTS[one], 0.5);
  close(MELTS[0] / MELTS[4], 3, 0.4);
  assert.ok(MELTS[0] - MELTS[1] > (MELTS[1] - MELTS[4]) / 3);
  assert.equal(meltsIn(0, 45), null); // less warm water
  assert.ok(meltsIn(4, 45) < meltsIn(1, 45));
  assert.equal(BAG.warm, 50);
  close(BAG.cools * 60, 5, 0.5);
  assert.deepEqual([CARD.thick, STRIP.layers], [4, 4]);
});

test("the reader's own chip: two sums added are near the full one", () => {
  for (const [vias, side] of [[0, 20], [4, 20], [6, 30], [0, 40], [2, 60], [1, 80], [0, 80]]) {
    const full = wayOut({ size: BOARD.large, side, spots: SPOTS.slice(0, vias) });
    close(ownWay(vias, side), full, 0.05 * full);
  }
});
