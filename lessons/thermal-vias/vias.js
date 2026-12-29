// The numbers of this lesson: °C/W of a board and of the vias in it, a motor driver on boards with more or less copper, and butter on foil that stands for a chip.
// What has no source beside it is computed. The tables come from plate.js, and vias.test.js proves that they still agree with it.

import { heated, LEADS } from "./plate.js";

export const ROOM = 25; // °C
export const OFF = 150; // °C at which the DRV8833 switches itself off, the least that its maker names: Texas Instruments, SLVSAR1E
export const BEARS = 105; // °C that a board bears, as in ../trace-width/
export const HEAT = { motors: 2, amps: 1, ohms: 0.6 }; // each motor takes 1 A through two switches, which hot have 0.6 Ω at most: the same data sheet
export const WATTS = HEAT.motors * HEAT.amps ** 2 * HEAT.ohms;
export const DRIVER = { inside: 4.8, pad: [2.46, 2.31], land: [3.4, 5], promised: 40.5 }; // °C/W from the chip to its pad, mm of the pad and of the copper under the case, °C/W up to the air: the same data sheet

// ---- through the board: like the ohms of a wire, longer is more and wider is less ----

export const BOARD = { thick: 1.6, small: 50, large: 80 }; // mm
export const VIA = { hole: 0.3, wall: 0.018 }; // mm: the hole of ../drawing/motor-switch.js, and the wall that JLCPCB promises on average
/** °C/W of something so many mm thick with so many mm². */
export const through = (leads, area, thick = BOARD.thick) => thick / 1000 / (leads * area * 1e-6);
export const wallOf = ({ hole, wall } = VIA) => Math.PI * (hole + wall) * wall; // mm² of copper
export const viaWay = (via = VIA, thick = BOARD.thick) => through(LEADS.copper, wallOf(via), thick);
export const PATCH = 3; // mm: the side of the pad whose way through the board is worked out in the text
export const blanket = through(LEADS.core, PATCH ** 2);

/** Where the twelve vias are, seen from the middle of the chip in mm, in the order in which they are set. Six lie under the solder, six beside it, as in the maker's own drawing. */
export const SPOTS = [[0, -0.6], [0, 0.6], [-1, -0.6], [1, 0.6], [-1, 0.6], [1, -0.6], [0, -1.8], [0, 1.8], [-1, -1.8], [1, 1.8], [-1, 1.8], [1, -1.8]];

// ---- the driver on a board ----

const inBox = (x, y, wide, high = wide) => (a, b) => Math.abs(a - x) < wide / 2 && Math.abs(b - y) < high / 2;
/** Copper that is missing in the ground: [x, y, wide, high] in mm, with x and y in its middle. */
const without = (cuts) => (a, b) => !cuts.some((one) => inBox(...one)(a, b));

/**
 * A board with the driver on it, for heated(). `size` is its side in mm, `at` where the chips are, `spots` the vias of each, `side` how large the ground below is,
 * round the first chip, `cuts` what is missing in it, and `poured` whether the top is all copper too.
 */
export function layout({ size = BOARD.small, at = [[size / 2, size / 2]], spots = SPOTS, side = Infinity, cuts = [], poured = false, watts = WATTS, air = 10 }) {
  const [land, pad] = [DRIVER.land, DRIVER.pad];
  const ground = inBox(...at[0], side);
  const free = without(cuts);
  const ends = (n) => [...at.flatMap((one) => [one[n] - land[n] / 2, one[n] + land[n] / 2]), at[0][n] - side / 2, at[0][n] + side / 2, ...cuts.flatMap((one) => [one[n] - one[n + 2] / 2, one[n] + one[n + 2] / 2])].filter(Number.isFinite);
  return {
    size: [size, size], air, via: 1 / viaWay(), top: (x, y) => poured || at.some((one) => inBox(...one, ...land)(x, y)), ground: (x, y) => ground(x, y) && free(x, y),
    chips: at.map(([x, y]) => ({ x, y, wide: pad[0], high: pad[1], watts })), vias: at.flatMap(([x, y]) => spots.map(([a, b]) => [x + a, y + b])), stops: { x: ends(0), y: ends(1) },
  };
}
/** °C/W from the chip to the air. */
export const wayOut = (setup) => DRIVER.inside + heated(layout({ ...setup, watts: 1 })).pad();

export const BY_VIAS = [177, 133, 111, 99, 90, 84, 79, 76, 73, 71, 70, 68, 67]; // °C/W with 0 to 12 vias, on the board of 50 × 50 mm
export const STEP = 5; // mm from one ground to the next
export const BY_SIDE = [190, 133, 105, 88, 78, 72, 68, 65, 63, 61, 60, 59, 59, 58, 58]; // °C/W with twelve vias on the board of 80 × 80 mm: its ground is 10 mm wide, 15, and so on to 80
export const sideWay = (side) => BY_SIDE[(side - 10) / STEP];
export const POURED = { none: 50, twelve: 44 }; // °C/W with copper all over the top too
export const hot = (way, watts = WATTS) => ROOM + watts * way;

/** Where the °C are lost, for 0, 6 and 12 vias: in the chip, through the board, on the way out into the ground, and into the air. °C/W. */
export const LOST = { 0: [4.8, 135, 17, 20], 6: [4.8, 29, 25, 20], 12: [4.8, 18, 24, 20] };

// ---- what takes the ground away ----

export const CORNER = [15, 25]; // mm: here the chip is not in the middle, so that there is room for a cut and for a second chip
export const CUT = { wide: 1, long: 30 }; // mm
export const SECOND = 20; // mm from the first
export const taken = (way, far) => ({
  whole: { at: [CORNER] }, second: { at: [CORNER, [CORNER[0] + SECOND, CORNER[1]]] },
  across: { at: [CORNER], cuts: [[CORNER[0] + far + CUT.wide / 2, CORNER[1], CUT.wide, CUT.long]] },
  along: { at: [CORNER], cuts: [[CORNER[0] + far + CUT.long / 2, CORNER[1], CUT.long, CUT.wide]] },
}[way]);
export const TAKEN = { whole: 107, second: 128, along: 108, across: { 3: 122, 5: 118, 8: 114, 12: 111, 20: 108 } }; // °C of the chip. `across` by the mm between the cut and the middle of the chip
/** °C of the chip with a cut that lies so many mm off, read between the values above. */
export function cutWarm(far) {
  const known = Object.entries(TAKEN.across).map(([at, warm]) => [Number(at), warm]);
  const n = Math.max(1, known.findIndex(([at]) => at >= far));
  const [[a, one], [b, other]] = [known[n - 1], known[n]];
  return one + ((other - one) * (far - a)) / (b - a);
}

// ---- a regulator on its own copper ----

/** cm² of 1 oz copper on the side of the chip, the °C/W that were measured, and ours: LM1117 in SOT-223, table 9-2 of its data sheet, Texas Instruments, SNOS412Q. */
export const REGULATOR = [[0.08, 136, 526], [0.43, 123, 271], [1.94, 84, 135], [3.42, 75, 104], [4.9, 69, 89], [6.45, 66, 79]];
export const TAB = { wide: 2, high: 3.8, inside: 12 }; // mm of its pad by KiCad's footprint, and °C/W from the chip to it: SNVA036B
export const SPOKE = { wide: 0.5, gap: 0.5 }; // mm, as on ../drawing/motor-switch.js
/** °C/W from the pad to the air. The pad lies in the middle of `side` mm of copper, joined to it all round or by four spokes. */
export function tabWay(side, { spokes = false, air = 10 } = {}) {
  const [size, middle] = [side + 35, (side + 35) / 2];
  const [wide, high] = [Math.min(TAB.wide, side), Math.min(TAB.high, side)];
  const out = [wide / 2, high / 2, wide / 2 + SPOKE.gap, high / 2 + SPOKE.gap, side / 2, SPOKE.wide / 2].flatMap((one) => [middle - one, middle + one]);
  const top = (x, y) => {
    const [u, v] = [Math.abs(x - middle), Math.abs(y - middle)];
    const gap = u < wide / 2 + SPOKE.gap && v < high / 2 + SPOKE.gap && !(u < wide / 2 && v < high / 2);
    return u < side / 2 && v < side / 2 && !(spokes && gap && u > SPOKE.wide / 2 && v > SPOKE.wide / 2);
  };
  return heated({ size: [size, size], air, top, ground: () => false, chips: [{ x: middle, y: middle, wide, high, watts: 1 }], stops: { x: out, y: out } }).pad();
}
export const SPOKED = { side: 25, whole: 68, spokes: 94 }; // °C/W with 25 × 25 mm of copper

// ---- solder and holes ----

export const PASTE = { thick: 0.125, metal: 0.5 }; // mm of solder paste in the maker's drawing, and how much of it is metal: assumed, about half
export const holeOf = ({ hole } = VIA) => (Math.PI * hole ** 2 * BOARD.thick) / 4; // mm³ that go into an open hole
export const solder = DRIVER.pad[0] * DRIVER.pad[1] * PASTE.thick * PASTE.metal; // mm³ under the chip
export const LOOSE = { soldered: 32, least: 55, most: 66 }; // °C/W of another chip with a pad beneath, modelled by its maker: SLMA002H, figure 12

/** One chip, the LM2652, on three boards, measured with 2 W: SNVA183B, table 2. °C/W. */
export const SAME_CHIP = { two: 43.4, four: 30.3, full: 25.5 };

// ---- Practice ----

export const SMALLER = { hole: 0.2, wall: VIA.wall };
export const SIDE_BY_SIDE = { each: 330, count: 6 }; // vias with a hole of 0.2 mm: viaWay(SMALLER), rounded
export const OTHER = [5, 15, 10, 60]; // °C/W on another board, in the order of LOST: assumed
const LOOP = [4, 8]; // mm from the chip to the cut that goes round three of its sides, and how far that goes on
export const LAYOUTS = {
  A: { side: 15 }, D: { spots: [] }, C: { spots: SPOTS.slice(0, 6) },
  B: { cuts: [[25, 25 - LOOP[0], 2 * LOOP[0] + 1, 1], ...[-1, 1].map((n) => [25 + n * LOOP[0], 25 + (LOOP[1] - LOOP[0]) / 2, 1, LOOP[0] + LOOP[1] + 1])] },
};
export const WARM = { A: 185, B: 149, C: 120, D: 237 }; // °C of the chip on each

// ---- Build: butter on foil, above a bag of warm water. All but the sums is assumed ----

export const CARD = { leads: 0.06, thick: 4, side: 50 }; // W for each m and °C, mm, and mm of each field of foil
export const STRIP = { leads: 220, thin: 0.015, layers: 4, wide: 10, spread: 12 }; // aluminium, mm, and °C/W for getting from the foil into a strip and out again
export const BAG = { warm: 50, cools: 0.09, film: 0.0036 }; // °C, °C in a minute, and m² °C/W of still water and plastic
export const BUTTER = { grams: 5, start: 18, melts: 33, heat: 2.3, latent: 60, foot: 5 }; // g, °C, °C, J for each g and °C, J for each g, and °C/W from the foil into it
/** °C/W from the water to the butter with so many strips through the card. */
export function wayUp(strips) {
  const area = CARD.side ** 2;
  const strip = through(STRIP.leads, STRIP.thin * STRIP.layers * STRIP.wide, CARD.thick) + STRIP.spread;
  return 1 / (1 / through(CARD.leads, area, CARD.thick) + strips / strip) + BAG.film / (area * 1e-6) + BUTTER.foot;
}
/** Minutes until the butter has melted, or null when it never does. */
export function meltsIn(strips, water = BAG.warm) {
  const way = wayUp(strips);
  let [warm, melted] = [BUTTER.start, 0];
  for (let s = 0; s < 7200; s++) {
    const flow = (water - (BAG.cools * s) / 60 - warm) / way - 10 * CARD.side ** 2 * 1e-6 * (warm - ROOM);
    if (warm < BUTTER.melts) warm += flow / (BUTTER.grams * BUTTER.heat);
    else melted += flow / (BUTTER.grams * BUTTER.latent);
    if (melted >= 1) return s / 60;
    if (flow <= 0 && warm >= BUTTER.melts) return null;
  }
  return null;
}
export const FIELDS = [0, 1, 4]; // strips in each field
export const MELTS = { 0: 23, 1: 13, 4: 7 }; // minutes, rounded

/** The °C/W of the reader's own board: that of its ground, and what fewer vias add to it. */
export const ownWay = (vias, side) => sideWay(side) + BY_VIAS[vias] - BY_VIAS[12];

/** To 5 or 10 °C, for a sum like this one knows no better. */
export const about = (value, step = 5) => Math.round(value / step) * step;

/** Practice 1: °C/W of vias side by side. */
export function judgeVias(value) {
  const { each, count } = SIDE_BY_SIDE;
  const near = (goal) => Math.abs(value - goal) <= goal * 0.02;
  if (near(each / count)) return "right";
  if (near(each * count)) return "added";
  if (near(each)) return "one";
  return "wrong";
}
