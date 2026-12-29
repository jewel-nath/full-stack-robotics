// The board of paper: 32 × 24 squares of 5 mm, which is 4 times as large as the motor switch. Its parts are cut out to whole squares. All in squares, x to the right, y down.
// Rules of the game: ground needs no line, for it lies below as a sheet. A line of pencil ends at a dot, and never runs under a part, off the board or into another line.

import { crossings, lengthOf, tree } from "./layout.js";

export const PAPER = { wide: 32, high: 24 };
export const TIMES = 4; // how much larger than the real board
export const SQUARE = 5; // mm on the paper
/** Each part as it lies when nobody has turned it: its squares, and its dots [net, x, y] at its edge. */
export const CARDS = {
  J1: { wide: 8, high: 8, dots: [["V+", 8, 2], ["GND", 8, 6]] },
  J2: { wide: 8, high: 8, dots: [["V+", 0, 2], ["MOTOR-", 0, 6]] },
  J3: { wide: 6, high: 6, dots: [["SIGNAL", 2, 6], ["GND", 4, 6]] },
  C1: { wide: 3, high: 2, dots: [["V+", 0, 1], ["GND", 3, 1]] },
  D1: { wide: 5, high: 2, dots: [["V+", 0, 1], ["MOTOR-", 5, 1]] },
  Q1: { wide: 3, high: 2, dots: [["GATE", 0, 0], ["GND", 0, 2], ["MOTOR-", 3, 1]] },
  R1: { wide: 2, high: 1, dots: [["SIGNAL", 0, 0.5], ["GATE", 2, 0.5]] },
  R2: { wide: 2, high: 1, dots: [["GATE", 0, 0.5], ["GND", 2, 0.5]] },
  R3: { wide: 2, high: 1, dots: [["V+", 0, 0.5], ["LED", 2, 0.5]] },
  D2: { wide: 2, high: 1, dots: [["MOTOR-", 0, 0.5], ["LED", 2, 0.5]] },
};
/** A card that lies with its upper left corner at (x, y), turned clockwise: its box and where its dots are. */
export function lies(name, [x, y, turn]) {
  const { wide, high, dots } = CARDS[name];
  const size = turn % 180 ? [high, wide] : [wide, high];
  const place = ([net, a, b]) => {
    const [dx, dy] = { 0: [a, b], 90: [high - b, a], 180: [wide - a, high - b], 270: [b, wide - a] }[turn];
    return { part: name, net, at: [x + dx, y + dy] };
  };
  return { name, box: [x, y, x + size[0], y + size[1]], dots: dots.map(place) };
}

const HELD = { J1: [0, 8, 0], J2: [24, 8, 0] };
const POWER = { C1: [11, 10, 90], Q1: [13, 14, 0], D1: [18, 11, 90] };
const LIGHT = { R3: [22, 10, 90], D2: [22, 13.5, 270] };
/** FLIPPED has D1 with its V+ down. In UP it is mended. In DOWN the plug of the signal sits at the lower edge, and two resistors go with it. */
export const UP = { ...HELD, J3: [14, 0, 0], ...POWER, ...LIGHT, R1: [12.5, 7, 90], R2: [14, 12, 0] };
export const FLIPPED = { ...UP, D1: [18, 11, 270] };
export const DOWN = { ...HELD, J3: [14, 18, 180], ...POWER, ...LIGHT, R1: [11.5, 15.5, 270], R2: [9, 14, 180] };

/** The cards that the learner places, still at the upper edge. */
export const PARKED = { ...DOWN, C1: [2, 2, 90], D1: [6, 2, 90], Q1: [10, 2, 0], R1: [15, 3, 0], R2: [19, 3, 0], R3: [23, 3, 0], D2: [27, 3, 0] };

/** The threads: their lines, crossings, and all of them together in cm on the paper. */
export function threads(placed) {
  const dots = Object.entries(placed).flatMap(([name, place]) => lies(name, place).dots).filter((one) => one.net !== "GND");
  const lines = [...new Set(dots.map((one) => one.net))].flatMap((net) => tree(dots.filter((one) => one.net === net)));
  return { lines, crossed: crossings(lines), cm: (lengthOf(lines) * SQUARE) / 10 };
}

/** DOWN, drawn with a pencil on one side. The test proves that these lines join all, touch nothing else and pass under no part. */
export const DRAWN = {
  "V+": [[[8, 10], [24, 10]], [[19, 10], [19, 11]]],
  "MOTOR-": [[[16, 15], [17, 15], [17, 16.5], [23.5, 16.5], [23.5, 14], [24, 14]], [[19, 16], [19, 16.5]], [[22.5, 15.5], [22.5, 16.5]]],
  LED: [[[22.5, 12], [22.5, 13.5]]],
  GATE: [[[13, 14], [12, 14], [12, 15.5]], [[11, 14.5], [12, 14.5]]],
  SIGNAL: [[[12, 17.5], [18, 17.5], [18, 18]]],
};
/** Whether two nets have to cross, wherever the loose parts lie: seen along the edge of the board, their ends come by turns. */
export const byTurns = (row, one, other) => /(.)(?!\1)(.)\1\2/.test(row.filter((net) => one.includes(net) || other.includes(net)).map((net) => (one.includes(net) ? "a" : "b")).join(""));

/** What the learner counted, and how many cm of thread their own board has. */
export const judgeCount = (value) => (value === threads(FLIPPED).crossed.length ? "right" : value === 0 ? "none" : !Number.isInteger(value) || value < 0 ? "wrong" : value > 7 ? "many" : "near");
export const judgeThread = (cm) => (cm < 8 ? "low" : cm <= threads(DOWN).cm * 1.25 ? "right" : "more");
