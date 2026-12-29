// Run with: npm test
// The motor switch is a board that a factory could make and that would work: every net is one piece, no two touch, and gaps, holes and rings keep the limits of a real maker.

import assert from "node:assert/strict";
import { test } from "node:test";
import { apart, cleared, flatPad, groups, lengthOf, meet, ring, track, widthOf } from "./copper.js";
import { AMPS, BATTERY_MINUS, FRAMES, GAP, LEG, NETS, PARTS, POUR, PRINTED, SCREWS, SHAPES, SIZE, SPOKE, VIA, bodyOf } from "./motor-switch.js";
import { LINE, strokes } from "./printed.js";

// JLCPCB, two layers with 35 µm of copper, read on 2026-12-29: https://jlcpcb.com/capabilities/pcb-capabilities
const LIMIT = { gap: 0.1, track: 0.1, hole: 0.15, ring: 0.18, viaOver: 0.15, edge: 0.2, holes: 0.45, letter: 1, ink: 0.15 };
const close = (value, goal, off = 0.01) => assert.ok(Math.abs(value - goal) <= off, `${value} is not ${goal}`);

test("the distances of shapes: discs, tracks and pads", () => {
  const [disc, line, pad] = [ring("a", "via", [0, 0], 1, 0.3), track("b", "top", 1, [3, -2], [3, 2])[0], flatPad("c", [0, 4], 90, [0, 0], [2, 1])];
  close(apart(disc, line), 2);
  close(apart(disc, pad), 4 - 1 - 0.5); // turned by 90° it is 2 mm high
  assert.ok(apart(track("a", "top", 0.1, [-1, 0], [1, 0])[0], track("b", "top", 0.1, [0, -1], [0, 1])[0]) < 0, "tracks that cross touch");
  assert.ok(apart(ring("a", "via", [0, 4], 0.2, 0.1), pad) < 0, "a via in the middle of a pad touches it");
});

test("how wide and how long a track is", () => {
  const plus = SHAPES.filter((one) => one.net === "V+" && one.kind === "track" && widthOf(one) === 2);
  close(plus.reduce((sum, one) => sum + lengthOf(one), 0), 29.2); // from the battery's screw to the motor's
});

test("ten parts, six nets, and each pad has the net that the head of the file says", () => {
  assert.equal(PARTS.length, 10);
  assert.equal(NETS.length, 6);
  const pins = Object.fromEntries(NETS.map((net) => [net, PARTS.flatMap(({ name, nets }) => Object.entries(nets).filter(([, one]) => one === net).map(([n]) => `${name}.${n}`)).sort().join(" ")]));
  assert.deepEqual(pins, { "V+": "C1.1 D1.1 J1.1 J2.2 R3.1", GND: "C1.2 J1.2 J3.1 Q1.2 R2.2", "MOTOR-": "D1.2 D2.1 J2.1 Q1.3", SIGNAL: "J3.2 R1.1", GATE: "Q1.1 R1.2 R2.1", LED: "D2.2 R3.2" });
});

test("every net is in one piece", () => {
  const pieces = groups(SHAPES.filter((one) => one.net), POUR);
  for (const net of NETS) assert.equal(pieces.filter(([one]) => one.net === net).length, 1, net);
  for (const piece of pieces) assert.equal(new Set(piece.map((one) => one.net)).size, 1, "a short");
});

test("SIGNAL is in one piece only because it goes below", () => {
  assert.equal(groups(SHAPES.filter((one) => one.net === "SIGNAL" && one.side !== "bottom")).length, 2);
});

test("nothing comes nearer to another net than twice what the maker needs", () => {
  SHAPES.forEach((one, n) => SHAPES.slice(n + 1).filter((other) => other.net !== one.net && meet(one, other)).forEach((other) => {
    assert.ok(apart(one, other) >= 2 * LIMIT.gap, `${one.net} ${one.kind} and ${other.net} ${other.kind}: ${apart(one, other).toFixed(3)} mm`);
  }));
  for (const one of SHAPES.filter((shape) => shape.side !== "top" && shape.net !== POUR.net)) assert.ok(POUR.gaps.some((gap) => cleared(one, gap, GAP)), `the pour touches ${one.net}`);
  for (const screw of SCREWS) for (const one of SHAPES) assert.ok(apart(one, screw) >= LIMIT.edge, `a screw and ${one.part ?? one.net}`);
});

test("the gaps in the pour do not run into each other", () => {
  const { at, to } = POUR.spokes;
  const all = [...POUR.gaps, { points: [at], r: to }];
  assert.deepEqual(at, BATTERY_MINUS);
  all.forEach((one, n) => all.slice(n + 1).forEach((other) => assert.ok(apart(one, other) > 0.5)));
});

test("tracks, holes and rings can be made", () => {
  for (const { kind, r, hole, net } of SHAPES) {
    if (kind === "track") assert.ok(2 * r >= LIMIT.track, net);
    if (hole) assert.ok(hole >= LIMIT.hole && (kind === "via" ? 2 * r - hole >= LIMIT.viaOver : r - hole / 2 >= LIMIT.ring), net);
  }
  close((VIA.wide - VIA.hole) / 2, 0.2);
  close((LEG.wide - LEG.hole) / 2, 0.65);
  assert.ok(SPOKE.wide >= 2 * LIMIT.track);
  const holes = SHAPES.filter((one) => one.hole);
  holes.forEach((one, n) => holes.slice(n + 1).forEach((other) => assert.ok(Math.hypot(one.middle[0] - other.middle[0], one.middle[1] - other.middle[1]) - (one.hole + other.hole) / 2 >= LIMIT.holes)));
});

test("all stands on the board, and no part on another", () => {
  for (const { points, r } of SHAPES) for (const [x, y] of points) assert.ok(x - r >= LIMIT.edge && y - r >= LIMIT.edge && x + r <= SIZE.wide - LIMIT.edge && y + r <= SIZE.high - LIMIT.edge);
  const bodies = PARTS.map(bodyOf);
  for (const [x, y, wide, high] of bodies) assert.ok(x >= 0 && y >= 0 && x + wide <= SIZE.wide && y + high <= SIZE.high);
  bodies.forEach(([x, y, wide, high], n) => bodies.slice(n + 1).forEach(([a, b, c, d], m) => assert.ok(a >= x + wide || x >= a + c || b >= y + high || y >= b + d, `${PARTS[n].name} and ${PARTS[n + 1 + m].name}`)));
});

test("no ink on a pad, and letters that can be read", () => {
  const lines = [...FRAMES, ...PRINTED.flatMap((one) => strokes(one))];
  for (const line of lines) for (const one of track("ink", "top", LINE, ...line)) for (const pad of SHAPES.filter((shape) => shape.kind === "pad")) assert.ok(apart(one, pad) >= LIMIT.ink - 0.01, `${JSON.stringify(line)} and ${pad.part}`);
  for (const [, , , high] of PRINTED) assert.ok(high >= LIMIT.letter);
});

/** The rule of thumb of IPC-2221 for a track on the outside: mm that it has to be wide, to get so many °C warmer with so many A, with 35 µm of copper. */
const wide = (amps, warmer = 10) => ((amps / (0.048 * warmer ** 0.44)) ** (1 / 0.725) / 1.378) * 0.0254;

test("what carries the motor's current is wide enough for a blocked one", () => {
  close(wide(AMPS), 0.53, 0.02);
  const thin = (net) => Math.min(...SHAPES.filter((one) => one.net === net && one.kind === "track").map((one) => 2 * one.r).filter((one) => one > 0.5));
  assert.ok(thin("V+") >= 2 * wide(AMPS) && thin("MOTOR-") >= 2 * wide(AMPS));
  const through = SHAPES.filter((one) => one.net === "GND" && one.kind === "via" && one.middle[1] === 23.4);
  assert.equal(through.length, 3);
  const wall = Math.PI * VIA.hole * 0.018; // mm² of copper round one via
  assert.ok(through.length * wall >= wide(AMPS) * 0.035);
});

test("the values: gate, LED and heat, from the makers' sheets named in motor-switch.js", () => {
  close(3.3 / 100, 0.033);
  close((3.3 * 10000) / 10100, 3.27);
  close((6 - 2) / 1000, 0.004);
  close(AMPS * 0.048, 0.07);
  close(AMPS ** 2 * 0.048, 0.11);
});
