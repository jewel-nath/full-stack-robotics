// Run with: npm test
// What the lesson says of its boards is computed here: lines, crossings, loops and volts, and which board of paper can be drawn on one side.

import assert from "node:assert/strict";
import { test } from "node:test";
import { PARTS, SHAPES } from "../drawing/motor-switch.js";
import { EDGE, FOUND, GAP, INSIDE, LOOSE, MADE, MESS, OURS, between, costs, crossings, faced, far, fits, moved, padsOf, quarter, roomOf, thin } from "./layout.js";
import { CHIP, atPin, dip, judgeCrossings, overSheet, pairOf } from "./near.js";
import { ANTENNA, BESIDE, CALM, HOT, LOUD, apartFrom, inside, over } from "./neighbours.js";
import { CARDS, DOWN, DRAWN, FLIPPED, PAPER, PARKED, SQUARE, TIMES, UP, byTurns, judgeCount, judgeThread, lies, threads } from "./paper.js";
import { judgeFaults } from "./quiz.js";
import { WORDS } from "./words.js";

const close = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);
const without = (name, placed) => Object.fromEntries(Object.entries(placed).filter(([one]) => one !== name));
const says = (words) => {
  const { learn, practice, build, names } = WORDS.en;
  assert.ok(JSON.stringify([learn, practice, build, names]).includes(words), words);
};

test("the pads that move are those of the real board", () => {
  for (const { name, at, turn } of PARTS) {
    const real = SHAPES.filter((one) => one.part === name);
    padsOf(name, { at, turn }).forEach((pad, n) => {
      assert.equal(pad.net, real[n].net);
      assert.ok(far(pad.at, real[n].middle) < 1e-6, name);
    });
  }
});

test("thin lines join all pads of a net, and ground has none", () => {
  const lines = thin(MADE);
  assert.ok(lines.every(({ net }) => net !== "GND"));
  assert.equal(lines.filter(({ net }) => net === "V+").length, 4); // five pads
  assert.equal(lines.length, 4 + 3 + 1 + 2 + 1);
});

test("the numbers of the placements", () => {
  const told = (placed) => {
    const { long, crossed, loop } = costs(placed);
    return [Math.round(long), crossed.length, Math.round(loop.round)];
  };
  assert.deepEqual(told(MADE), [57, 1, 37]);
  assert.deepEqual(told(MESS), [143, 8, 57]);
  assert.deepEqual(told(FOUND.short), [49, 1, 28]);
  assert.equal(told(INSIDE)[0], 42);
  const [ours, short] = [costs(OURS), costs(FOUND.short)];
  assert.deepEqual([ours.crossed.length, Math.round(ours.loop.round)], [1, 21]);
  assert.equal(Math.round(ours.long) - Math.round(short.long), 4);
  says("4 mm less than ours");
  says("and ours 21");
  says("Once round the red loop is 37 mm");
  const pad = (name, n) => padsOf(name, MADE[name]).find((one) => one.n === n).at;
  close(far(pad("C1", 1), pad("D1", 1)), 14.7, 0.05); // "15 mm away"
});

test("no part lies on another, and the loose ones keep the maker's distances", () => {
  for (const placed of [MESS, OURS, FOUND.short, INSIDE]) for (const name of LOOSE) assert.ok(fits(name, placed[name], without(name, placed)), name);
  const [x, y] = roomOf("J3", MADE.J3);
  assert.ok(x > EDGE && y < EDGE); // the plug has to reach the edge
  assert.equal(GAP, 0.2);
});

test("a hand moves and turns parts, but never onto another one", () => {
  assert.deepEqual(moved("R1", [23, 15], MESS).at, [23, 15]);
  assert.deepEqual(moved("R1", [23.2, 15.3], MESS).at, [23, 15.5]);
  assert.ok(fits("R1", moved("R1", [-9, 50], MESS), without("R1", MESS)));
  let placed = OURS;
  for (let n = 0; n < 4; n++) for (const name of LOOSE) {
    const next = quarter(name, placed);
    assert.equal(next.turn, (placed[name].turn + 90) % 360);
    placed = { ...placed, [name]: next };
    for (const other of Object.keys(placed).filter((one) => one !== name)) assert.ok(between(roomOf(name, next), roomOf(other, placed[other])) > 0, `${name} on ${other}`);
  }
});

test("one of four ways to turn a chip is without crossings", () => {
  const all = (count) => [0, 90, 180, 270].map((turn) => crossings(faced(count, turn)).length);
  assert.deepEqual(all(3), [3, 3, 3, 0]);
  assert.deepEqual([all(4)[3], all(4)[1]], [0, 6]);
  assert.equal(all(5)[1], 10); // goal c)
  assert.equal(judgeCrossings(6), "right");
});

test("the volts at the pin", () => {
  close(dip(20), 0.33);
  close(dip(2), 0.03);
  close(dip(14, { amps: 0.08, nano: 4 }), 0.28); // goal b)
  close(pairOf(20), 20.2, 0.05);
  close(overSheet(20), 13, 0.05);
  close(overSheet(10), 6.5, 0.05); // "about 6 or 7" for each cm
  assert.equal(atPin(0, 20), CHIP.volts);
  assert.ok(atPin(7, 20) < 5 && atPin(15, 20) > 5);
  says("20 mm have 20.2 nH");
});

test("sensor, can and antenna", () => {
  assert.ok(apartFrom("sensor", BESIDE.sensor, LOUD).mm < 3 && apartFrom("can", BESIDE.can, HOT).mm < 3);
  const calm = { sensor: inside("sensor", [36, 4], BESIDE), can: inside("can", [31, 14], BESIDE) };
  assert.ok(apartFrom("sensor", calm.sensor, HOT).mm >= CALM.sensor && apartFrom("sensor", calm.sensor, LOUD).mm >= CALM.loud && apartFrom("can", calm.can, HOT).mm >= CALM.can);
  assert.deepEqual(inside("can", [8, 8], BESIDE), BESIDE.can); // not onto the regulator
  assert.deepEqual([over(0), over(8), over(11), over(14), over(8, true)], [ANTENNA.tip, ANTENNA.tip, 3, 0, 0]);
});

test("the cards of paper are the parts, 4 times as large and rounded to whole squares", () => {
  for (const [name, { wide, high }] of Object.entries(CARDS)) {
    const [left, top, right, foot] = roomOf(name, { at: [0, 0], turn: name[0] === "J" ? MADE[name].turn : 0 });
    close((wide * SQUARE) / TIMES, right - left, 1.4);
    close((high * SQUARE) / TIMES, foot - top, 2.2);
  }
  for (const placed of [UP, FLIPPED, DOWN, PARKED]) {
    const boxes = Object.entries(placed).map(([name, place]) => lies(name, place).box);
    boxes.forEach((one, n) => boxes.slice(n + 1).forEach((other) => assert.ok(between(one, other) >= 0.5)));
    for (const [a, b, c, d] of boxes) assert.ok(a >= 0 && b >= 0 && c <= PAPER.wide && d <= PAPER.high);
  }
});

test("the threads: 3 crossings, then 1, then none", () => {
  assert.deepEqual([FLIPPED, UP, DOWN].map((placed) => threads(placed).crossed.length), [3, 1, 0]);
  close(threads(DOWN).cm, 17.9, 0.05);
  says("ours has 17.9 cm");
  assert.deepEqual([3, 4, 0, 9, 2.5].map(judgeCount), ["right", "near", "none", "many", "wrong"]);
  assert.deepEqual([3, 17.9, 40].map(judgeThread), ["low", "right", "more"]);
});

test("the rule for the threads leads to the same crossings: V and M from left to right, G from top to bottom", () => {
  for (const placed of [FLIPPED, UP]) {
    const dots = Object.entries(placed).flatMap(([name, place]) => lies(name, place).dots).filter((one) => one.net !== "GND");
    const lines = [...new Set(dots.map((one) => one.net))].flatMap((net) => {
      const axis = net === "GATE" ? 1 : 0;
      const row = dots.filter((one) => one.net === net).sort((a, b) => a.at[axis] - b.at[axis]);
      return row.slice(1).map((to, n) => ({ net, from: row[n], to }));
    });
    assert.deepEqual(crossings(lines).length, threads(placed).crossed.length);
  }
});

// ---- on one side ----

const NETS = Object.keys(DRAWN);
const STEP = 0.5; // squares
const toPiece = ([x, y], [[a, b], [c, d]]) => {
  const [dx, dy] = [c - a, d - b];
  const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a - t * dx, y - b - t * dy);
};
const pieces = (net) => DRAWN[net].flatMap((way) => way.slice(1).map((to, n) => [way[n], to]));
const spots = ([[a, b], [c, d]]) => Array.from({ length: 41 }, (_, n) => [a + ((c - a) * n) / 40, b + ((d - b) * n) / 40]);

test("our pencil lines join every net, and touch no other line, dot or card", () => {
  const cards = Object.entries(DOWN).map(([name, place]) => lies(name, place));
  const dots = cards.flatMap((one) => one.dots);
  for (const net of NETS) {
    const own = pieces(net);
    for (const { at } of dots.filter((one) => one.net === net)) assert.ok(own.some((one) => toPiece(at, one) < 1e-9), `${net} at ${at}`);
    const joined = [own[0]];
    for (const one of joined) joined.push(...own.filter((other) => !joined.includes(other) && (one.some((end) => toPiece(end, other) < 1e-9) || other.some((end) => toPiece(end, one) < 1e-9))));
    assert.equal(joined.length, own.length, `${net} is in one piece`);
    for (const spot of own.flatMap(spots)) {
      for (const other of NETS.filter((one) => one !== net)) for (const one of pieces(other)) assert.ok(toPiece(spot, one) >= STEP - 1e-9, `${net} and ${other}`);
      for (const dot of dots.filter((one) => one.net !== net)) assert.ok(far(spot, dot.at) >= STEP - 1e-9, `${net} and a dot of ${dot.net}`);
      for (const { name, box: [a, b, c, d], dots: its } of cards) {
        assert.ok(!(spot[0] > a && spot[0] < c && spot[1] > b && spot[1] < d), `${net} under ${name}`);
        if (!its.some((one) => one.net === net)) assert.ok(spot[0] <= a - STEP || spot[0] >= c + STEP || spot[1] <= b - STEP || spot[1] >= d + STEP, `${net} at ${name}`);
      }
    }
  }
});

/** A small router: net after net takes the shortest way on a grid of half squares, round all cards and all lines that are there. */
function routed(placed, order) {
  const [wide, high] = [PAPER.wide / STEP, PAPER.high / STEP];
  const key = ([x, y]) => Math.round(y / STEP) * (wide + 1) + Math.round(x / STEP);
  const cards = Object.entries(placed).map(([name, place]) => lies(name, place));
  const taken = new Map(); // of each point of the grid, whose it is
  for (const { box: [a, b, c, d] } of cards) for (let x = a; x <= c; x += STEP) for (let y = b; y <= d; y += STEP) taken.set(key([x, y]), "card");
  const dots = cards.flatMap((one) => one.dots);
  for (const { net, at } of dots) taken.set(key(at), net);
  return order.every((net) => {
    const goals = new Set(dots.filter((one) => one.net === net).map((one) => key(one.at)));
    const [first] = goals;
    const tree = new Set([first]);
    goals.delete(first);
    while (goals.size) {
      const from = new Map([...tree].map((one) => [one, null]));
      const queue = [...tree];
      let end = null;
      for (const one of queue) {
        if (goals.has(one)) {
          end = one;
          break;
        }
        const [x, y] = [one % (wide + 1), Math.floor(one / (wide + 1))];
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          const next = b * (wide + 1) + a;
          if (a < 0 || b < 0 || a > wide || b > high || from.has(next) || (taken.has(next) && taken.get(next) !== net)) continue;
          from.set(next, one);
          queue.push(next);
        }
      }
      if (end === null) return false;
      goals.delete(end);
      for (let one = end; one !== null; one = from.get(one)) {
        tree.add(one);
        taken.set(one, net);
      }
    }
    return true;
  });
}
const orders = (all) => (all.length < 2 ? [all] : all.flatMap((one) => orders(all.filter((other) => other !== one)).map((rest) => [one, ...rest])));

test("a router draws the board on one side with the plug below, and with the plug above in no order of the nets", () => {
  assert.ok(orders(NETS).some((order) => routed(DOWN, order)));
  assert.ok(orders(NETS).every((order) => !routed(UP, order)));
});

test("with the plug above it cannot be done, wherever the loose cards lie", () => {
  // SIGNAL hangs on MOTOR− by R1, GATE and Q1, and no line passes under a card. V+ joins the two blocks. Along the edge of the board their ends come by turns, so the two chains cross.
  assert.ok(CARDS.R1.dots.some(([net]) => net === "SIGNAL") && CARDS.R1.dots.some(([net]) => net === "GATE") && CARDS.Q1.dots.some(([net]) => net === "GATE") && CARDS.Q1.dots.some(([net]) => net === "MOTOR-"));
  const around = (placed) => {
    const [middle, turn] = [[PAPER.wide / 2, PAPER.high / 2], ([x, y]) => Math.atan2(y, x)];
    return ["J1", "J2", "J3"].flatMap((name) => lies(name, placed[name]).dots).filter(({ net }) => net !== "GND").map(({ net, at: [x, y] }) => ({ net, a: turn([x - middle[0], y - middle[1]]) })).sort((one, other) => one.a - other.a).map((one) => one.net);
  };
  assert.equal(byTurns(around(UP), ["V+"], ["SIGNAL", "MOTOR-"]), true);
  assert.equal(byTurns(around(DOWN), ["V+"], ["SIGNAL", "MOTOR-"]), false);
});

test("the three faults", () => {
  assert.deepEqual([judgeFaults([], null), judgeFaults([], "led"), judgeFaults(["usb"], "usb"), judgeFaults(["usb", "can"], "can"), judgeFaults(["usb", "can"], "hole"), judgeFaults(["can", "usb", "antenna"], "usb")], ["none", "led", "one", "two", "hole", "right"]);
  for (const kind of ["none", "one", "two", "led", "small", "hole", "right"]) assert.ok(kind in WORDS.en.practice[3].replies);
});
