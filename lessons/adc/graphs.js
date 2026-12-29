// What becomes of a voltage on paper: stairs when the steps are large, dots that lie beside the straight line, readings that tremble, a small tank that
// does not fill in time, and a false wave when one reads too seldom.

import { Flow, follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { TURN, knob } from "../drawing/knob.js";
import { table } from "../drawing/notes.js";
import { ONE, papers, span } from "../drawing/papers.js";
import { place } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { stretched } from "../drawing/stretch.js";
import { CAN, CHIPS, DOTS, GRIPPER, HALVES, INSIDE, LOW, MOVES, PLANS, STRAIGHT, TREMBLES, TRY, WEAK, after, believed, missing, passes, plan, read, show, shown, step, worst } from "./adc.js";

const [LEFT, RIGHT] = [130, 740];
const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word on-paper") => text(0, 0, words, { class: kind });
const dot = (kind, r) => svg("circle", { class: kind, r });
const at = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const second = (name) => ({ to: 1, marks: [0, 0.25, 0.5, 0.75, 1], name });

/** Learn 4: the arm's voltage, and the stairs that so many bits make of it. */
function stairs(names) {
  const [paper] = papers(ONE, second(names.time), [{ to: TRY.ref, marks: [0, 1, 2, 3, 4], name: names.volts }]);
  const own = (t) => 2 + 1.7 * Math.sin(2 * Math.PI * t);
  const [truly, reads] = [line("truly", paper.line(span(0, 1, 120).map((t) => [t, own(t)]))), line("signal-out")];
  let made = 0;
  return {
    node: [paper.node, reads, truly],
    update(_, { bits }) {
      if (made === bits) return;
      made = bits;
      reads.setAttribute("d", paper.line(span(0, 1, 700).map((t) => [t, read(own(t), TRY.ref, bits) * step(TRY.ref, bits)])));
    },
  };
}

/** Learn 8: the maker's readings of an ESP32 beside a straight ruler, and what some chips are worth. */
function dots(names) {
  const paper = sheet({ left: LEFT, right: RIGHT, top: 66, foot: 306, across: { to: 500, marks: [0, 100, 200, 300, 400, 500], name: names.pinVolts }, up: { to: 1200, marks: [0, 400, 800, 1200], name: names.reads, at: 40 } });
  const all = DOTS.filter(({ mv }) => mv <= 500).map(({ mv, number }) => svg("circle", { class: "maker-dot", cx: paper.x(mv), cy: paper.y(number), r: 7 }));
  const [here, guide] = [dot("chart-dot lit", 11), line("level-with")];
  const rows = table({ x: 44, y: 420, wide: 712, columns: [[0, "start"], [330, "end"], [500, "end"], [712, "end"]], line: 48, most: 4, head: names.columns });
  rows.show(CHIPS.map(({ name, step: one, wrong, from, to }) => [name, `${show(one * 1000, one < 0.0005 ? 3 : 1)} mV`, `${show(wrong * 1000, 0)} mV`, `${show(from)}–${show(to)} V`]));
  return {
    node: [paper.node, line("goal-line", paper.line([[0, 0], [500, (4096 * 0.5) / STRAIGHT]])), all, guide, here, rows.node],
    update(_, { mv }) {
      const { number } = DOTS[mv / 50 - 1];
      const [x, y] = [paper.x(mv), paper.y(number)];
      guide.setAttribute("d", `M${x} ${y}H${paper.x(1000 * believed(number))}V${paper.y(0)}`);
      at(here, x, y);
    },
  };
}

const KINDS = Object.keys(TREMBLES);
const JUMPS = 0.12; // s from one reading to the next
/** By chance, but the same each time: a number between 0 and 1, more often near the middle. */
const chance = (n) => { const one = (k) => Math.abs(Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1; return (one(1) + one(2) + one(3)) / 3; };

/** Learn 9: from the lowest to the highest number in the maker's graph, and after the question what a mean makes of a reading that is always too low. */
function trembles(names) {
  const paper = sheet({ left: LEFT, right: RIGHT, ...ONE[0], across: { to: 3, marks: [], squares: [0, 1, 2, 3], name: "" }, up: { from: 1588, to: 1626, marks: [1590, 1600, 1610, 1620], name: names.number12, at: 40 } });
  const bars = KINDS.map((kind, n) => {
    const [low, high] = TREMBLES[kind];
    const [x, top, foot] = [paper.x(n + 0.5), paper.y(high), paper.y(low)];
    return { bar: svg("rect", { class: "tremble-bar", x: x - 46, y: top, width: 92, height: foot - top, rx: 6 }), name: text(x, 640, names.kinds[n]), ends: text(x, top - 14, `${low}–${high}`, { class: "beside-word on-paper" }), x, low, high };
  });
  const hop = dot("chart-dot lit", 10);
  const first = svg("g", {}, paper.node, bars.map(({ bar, name, ends }) => [bar, name, ends]), hop);

  const wrong = sheet({ left: LEFT, right: RIGHT, ...ONE[0], across: { to: 24, marks: [], squares: [0, 6, 12, 18, 24], name: names.many }, up: { to: 120, marks: [0, 50, 100], name: names.milli, at: 40 } });
  const seen = Array.from({ length: 24 }, (_, n) => dot("read-dot", 7));
  const value = (n) => 1000 * believed(LOW.number) + (chance(n) - 0.5) * 22;
  seen.forEach((one, n) => at(one, wrong.x(n + 0.5), wrong.y(value(n))));
  const mean = line("signal-out", wrong.line([[0, 1000 * believed(LOW.number)], [24, 1000 * believed(LOW.number)]]));
  const words = [said(names.truth), said(names.mean)];
  put(words[0], 435, wrong.y(LOW.mv) - 16, names.truth);
  put(words[1], 435, wrong.y(37) - 40, names.mean);
  const then = svg("g", {}, wrong.node, line("truly", wrong.line([[0, LOW.mv], [24, LOW.mv]])), seen, mean, words);
  return {
    node: [first, then],
    update(time, { picked, kind }) {
      const other = picked !== null;
      first.style.display = other ? "none" : "";
      then.style.display = other ? "" : "none";
      const count = Math.floor(time / JUMPS);
      seen.forEach((one, n) => (one.style.opacity = n < count ? 1 : 0));
      for (const one of [mean, words[1]]) one.style.opacity = count > 24 ? 1 : 0;
      const { x, low, high } = bars[KINDS.indexOf(kind)];
      at(hop, x, paper.y(low + Math.round(chance(count) * (high - low))));
      bars.forEach(({ bar }, n) => bar.classList.toggle("lit", KINDS[n] === kind));
    },
    long: 8,
  };
}

const SLOW = 1.5 / INSIDE.seconds; // s on the screen for one of the chip
/** Learn 10 and 11: a tank fills a small glass through a pipe, but the chip closes its tap after 7.5 µs. */
function weak(names) {
  const [BASE, VOLT, PIPE] = [560, 116, 532];
  const y = (volts) => BASE - volts * VOLT;
  const [A, B, C] = [[60, 210], [380, 500], [650, 710]]; // x of the source's tank, of the capacitor at the pin, and of the small one in the chip
  const water = (x, wide) => svg("rect", { x, width: wide });
  const glass = ([x, end]) => line("glass-pipe", `M${x} ${y(3.8)}V${BASE}H${end}V${y(3.8)}`);
  const [tank, can, small] = [A, B, C].map(([x, end]) => water(x, end - x));
  const [thin, short] = [line("pipe-water"), line("pipe-water")];
  const walls = [line("pipe-wall"), line("pipe-wall")];
  const tap = svg("rect", { class: "tap-shut", x: 584, y: PIPE - 26, width: 13, height: 52, rx: 3 });
  const around = glass(B);
  const goal = line("level-with", `M${A[1]} ${y(WEAK.volts)}H${C[1]}`);
  const words = { source: said(names.source, "beside-word"), ohms: said("", "beside-word"), can: said(names.can, "beside-word"), chip: said(names.inside, "beside-word"), has: said("", "beside-word"), time: said("", "beside-word"), reads: said("", "sum-word on-stage") };
  const flow = new Flow();
  const amp = svg("g", {}, svg("rect", { class: "amp-box", x: 330, y: PIPE - 70, width: 124, height: 118, rx: 12 }), text(392, PIPE - 26, names.follower, { class: "amp-name" }));
  put(words.source, 135, BASE + 48, names.source);
  put(words.can, 440, BASE + 48, names.can);
  put(words.chip, 676, BASE + 48, names.inside);
  let volts = 0;
  const fill = (one, high) => {
    one.setAttribute("y", y(high));
    one.setAttribute("height", Math.max(0, high * VOLT));
    one.style.fill = tint(high / 5);
  };
  fill(tank, WEAK.volts);
  return {
    node: [svg("rect", { class: "chip-room", x: 566, y: 74, width: 216, height: 546, rx: 14 }), svg("rect", { class: "tank-air", x: A[0], y: y(3.8), width: A[1] - A[0], height: BASE - y(3.8) }), svg("rect", { class: "tank-air", x: C[0], y: y(3.8), width: C[1] - C[0], height: BASE - y(3.8) }), walls, thin, short, tank, can, small, [A, C].map(glass), around, goal, flow.node, amp, tap, Object.values(words)],
    long: 3.4,
    update(time, { ohms, cure }, passed) {
      const [hasCan, strong] = [cure === "can", cure === "follower"];
      const open = time > 0.5 && time < 2;
      const gone = Math.max(0, Math.min(INSIDE.seconds, (time - 0.5) / SLOW));
      const left = missing(hasCan || strong ? 0 : ohms, gone);
      const goalVolts = hasCan ? WEAK.volts * (1 - INSIDE.farads / CAN) : WEAK.volts;
      volts = goalVolts + (WEAK.before - goalVolts) * left;
      fill(small, volts);
      fill(can, hasCan ? WEAK.volts : 0);
      const wide = ohms <= 1e4 ? 26 : ohms <= 1e5 ? 14 : 6;
      const [middle, on] = hasCan ? B : strong ? [330, 454] : [584, 584];
      for (const [wall, pipe, from, to, slim] of [[walls[0], thin, A[1], middle, wide], [walls[1], short, on, C[0], hasCan || strong ? 26 : wide]]) {
        for (const one of [wall, pipe]) one.setAttribute("d", `M${from} ${PIPE}H${to}`);
        wall.style.strokeWidth = slim + 12;
        pipe.style.strokeWidth = slim;
        pipe.style.stroke = tint(WEAK.volts / 5);
      }
      short.style.stroke = tint(volts / 5);
      for (const one of [can, around, words.can]) one.style.display = hasCan ? "" : "none";
      tap.style.opacity = open ? 0 : 1;
      flow.along(open ? `M${hasCan || strong ? on : A[1]} ${PIPE}H${C[0]}` : null);
      flow.move((WEAK.volts - volts) * 60 * passed);
      amp.style.display = strong ? "" : "none";
      put(words.ohms, hasCan ? 295 : strong ? 270 : 390, PIPE - 38, ohms >= 1e6 ? "1 MΩ" : `${ohms / 1000} kΩ`);
      put(words.has, 680, volts > 0.5 ? y(volts) - 20 : y(0.35), `${show(volts)} V`);
      put(words.time, 676, 106, names.micro.replace("{t}", show(gone * 1e6, 1)));
      const number = read(volts, WEAK.ref, WEAK.bits);
      put(words.reads, 330, 46, time > 2 ? names.says.replace("{n}", number).replace("{all}", read(WEAK.volts, WEAK.ref, WEAK.bits)) : "");
    },
  };
}

const EACH = { from: 0, to: 7, marks: [0, 1, 2, 3, 4, 5, 6, 7], show: (value) => String(2 ** value) }; // each step twice as many Hz
/** Learn 12: the arm's movement, what the program reads, and below it how much of the worst shaking the filter leaves. */
function often(names) {
  const paper = sheet({ left: LEFT, right: RIGHT, top: 66, foot: 236, across: second(names.time), up: { from: -1.8, to: 1.8, marks: [], squares: [-1, 0, 1], name: names.believes, at: 40 } });
  const filter = sheet({ left: LEFT, right: RIGHT, top: 404, foot: 594, across: { ...EACH, name: names.hertz }, up: { to: 108, marks: [0, 50, 100], squares: [0, 25, 50, 75, 100], name: names.gets, at: 40 } });
  const wave = (t) => Math.sin(2 * Math.PI * MOVES.hertz * t);
  const [comes, truly, reads, points] = [line("signal-in"), line("truly", paper.line(span(0, 1, 200).map((t) => [t, wave(t)]))), line("signal-out"), svg("g")];
  const [here, says] = [dot("chart-dot lit", 12), said()];
  const curve = line("passing", filter.line(span(0, 7, 120).map((value) => [value, 100 * passes(2 ** value, MOVES.cut)])));
  let made = 0;
  return {
    node: [paper.node, comes, reads, truly, points, filter.node, curve, here, says],
    update(_, { readings }) {
      if (made === readings) return;
      made = readings;
      const { shakes, left } = worst(readings);
      const pin = (t) => wave(t) - 0.75 * left * Math.sin(2 * Math.PI * shakes * t + 1.2);
      const all = Array.from({ length: readings + 1 }, (_, n) => [n / readings, pin(n / readings)]);
      comes.setAttribute("d", paper.line(span(0, 1, 900).map((t) => [t, pin(t)])));
      reads.setAttribute("d", paper.line(all));
      points.replaceChildren(...all.map(([t, value]) => svg("circle", { class: "read-dot", cx: paper.x(t), cy: paper.y(value), r: 4.5 })));
      const [x, y] = [filter.x(Math.log2(shakes)), filter.y(100 * left)];
      at(here, x, y);
      put(says, x - 18, y + 6, `${shakes} Hz: ${show(100 * left, 0)}%`, "end");
    },
  };
}

/** Practice 3: a battery behind a divider and a knob, at two pins of one chip, and what the program reads of both. */
function neighbours(names) {
  const [TOP, FOOT, X, PIN, CHIP] = [90, 400, 150, 245, 520];
  const [upper, lower] = [stretched(0.8), stretched(0.8)];
  upper.lay([X, TOP], [X, PIN], 1000);
  lower.lay([X, PIN], [X, FOOT], 1000);
  upper.shade(1, 0.5);
  lower.shade(0.5, 0);
  const wire = (d, part) => svg("path", { class: "wire", d, style: `stroke:${tint(part)}` });
  const turned = knob({ gap: 30, down: 70, r: 46 });
  const lead = wire(`M${X} 520V480H${CHIP}`, 0);
  const plates = [PIN, 480].map((y) => ({ node: svg("g", { class: "reading-plate" }, svg("rect", { x: CHIP, y: y - 60, width: 230, height: 118, rx: 12 }), text(CHIP + 115, y - 26, names.reading, { class: "reading-name" })), value: text(CHIP + 115, y + 38, "", { class: "reading-value" }) }));
  plates.forEach(({ node, value }) => node.append(value));
  const word = (x, y, words, anchor = "start") => text(x, y, words, { class: "beside-word", "text-anchor": anchor });
  let angle = 0;
  return {
    node: [wire(`M60 ${TOP}H240`, 1), wire(`M60 ${FOOT}H240`, 0), upper.node, lower.node, wire(`M${X} ${PIN}H${CHIP}`, 0.5), svg("circle", { class: "contact", cx: X, cy: PIN, r: 10 }), lead, place(turned.node, X, 520), plates.map((one) => one.node),
      word(250, TOP + 10, `${HALVES.battery} V`), word(250, FOOT + 10, "0 V"), word(200, 180, "1 MΩ"), word(200, 340, "1 MΩ"), word(300, PIN - 22, names.shows.replace("{v}", show(shown, 1)))],
    update(_, { high }, passed) {
      const before = high ? HALVES.high : HALVES.low;
      angle = follow(angle, high ? TURN : 0, passed * 6);
      turned.turn(angle);
      lead.style.stroke = tint((angle / TURN) * (HALVES.high / HALVES.battery));
      say(plates[0].value, `${after(before).toFixed(2)} V`);
      say(plates[1].value, `${before} V`);
    },
  };
}

/** Practice 4: what the gripper does, and what the program believes with each plan. */
function plans(names) {
  const [paper] = papers(ONE, second(names.time), [{ from: -1.9, to: 1.9, marks: [], squares: [-1, 0, 1], name: names.gripper }]);
  const reads = PLANS.map((one) => line("signal-out", paper.line(plan(one))));
  return {
    node: [paper.node, reads, line("truly", paper.line(span(0, 1, 300).map((t) => [t, Math.sin(2 * Math.PI * GRIPPER.hertz * t)])))],
    update: (_, { picked }) => reads.forEach((one, n) => (one.style.opacity = picked === n ? 1 : 0)),
  };
}

export const GRAPHS = { "learn-3": stairs, "learn-7": dots, "learn-8": trembles, "learn-9": weak, "learn-10": weak, "learn-11": often, "practice-2": neighbours, "practice-3": plans };
