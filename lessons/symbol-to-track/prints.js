// The screens on which a part meets its pads: its four faces, whose number ties symbol and pad, four ways to sit wrong, the maker's drawing, and two twins of one case.

import { flatPad, outline } from "../drawing/copper.js";
import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, pace, pressable, put, say, svg } from "../drawing/draw.js";
import { leaf } from "../drawing/leaf.js";
import { mosfetSign } from "../drawing/mosfet.js";
import { PARTS, SHAPES } from "../drawing/motor-switch.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { schematic } from "../drawing/schematic.js";
import { line, rect, said, see, shown } from "./signs.js";
import { solid } from "./solid.js";
import { HIGH, LARGE, LEG, TWINS, legAt, motorWith, reaches } from "./track.js";

// ---- pieces ----

/** The pads of a part of the board as they lie round its own middle, and the part itself, turned back upright. */
function alone(name) {
  const { at, turn } = PARTS.find((one) => one.name === name);
  const back = ([x, y]) => {
    const [a, b] = [x - at[0], y - at[1]];
    return { 0: [a, b], 90: [b, -a], 180: [-a, -b], 270: [-b, a] }[turn];
  };
  return SHAPES.filter((one) => one.part === name).map((one) => ({ ...one, points: one.points.map(back), middle: back(one.middle) }));
}
/** Pads on their own, drawn `mm` units for each millimetre round (0, 0), with their numbers. */
function printed(pads, mm, { numbers = true } = {}) {
  return svg("g", { class: "print" }, svg("g", { transform: `scale(${mm})` }, pads.map((one) => [line("copper-pad", outline(one)), one.hole ? svg("circle", { class: "board-hole", cx: one.middle[0], cy: one.middle[1], r: one.hole / 2 }) : []])),
    numbers ? pads.filter((one) => one.n !== "hold").map(({ n, hole, middle: [x, y] }) => said(n, x * mm, y * mm + (hole ? 64 : 10), "middle", hole ? "on-mask" : "pad-number")) : []);
}
/** A SOT-23 from above: its three legs, `L` mm of each on the board, and its dark body. All in mm round (0, 0). */
function sot23({ b = 0.4, E = 2.8, L = 0.45 } = {}) {
  const legs = [[-1, -0.95], [-1, 0.95], [1, 0]].map(([side, y]) => [rect("part-leg", side < 0 ? -E / 2 : 0.7, y - b / 2, E / 2 - 0.7, b, 0.04), rect("part-foot", side < 0 ? -E / 2 : E / 2 - L, y - b / 2, L, b, 0.04)]);
  return svg("g", {}, legs, rect("part-dark", -0.8, -1.45, 1.6, 2.9, 0.1), svg("circle", { class: "part-mark", cx: -0.58, cy: -1.27, r: 0.1 }));
}
const LETTERS = { G: [-1, -0.95], S: [-1, 0.95], D: [1, 0] }; // where the real part has its legs, seen from above

// ---- 1: four faces ----

const chip = (long, deep, high, metal, kind) => [{ box: [-long / 2, -deep / 2, 0, metal, deep, high], kind: "metal" }, { box: [-long / 2 + metal, -deep / 2, 0, long - 2 * metal, deep, high], kind }, { box: [long / 2 - metal, -deep / 2, 0, metal, deep, high], kind: "metal" }];
const gull = (side, y) => [{ box: [side < 0 ? -1.4 : 0.95, y - 0.2, 0, 0.45, 0.4, 0.13], kind: "metal" }, { box: [side < 0 ? -0.95 : 0.8, y - 0.2, 0, 0.15, 0.4, 0.6], kind: "metal" }];
const FACES = {
  R1: { kind: "R", value: "100 Ω", mm: 88, real: 100, blocks: chip(2, 1.25, 0.5, 0.35, "dark") },
  D2: { kind: "LED", value: "", mm: 88, real: 100, blocks: [...chip(2, 1.25, 0.8, 0.35, "white"), { disc: [0, 0, 0.8, 0.42], kind: "lit" }, { box: [-0.6, -0.625, 0.8, 0.1, 1.25, 0.01], kind: "dark" }] },
  Q1: { kind: "Q", value: "AO3400A", mm: 74, real: 68, blocks: [...gull(-1, -0.95), ...gull(-1, 0.95), ...gull(1, 0), { box: [-0.8, -1.45, 0.1, 1.6, 2.9, 1], kind: "dark" }] },
  J1: { kind: "J", value: "", mm: 24, real: 13, tilt: 0.34, blocks: [{ box: [-0.3, 2.2, -3.5, 0.6, 0.6, 3.5], kind: "metal" }, { box: [-0.3, -2.8, -3.5, 0.6, 0.6, 3.5], kind: "metal" }, { box: [-4.9, -5.08, 0, 9.8, 10.16, 10], kind: "thing" }, { disc: [0, 2.5, 10, 1.9], kind: "metal" }, { disc: [0, -2.5, 10, 1.9], kind: "metal" }] },
};
const TILES = [[14, 14], [406, 14], [14, 354], [406, 354]];
function faces(names) {
  const tiles = TILES.map(([x, y], n) => [rect("tile", x, y, 380, 330, 14), said(`${n + 1}. ${names.faces[n]}`, x + 18, y + 38, "start", "tile-head")]);
  const all = Object.entries(FACES).map(([name, { kind, value, mm, real, tilt, blocks }]) => {
    const pads = alone(name);
    const middle = name === "J1" ? 2.54 : 0;
    const own = solid(blocks, real, tilt);
    const print = svg("g", { transform: `translate(${204 - middle * mm} 520)` }, printed(pads, mm));
    const signs = schematic({ parts: [{ name: "", kind, at: [0, 0] }] });
    signs.show({ numbers: [""] });
    return {
      name, own,
      node: svg("g", {}, said(name, 204, 170, "middle", "face-name"), said(value || names.values[name], 204, 236, "middle", "face-value"), svg("g", { class: "large-sign", transform: "translate(600 192) scale(2.3)" }, signs.node), rect("board-mask", 34, 408, 340, 224, 8), print, said(names.sizes[name], 204, 664, "middle", "panel-small"), svg("g", { transform: `translate(596 ${name === "J1" ? 580 : 540})` }, own.node)),
    };
  });
  let angle = 0;
  return {
    node: [tiles, all.map((one) => one.node)],
    update(_, { face }, passed) {
      angle += passed;
      for (const { name, node, own } of all) {
        see(node, name === face);
        if (name === face) own.turn(0.55 + 0.5 * Math.sin(angle * 0.8));
      }
    },
  };
}

// ---- 5: the number ties symbol and pad. Q1 with three symbols ----

const [COL, HEAD, ROW] = [430, 372, 560]; // x of the motor's current, y where it begins, and the middle of the MOSFET
const HALF = 60; // of its sign
/** The part with its own diode, as large as here. Its wires join at (0, ∓60), and the gate at (-60, 30). */
const withDiode = () => svg("g", { class: "with-diode" }, mosfetSign(HALF), line("sign-line", "M0 -46H46V46H0"), svg("g", { transform: "translate(46 0) rotate(-90)" }, diodeSign(14)));
const grounded = (x, y) => schematic({ parts: [], labels: [{ name: "GND", kind: "ground", at: [x, y] }] }).node;
const CIRCUITS = {
  GSD: { gate: `M20 ${ROW + 30}H${COL - HALF}`, turned: false, at: { D: [COL + 14, ROW - 66, "start"], S: [COL + 14, ROW + 82, "start"], G: [COL - HALF - 6, ROW + 18, "end"] } },
  GDS: { gate: `M20 ${ROW + 30}H330V${ROW - 30}H${COL - HALF}`, turned: true, at: { S: [COL + 14, ROW - 66, "start"], D: [COL + 14, ROW + 82, "start"], G: [COL - HALF - 6, ROW - 42, "end"] } },
  SGD: { gate: `M20 ${ROW + 30}H270V668H${COL}V${ROW + HALF}`, ground: `M${COL - HALF} ${ROW + 30}H330V612`, turned: false, at: { D: [COL + 14, ROW - 66, "start"], S: [COL + 14, ROW + 86, "start"], G: [COL - HALF - 6, ROW + 18, "end"] } },
};
const TRACKS = {
  channel: `M${COL} ${HEAD}V${ROW - 30}H${COL - 25}V${ROW + 30}H${COL}V656`,
  diode: `M${COL} ${HEAD}V${ROW - 46}H${COL + 46}V${ROW + 46}H${COL}V656`,
};
function tied(names) {
  const PADMM = 50;
  const pads = alone("Q1");
  const at = (n) => pads.find((one) => one.n === n).middle.map((one) => one * PADMM);
  const symbol = Object.fromEntries(["GSD", "GDS", "SGD"].map((order) => {
    const own = schematic({ parts: [{ name: "", kind: "Q", at: [0, 0], pins: Object.fromEntries([...order].map((leg, n) => [leg, n + 1])) }] });
    own.show({ numbers: [""] });
    return [order, own.node];
  }));
  const wants = [["GATE", 6, 262, "start"], ["GND", 150, 300, "middle"], ["MOTOR−", 150, 96, "middle"]].map(([name, x, y, anchor]) => said(name, x, y, anchor, "net-word"));
  const gets = [1, 2, 3].map((n) => said("", 385 + at(n)[0], 190 + at(n)[1] + (n === 1 ? -24 : 42), "middle", "on-mask"));
  const legs = Object.entries(LETTERS).map(([leg, [side, y]]) => ({ leg, letter: said(leg, 640 + side * 108, 190 + y * PADMM + 11, "middle", "leg-letter"), ring: svg("circle", { class: "wrong-ring", cx: 640 + side * 108, cy: 190 + y * PADMM, r: 23 }) }));
  const circuits = Object.entries(CIRCUITS).map(([order, { gate, ground, turned, at: letters }]) => ({
    order,
    node: svg("g", {}, line("sign-line", gate), ground ? [line("sign-line", ground), grounded(330, 612)] : [line("sign-line", `M${COL} ${ROW + HALF}V656`), grounded(COL, 656)], line("sign-line", `M${COL} ${HEAD}V${ROW - HALF}`), svg("g", { transform: `translate(${COL} ${ROW})${turned ? " scale(1 -1)" : ""}` }, withDiode()), Object.entries(letters).map(([leg, [x, y, anchor]]) => said(leg, x, y, anchor, "leg-letter"))),
  }));
  const [flow, thick] = [new Flow(), line("ink-way")];
  const own = wheel(62);
  const motor = svg("g", {}, svg("circle", { class: "motor-sign", cx: COL, cy: 432, r: 32 }), said("M", COL, 443, "middle", "motor-letter"));
  const [signal, runs, gives] = [said("", 20, ROW + 12, "start", "panel-row"), said("", 690, 610, "middle", "panel-row"), said("", 690, 648, "middle", "panel-row")];
  const box = svg("g", {}, rect("closed-box", COL - 90, ROW - 74, 170, 148, 10), said("?", COL - 5, ROW + 18, "middle", "large-question"));
  let speed = 0;
  let angle = 0;
  return {
    node: [
      [names.symbol, names.pads, names.part].map((one, n) => said(one, [140, 385, 640][n], 34, "middle", "tile-head")), svg("g", { class: "large-sign", transform: "translate(150 190) scale(1.7)" }, Object.values(symbol)), wants,
      rect("board-mask", 270, 62, 230, 256, 8), svg("g", { transform: "translate(385 190)" }, printed(pads, PADMM)), gets, svg("g", { transform: `translate(640 190) scale(${PADMM})` }, sot23()), legs.map(({ letter, ring }) => [ring, letter]), line("legend-line", "M20 338H780"),
      schematic({ parts: [], labels: [{ name: "V+", kind: "up", at: [COL, HEAD + 14] }] }).node, thick, circuits.map((one) => one.node), flow.node, motor, box, place(own.node, 690, 500), signal, runs, gives,
    ],
    update(_, { order, high, tried }, passed) {
      const legsNow = reaches(order);
      for (const [name, one] of Object.entries(symbol)) see(one, name === order);
      gets.forEach((one, n) => say(one, shown({ G: "GATE", S: "GND", D: "MOTOR-" }[order[n]])));
      const right = reaches("GSD");
      for (const { leg, ring } of legs) see(ring, legsNow[leg] !== right[leg]);
      for (const one of circuits) see(one.node, one.order === order && tried);
      see(box, !tried);
      const { way, amps, volts } = motorWith(order, high ? HIGH : 0);
      const runsNow = tried && way;
      thick.setAttribute("d", runsNow ? TRACKS[way] : "");
      flow.along(runsNow ? TRACKS[way] : null);
      flow.move(pace(amps) * 0.5 * passed);
      speed = follow(speed, runsNow ? volts : 0, passed * 4);
      angle += speed * passed;
      own.turn(angle);
      say(signal, `${names.signal} ${high ? HIGH : 0} V`);
      say(runs, tried ? names[way ? "runs" : "stands"] : "?");
      say(gives, runsNow ? `${volts.toFixed(1)} V` : "");
    },
  };
}

// ---- 6: right number, wrong place ----

const mirror = (one) => ({ ...one, points: one.points.map(([x, y]) => [x, -y]), middle: [one.middle[0], -one.middle[1]] });
const twoPads = ([at, wide, high]) => [[1, -at], [2, at]].map(([n, x]) => ({ ...flatPad(null, [x, 0], 0, [0, 0], [wide, high]), n }));
const diodeBody = () => svg("g", {}, rect("part-leg", -2.6, -0.75, 5.2, 1.5, 0.05), rect("part-dark", -2.15, -1.3, 4.3, 2.6, 0.2), rect("part-white", -1.75, -1.3, 0.6, 2.6));
const ceramicBody = () => svg("g", {}, rect("part-metal", -1.6, -0.8, 3.2, 1.6), rect("part-sand", -1.1, -0.8, 2.2, 1.6));
const plugBody = () => svg("g", {}, rect("part-white", -3.95, -4.4, 7.9, 7.6, 0.3), rect("part-slot-white", -3.05, 0, 6.1, 3.2));
/** Two pictures beside each other: as it should be, and as it is. */
const CASES = {
  mirror(names) {
    const letters = Object.entries(LETTERS).map(([leg, [side, y]]) => said(leg, side * 27, y * 62 + 11, "middle", "leg-letter on-dark"));
    const part = () => [svg("g", { transform: "scale(62)" }, sot23()), letters.map((one) => one.cloneNode(true))];
    const pads = alone("Q1");
    const nets = (up) => [["GATE", -52, up ? -98 : 114], ["GND", -52, up ? 114 : -98], ["MOTOR−", 112, -34]].map(([name, x, y]) => said(name, x, y, "middle", "on-mask"));
    return [[printed(pads, 62, { numbers: false }), part(), nets(true)], [printed(pads.map(mirror), 62, { numbers: false }), part(), nets(false), [-1, 1].map((side) => svg("circle", { class: "wrong-ring pale", cx: -74, cy: side * 59, r: 30 }))], names.above, names.below];
  },
  turned(names) {
    const pads = alone("D1");
    const nets = [["V+", -92], ["MOTOR−", 92]].map(([name, x]) => said(name, x, 96, "middle", "on-mask"));
    const sign = (turned) => svg("g", { class: "large-sign on-board", transform: `translate(0 -120)${turned ? " scale(-1 1)" : ""}` }, line("sign-line pale", "M-92 0H92"), svg("g", { transform: "rotate(180)" }, diodeSign(24)));
    return [[printed(pads, 46), svg("g", { transform: "scale(46)" }, diodeBody()), nets, sign(false)], [printed(pads, 46), svg("g", { transform: "scale(-46 46)" }, diodeBody()), nets.map((one) => one.cloneNode(true)), sign(true)], names.stripeUp, names.stripeDown];
  },
  small(names) {
    const own = () => svg("g", { transform: "scale(76)", class: "seen-through" }, ceramicBody());
    const out = (LARGE.half - LARGE.pad[0] - LARGE.pad[1] / 2) * 76;
    const edge = LARGE.half * 76;
    return [[printed(alone("C1"), 76, { numbers: false }), own(), said("C1: 1206", 0, 116, "middle", "on-mask")], [printed(twoPads(LARGE.pad), 76, { numbers: false }), own(), said("C1: 1206", 0, 116, "middle", "on-mask"), line("size-line pale", `M${edge} -72V-104M${edge - out} -72V-104M${edge - out - 30} -88H${edge - out}M${edge} -88H${edge + 24}`), said("0.175 mm", 62, -118, "middle", "on-mask")], names.goodPads, names.smallPads];
  },
  first(names) {
    const pads = alone("J3").filter((one) => one.n !== "hold");
    const wires = () => ["GND", "SIGNAL"].map((name, n) => [line("lead-wire", `M${(n ? 1 : -1) * 32} 60V150`), said(name, (n ? 1 : -1) * 78, 182, "middle", "on-mask")]);
    const board = (swap) => pads.map((one, n) => said(["GND", "SIGNAL"][swap ? 1 - n : n], one.middle[0] * 32 + (one.middle[0] < 0 ? -34 : 34), -158, "middle", "on-mask"));
    return [[svg("g", { transform: "scale(32)" }, plugBody()), printed(pads, 32), wires(), board(false)], [svg("g", { transform: "scale(32)" }, plugBody()), printed(pads.map((one) => ({ ...one, n: 3 - one.n })), 32), wires(), board(true), [-1, 1].map((side) => svg("circle", { class: "wrong-ring", cx: side * 32, cy: -90, r: 26 }))], names.pinOne, names.pinTwo];
  },
};
function misplaced(names) {
  const scenes = Object.entries(CASES).map(([key, make]) => {
    const [good, bad, left, right] = make(names);
    return { key, node: svg("g", {}, [good, bad].map((one, n) => svg("g", { transform: `translate(${206 + n * 390} 350)` }, one)), [left, right].map((one, n) => said(one, 206 + n * 390, 590, "middle", "panel-row"))) };
  });
  return {
    node: [[0, 1].map((n) => rect("board-mask", 20 + n * 390, 130, 370, 420, 12)), [names.should, names.is].map((one, n) => said(one, 206 + n * 390, 104, "middle", "tile-head")), scenes.map((one) => one.node)],
    update: (_, { mistake }) => scenes.forEach((one) => see(one.node, one.key === mistake)),
  };
}

// ---- 7: the maker's drawing, and a leg between its smallest and its largest ----

function drawnBy(names) {
  const MM = 104;
  const [X, Y] = [410, 460];
  const sheet = leaf({ x: 90, y: 24, wide: 620, name: "SOT23 PACKAGE OUTLINE", number: "PO-00001", columns: [[0, "start"], [200, "end"], [330, "end"], [380, "start"]], lines: [{ head: ["mm", "MIN", "MAX", ""] }, ...["b", "E"].map((key) => ({ key, cells: [key, ...[LEG[key][0], LEG[key].at(-1)].map((one) => one.toFixed(2)), names.sizesOf[key]] }))] });
  const pads = alone("Q1");
  const part = svg("g");
  const lines = { b: line("size-line"), E: line("size-line"), pad: line("size-line pale") };
  const words = { b: said("", 0, 0, "end", "goal-word"), E: said("", 0, 0, "middle", "goal-word") };
  let seen = 0;
  return {
    node: [sheet.node, rect("board-mask", 160, 290, 500, 340, 10), svg("g", { transform: `translate(${X} ${Y})` }, printed(pads, MM, { numbers: false }), svg("g", { transform: `scale(${MM})`, class: "seen-through" }, part)), Object.values(lines), Object.values(words)],
    update(_, { leg }, passed) {
      seen = follow(seen, leg / 10, passed * 6);
      const { b, E, L } = legAt(seen);
      part.replaceChildren(sot23({ b, E, L }));
      const [half, tip, down] = [(b / 2) * MM, (E / 2) * MM, 0.95 * MM];
      lines.b.setAttribute("d", `M${X - tip - 8} ${Y - down - half}H126M${X - tip - 8} ${Y - down + half}H126M136 ${Y - down - half}V${Y - down + half}`);
      lines.E.setAttribute("d", `M${X - tip} ${Y + down + half + 6}V660M${X + tip} ${Y + half + 6}V660M${X - tip} 650H${X + tip}`);
      put(words.b, 114, Y - down + 10, `b ${b.toFixed(2)}`, "end");
      put(words.E, X, 682, `E ${E.toFixed(2)}`);
      sheet.light("b", "E");
    },
  };
}

// ---- Practice 3: the symbol of a TL431, and a TL432 on the board ----

function twins(names) {
  let state;
  const MM = 66;
  const pads = alone("Q1");
  const chipSign = svg("g", {}, rect("sign-box", 60, 130, 190, 230, 6), said("TL431", 155, 104, "middle", "tile-head"), Object.entries(TWINS.TL431).map(([n, name], i) => [line("sign-line", `M250 ${180 + i * 65}h46`), said(name, 236, 190 + i * 65, "end", "pin-small"), said(n, 273, 170 + i * 65, "middle", "sign-word number")]));
  const legs = pads.map(({ n, middle: [x, y] }) => ({ n, name: said(TWINS.TL432[n], n === 3 ? 706 : 440, 245 + y * MM + (n === 1 ? -34 : 52), n === 3 ? "end" : "start", "on-mask") }));
  const chosen = pads.map((one) => {
    const lit = line("pad-lit", outline(one));
    return { n: one.n, lit, node: pressable(svg("g", { role: "button", "aria-label": String(one.n) }, lit, svg("g", { transform: `translate(${one.middle.join(" ")}) scale(${1 / MM})` }, said(one.n, 0, 10, "middle", "pad-number")), line("hit", outline({ ...one, r: one.r + 0.2 }))), () => state.press({ leg: one.n })) };
  });
  return {
    node: [chipSign, rect("board-mask", 400, 60, 370, 380, 12), said("TL432", 585, 44, "middle", "tile-head"), svg("g", { transform: `translate(585 245) scale(${MM})` }, pads.map((one) => line("copper-pad", outline(one))), chosen.map((one) => one.node)), legs.map((one) => one.name), said(names.twinSymbol, 155, 408, "middle", "panel-small"), said(names.twinPart, 585, 480, "middle", "panel-small")],
    update(_, now) {
      state = now;
      for (const { n, lit } of chosen) see(lit, now.legs.has(n));
    },
  };
}

export const PRINT_SCENES = { "learn-1": faces, "learn-5": tied, "learn-6": misplaced, "learn-7": drawnBy, "practice-2": twins };
