// The pictures on paper: a voltage before and behind the filter, how much of each frequency gets through, and what a program reads. The sensor's voltage
// is grey, what comes out is ink, and what the arm truly does is dotted teal.

import { Flow, follow, put, svg, text, tint } from "../drawing/draw.js";
import { glass } from "../drawing/ladder.js";
import { table } from "../drawing/notes.js";
import { ONE, TWO, papers, span } from "../drawing/papers.js";
import { sheet } from "../drawing/sheet.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { ARM, ASKED, CHIP, HUM, LOADED, MIDDLE, MOTOR, NEAR, PAIR, SELDOM, TIDE, coded, cutoff, hertz, late, loaded, passes, percent, shareFor, show, signal, tauOf } from "./filter.js";

const [LEFT, RIGHT] = [130, 740];
const FULL = 3.3; // V, what the sensor lives on: orange
const SHAKING = [ARM, MOTOR];
const OURS = cutoff(tauOf(PAIR));
const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = (kind = "chart-dot", r = 10) => svg("circle", { class: kind, r });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const said = (words = "", anchor = "middle") => text(0, 0, words, { class: "beside-word on-paper", "text-anchor": anchor });
const second = (name) => ({ to: 1, marks: [0, 0.25, 0.5, 0.75, 1], name });
const around = (name) => ({ from: 0.6, to: 2.4, marks: [1, 1.5, 2], show: (v) => show(v), name });
/** A line on a paper through what `at` says between two moments. */
const drawn = (paper, at, { from = 0, long = 1, count = 900 } = {}) => paper.line(span(from, long, count).map((t) => [t, at(t)]));
const behind = (waves, cut) => (t) => MIDDLE + signal(t, waves, cut);

/** The way from the sensor to the brain, with the resistor in it and the capacitor down to 0 V. `set` takes the volts before and behind it, and what stands there. */
function way(names, { kilo, micro }, y = 80) {
  const [R, C, LOAD, CHIPS] = [232, 460, 556, 650];
  const [low, foot] = [y + 70, y + 132];
  const wire = (d) => line("wire", d);
  const [before, after, down, hung] = [wire(`M170 ${y}H${R}`), wire(`M${R + 128} ${y}H${CHIPS}M${C} ${y}V${low - 12}`), wire(`M${C} ${low + 12}V${foot}`), svg("g", {})];
  const plates = [low - 11, low + 11].map((at) => svg("rect", { class: "cap-plate", x: C - 48, y: at - 6, width: 96, height: 12, rx: 4 }));
  const inner = line("inner", `M${R + 4} ${y}${zigzag(120, 13)}`);
  const words = [text(R + 64, y - 42, `R = ${kilo} kΩ`), text(C - 62, low + 10, `C = ${micro} µF`, { "text-anchor": "end" })];
  const [comes, goes] = [0, 1].map(() => text(0, 0, "", { class: "sum-word on-stage" }));
  hung.append(line("wire", `M${LOAD} ${y}V${y + 24}M${LOAD} ${y + 108}V${foot}H${C}`), glass(LOAD - 22, y + 22, 44, 88), line("inner", `M${LOAD} ${y + 26}${zigzag(80, 10, { down: true })}`), text(LOAD + 34, y + 76, names.load, { "text-anchor": "start" }));
  hung.firstChild.style.stroke = tint(0);
  const box = (x, name) => svg("g", { transform: `translate(${x} ${y})` }, svg("rect", { class: "sensor-box", y: -34, width: 124, height: 68, rx: 12 }), text(62, 9, name, { class: "sensor-word" }));
  return {
    node: svg("g", { class: "filter-way" }, down, hung, before, after, box(50, names.sensor), box(CHIPS - 14, names.brain), glass(R, y - 26, 128, 52), inner, plates, svg("g", { transform: `translate(${C} ${foot})` }, groundSign()), words, comes, goes),
    set({ enters, leaves, tells = false, load = false }) {
      const [a, b] = [tint(enters / FULL), tint(leaves / FULL)];
      before.style.stroke = a;
      inner.style.stroke = a;
      after.style.stroke = b;
      plates[0].style.fill = b;
      plates[1].style.fill = tint(0);
      down.style.stroke = tint(0);
      hung.style.display = load ? "" : "none";
      put(comes, 112, y + 76, tells ? `${show(enters)} V` : "", "middle");
      put(goes, LOAD, y - 30, tells ? `${show(leaves)} V` : "", "middle");
    },
  };
}

const EACH = { from: -1, to: 6, marks: [-1, 0, 1, 2, 3, 4, 5, 6], show: (v) => String(2 ** v) }; // each step twice as many Hz
const GETS = { to: 108, marks: [0, 50, 100], squares: [0, 25, 50, 75, 100] };
const line2 = (cut, { from, to: end } = EACH) => span(from, end, 160).map((v) => [v, 100 * passes(2 ** v, cut)]);

/** Three waves before and behind the filter, however fast they are, and below it how much of each frequency gets through. `of(state)` says which frequency, whether the line is drawn, and which dots. */
function through(names, of) {
  const a = sheet({ left: LEFT, right: RIGHT, top: 66, foot: 236, across: { to: 3, marks: [], squares: [0, 0.5, 1, 1.5, 2, 2.5, 3], name: "" }, up: { from: -1.15, to: 1.15, marks: [], squares: [-1, 0, 1], name: names.three, at: 40 } });
  const b = sheet({ left: LEFT, right: RIGHT, top: 352, foot: 594, across: { ...EACH, name: names.hertz }, up: { ...GETS, name: names.gets, at: 40 } });
  const [enters, leaves, run, guide, dots, point] = [line("signal-in"), line("signal-out"), line("passing", b.line(line2(OURS))), line("level-with"), svg("g"), dot("chart-dot lit", 12)];
  const says = said();
  let clock = 0;
  let seen = 0.02;
  enters.setAttribute("d", drawn(a, (n) => Math.sin(2 * Math.PI * n), { long: 3, count: 200 }));
  const [ins, outs] = [dot("signal-dot in", 9), dot("signal-dot", 9)];
  return {
    node: [a.node, line("zero-line", `M${LEFT} ${a.y(0)}H${RIGHT}`), enters, leaves, ins, outs, b.node, run, guide, dots, point, says],
    update(_, state, passed) {
      const { at, joined, found = [] } = of(state);
      const gets = passes(at, OURS);
      seen = follow(seen, gets, passed * 7);
      clock = (clock + passed * 0.55) % 3;
      const wave = (n) => seen * Math.sin(2 * Math.PI * (n - late(at, OURS) * at));
      leaves.setAttribute("d", drawn(a, wave, { long: 3, count: 200 }));
      to(ins, a.x(clock), a.y(Math.sin(2 * Math.PI * clock)));
      to(outs, a.x(clock), a.y(wave(clock)));
      run.style.opacity = joined ? 1 : 0;
      dots.replaceChildren(...[...found].map((f) => svg("circle", { class: "chart-dot", cx: b.x(Math.log2(f)), cy: b.y(100 * passes(f, OURS)), r: 9 })));
      const [x, y] = [b.x(Math.log2(at)), b.y(100 * gets)];
      guide.setAttribute("d", b.guide(Math.log2(at), y));
      to(point, x, y);
      const right = x < 600;
      put(says, x + (right ? 20 : 4), y - 18, `${percent(gets)}%`, right ? "start" : "middle");
    },
  };
}

/** The voltage of the sensor, and over it what comes out. */
const pair = (paper, names) => {
  const [enters, truly, leaves] = [line("signal-in", drawn(paper, behind(SHAKING))), line("truly", drawn(paper, behind([ARM]))), line("signal-out")];
  return { enters, truly, leaves, node: [paper.node, enters, leaves, truly] };
};

export const SCENES = {
  "learn-0": (names) => {
    const parts = way(names, PAIR);
    const paper = sheet({ left: LEFT, right: RIGHT, top: 330, foot: 594, across: second(names.time), up: { ...around(names.volts), at: 40 } });
    const { enters, leaves, truly } = pair(paper, names);
    truly.style.display = "none";
    leaves.setAttribute("d", drawn(paper, behind(SHAKING, OURS)));
    const now = [dot("signal-dot in", 8), dot("signal-dot", 9)];
    let clock = 0;
    return {
      node: [parts.node, paper.node, enters, leaves, now],
      update(_, { tried }, passed) {
        clock = (clock + passed * 0.12) % 1;
        const both = [behind(SHAKING)(clock), behind(SHAKING, OURS)(clock)];
        leaves.style.opacity = tried ? 1 : 0;
        now[1].style.opacity = tried ? 1 : 0;
        now.forEach((one, n) => to(one, paper.x(clock), paper.y(both[n])));
        parts.set({ enters: both[0], leaves: both[1] });
      },
    };
  },
  "learn-1": (names) => tide(names),
  "learn-2": (names) => through(names, ({ at, found }) => ({ at, found })),
  "learn-3": (names) => through(names, ({ place }) => ({ at: { low: ARM.hertz, high: MOTOR.hertz }[place] ?? OURS, joined: true })),
  "learn-4": (names) => through(names, ({ place }) => ({ at: OURS * ({ twice: 2, ten: 10 }[place] ?? 1), joined: true })),
  "learn-5": (names) => {
    const scale = { ...EACH, to: 7, marks: [...EACH.marks, 7] };
    const paper = sheet({ left: LEFT, right: RIGHT, ...ONE[0], across: { ...scale, name: names.hertz }, up: { ...GETS, name: names.gets, at: 40 } });
    const [run, guide, point, says] = [line("passing"), line("level-with"), dot("chart-dot lit", 12), said()];
    let cut = OURS;
    return {
      node: [paper.node, line("drawn supposed", paper.line(line2(OURS, scale))), run, guide, point, says],
      update(_, state, passed) {
        cut = follow(cut, cutoff(tauOf(state)), passed * 9);
        const [x, y] = [paper.x(Math.log2(cut)), paper.y(100 * Math.SQRT1_2)];
        run.setAttribute("d", paper.line(line2(cut, scale)));
        guide.setAttribute("d", paper.guide(Math.log2(cut), y));
        to(point, x, y);
        put(says, x + (x < 560 ? 22 : -22), x < 560 ? y - 12 : y + 44, `${names.cut} ${hertz(cut)} Hz`, x < 560 ? "start" : "end");
      },
    };
  },
  "learn-6": (names) => {
    const up = (name) => ({ ...around(name), marks: [1, 2], squares: [1, 1.5, 2], at: 40 });
    const a = sheet({ left: LEFT, right: RIGHT, top: 66, foot: 152, across: { ...second(""), show: () => "" }, up: up(names.before) });
    const b = sheet({ left: LEFT, right: RIGHT, top: 236, foot: 330, across: second(""), up: up(names.after) });
    const c = sheet({ left: LEFT, right: RIGHT, top: 474, foot: 594, across: { ...EACH, name: names.hertz }, up: { to: 0.56, marks: [0, 0.5], squares: [0, 0.25, 0.5], show: (v) => show(v), name: names.inside, at: 40 } });
    const [enters, leaves, cutLine] = [line("signal-in", drawn(a, behind(SHAKING))), line("signal-out"), line("goal-line")];
    const bars = SHAKING.map(() => line("spectrum-bar"));
    const pale = SHAKING.map(({ hertz: f, tall }) => line("spectrum-bar pale", `M${c.x(Math.log2(f))} ${c.y(0)}V${c.y(tall)}`));
    const says = said(names.cut, "start");
    let cut = OURS;
    let made = 0;
    return {
      node: [a.node, b.node, c.node, enters, leaves, line("truly", drawn(b, behind([ARM]))), pale, bars, cutLine, says],
      update(_, state, passed) {
        cut = follow(cut, cutoff(tauOf({ kilo: PAIR.kilo, micro: state.micro })), passed * 8);
        if (Math.abs(cut - made) < 0.002) return;
        made = cut;
        leaves.setAttribute("d", drawn(b, behind(SHAKING, cut)));
        bars.forEach((one, n) => {
          const { hertz: f, tall } = SHAKING[n];
          one.setAttribute("d", `M${c.x(Math.log2(f))} ${c.y(0)}V${c.y(tall * passes(f, cut))}`);
        });
        const x = c.x(Math.log2(cut));
        cutLine.setAttribute("d", `M${x} ${c.y(0)}V${c.y(0.56)}`);
        put(says, cut < 1.7 ? c.x(0.3) : x + 12, c.y(0.4), `${names.cut} ${hertz(cut)} Hz`, "start"); // not on the bar of the arm
      },
    };
  },
  "learn-7": (names) => {
    const paper = sheet({ left: LEFT, right: RIGHT, top: 74, foot: 390, across: second(names.time), up: { ...around(names.volts), at: 40 } });
    const { enters, truly, leaves } = pair(paper, names);
    const cut = cutoff(tauOf({ kilo: PAIR.kilo, micro: 22 }));
    leaves.setAttribute("d", drawn(paper, behind(SHAKING, cut)));
    const [from, end] = [0.25, 0.25 + late(ARM.hertz, cut)];
    const [high, low] = [MIDDLE + ARM.tall, MIDDLE + ARM.tall * passes(ARM.hertz, cut)];
    const mark = line("late-mark", `M${paper.x(from)} ${paper.y(high)}V${paper.y(2.28)}M${paper.x(end)} ${paper.y(low)}V${paper.y(2.28)}M${paper.x(from)} ${paper.y(2.28)}H${paper.x(end)}`);
    const says = text(paper.x(end) + 14, paper.y(2.28) + 10, names.late.replace("{n}", show(1000 * late(ARM.hertz, cut), 0)), { class: "beside-word on-paper", "text-anchor": "start" });
    const real = table({ x: 200, y: 500, wide: 470, columns: [[0, "start"], [470, "end"]], line: 44, most: 3, head: [names.chip, names.delay] });
    real.show(CHIP.map(([f, ms]) => [`${f} Hz`, `${ms} ms`]));
    const told = svg("g", {}, leaves, mark, says, real.node);
    return { node: [paper.node, enters, truly, told], update(_, { tried }) { told.style.opacity = tried ? 1 : 0; } };
  },
  "learn-8": (names) => {
    const [paper] = papers(ONE, second(names.time), [around(names.volts)]);
    const own = line("coded");
    const legend = [["signal-in", names.enters], ["signal-out", names.parts], ["coded", names.code]].map(([kind, words], n) => [line(kind, `M160 ${496 + n * 34}h46`), text(220, 504 + n * 34, words, { class: "note-word", "text-anchor": "start" })]);
    let made = 0;
    return {
      node: [paper.node, line("signal-in", drawn(paper, behind(SHAKING))), line("signal-out", drawn(paper, behind(SHAKING, OURS))), own, legend],
      update(_, { part }) {
        if (made === part) return;
        made = part;
        own.setAttribute("d", paper.line(coded(SHAKING, part).map(([t, v]) => [t, MIDDLE + v])));
      },
    };
  },
  "learn-9": (names) => {
    const [paper] = papers(ONE, second(names.time), [{ from: 1.2, to: 1.8, marks: [1.3, 1.5, 1.7], show: (v) => show(v), name: names.volts }]);
    const hum = [SELDOM];
    const [enters, dots, reads] = [line("signal-in thin"), svg("g"), line("signal-out")];
    const share = shareFor(tauOf(PAIR)) * (1 / SELDOM.readings / 0.001); // the same τ with fewer readings
    const says = said("", "start");
    const reading = said();
    put(reading, (LEFT + RIGHT) / 2, paper.y(1.225), names.reads);
    let made = "";
    return {
      node: [paper.node, line("truly", `M${LEFT} ${paper.y(MIDDLE)}H${RIGHT}`), enters, dots, reads, says, reading],
      update(_, { where }) {
        if (made === where) return;
        made = where;
        const comes = behind(hum, where === "parts" ? OURS : Infinity);
        enters.setAttribute("d", drawn(paper, comes, { count: 2400 }));
        let out = 0;
        const all = [];
        for (let n = -200; n <= SELDOM.readings; n++) { // two seconds before are there, so that it does not begin at 0
          const read = comes(n / SELDOM.readings) - MIDDLE;
          out += (read - out) * (where === "code" ? share : 1);
          if (n >= 0) all.push([n / SELDOM.readings, MIDDLE + out, MIDDLE + read]);
        }
        dots.replaceChildren(...all.map(([t, , v]) => svg("circle", { class: "read-dot", cx: paper.x(t), cy: paper.y(v), r: 4 })));
        reads.setAttribute("d", paper.line(all));
        put(says, LEFT + 24, paper.y(1.76), names[where], "start");
      },
    };
  },
  "practice-0": (names) => {
    const parts = way(names, ASKED);
    const paper = sheet({ left: LEFT, right: RIGHT, top: 340, foot: 594, across: { ...EACH, name: names.hertz }, up: { ...GETS, name: names.gets, at: 40 } });
    const cut = cutoff(tauOf(ASKED));
    const told = svg("g", {}, line("passing", paper.line(line2(cut))), line("level-with", paper.guide(Math.log2(cut), paper.y(100 * Math.SQRT1_2))), svg("circle", { class: "chart-dot lit", cx: paper.x(Math.log2(cut)), cy: paper.y(100 * Math.SQRT1_2), r: 12 }));
    parts.set({ enters: MIDDLE, leaves: MIDDLE });
    return { node: [parts.node, paper.node, told], update(_, state) { told.style.opacity = state.told ? 1 : 0; } };
  },
  "practice-1": (names) => {
    const long = 0.1;
    const across = { to: long, marks: [0, 0.05, 0.1], name: names.time };
    const up = (name) => ({ from: -0.58, to: 0.58, marks: [-0.5, 0, 0.5], show: (v) => show(v), name });
    const [a, b] = papers(TWO, across, [up(names.before), up(names.after)]);
    const band = [-1, 1].map((way) => `M${LEFT} ${b.y(way * HUM.left)}H${RIGHT}`).join("");
    const run = line("signal-out", drawn(b, (t) => signal(t, [HUM], HUM.hertz / 10), { long }));
    return { node: [a.node, b.node, line("signal-in", drawn(a, (t) => signal(t, [HUM]), { long })), line("goal-line", band), run], update(_, { told }) { run.style.opacity = told ? 1 : 0; } };
  },
  "practice-2": (names) => {
    const paper = sheet({ left: LEFT, right: RIGHT, ...ONE[0], across: { ...EACH, name: names.hertz }, up: { ...GETS, name: names.gets, at: 40 } });
    const run = line("passing");
    const marks = [NEAR.moves, NEAR.shakes].map((f, n) => ({ f, post: line("goal-line", `M${paper.x(Math.log2(f))} ${paper.y(0)}V${paper.y(104)}`), point: dot("chart-dot lit", 12), says: said(), name: text(paper.x(Math.log2(f)) + (n ? 12 : -12), paper.y(6), n ? names.shakes : names.moves, { class: "beside-word on-paper", "text-anchor": n ? "start" : "end" }) }));
    let cut = NEAR.moves;
    return {
      node: [paper.node, run, marks.map(({ post, point, says, name }) => [post, name, point, says])],
      update(_, { tried, picked }, passed) {
        cut = follow(cut, picked === 1 ? 1 : NEAR.moves, passed * 6);
        run.setAttribute("d", tried ? paper.line(line2(cut)) : "");
        marks.forEach(({ f, point, says }, n) => {
          const y = paper.y(100 * passes(f, cut));
          point.style.opacity = tried ? 1 : 0;
          to(point, paper.x(Math.log2(f)), y);
          put(says, paper.x(Math.log2(f)) + (n ? 22 : -22), y + (n ? -12 : 36), tried ? `${percent(passes(f, cut))}%` : "", n ? "start" : "end");
        });
      },
    };
  },
  "practice-3": (names) => {
    const parts = way(names, PAIR);
    const paper = sheet({ left: LEFT, right: RIGHT, top: 330, foot: 594, across: second(names.time), up: { to: 2.8, marks: [0, 1, 2], name: names.volts, at: 40 } });
    const still = loaded(LOADED.volts, PAIR.kilo * 1000, LOADED.ohms);
    const enters = line("signal-in", drawn(paper, (t) => LOADED.volts + signal(t, [MOTOR])));
    return {
      node: [parts.node, paper.node, enters, line("signal-out", drawn(paper, () => still, { count: 1 }))],
      update(_, { told }) {
        parts.set({ enters: LOADED.volts, leaves: still, tells: true, load: told });
      },
    };
  },
};

/** The capacitor as a glass tank again: on the left the water of the sensor goes up and down by itself, and a bar at each side says how far. */
function tide(names) {
  const [FOOT, VOLT, PIPE, MID] = [560, 74, 532, 3]; // y of both floors, units for a volt, y of the pipe, and V in the middle
  const [A, B] = [[130, 310], [490, 670]]; // x of the two tanks
  const top = FOOT - 6 * VOLT;
  const y = (v) => FOOT - v * VOLT;
  const cut = cutoff(TIDE.tau);
  const waters = [A, B].map(([x, end]) => svg("rect", { x, width: end - x }));
  const pipe = line("pipe-water thin", `M${A[1] - 2} ${PIPE}H${B[0] + 2}`);
  const spans = [A[0] - 58, B[1] + 58].map((x) => ({ x, bar: line("reach-bar"), says: said("", "middle") }));
  spans.forEach(({ says }) => says.classList.remove("on-paper"));
  const level = line("level-with");
  const flow = new Flow();
  flow.along(`M${A[1] - 30} ${PIPE}H${B[0] + 30}`);
  let clock = 0;
  let mode = "";
  return {
    node: [svg("rect", { class: "tank-air", x: A[0], y: top - 20, width: A[1] - A[0], height: FOOT - top + 20 }), svg("rect", { class: "tank-air", x: B[0], y: top - 20, width: B[1] - B[0], height: FOOT - top + 20 }), waters, line("pipe-wall thin", `M${A[1]} ${PIPE}H${B[0]}`), pipe, flow.node,
      [A, B].map(([x, end]) => line("glass-pipe", `M${x} ${top - 20}V${FOOT}H${end}V${top - 20}`)), level, spans.map(({ bar, says }) => [bar, says]), text((A[0] + A[1]) / 2, FOOT + 46, names.source), text((B[0] + B[1]) / 2, FOOT + 46, names.can), text(400, PIPE - 34, names.narrow)],
    update(_, state, passed) {
      if (mode !== state.wave) [clock, mode] = [0, state.wave];
      clock += passed;
      const waves = TIDE[mode];
      const heights = [MID + signal(clock, waves), MID + signal(clock, waves, cut)];
      waters.forEach((one, n) => {
        one.setAttribute("y", y(heights[n]));
        one.setAttribute("height", FOOT - y(heights[n]));
        one.style.fill = tint(heights[n] / 6);
      });
      pipe.style.stroke = tint((heights[0] + heights[1]) / 12);
      level.setAttribute("d", `M${A[1]} ${y(heights[0])}H${B[1]}`);
      flow.move((heights[0] - heights[1]) * 46 * passed);
      spans.forEach(({ x, bar, says }, n) => {
        const far = waves.reduce((all, { hertz: f, tall }) => all + tall * (n ? passes(f, cut) : 1), 0);
        bar.setAttribute("d", `M${x - 12} ${y(MID + far)}h24M${x} ${y(MID + far)}V${y(MID - far)}M${x - 12} ${y(MID - far)}h24`);
        put(says, x, y(MID + far) - 18, `${show(2 * far)} V`);
      });
    },
  };
}
