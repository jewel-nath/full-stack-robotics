// The numbers of this lesson: thin lines between pads that belong together, what a motor does when the MOSFET's pins are counted wrongly, a leg on its pad, and the small circuits of Practice.
// The board is ../drawing/motor-switch.js, its schematic ../drawing/motor-schematic.js. No drawing here.

import { flatPad, groups, ring, track } from "../drawing/copper.js";
import { DESIGN, NETS, POUR, SHAPES, VIA } from "../drawing/motor-switch.js";
import { netsOf } from "../drawing/schematic.js";

// ---- thin lines ----

const far = ([a, b], [c, d]) => Math.hypot(c - a, d - b);
/** The fewest lines that join all pieces of a net, each as short as it can be: [[from, to]]. A piece is a list of places. */
function shortest(pieces) {
  const [joined, left, lines] = [pieces.slice(0, 1), pieces.slice(1), []];
  while (left.length) {
    let best = { long: Infinity };
    for (const one of joined) left.forEach((other, n) => one.forEach((from) => other.forEach((to) => far(from, to) < best.long && (best = { long: far(from, to), from, to, n }))));
    lines.push([best.from, best.to]);
    joined.push(...left.splice(best.n, 1));
  }
  return lines;
}
/** The thin lines that are still left where only these shapes are there: [{ net, line: [from, to] }]. */
export const thinLines = (shapes, pour = null) => NETS.flatMap((net) => shortest(groups(shapes.filter((one) => one.net === net), pour).map((group) => group.filter((one) => one.kind === "pad").map((one) => one.middle)).filter((one) => one.length)).map((line) => ({ net, line })));

export const PADS = SHAPES.filter((one) => one.kind === "pad");
/** The board before a single trace is drawn, and the one on which only SIGNAL is missing. */
export const BARE = { ...DESIGN, shapes: PADS, pour: null };
export const NEARLY = { ...DESIGN, shapes: SHAPES.filter((one) => one.net !== "SIGNAL" || one.kind === "pad"), pour: { ...POUR, gaps: POUR.gaps.slice(1) } };
/** The same pads, with the nets that a schematic gives them: a pad whose pin hangs on nothing has a net of its own. */
export function padsAfter(sheet, off) {
  const nets = netsOf(sheet, off);
  return PADS.filter((one) => one.net).map((one) => ({ ...one, net: nets.find(({ pins }) => pins.includes(`${one.part}.${one.n}`))?.name ?? null }));
}

// ---- Q1 with the wrong symbol. The part itself always has G at 1, S at 2, D at 3 ----

export const SUPPLY = 6; // V, four AA cells that do not sink: assumed
export const MOTOR = 4; // Ω, from the 1.5 A of a blocked one: ../flyback-diode/
export const DIODE = 0.7; // V that fall in the body diode at 1 A, typically. At most 1 V: AO3400A, Rev 3.1
export const OPEN = 0.048; // Ω, at most, with 2.5 V at the gate: the same sheet
export const HIGH = 3.3; // V, the signal
const WANTS = { G: "GATE", S: "GND", D: "MOTOR-" };
/** Which net reaches the part's own legs when its symbol counts as `order` says: "GDS" has G at 1, D at 2, S at 3. */
export const reaches = (order) => Object.fromEntries(["G", "S", "D"].map((leg, n) => [leg, WANTS[order[n]]]));
/** What a blocked motor gets then: { way: "channel", "diode" or null, volts, amps, watts }, the watts in the MOSFET. */
export function motorWith(order, signal) {
  const own = reaches(order);
  const upright = own.D === "MOTOR-" && own.S === "GND" && own.G === "GATE";
  const turned = own.S === "MOTOR-" && own.D === "GND" && own.G === "GATE";
  const way = signal && (upright || turned) ? "channel" : turned ? "diode" : null; // with G on ground the gate is never above the source
  const amps = way === "channel" ? SUPPLY / (MOTOR + OPEN) : way ? (SUPPLY - DIODE) / MOTOR : 0;
  return { way, amps, volts: amps * MOTOR, watts: amps * (SUPPLY - amps * MOTOR) };
}

// ---- a leg on its pad ----

/** mm, from the maker's drawing of the AO3400A's case: PO-00001, version N. b is how wide a leg is, E from tip to tip, L how much of a leg lies on the board. */
export const LEG = { b: [0.3, 0.5], E: [2.6, 3], L: [0.3, 0.6] };
/** mm: KiCad's pad for it, how wide, and where it begins and ends from the middle of the part. */
export const PAD = { wide: 0.6, from: 0.2, to: 1.675 };
/** A leg between its smallest, 0, and its largest, 1: where its tip is, how wide it is, and how much pad is left before the tip and at each side. */
export function legAt(share) {
  const [b, E, L] = [LEG.b, LEG.E, LEG.L].map((one) => one[0] + share * (one[1] - one[0]));
  return { b, E, L, tip: E / 2, ahead: PAD.to - E / 2, aside: (PAD.wide - b) / 2 };
}
/** mm of a 1206 that stick out beyond each of the pads of an 0805. */
export const LARGE = { half: 1.6, pad: [0.9125, 1.025, 1.4] };
export const sticksOut = LARGE.half - (LARGE.pad[0] + LARGE.pad[1] / 2);

// ---- the two checks ----

/** Which of the two programs finds it. */
export const FAULTS = { loose: { erc: true, drc: false }, near: { erc: false, drc: true }, value: { erc: false, drc: false }, pins: { erc: false, drc: false } };
export const LAMP = { volts: 2, right: 1000, wrong: 10, bears: 0.02 }; // the red LED, R3 in Ω, and the A that it bears: ../diode-and-led/
export const throughLamp = (ohms) => (SUPPLY - LAMP.volts) / ohms;
/** SIGNAL's second via, moved to the edge of V+. */
export const TOO_NEAR = ring("SIGNAL", "via", [20, 14.5], VIA.wide, VIA.hole);
export const FAULTY = { ...DESIGN, shapes: [...SHAPES.filter((one) => !(one.net === "SIGNAL" && one.kind !== "pad" && one.points.some(([, y]) => y > 15))), ...track("SIGNAL", "bottom", 0.3, [20, 10.5], [20, 14.5]), TOO_NEAR, ...track("SIGNAL", "top", 0.3, [20, 14.5], [20, 17.29])] };

// ---- Practice ----

const ground = (...places) => places.map((at) => ({ name: "GND", kind: "ground", at }));
/** 1: a sensor for light, whose volts go to the brain over a label. */
export const LIGHT = {
  parts: [
    { name: "J1", kind: "J", at: [60, 160], say: [-14, -50] }, { name: "R1", kind: "R", at: [260, 110], say: [24, 8] }, { name: "R2", kind: "R", at: [260, 220], say: [24, 8] },
    { name: "C1", kind: "C", at: [390, 220], say: [32, 8] }, { name: "J2", kind: "J", at: [740, 240], turn: 180, say: [-14, -50] },
  ],
  wires: [[[90, 140], [130, 140], [130, 60], [260, 60], [260, 80]], [[90, 180], [130, 180], [130, 250]], [[260, 140], [260, 190]], [[260, 165], [390, 165], [440, 165]], [[390, 165], [390, 190]], [[710, 220], [670, 220]], [[710, 260], [690, 260], [690, 270]]],
  dots: [[260, 165], [390, 165]],
  labels: [{ name: "V+", kind: "up", at: [130, 60] }, { name: "LIGHT", kind: "flag", at: [440, 165] }, { name: "LIGHT", kind: "flag", left: true, at: [670, 220] }, ...ground([130, 250], [260, 250], [390, 250], [690, 270])],
};
const small = (part, x, y, turn = 0) => [[1, -1.7], [2, 1.7]].map(([n, across]) => ({ ...flatPad(null, [x, y], turn, [across, 0], [2.2, 2.4]), part, n }));
/** Its board, 40 × 17 mm: ten pads, no trace yet. */
export const LIGHT_BOARD = { size: { wide: 40, high: 17 }, shapes: [...small("J1", 4.5, 8.5, 90), ...small("R1", 13, 4), ...small("R2", 13, 13), ...small("C1", 24, 8.5, 270), ...small("J2", 35.5, 8.5, 270)] };
const LIGHT_NET = netsOf(LIGHT).find((one) => one.name === "LIGHT").pins;
/** What is said to the pads that are pressed, the last one of them named `last`. */
export function judgePads(pressed, last) {
  const wrong = [...pressed].filter((one) => !LIGHT_NET.includes(one));
  if (!pressed.size) return "none";
  if (wrong.length) return LIGHT_NET.includes(last) || !pressed.has(last) ? "still" : last.startsWith("R") || last.startsWith("C") ? "other" : "plug";
  return LIGHT_NET.every((one) => pressed.has(one)) ? "right" : LIGHT_NET.filter((one) => !pressed.has(one)).join() === "J2.2" ? "label" : "going";
}

/** 2: a crossing without a dot, and a label. */
export const CROSS = {
  parts: [{ name: "R1", kind: "R", at: [190, 230], turn: 270, say: [0, -22, "middle"] }, { name: "R2", kind: "R", at: [380, 120], say: [26, 8] }, { name: "R3", kind: "R", at: [380, 370], say: [26, 8] }, { name: "R4", kind: "R", at: [610, 470], turn: 270, say: [0, -22, "middle"] }],
  wires: [[[160, 230], [100, 230]], [[220, 230], [520, 230]], [[380, 150], [380, 340]], [[380, 90], [380, 70]], [[380, 400], [380, 440]], [[580, 470], [530, 470]], [[640, 470], [700, 470], [700, 510]]],
  labels: [{ name: "V+", kind: "up", at: [100, 230] }, { name: "OUT", kind: "flag", at: [520, 230] }, { name: "V+", kind: "up", at: [380, 70] }, { name: "OUT", kind: "flag", left: true, at: [530, 470] }, ...ground([380, 440], [700, 510])],
};

/** 3: two chips of one maker in one case. The number of each leg, from its sheet: https://www.ti.com/lit/ds/symlink/tl431.pdf, page 4, DBZ */
export const TWINS = { TL431: { 1: "CATHODE", 2: "REF", 3: "ANODE" }, TL432: { 1: "REF", 2: "CATHODE", 3: "ANODE" } };
export const swapped = Object.keys(TWINS.TL431).filter((n) => TWINS.TL431[n] !== TWINS.TL432[n]).map(Number);
export function judgeLegs(pressed) {
  if (!pressed.size) return "none";
  if (pressed.has(3)) return "anode";
  return swapped.every((n) => pressed.has(n)) ? "right" : "one";
}

/** 4: two lamps and a button that the brain hears. */
export const COUNT = {
  parts: [
    { name: "BT1", kind: "BT", at: [90, 240], say: [34, 8] }, { name: "R1", kind: "R", at: [230, 180], say: [22, 8] }, { name: "D1", kind: "LED", at: [230, 320], flip: true, say: [-34, 8, "end"] }, { name: "R2", kind: "R", at: [370, 180], say: [22, 8] }, { name: "D2", kind: "LED", at: [370, 320], flip: true, say: [-34, 8, "end"] },
    { name: "R3", kind: "R", at: [520, 180], say: [22, 8] }, { name: "S1", kind: "S", at: [520, 320], turn: 90, say: [-26, 8, "end"] }, { name: "J1", kind: "J", at: [740, 400], turn: 180, say: [-14, -50] },
  ],
  wires: [
    [[90, 210], [90, 110], [520, 110], [520, 150]], [[230, 110], [230, 150]], [[370, 110], [370, 150]], [[230, 210], [230, 290]], [[370, 210], [370, 290]], [[520, 210], [520, 290]], [[520, 250], [570, 250]],
    [[90, 270], [90, 390]], [[230, 350], [230, 390]], [[370, 350], [370, 390]], [[520, 350], [520, 390]], [[710, 380], [680, 380]], [[710, 420], [690, 420], [690, 440]],
  ],
  dots: [[230, 110], [370, 110], [520, 250]],
  labels: [{ name: "V+", kind: "up", at: [90, 110] }, { name: "KEY", kind: "flag", at: [570, 250] }, { name: "KEY", kind: "flag", left: true, at: [680, 380] }, ...ground([90, 390], [230, 390], [370, 390], [520, 390], [690, 440])],
};
export function judgeCount(value) {
  const nets = netsOf(COUNT);
  const grounds = COUNT.labels.filter((one) => one.kind === "ground").length;
  if (value === nets.length) return "right";
  if (value === nets.length + grounds - 1) return "grounds";
  if (value === nets.length + 1) return "label";
  if (value === nets.filter((one) => one.name).length) return "nameless";
  return value === COUNT.parts.length ? "parts" : "wrong";
}
