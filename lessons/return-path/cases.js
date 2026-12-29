// The boards and the foil of this lesson, and what plane.js finds on them: how much returns where, along which ten lines, and how many volts lie between two places.
// make.js writes all of it into returns.js, so that no phone has to work it out.

import { Plane } from "./plane.js";

const LINES = 10; // each stands for a tenth of the current
const POINTS = 30; // of each line

/** Places on the edge currents of a plane, in cells: how strong and which way the current is there. */
function streaming({ nx, ny }, { x, y }) {
  const near = (all, across, down) => (u, v) => {
    const [a, b] = [Math.max(0, Math.min(across - 1.001, u)), Math.max(0, Math.min(down - 1.001, v))];
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const [p, q] = [a - i, b - j];
    const one = (di, dj) => all[(j + dj) * across + i + di];
    return (one(0, 0) * (1 - p) + one(1, 0) * p) * (1 - q) + (one(0, 1) * (1 - p) + one(1, 1) * p) * q;
  };
  const [alongX, alongY] = [near(x, nx, ny + 1), near(y, nx + 1, ny)];
  return ([u, v]) => [alongX(u - 0.5, v), alongY(u, v - 0.5)];
}

/** So many places on a line, all equally far from each other, in tenths of a cell's unit `mm`. */
function even(way, mm) {
  const far = [0];
  way.slice(1).forEach(([x, y], n) => far.push(far[n] + Math.hypot(x - way[n][0], y - way[n][1])));
  let at = 0;
  return Array.from({ length: POINTS }, (_, n) => {
    const goal = (far.at(-1) * n) / (POINTS - 1);
    while (at < far.length - 2 && far[at + 1] < goal) at += 1;
    const part = (goal - far[at]) / (far[at + 1] - far[at] || 1);
    return way[at].map((from, axis) => Math.round((from + (way[at + 1][axis] - from) * part) * mm * 10));
  }).flat();
}

/**
 * The ten lines along which the current returns, each as [x, y, x, y ...] in tenths of a mm. All of it crosses the line `through`, { x } or { y } in cells, and there it is shared
 * out in ten equal parts; from there each line is followed both ways, to where the current comes in and to where it goes out.
 */
function streams(plane, flow, { x, y }, [from, to]) {
  const { nx, ny, cell } = plane;
  const upright = x !== undefined;
  const crossing = Array.from({ length: (upright ? ny : nx) + 1 }, (_, n) => Math.abs(upright ? flow.x[n * nx + x] : flow.y[y * (nx + 1) + n]));
  const all = crossing.reduce((a, b) => a + b, 0);
  const heading = streaming(plane, flow);
  const follow = (start, way, goal) => {
    const line = [start];
    for (let n = 0; n < 4000; n++) {
      const here = line.at(-1);
      if (Math.hypot(here[0] - goal[0], here[1] - goal[1]) < 0.7) break;
      const step = (at, long) => {
        const [a, b] = heading(at);
        const size = Math.hypot(a, b) || 1;
        return [here[0] + (way * long * a) / size, here[1] + (way * long * b) / size];
      };
      line.push(step(step(here, 0.05), 0.1));
    }
    return [...line, goal];
  };
  return Array.from({ length: LINES }, (_, n) => {
    let left = ((n + 0.5) / LINES) * all;
    const at = crossing.findIndex((one) => (left -= one) <= 0);
    const place = Math.max(0, Math.min(crossing.length - 1, at + 0.5 + left / crossing[at]));
    const start = upright ? [x + 0.5, place] : [place, y + 0.5];
    return even([...follow(start, -1, from).reverse(), ...follow(start, 1, to).slice(1)], cell * 1000);
  });
}

// ---- a U-shaped trace over a whole sheet of copper ----

const OUNCE = 0.0172 / 0.035 / 1000; // Ω of a square of copper, 35 µm thick: 0.49 mΩ. The 0.0172 of copper: the lesson on fuse and wire
export const BOARD = { wide: 100, high: 80, thick: 1.6, trace: 1, cell: 2.5 }; // mm
const board = (cut) => new Plane({ nx: BOARD.wide / BOARD.cell, ny: BOARD.high / BOARD.cell, cell: BOARD.cell / 1000, ohms: OUNCE, up: BOARD.thick / 1000, wide: BOARD.trace / 1000, cut });
const nodes = (...places) => places.map((one) => one.map((mm) => mm / BOARD.cell));

export const U = [[10, 10], [90, 10], [90, 70], [10, 70]]; // mm: from the source to the load
export const HERTZ = [0, 100, 1e3, 3e3, 1e4, 2e4, 1e5, 1e6];
/** `under` is the share of the return that goes along below the U, and not straight across: what passes the middle of the board from left to right. */
export function curved(hertz) {
  const plane = board();
  const found = plane.back(nodes(...U), hertz);
  const middle = plane.nx / 2;
  let under = 0;
  for (let y = 0; y <= plane.ny / 2; y++) under -= found.now.x[y * plane.nx + middle];
  const [source, load] = nodes(U[0], U[3]);
  return { hertz, nano: found.henry * 1e9, milli: found.ohm * 1e3, under, lines: streams(plane, found.now, { y: plane.ny / 2 }, [load, source]) };
}

// ---- a straight trace, and a slot that comes in from the upper edge ----

export const STRAIGHT = [[10, 30], [90, 30]];
export const NEIGHBOUR = [[10, 40], [90, 40]];
export const SLOT = { x: 50, wide: 2.5, longest: 70, step: 5 }; // mm
const QUICK = 1e6; // Hz: so quick that only L counts
export function slotted(long, bridge = null) {
  const cell = BOARD.cell;
  const plane = board((x, y) => x * cell === SLOT.x && y * cell < long && !(bridge && y * cell >= bridge[0] && y * cell < bridge[1]));
  const found = plane.back(nodes(...STRAIGHT), QUICK);
  const [source, load] = nodes(...STRAIGHT);
  return { long, nano: found.henry * 1e9, shared: plane.shared(found, nodes(...NEIGHBOUR)) * 1e9, lines: streams(plane, found.now, { x: SLOT.x / cell }, [load, source]) };
}

// ---- a motor's current and a sensor on one sheet ----

export const PLACES = { motor: [90, 60], battery: [5, 20], brain: [20, 60] }; // mm
export const GRID = 5; // mm between two places of the map
/** mV above the brain's ground at each place of the board, row by row, while so many A come back from the motor. */
export function lifted(amps) {
  const plane = board();
  const [motor, battery, brain] = nodes(PLACES.motor, PLACES.battery, PLACES.brain);
  const found = plane.back([battery, motor], 0);
  const map = [];
  for (let y = 0; y <= BOARD.high; y += GRID) for (let x = 0; x <= BOARD.wide; x += GRID) map.push(Number((plane.between(found, nodes([x, y])[0], brain) * amps * 1000).toFixed(3)));
  return { map, lines: streams(plane, found.now, { x: plane.nx / 2 }, [motor, battery]) };
}

// ---- the sheet of foil on the table ----

export const FOIL = { side: 20, cell: 0.5, clips: [[0.5, 4], [0.5, 16]], cut: 10, deep: 16, bridge: [3, 5] }; // cm
export const PAIRS = { left: [[2, 8], [2, 12]], middle: [[10, 8], [10, 12]], right: [[18, 8], [18, 12]] }; // where the probes touch
/** How many squares' worth of volts lie between the probes. `state` is "whole", "bridge" (cut but for 2 cm) or "through". */
export function foil(state) {
  const { side, cell, clips, cut, deep, bridge } = FOIL;
  const gone = (x, y) => state !== "whole" && y * cell === cut && x * cell < deep && !(state === "bridge" && x * cell >= bridge[0] && x * cell < bridge[1]);
  const plane = new Plane({ nx: side / cell, ny: side / cell, cell: cell / 100, ohms: 1, up: 0.003, wide: 0.001, cut: gone });
  const at = (place) => place.map((cm) => cm / cell);
  const [low, high] = clips.map(at);
  const found = plane.back([low, high], 0);
  return { squares: Object.fromEntries(Object.entries(PAIRS).map(([name, [a, b]]) => [name, Number(plane.between(found, at(b), at(a)).toFixed(3))])), lines: streams(plane, found.now, { y: cut / cell }, [high, low]).map((one) => one.map((tenth) => Math.round(tenth / 10))) };
}
