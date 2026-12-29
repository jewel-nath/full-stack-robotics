// The pictures without the scope's knobs: a brain that restarts, what the ground clip may join, high and low, and which tool shows which fault.

import { Flow, say, svg, text, tint } from "../drawing/draw.js";
import { chip } from "../drawing/chip.js";
import { ladder } from "../drawing/ladder.js";
import { lane } from "../drawing/lanes.js";
import { THREE, graph, papers, span } from "../drawing/papers.js";
import { meter } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { BIT, BRAIN, EIGHT, EVERY, FIRST, FLAT, MOTOR, bits, brain, dips, mean, poor } from "./signals.js";

const path = (name, d = "") => svg("path", { class: name, d });
const see = (node, on) => (node.style.display = on ? "" : "none");
const volts = (value) => value.toFixed(value < 3 || value % 1 ? 2 : 1);

// ---- 1: a brain that restarts, and a meter that sees nothing ----

function restarts(names) {
  const [one, brainy] = [meter("VΩmA"), chip(names.brain)];
  one.dial("V");
  brainy.read("3.3 V", "low");
  const count = text(588, 520, "", { class: "beside-word" });
  const [high, low] = [svg("path", { class: "desk-wire", d: "M330 262H466" }), svg("path", { class: "desk-wire", d: "M330 406H466" })];
  high.style.stroke = tint(1);
  low.style.stroke = tint(0);
  const body = svg("g", { transform: "translate(502 190) scale(1.3)" }, brainy.node);
  return {
    long: 4 * EVERY,
    node: [high, low, svg("g", { transform: "translate(30 120) scale(1.28)" }, one.node), path("desk-lead", "M150 494C150 650 392 640 330 406"), path("desk-lead tip-red", "M219 494C219 610 342 560 330 262"), body, [262, 406].map((cy) => svg("circle", { class: "desk-end", cx: 330, cy, r: 9 })), count],
    update(time) {
      const [gone, since] = [Math.max(0, Math.floor((time - FIRST) / EVERY) + 1), (time - FIRST) % EVERY];
      one.show("3.30", "V");
      body.style.opacity = gone && since < 0.7 ? 0.3 : 1; // it is out for a moment
      say(count, names.restarts.replace("{n}", gone));
    },
  };
}

// ---- 8: what the clip joins ----

const SHORT = "M120 190V150H214C300 60 400 330 520 262V236H716V612H664V520H482C400 520 400 512 300 512H120V470V190"; // from + through clip, scope, earth and laptop to −

function clipped(names) {
  const battery = ladder({ x: 120, foot: 470, step: 70, count: 4, each: 1.5 });
  battery.show(4);
  const wire = (d, part) => Object.assign(path("desk-wire", d), { style: `stroke:${tint(part)}` });
  const [clipLead, tipLead, second] = [path("clip-lead"), path("desk-lead tip"), path("desk-lead tip")];
  const [earth, usb, plug] = [path("joined", "M430 612H760"), path("joined", "M300 512C400 512 400 520 482 520M634 520H664V612"), path("joined", "M716 236V612")];
  const [flow, hot] = [new Flow(), path("short-way", SHORT)];
  flow.along(SHORT);
  const line = path("mini-line");
  const says = text(576, 306, "", { class: "beside-word" });
  const label = (x, y, words) => text(x, y, words, { class: "scene-word" });
  return {
    node: [wire("M120 190V150H300V214", 1), wire("M300 402V512H120V470", 0), earth, usb, plug, battery.node, svg("rect", { class: "thing-box", x: 226, y: 214, width: 148, height: 188, rx: 14 }), svg("g", { class: "on-thing" }, label(300, 316, names.robot)),
      svg("rect", { class: "scope-body", x: 466, y: 60, width: 286, height: 176, rx: 16 }), svg("rect", { class: "scope-screen", x: 484, y: 78, width: 200, height: 140 }), path("scope-squares", "M524 78v140M564 78v140M604 78v140M644 78v140M484 113h200M484 148h200M484 183h200"), line,
      svg("rect", { class: "laptop-lid", x: 500, y: 420, width: 116, height: 92, rx: 8 }), svg("rect", { class: "laptop-face", x: 510, y: 430, width: 96, height: 70 }), svg("rect", { class: "laptop-lid", x: 482, y: 512, width: 152, height: 16, rx: 6 }),
      label(558, 400, names.laptop), label(609, 42, names.scope), label(596, 656, names.earth), label(398, 496, "USB"), hot, tipLead, second, clipLead, flow.node, says],
    update(_, { clip }, passed) {
      const bad = clip === "plus";
      see(clipLead, clip !== "none");
      see(tipLead, clip === "ground" || clip === "two");
      see(second, clip === "two");
      clipLead.setAttribute("d", bad ? "M214 150C300 60 400 330 520 262V236" : "M300 458C430 470 420 330 520 236");
      clipLead.style.stroke = bad ? "var(--danger)" : tint(0);
      tipLead.setAttribute("d", "M250 150C330 60 440 290 548 236");
      second.setAttribute("d", "M150 330C214 330 190 192 260 186C400 176 480 310 572 236");
      for (const one of [earth, usb, plug]) one.style.stroke = clip === "ground" || clip === "two" ? tint(0) : "";
      see(hot, bad);
      see(flow.node, bad);
      if (bad) flow.move(passed * 420);
      const height = { ground: 86, two: 148 }[clip];
      line.setAttribute("d", height ? `M484 ${height}H684` : "");
      line.style.stroke = tint(clip === "two" ? 0.5 : 1);
      say(says, { plus: names.short, ground: "6 V", two: "6 V − 3 V = 3 V" }[clip] ?? "");
    },
  };
}

// ---- 9: high and low ----

function highLow(names) {
  const [long, top] = [BIT.row.length * BIT.long, { left: 150, right: 750, top: 66, foot: 296 }];
  const paper = sheet({ ...top, across: { to: long, marks: [] }, up: { to: 4, marks: [0, 1, 2, 3, 4], name: names.volts, at: 30 } });
  const line = path("scope-line", paper.line(span(0, long * 0.9999, 1600).map((time) => [time, poor(time)])));
  line.style.stroke = tint(1);
  const [level, word] = [path("goal-line"), text(744, 0, "", { class: "goal-word", "text-anchor": "end" })];
  const one = lane({ left: 150, right: 750, foot: 520, high: 90, name: names.high });
  const both = [text(136, 446, names.high, { class: "lane-name", "text-anchor": "end" }), text(136, 528, names.low, { class: "lane-name", "text-anchor": "end" })];
  one.call("");
  const lanes = EIGHT.map((row, n) => {
    const own = lane({ left: 150, right: 750, foot: 412 + n * 37, high: 24, name: `D${n}` });
    own.show((time) => bits({ ...BIT, row })(time) > 1, 0, long * 0.9999);
    return own.node;
  });
  const [single, eight] = [svg("g", {}, one.node, both), svg("g", {}, lanes)];
  const title = text(30, 366, names.sees, { class: "sheet-name", "text-anchor": "start" });
  return {
    node: [paper.node, line, level, word, title, single, eight],
    update(_, { border, eight: all }) {
      level.setAttribute("d", `M150 ${paper.y(border)}H750`);
      word.setAttribute("y", paper.y(border) - 9);
      one.show((time) => poor(time) >= border, 0, long * 0.9999);
      see(single, !all);
      see(eight, all);
    },
  };
}

// ---- 10 and Practice 4: three tools, one fault ----

const [PANEL, WIDE] = [250, 510];
const ROWS = [66, 272, 478];
const often = (row) => bits({ ...BIT, row });
const steady = (value) => () => value;
const near = dips({ volts: BRAIN.volts, drop: 0.7, long: 0.001, back: BRAIN.back, first: 0.003 });
const talk = often(BIT.row);
/** What each tool sees of a fault: volts for the scope, the volts that are orange, and the wires of the analyzer. `best` is the row of the tool to take. */
const FAULTS = {
  flat: { at: steady(FLAT), full: 6, shown: FLAT, wires: [steady(FLAT)], best: 0 },
  restart: { at: near, full: BRAIN.volts, shown: mean(brain(0.1), 0), wires: [near], best: 1 },
  silent: { at: talk, full: BIT.volts, shown: mean(talk, 0, 0.008), wires: [talk, steady(BIT.volts)], names: ["asks", "answers"], best: 2 },
  wrong: { at: talk, full: BIT.volts, shown: mean(talk, 0, 0.008), wires: [EIGHT[0], EIGHT[1], EIGHT[4], EIGHT[7]].map(often), best: 2 },
};

function tools(names, own = null) {
  const labels = ROWS.map((y, n) => text(PANEL - 20, y + 102, names.tools[n], { class: "tool-name", "text-anchor": "end" }));
  const panels = ROWS.map((y) => svg("rect", { class: "tool-panel", x: PANEL, y, width: WIDE, height: 190, rx: 14 }));
  const number = text(PANEL + WIDE / 2, ROWS[0] + 122, "", { class: "tool-number" });
  const line = path("scope-line");
  const squares = path("scope-squares", [...Array.from({ length: 9 }, (_, n) => `M${PANEL + (n + 1) * 51} ${ROWS[1]}v190`), ...[48, 95, 142].map((y) => `M${PANEL} ${ROWS[1] + y}h${WIDE}`)].join(""));
  const zero = path("scope-zero", `M${PANEL} ${ROWS[1] + 170}h${WIDE}`);
  const lanes = [0, 1, 2, 3].map(() => svg("g"));
  let last = "";
  return {
    node: [panels, squares, zero, line, number, lanes, labels],
    update(_, state) {
      const which = own ? (state.picked === null ? null : own) : state.fault;
      if (which === last) return;
      last = which;
      const fault = FAULTS[which];
      panels.forEach((one, n) => one.classList.toggle("best", n === fault?.best));
      say(number, fault ? `${volts(fault.shown)} V` : "");
      lanes.forEach((one) => one.replaceChildren());
      line.setAttribute("d", "");
      if (!fault) return;
      const y = (value) => ROWS[1] + 170 - (150 * value) / fault.full;
      line.setAttribute("d", `M${span(0, 0.0079, 900).map((time) => `${(PANEL + (time / 0.0079) * WIDE).toFixed(1)} ${y(fault.at(time)).toFixed(1)}`).join("L")}`);
      line.style.stroke = tint(fault.shown / fault.full > 0.9 || fault.wires.length > 1 ? 1 : fault.shown / fault.full);
      const room = 190 / fault.wires.length;
      fault.wires.forEach((at, n) => {
        const high = Math.min(80, room * 0.56);
        const wire = lane({ left: PANEL + (fault.names ? 138 : 24), right: PANEL + WIDE - 20, foot: ROWS[2] + room * (n + 0.5) + high / 2, high, name: fault.names ? names[fault.names[n]] : "" });
        wire.show((time) => at(time) >= 2, 0, 0.0079);
        lanes[n].append(wire.node);
      });
    },
  };
}

// ---- Practice 3: two wires that are never ground ----

function twoWires(names) {
  const [a, b, c] = papers(THREE, { to: 8, marks: [0, 2, 4, 6, 8], name: names.milli }, [{ to: 7, marks: [0, 6], name: names.wireA }, { to: 7, marks: [0, 6], name: names.wireB }, { from: -7, to: 7, marks: [-6, 0, 6], show: (v) => String(v).replace("-", "−"), name: names.between }]);
  const turns = [[0, 1], [2, 0], [4, 1], [6, 0], [8, 0]];
  const draw = (paper, value) => graph(paper, turns.flatMap(([at, on], n) => (n ? [[at, value(turns[n - 1][1])], [at, value(n === 4 ? turns[3][1] : on)]] : [[at, value(on)]])), { kind: "drawn volts-line" });
  const lines = [draw(a, (on) => on * MOTOR.volts), draw(b, (on) => (1 - on) * MOTOR.volts), draw(c, (on) => (2 * on - 1) * MOTOR.volts)];
  const third = svg("g", {}, c.node, lines[2].node);
  return {
    long: 8, node: [a.node, b.node, lines[0].node, lines[1].node, third],
    update(_, { picked, told }) {
      for (const one of lines) one.to(8);
      see(third, picked !== null && told);
    },
  };
}

export const SCENES = { "learn-0": restarts, "learn-7": clipped, "learn-8": highLow, "learn-9": (names) => tools(names), "practice-2": twoWires, "practice-3": (names) => tools(names, "wrong") };
