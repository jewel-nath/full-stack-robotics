// The screens on which a schematic stands above its board, and those that are only signs: how one reads them, what is joined, and three small circuits of Practice.

import { board } from "../drawing/board.js";
import { outline } from "../drawing/copper.js";
import { Finger, pressable, say, svg, text } from "../drawing/draw.js";
import { MOTOR_SCHEMATIC, SIZE } from "../drawing/motor-schematic.js";
import { DESIGN, PARTS, bodyOf } from "../drawing/motor-switch.js";
import { SIGNS, schematic } from "../drawing/schematic.js";
import { BARE, COUNT, CROSS, FAULTS, FAULTY, LIGHT, LIGHT_BOARD, PADS, TOO_NEAR, padsAfter, thinLines } from "./track.js";

export const said = (words = "", x = 0, y = 0, anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
export const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
export const line = (kind, d = "") => svg("path", { class: kind, d });
export const see = (one, on) => (one.style.display = on ? "" : "none");
export const shown = (net) => net.replace("-", "−");
const VALUES = Object.fromEntries(MOTOR_SCHEMATIC.parts.map((one) => [one.name, one.value ?? ""]));
const [MM, LEFT, TOP, PANEL] = [10, 14, SIZE[1] + 20, 442]; // units for a mm of the board, where it lies, and x of what stands beside it

/** Thin lines over a board, in mm. */
export const thin = (lines) => svg("g", { class: "thin-lines" }, lines.map(({ line: [[a, b], [c, d]] }) => line("thin-line", `M${a} ${b}L${c} ${d}`)));

/** The motor switch from above, with a frame and yellow pads for the part that is meant. */
function twin(design, mm, press) {
  const own = board(design, { mm, parts: true, press: (net) => press({ net }) });
  const spots = PARTS.map((part) => {
    const [x, y, wide, high] = bodyOf(part);
    const pads = PADS.filter((one) => one.part === part.name);
    return {
      name: part.name,
      hit: pressable(svg("g", { role: "button", "aria-label": part.name }, rect("hit", x, y, wide, high)), () => press({ part: part.name })),
      lit: svg("g", { class: "part-spot" }, rect("part-frame", x - 0.3, y - 0.3, wide + 0.6, high + 0.6, 0.4), pads.map((one) => line("pad-lit", outline(one)))),
    };
  });
  const lines = svg("g");
  return {
    node: svg("g", {}, own.node, svg("g", { transform: `scale(${mm})` }, lines, spots.map((one) => one.lit), spots.map((one) => one.hit))),
    show({ net = null, part = null, open = [] }) {
      own.show({ net });
      for (const one of spots) see(one.lit, one.name === part);
      lines.replaceChildren(thin(open));
    },
  };
}

/** The schematic above, its board below, and beside the board what is meant. `of(state)` says what is lit, and `tells` up to four rows for the side. */
function both(names, { design = DESIGN, pulls = false, of, tells }) {
  let state;
  const press = (what) => state.press(what);
  const [signs, below] = [schematic(MOTOR_SCHEMATIC, { press, wire: pulls }), twin(design, MM, press)];
  const rows = Array.from({ length: 5 }, (_, n) => said("", PANEL, TOP + 54 + (n ? 14 + n * 40 : 0), "start", n ? "panel-row" : "panel-head"));
  let last;
  return {
    node: [signs.node, svg("g", { transform: `translate(${LEFT} ${TOP})` }, below.node), rows],
    update(_, now) {
      state = now;
      const own = of(now);
      const mark = JSON.stringify([own, [...(own.off ?? [])]]);
      if (mark === last) return;
      last = mark;
      signs.show(own);
      below.show(own);
      const words = tells(own, names);
      rows.forEach((one, n) => say(one, words[n] ?? ""));
    },
  };
}
/** What is said beside the board of a part or a net. */
const tell = ({ part, net }, names) => {
  if (part) return [part, ...(VALUES[part] ? [VALUES[part]] : []), names.kinds[part]];
  return [shown(net), PARTS.filter(({ nets }) => Object.values(nets).includes(net)).map((one) => one.name).join(" ")];
};

// ---- Learn ----

const pair = (names) => both(names, { of: ({ part, net }) => ({ part, net }), tells: tell });

/** 4: the board before a trace is drawn, with its thin lines. Each wire of the schematic can be pulled off. */
const pulling = (names) => both(names, {
  design: BARE, pulls: true,
  of: ({ off }) => ({ off, net: "GATE", numbers: ["R1", "R2", "Q1"], open: thinLines(padsAfter(MOTOR_SCHEMATIC, off)) }),
  tells: ({ open }) => [String(open.length), names.thinLines],
});

/** 9: a fault in the schematic or on the board, and which of the two checks sees it. */
function checking(names) {
  const at = { x: PANEL - 4, y: TOP + 6, step: 58 };
  const keys = Object.keys(FAULTS);
  const cells = keys.map((key, n) => ({ key, lit: rect("fault-lit", at.x - 8, at.y + 46 + n * at.step, 362, 50, 8), name: said(names.faults[key], at.x, at.y + 80 + n * at.step, "start", "panel-row"), marks: ["erc", "drc"].map((_, m) => said("", at.x + 252 + m * 76, at.y + 80 + n * at.step, "middle", "panel-mark")) }));
  const ring = svg("circle", { class: "fault-ring" });
  const boards = [DESIGN, FAULTY].map((design) => board(design, { mm: MM, parts: true }).node);
  const wrong = { ...MOTOR_SCHEMATIC, parts: MOTOR_SCHEMATIC.parts.map((one) => (one.name === "R3" ? { ...one, value: "10 Ω" } : one)) };
  const signs = [MOTOR_SCHEMATIC, wrong].map((sheet) => schematic(sheet));
  const RINGS = { loose: [430, 272, 24], near: [LEFT + 20 * MM, TOP + TOO_NEAR.middle[1] * MM, 26], value: [672, 104, 46], pins: [510, 240, 60] };
  return {
    node: [signs.map((one) => one.node), svg("g", { transform: `translate(${LEFT} ${TOP})` }, boards), cells.map(({ lit, name, marks }) => [lit, name, marks]), ["ERC", "DRC"].map((one, n) => said(one, at.x + 252 + n * 76, at.y + 30, "middle", "panel-row")), ring],
    update(_, { fault, tried }) {
      signs.forEach((one, n) => {
        one.show({ off: new Set(fault === "loose" ? [PULL] : []), numbers: fault === "pins" ? ["Q1"] : [] });
        see(one.node, (fault === "value") === Boolean(n));
      });
      boards.forEach((one, n) => see(one, (fault === "near") === Boolean(n)));
      for (const { key, lit, marks } of cells) {
        see(lit, key === fault);
        const known = tried || FAULTS[key].erc || FAULTS[key].drc;
        marks.forEach((one, n) => say(one, known ? (Object.values(FAULTS[key])[n] ? "✓" : "–") : "?"));
      }
      const [cx, cy, r] = RINGS[fault];
      for (const [name, value] of Object.entries({ cx, cy, r })) ring.setAttribute(name, value);
    },
  };
}
/** The number of the wire that joins R2 to the gate. */
export const PULL = MOTOR_SCHEMATIC.wires.findIndex(([from, to]) => from.join() === "430,260" && to.join() === "430,280");

/** 2: how one reads it. Plus lies above, ground below, and a ring goes along the signal and then along the motor's current. */
const WAYS = { signal: "M80 260H470", motor: "M300 50H724V160H764V200H510V310" };
function reading(names) {
  let state;
  const signs = schematic(MOTOR_SCHEMATIC, { press: (what) => state.press(what) });
  const finger = new Finger();
  const legend = ["R", "C", "D", "LED", "Q", "J", "BT", "S", "up", "ground"].map((kind, n) => {
    const [x, y] = [86 + (n % 5) * 157, 452 + Math.floor(n / 5) * 150];
    const own = kind in SIGNS ? { parts: [{ name: "", kind, at: [0, 0] }] } : { parts: [], labels: [{ name: kind === "up" ? "V+" : "GND", kind, at: [0, kind === "up" ? 24 : -20] }] };
    const sign = schematic(own);
    sign.show({});
    return svg("g", { transform: `translate(${x} ${y})` }, sign.node, said(names.signs[kind], 0, 72, "middle", "legend-word"));
  });
  return {
    node: [signs.node, line("legend-line", "M20 392H780"), legend, finger.node],
    update(_, now, passed) {
      state = now;
      signs.show({ net: now.read === "flow" ? null : now.net, part: now.part });
      finger.along(now.read === "flow" ? WAYS[now.way] : null);
      const before = finger.gone;
      finger.move(passed * 260, 150);
      if (finger.gone < before) now.way = now.way === "signal" ? "motor" : "signal";
    },
  };
}

/** 3: two wires that cross, and two ends that get one name. After the answer the dot comes and goes. */
function crossing(names) {
  const at = [250, 200];
  const cross = { parts: [], wires: [[[90, 200], [410, 200]], [[250, 70], [250, 330]]], labels: [["A", [90, 200], [-22, 9]], ["B", [410, 200], [22, 9]], ["C", [250, 70], [0, -14]], ["D", [250, 330], [0, 34]]].map(([name, place, say]) => ({ name, at: place, kind: "net", say })) };
  const ends = [[[90, 520], [250, 520]], [[560, 520], [710, 520]]];
  const [halos, wires] = [[...cross.wires, ...ends].map((one) => line("sign-halo", `M${one.map((place) => place.join(" ")).join("L")}`)), [...cross.wires, ...ends].map((one) => line("sign-line", `M${one.map((place) => place.join(" ")).join("L")}`))];
  const dot = svg("circle", { class: "sign-joint", cx: at[0], cy: at[1], r: 11 });
  const flags = [["SIGNAL", 250, false], ["SIGNAL", 560, true], ["LIGHT", 560, true]].map(([name, x, left]) => schematic({ parts: [], labels: [{ name, kind: "flag", left, at: [x, 520] }] }).node);
  const [count, tells] = [said("", 480, 180, "start", "panel-head"), said("", 480, 224, "start", "panel-row")];
  const below = said("", 400, 640, "middle", "panel-row");
  return {
    node: [halos, wires, dot, cross.labels.map(({ name, at: [x, y], say: [dx, dy] }) => said(name, x + dx, y + dy, "middle", "sign-word net large")), flags, ["E", "F"].map((one, n) => said(one, n ? 738 : 62, 529, "middle", "sign-word net large")), count, tells, below, line("legend-line", "M20 420H780")],
    update(time, { tried, named }) {
      const joined = tried && time > 2.4;
      see(dot, joined);
      halos.forEach((one, n) => one.classList.toggle("lit", n === 0 ? tried : n === 1 ? joined : named || n === 2));
      say(count, tried ? (joined ? names.oneNet : names.twoNets) : "");
      say(tells, tried ? (joined ? names.dotted : names.crossed) : "");
      see(flags[1], named);
      see(flags[2], !named);
      say(below, named ? names.sameName : names.otherName);
    },
    long: 5,
  };
}

// ---- Practice ----

/** 1: a small schematic and its board. The learner presses the pads that belong to LIGHT. */
function choosing(names) {
  let state;
  const mm = 19;
  const own = board(LIGHT_BOARD, { mm });
  const pads = LIGHT_BOARD.shapes.map((one) => {
    const key = `${one.part}.${one.n}`;
    const [x, y] = one.middle;
    const lit = line("pad-lit", outline(one));
    return { key, lit, node: pressable(svg("g", { class: "choose-pad", role: "button", "aria-label": key }, lit, svg("g", { transform: `translate(${x} ${y}) scale(${1 / mm})` }, said(one.n, 0, 10, "middle", "pad-number")), line("hit", outline({ ...one, r: one.r + 0.3 }))), () => state.press({ pad: key })) };
  });
  const at = { J1: [4.5, 2.2], R1: [13, 7.6], R2: [13, 9.9], C1: [27.4, 9], J2: [35.5, 2.2] };
  const signs = schematic(LIGHT);
  signs.show({ numbers: LIGHT.parts.map((one) => one.name) });
  return {
    node: [signs.node, svg("g", { transform: "translate(20 332)" }, own.node, svg("g", { transform: `scale(${mm})` }, pads.map((one) => one.node)), Object.entries(at).map(([name, [x, y]]) => said(name, x * mm, y * mm + 8, "middle", "on-mask")))],
    update(_, now) {
      state = now;
      for (const { key, lit } of pads) see(lit, now.pressed.has(key));
    },
  };
}

const plain = (sheet, down, more = {}) => () => {
  const own = schematic(sheet);
  return { node: svg("g", { transform: `translate(0 ${down})` }, own.node), update: (_, state) => own.show(more(state)) };
};

export const SIGN_SCENES = {
  "learn-0": pair, "learn-2": reading, "learn-3": crossing, "learn-4": pulling, "learn-9": checking,
  "practice-0": choosing, "practice-1": plain(CROSS, 40, ({ told }) => ({ net: told ? "OUT" : null, numbers: [] })), "practice-3": plain(COUNT, 70, () => ({ numbers: [] })),
};
