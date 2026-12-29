// The same as water: a large tank far away, a long pipe with a heavy wheel, and a tap that opens only for short gulps. A cup beside the tap gives the gulp, and the pipe fills it again.
// And two capacitors as glasses: how far each sinks, and how its neck holds it up.

import { Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { AWAKE, CANS, GULP, GULPS, INSIDE, NEEDS, SUPPLY, atChip, late, show, sinks } from "./decouple.js";
import { drawn } from "./lines.js";

const pipe = (name, d) => svg("path", { class: name, d });
const word = (x, y, words, more = {}) => text(x, y, words, { class: "tank-note", ...more });

// ---- the cup beside the tap ----

const [FOOT, PIPE, TOP] = [560, 532, 200]; // y of the floor, of the pipe, and of the water in the full tank
const [WHEEL, CUP, TUBE, TAP, END] = [330, [474, 560], 612, 676, 736]; // x along the pipe
const SIP = { every: 2.4, first: 0.7, lasts: 0.45 }; // s: how often the tap opens, and for how long
const EMPTY = 0.42; // of the full height: so far the tube sinks without a cup. How far is not worked out here, only that it sinks

function cup(names) {
  const tank = svg("g", {}, svg("rect", { class: "tank-wall", x: 28, y: TOP - 34, width: 164, height: FOOT - TOP + 46, rx: 8 }), svg("rect", { class: "tank-air", x: 40, y: TOP - 34, width: 140, height: 36 }), svg("rect", { x: 40, y: TOP, width: 140, height: FOOT - TOP, fill: tint(1) }), word(110, TOP - 54, names.well));
  const way = `M184 ${PIPE}H${END}V650`;
  const waters = [pipe("pipe-water", `M184 ${PIPE}H${WHEEL}`), pipe("pipe-water", `M${WHEEL} ${PIPE}H${TAP}`), pipe("pipe-water", `M${TAP} ${PIPE}H${END}V650`)];
  const blades = svg("g", {}, svg("circle", { class: "heavy-wheel", r: 74 }), svg("path", { class: "wheel-blades", d: Array.from({ length: 6 }, (_, n) => `M0 0L${[Math.cos, Math.sin].map((one) => (one((n * Math.PI) / 3) * 66).toFixed(1)).join(" ")}`).join("") }), svg("circle", { class: "wheel-pin", r: 8 }));
  const [inCup, inTube] = [svg("rect", { x: CUP[0], width: CUP[1] - CUP[0] }), svg("rect", { x: TUBE - 13, width: 26 })];
  const glass = svg("g", {}, inCup, pipe("glass-pipe", `M${CUP[0]} ${TOP - 40}V${PIPE - 15}M${CUP[1]} ${TOP - 40}V${PIPE - 15}`), word((CUP[0] + CUP[1]) / 2, TOP - 58, names.cup));
  const tube = svg("g", {}, inTube, pipe("glass-pipe", `M${TUBE - 15} ${TOP - 100}V${PIPE - 16}M${TUBE + 15} ${TOP - 100}V${PIPE - 16}`));
  const gate = svg("rect", { class: "tap-shut", x: TAP - 6, y: PIPE - 19, width: 12, height: 38, rx: 3 });
  const flow = new Flow();
  const now = { level: 1, angle: 0, cup: 1 };
  return {
    node: svg("g", {}, tank, pipe("pipe-wall", `M188 ${PIPE}${way.slice(way.indexOf("H"))}`), svg("circle", { class: "wheel-house", cx: WHEEL, cy: PIPE, r: 84 }), waters, svg("g", { transform: `translate(${WHEEL} ${PIPE})` }, blades), pipe("level-with", `M196 ${TOP}H${TUBE + 16}`), tube, glass, gate, flow.node,
      word(WHEEL, PIPE - 100, names.wheel), word(TAP + 44, PIPE - 40, names.tap), word(TUBE + 26, TOP + 8, names.full, { "text-anchor": "start" })),
    long: 0,
    update(_, { has }, seconds) {
      now.time = ((now.time ?? 0) + seconds) % SIP.every;
      const open = now.time > SIP.first && now.time < SIP.first + SIP.lasts;
      const after = now.time >= SIP.first + SIP.lasts && now.time < SIP.first + SIP.lasts + 0.3;
      const goal = has ? (open ? 0.965 : 1) : open ? EMPTY : after ? 1.2 : 1; // the wheel is slow to start, and pushes on when the tap is shut
      now.level = follow(now.level, goal, seconds * (has ? 4 : 13));
      const speed = has ? (now.level < 0.995 ? 0.25 : 0) : open ? 0.5 : 0;
      now.angle += speed * seconds * 150;
      const y = PIPE - now.level * (PIPE - TOP);
      for (const [one, foot] of [[inTube, PIPE], [inCup, FOOT - 14]]) {
        one.setAttribute("y", y);
        one.setAttribute("height", Math.max(0, foot - y));
        one.style.fill = tint(now.level);
      }
      glass.style.display = has ? "" : "none";
      gate.style.opacity = open ? 0 : 1;
      [1, now.level, 0].forEach((part, n) => (waters[n].style.stroke = tint(part)));
      blades.setAttribute("transform", `rotate(${now.angle.toFixed(1)})`);
      flow.along(has ? `M${(CUP[0] + CUP[1]) / 2} ${PIPE - 60}V${PIPE}H${END}V650` : way);
      flow.hole = open ? null : [(has ? 60 + TAP - (CUP[0] + CUP[1]) / 2 : TAP - 184) - 8, flow.long];
      flow.move(open ? 330 * seconds : 0);
    },
  };
}

// ---- how far a small one and a large one sink ----

const BASE = 600; // y of the floor of the glass
const VOLT = 78; // units for a V
const LEFT = 60; // x of the glass
const WIDTHS = { small: 46, large: 330 }; // units. In truth the large one is 100 times as wide, and the picture says so
const NAMES = { small: "0.1 µF", large: "10 µF" };
const DRINKS = { from: 0.7, until: 1.9, back: 2.9 }; // s: the gulp, and when the supply has caught up
const inV = (value) => (value > SUPPLY ? null : value < 0.1 ? `${show(value * 1000)} mV` : `${show(value)} V`);

function sinking(names) {
  const [water, wall, says] = [svg("rect", { y: BASE }), svg("path", { class: "glass-pipe" }), text(0, 0, "", { class: "tank-says" })];
  const [tag, broader] = [word(0, BASE + 42, ""), word(LEFT + 165, BASE + 78, names.broader)];
  const [spout, flow] = [svg("path", { class: "pipe-water" }), new Flow()];
  const wallOf = pipe("pipe-wall", "");
  const chip = svg("g", {}, svg("rect", { class: "chip-body", x: 600, y: 480, width: 150, height: 130, rx: 14 }), text(675, 554, names.chip, { class: "box-word" }));
  const marks = [0, 1, 2, 3].map((n) => word(LEFT - 14, BASE - n * VOLT + 9, n, { "text-anchor": "end" }));
  const tried = table({ x: 330, y: 58, wide: 420, columns: [[0, "start"], [290, "end"], [420, "end"]], line: 50, most: 2, head: [names.sinksBy, NAMES.small, NAMES.large] });
  const now = { wide: WIDTHS.small, seen: new Set() };
  const cell = (kind, can) => (now.seen.has(kind + can) ? inV(sinks(GULPS[kind].amps, GULPS[kind].seconds, CANS[can])) ?? names.empty : "?");
  return {
    node: svg("g", {}, wallOf, spout, water, wall, marks, says, tag, broader, chip, flow.node, tried.node),
    long: 3.4,
    update(time, { sip, can }, seconds) {
      const drop = Math.min(SUPPLY, sinks(GULPS[sip].amps, GULPS[sip].seconds, CANS[can]));
      now.wide = follow(now.wide, WIDTHS[can], seconds * 9);
      const share = time < DRINKS.from ? 0 : time < DRINKS.until ? (time - DRINKS.from) / (DRINKS.until - DRINKS.from) : Math.max(0, 1 - (time - DRINKS.until) / (DRINKS.back - DRINKS.until));
      const level = SUPPLY - drop * share;
      if (time > DRINKS.until - 0.2) now.seen.add(sip + can);
      for (const [name, value] of Object.entries({ x: LEFT, y: BASE - level * VOLT, width: now.wide, height: level * VOLT })) water.setAttribute(name, value);
      water.style.fill = tint(level / SUPPLY);
      const [right, rim] = [LEFT + now.wide, BASE - SUPPLY * VOLT - 46];
      wall.setAttribute("d", `M${LEFT} ${rim}V${BASE}H${right}V${rim}`);
      const way = `M${right - 4} ${BASE - 26}H604`;
      wallOf.setAttribute("d", way);
      spout.setAttribute("d", way);
      spout.style.stroke = tint(level / SUPPLY);
      flow.along(`M${LEFT + 20} ${BASE - 26}H604`);
      flow.move(time > DRINKS.from && time < DRINKS.until ? 260 * seconds : 0);
      says.setAttribute("x", LEFT + 4);
      says.setAttribute("y", rim - 18);
      says.setAttribute("text-anchor", "start");
      say(says, `${level.toFixed(drop < 0.001 ? 4 : drop < 0.02 ? 3 : 2)} V`);
      tag.setAttribute("x", LEFT + WIDTHS[can] / 2);
      say(tag, NAMES[can]);
      broader.style.display = can === "large" ? "" : "none";
      tried.show([[names.gulpFast, cell("fast", "small"), cell("fast", "large")], [names.gulpSlow, cell("slow", "small"), cell("slow", "large")]], sip === "fast" ? 0 : 1);
    },
  };
}

// ---- how quickly each of them gives ----

const LASTS = 5; // s of the picture
const SPAN = 6e-8; // s that it shows
const [MOUTH, FLOOR] = [70, 268]; // y of the full water, and of both floors
const BOTTLE = [60, 330]; // x of the large one
const GLASS = [500, 560]; // x of the cup

function necks(names) {
  const paper = drawn({ place: { left: 130, right: 740, top: 420, foot: 590 }, across: { from: 0, to: 60, marks: [0, 20, 40, 60], name: names.nano }, up: { from: 2.9, to: 3.6, marks: [3, SUPPLY, 3.6], name: names.atChip }, full: SUPPLY, least: { value: AWAKE, words: names.least, above: true } });
  const at = (n) => (n * SPAN) / 400;
  const curve = (which) => Array.from({ length: 401 }, (_, n) => [at(n) * 1e9, atChip(at(n), INSIDE[which].henry, INSIDE[which].ohms)]);
  const curves = { large: curve("large"), both: curve("small") };
  const bottle = svg("g", {}, svg("path", { class: "vessel", d: `M${BOTTLE[0]} ${MOUTH - 26}V${FLOOR}H${BOTTLE[1]}V${MOUTH - 26}` }), svg("rect", { x: BOTTLE[0] + 3, y: MOUTH, width: BOTTLE[1] - BOTTLE[0] - 6, height: FLOOR - MOUTH - 2, fill: tint(1) }));
  const thin = [pipe("pipe-wall thin", "M334 246H640"), pipe("pipe-water thin", "M326 246H640")];
  thin[1].style.stroke = tint(1);
  const wheel = svg("g", {}, svg("circle", { class: "heavy-wheel", r: 27 }), svg("path", { class: "wheel-blades small", d: "M-22 0H22M0 -22V22" }), svg("circle", { class: "wheel-pin", r: 5 }));
  const small = svg("g", {}, svg("rect", { x: GLASS[0] + 3, y: MOUTH, width: GLASS[1] - GLASS[0] - 6, height: 172, fill: tint(1) }), svg("path", { class: "vessel", d: `M${GLASS[0]} ${MOUTH - 26}V233M${GLASS[1]} ${MOUTH - 26}V233` }), word(530, MOUTH - 40, "0.1 µF"));
  const chip = svg("g", {}, svg("rect", { class: "chip-body", x: 634, y: 180, width: 130, height: 118, rx: 14 }), text(699, 248, names.chip, { class: "box-word" }));
  const flows = [new Flow(), new Flow()];
  let angle = 0;
  return {
    node: svg("g", {}, thin, bottle, small, svg("g", { transform: "translate(420 246)" }, wheel), chip, flows.map((one) => one.node), word(195, MOUTH - 40, "10 µF"), word(420, 322, names.neck), paper.node),
    long: LASTS,
    update(time, { who }, seconds) {
      const now = (time / LASTS) * SPAN;
      const beat = (now - GULP.first) / GULP.edge; // edges since the gulp began
      const drinks = beat > 0 && beat < 3;
      const { henry, ohms } = INSIDE[who === "both" ? "small" : "large"];
      small.style.display = who === "both" ? "" : "none";
      paper.draw(curves[who]);
      paper.at(now * 1e9, atChip(now, henry, ohms));
      paper.tell(who === "large" ? [{ value: SUPPLY - late(INSIDE.large), words: "3.05" }] : []);
      flows[0].along(who === "large" ? "M330 246H640" : null);
      flows[1].along(who === "both" ? "M530 120V246H640" : null);
      for (const one of flows) one.move(drinks ? 150 * seconds : 0);
      angle += drinks && who === "large" ? 120 * seconds : 0;
      wheel.setAttribute("transform", `rotate(${angle})`);
    },
  };
}

export const WATER = {
  "learn-4": cup,
  "learn-6": sinking,
  "learn-7": necks,
};

// ---- Practice: the volts while a capacitor of the learner's own size gives a slow gulp ----

const WAKES = { long: 5, until: 10 }; // s of the picture, and µs that it shows

export function supplies(names) {
  const paper = drawn({ place: { left: 130, right: 740, top: 230, foot: 560 }, across: { from: 0, to: WAKES.until, marks: [0, 5, 10], name: names.micro }, up: { from: 2.9, to: 3.4, marks: [2.9, 3.1, 3.2, SUPPLY], name: names.atChip }, full: SUPPLY, least: { value: SUPPLY - NEEDS.drop, words: "" } });
  const [says, hidden] = [text(435, 72, names.takes, { class: "board-word" }), text(435, 330, "?", { class: "hidden-word" })];
  const size = text(435, 128, "", { class: "tank-says" });
  const ends = NEEDS.seconds * 1e6 + 1;
  const volts = (time, micro) => {
    const deep = sinks(NEEDS.amps, NEEDS.seconds, micro * 1e-6);
    return SUPPLY - deep * (time < 1 ? 0 : time < ends ? (time - 1) / (ends - 1) : Math.max(0, 1 - (time - ends) / 3));
  };
  return {
    node: svg("g", {}, says, size, paper.node, hidden),
    long: WAKES.long,
    update(time, { size: micro }) {
      const known = micro > 0;
      const at = (time / WAKES.long) * WAKES.until;
      hidden.style.display = known ? "none" : "";
      say(size, known ? `${show(micro, 1)} µF` : "? µF");
      paper.draw(known ? Array.from({ length: 101 }, (_, n) => [n / 10, Math.max(2.9, volts(n / 10, micro))]) : []);
      paper.at(at, known ? Math.max(2.9, volts(at, micro)) : SUPPLY);
    },
  };
}
