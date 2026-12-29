// The numbers of this lesson: ohms, volts and heat of a trace on a circuit board, how wide it has to be, and a strip of kitchen foil that stands for one.
// What has no source beside it is computed. The board is the motor switch of ../drawing/motor-switch.js, and its widest trace is read from there.

import { lengthOf, widthOf } from "../drawing/copper.js";
import { AMPS, SHAPES, VIA } from "../drawing/motor-switch.js";
import { CELL, COPPER, loadOhms } from "../fuse-and-wire/wire.js";

export { AMPS };
export const OZ = 0.035; // mm: how thick 1 oz of copper is, says JLCPCB
export const FACTORY = { least: 0.1, leastThick: 0.16, off: 0.2, wall: 0.018 }; // mm: the thinnest trace with 1 oz and with 2 oz, ±20% of its width, and the copper in a hole: jlcpcb.com/capabilities, read 2026-12-29
export const AIR = 40; // °C inside a robot, as in ../fuse-and-wire/
export const BOARD = 105; // °C that a board of epoxy and glass bears, says NBS report 4283
export const FARTHEST = 100; // °C warmer: up to there the curves of IPC-2221 go, says KiCad 10

/** V+ of the board: its widest piece, how wide it is and how long, in mm. */
export const MAIN = SHAPES.filter((one) => one.net === "V+" && one.kind === "track").map((shape) => ({ shape, wide: widthOf(shape), long: lengthOf(shape) })).reduce((a, b) => (b.wide > a.wide ? b : a));

/** mΩ of one square: its size does not matter, only how thick it is. */
export const square = (thick = OZ, each = COPPER) => each / thick;
export const squares = (long, wide) => long / wide;
/** mΩ of a trace, all in mm. */
export const milliohms = (long, wide, thick) => squares(long, wide) * square(thick);

// ---- how warm: the curves of IPC-2221, as KiCad 10 writes them, I = k × ΔT^0.44 × A^0.725 with A in square mils ----

const MILS = 0.0254 ** 2; // mm² in one square mil
export const K = { outside: 0.048, inside: 0.024 };
const [WARMS, AREA] = [0.44, 0.725];
/** How many °C warmer than the air a long trace gets with so many A. */
export const warmer = (amps, wide, thick = OZ, where = "outside") => (amps / (K[where] * ((wide * thick) / MILS) ** AREA)) ** (1 / WARMS);
/** How wide it has to be, in mm, to get only so many °C warmer. */
export const wideFor = (amps, degrees, thick = OZ, where = "outside") => ((amps / (K[where] * degrees ** WARMS)) ** (1 / AREA) * MILS) / thick;

// ---- a blocked motor on a thin trace, second after second: computed by warming.js, and checked against it in trace.test.js ----

export const THIN = 0.3; // mm
export const WARMING = [[0, 0], [0.03, 1.3], [0.1, 2.7], [0.25, 4.3], [0.5, 5.7], [1, 7.2], [1.5, 8], [2, 8.6], [3, 9.4], [5, 10.4], [7, 11.1], [10, 11.9], [15, 13], [20, 14], [30, 15.4], [40, 16.6], [60, 18.3], [90, 20.1], [120, 21.4], [180, 23], [240, 23.9], [300, 24.4]]; // s, °C warmer

// ---- a short thin piece between two wide ones: along the copper heat runs off into them ----

const CARRIES = 0.39; // W for each mm of way, mm² of copper and °C
export const NECK = 0.25; // mm wide
/** How many mm of its own copper the heat of a trace runs along before most of it has gone into board and air. */
export const reach = (wide, amps = AMPS, thick = OZ) => Math.sqrt((CARRIES * wide * thick * warmer(amps, wide, thick)) / ((amps ** 2 * square(thick)) / 1e6 / wide) / 1000);
/** °C warmer at a place of a neck, so many mm from its middle. Its two ends are as cool as the wide trace. */
export const neckAt = (long, from = 0, wide = NECK, amps = AMPS) => warmer(amps, wide) * (1 - Math.cosh(from / reach(wide, amps)) / Math.cosh(long / 2 / reach(wide, amps)));

// ---- a via: the copper in its hole, rolled out ----

export const BARREL = { round: Math.PI * (VIA.hole + FACTORY.wall), wall: FACTORY.wall }; // mm: its way round and how thick it is
BARREL.area = BARREL.round * BARREL.wall; // mm²
BARREL.wide = BARREL.area / OZ; // so wide would a trace be with as much copper
export const viasFor = (wide) => Math.ceil((wide * OZ) / BARREL.area - 1e-9);
/** One via between two wide traces, measured by Brooks and Adam: signalintegrityjournal.com, 1459. °C and A. */
export const TESTED = { amps: 8.55, via: 44.5, trace: 40.5, hole: 0.26, wide: 5 };

// ---- a long thin supply: cool, and yet too few volts arrive ----

export const FEED = { volts: 5, amps: 0.5, long: 300, may: 0.03 }; // mm. Assumed, with the 3% of ../fuse-and-wire/
export const lostOn = (wide, { amps, long } = FEED) => (amps * milliohms(long, wide)) / 1000;

export const STRONG = { amps: 5, long: 30, wide: 1 }; // the trace of the last screen, assumed
export const MORE = { none: { wide: 1, thick: OZ }, wider: { wide: 3, thick: OZ }, thicker: { wide: 1, thick: 2 * OZ }, pour: { wide: 10, thick: OZ } };

export const FIRST = { wide: 0.5, long: 40 }; // Practice 1, mm
export const READ = { amps: 3, degrees: 20 }; // Practice 2
export const HOT = { amps: 2, wide: 0.3, neck: 1, long: 25 }; // Practice 3
export const TIGHT = { amps: 6, room: 2, degrees: 10 }; // Practice 4

// ---- Build: aluminium foil. Its Ω, its thickness and the Ω of the clips are assumed until somebody has measured them ----

export const FOIL = { each: 0.029, dense: 2.7, grams: 10, roll: 30, clip: 0.1 }; // Ω for 1 m of 1 mm², g for 1 cm³, g and cm of 1 m from the roll, Ω of one clip
export const STRIP = { wide: 10, long: 500, between: 400, neck: { wide: 2, long: 20 } }; // mm. `between` lies between the two probes
/** µm of foil, from the grams of 1 m and how many cm its roll is wide. */
export const thickness = (grams, roll) => (grams / (100 * roll) / FOIL.dense) * 10000;
/** mΩ of one square of foil that is so many µm thick. */
export const foilSquare = (micro) => square(micro / 1000, FOIL.each);
/** A that flow: one cell, three times 22 Ω side by side, the strip and its two clips. */
export const flows = (micro) => CELL.volts / (loadOhms + CELL.ohms + 2 * FOIL.clip + (squares(STRIP.long, STRIP.wide) * foilSquare(micro)) / 1000);
export const millivolts = (micro, count) => flows(micro) * count * foilSquare(micro);
export const COUNT = { strip: squares(STRIP.between, STRIP.wide), neck: squares(STRIP.neck.long, STRIP.neck.wide), before: squares(STRIP.neck.long, STRIP.wide) };

/** 0.49, 14.6 or 131: as many digits as one can use. */
export const show = (value, digits = 2) => String(Number(value.toFixed(digits)) || 0);
export const plain = (value) => (value >= 99.5 ? String(Math.round(value)) : String(Number(value.toPrecision(value >= 10 ? 3 : 2))));

const near = (value, goal, share = 0.04) => Math.abs(value - goal) <= goal * share;
/** Practice 1: the mΩ of a trace. */
export function judgeSquares(value) {
  const { long, wide } = FIRST;
  if (near(value, milliohms(long, wide))) return "right";
  if (near(value, milliohms(long, wide) / 1000)) return "ohms";
  if (near(value, squares(long, wide), 0.01)) return "count";
  if (near(value, long * square()) || near(value, long * wide * square())) return "long";
  return "wrong";
}
/** Practice 2: the width that a graph gives. A little wider does no harm. */
export function judgeWidth(value) {
  const need = wideFor(READ.amps, READ.degrees);
  if (value >= need - 0.06 && value <= need + 0.16) return "right";
  if (near(value, wideFor(READ.amps, 10), 0.06)) return "cooler";
  return value < need ? "thin" : "wide";
}
/** Build: how thick the foil is, from what the reader has weighed. */
export function judgeThick(value, grams, roll) {
  const micro = thickness(grams, roll);
  if (near(value, micro)) return "right";
  if (near(value, micro * FOIL.dense)) return "heavy";
  if (near(value * 10000, micro) || near(value * 1000, micro)) return "unit";
  return "wrong";
}
/** Build: the mV over a number of squares of that foil. */
export function judgeMilli(value, micro, count) {
  const goal = millivolts(micro, count);
  if (near(value, goal, 0.08)) return "right";
  if (near(value * 1000, goal, 0.08)) return "volts";
  if (near(value, foilSquare(micro) * count, 0.08)) return "ohms";
  if (near(value, flows(micro) * foilSquare(micro), 0.08)) return "one";
  return "wrong";
}
