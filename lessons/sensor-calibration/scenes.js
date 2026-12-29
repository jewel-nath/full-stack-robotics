// The pictures of Learn and Practice. The truth is always a dashed line in ink, and what the sensor says is teal. A dot is a point that somebody has compared.

import { loadCell } from "../drawing/loadcell.js";
import { weight } from "../drawing/bar.js";
import { Finger, follow, put, say, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { waves } from "../drawing/heat.js";
import { motionEdge } from "../drawing/motion.js";
import { table } from "../drawing/notes.js";
import { ONE, TWO, papers, span } from "../drawing/papers.js";
import { apple, kitchenScale, ruler } from "../drawing/parts.js";
import { program } from "../drawing/program.js";
import { sheet } from "../drawing/sheet.js";
import { APPLE, ASKED, AXIS, CELL, CHIP, EYE, FIVE, FOUR, KNOWN, LOADS, MAKER, NOISY, OTHER, SLIP, TARED, TURNED, between, bowed, larger, missed, pointsOf, says, short, show, signed, truly, unloaded } from "./calibrate.js";

export const line = (kind, d = "") => svg("path", { class: kind, d });
export const said = (kind = "beside-word", anchor = "middle", words = "") => text(0, 0, words, { class: kind, "text-anchor": anchor });
export const moved = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
export const turned = (node, x, y, degrees) => node.setAttribute("transform", `translate(${x} ${y}) rotate(${(-degrees).toFixed(1)})`);
export const fill = (words, n) => words.replace("{n}", n);
const every = (to, by, from = 0) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, n) => from + n * by);
const dot = (r = 11, kind = "") => svg("circle", { class: `heap-dot ${kind}`, r });
/** Puts dots of a sheet where they belong, and hides those that have no place. */
function place(own, dots, points) {
  dots.forEach((one, n) => {
    one.style.display = points[n] ? "" : "none";
    if (!points[n]) return;
    one.setAttribute("cx", own.x(points[n][0]).toFixed(1));
    one.setAttribute("cy", own.y(points[n][1]).toFixed(1));
  });
}

/** The gripper on its load cell, and beside it the number that it says. `hold(what, says, grams)` gives it "nothing", an "apple", or words for a weight. */
function gripper() {
  const [X, Y, HANDS] = [150, 130, 396]; // where the cell begins, and x of the gripper
  const cell = loadCell();
  const [fruit, block] = [apple(), weight()];
  const hand = svg("g", {}, line("grip-stem", "M0 24V74"), svg("rect", { class: "robot-body", x: -78, y: 70, width: 156, height: 26, rx: 8 }), [-1, 1].map((side) => svg("rect", { class: "robot-body", x: side * 66 - 11, y: 70, width: 22, height: 144, rx: 8 })), moved(fruit, 0, 96), block.node);
  const number = said("tag-value");
  let down = 0;
  return {
    node: svg("g", {}, svg("rect", { class: "robot-body", x: X - 72, y: 50, width: 72, height: 330, rx: 10 }), svg("g", { transform: `translate(${X} ${Y})` }, cell.node), hand, svg("rect", { class: "tag-box", x: 560, y: 92, width: 176, height: 78, rx: 12 }), number),
    hold(what, reading, grams, passed) {
      down = follow(down, grams * 0.05, passed * 7);
      cell.sink(down);
      hand.setAttribute("transform", `translate(${HANDS} ${(Y + down).toFixed(1)})`);
      fruit.style.display = what === "apple" ? "" : "none";
      block.node.style.display = what === "apple" || !what ? "none" : "";
      block.set(0, 90, what ?? "", 1.05);
      put(number, 648, 145, String(reading));
    },
  };
}
const sayings = (names) => table({ x: 120, y: 420, wide: 560, line: 50, most: 3, columns: [[0, "start"], [340, "end"], [560, "end"]], head: names.head });

/** A sheet with the truth below and what the sensor says at its side, both in g, and the line on which both are the same. */
function against(names, { to = 700, from = -100 } = {}) {
  const [own] = papers(ONE, { from: -25, to: 525, marks: every(500, 100), name: names.truth }, [{ from, to, marks: every(to, 100), name: names.grams }]);
  return { ...own, truth: line("goal-line", own.line([[0, 0], [500, 500]])) };
}

const things = {
  weight() {
    const own = kitchenScale();
    own.show("250 g");
    return moved([own.node, moved(apple(), 0, -112)], 0, -40, 1.5);
  },
  length: () => moved(ruler(15, 32), -240, 30),
  coin: () => [svg("circle", { class: "coin", r: 92 }), svg("circle", { class: "coin-edge", r: 76 }), line("goal-line", "M-92 0V140M92 0V140"), line("coin-wide", "M-92 130H92M-92 120V140M92 120V140")],
  push() {
    const up = arrow("push");
    up.set(0, 176, 0, -124);
    return [moved(motionEdge(220), 0, 0), svg("rect", { class: "wood", x: -200, y: 2, width: 400, height: 22, rx: 4 }), up.node, text(30, 130, "1 g", { class: "beside-word", "text-anchor": "start" })];
  },
  cold: () => [svg("path", { class: "melt-water", d: "M-88 -10H88L78 110H-78Z" }), [[-52, -36, 12], [6, -50, -18], [46, -22, 24], [-14, 6, 40], [-50, 36, -8], [34, 34, 8]].map(([x, y, lean]) => svg("rect", { class: "ice", x: -22, y: -22, width: 44, height: 44, rx: 7, transform: `translate(${x} ${y}) rotate(${lean})` })), line("glass-line", "M-104 -100L-84 116H84L104 -100")],
  hot: () => [svg("rect", { class: "steel", x: -120, y: -40, width: 240, height: 150, rx: 12 }), svg("path", { class: "pot-handle", d: "M-120 -10H-158M120 -10H158" }), svg("rect", { class: "steel", x: -130, y: -52, width: 260, height: 16, rx: 6 })],
};

/** The lines of the program that holds the numbers. */
export const CARD = `// gripper, 2026-12-29
// tested with 200 g: 1 g off
const float ZERO = 120;
const float SCALE = 2.5;

float grams(int reading) {
  return (reading - ZERO) / SCALE;
}`;
const [TESTED, ZERO, SCALE] = [1, 2, 3]; // its lines
const ANEW = { start: { line: ZERO }, warm: { line: ZERO }, hand: { line: ZERO }, fell: { line: ZERO, other: SCALE }, cell: { line: ZERO, other: SCALE }, year: { line: TESTED } };

export const SCENES = {
  "learn-0": (names) => {
    const [own, rows] = [gripper(), sayings(names)];
    const all = [[names.holds[0], says(CELL, 0), "0 g"], [names.holds[1], says(CELL, APPLE), "? g"], [names.holds[2], says(CELL, 500), "500 g"]];
    return {
      node: [own.node, rows.node],
      update(_, { tried }, passed) {
        own.hold(tried ? names.holds[2] : "apple", says(CELL, tried ? 500 : APPLE), tried ? 500 : APPLE, passed);
        rows.show(all.slice(0, tried ? 3 : 2), tried ? 2 : 1);
      },
    };
  },

  "learn-1": (names) => {
    const [X, Y, G, OWN] = [130, 420, 40, 8]; // units for one g
    const [right, upright, both] = [line("side-own", `M${X} ${Y}h${OWN * G}`), line("side-its"), line("side-both")];
    const bars = [518, 618].map((y, n) => svg("rect", { class: n ? "bar-both" : "bar-own", x: X, y, width: OWN * G, height: 26 }));
    const words = [said("note-word", "start"), said("note-word", "start"), said("note-word", "start")];
    let times = 1;
    return {
      node: [right, upright, both, bars, words],
      update(_, state, passed) {
        times = follow(times, state.times, passed * 9);
        const its = OWN / times;
        const all = OWN * larger(times);
        upright.setAttribute("d", `M${X + OWN * G} ${Y}v${-its * G}`);
        both.setAttribute("d", `M${X} ${Y}l${OWN * G} ${-its * G}`);
        bars[1].setAttribute("width", all * G);
        put(words[0], X + OWN * G + 18, Y - (its * G) / 2 + 8, fill(names.its, short(OWN / state.times, 1)), "start");
        put(words[1], X, 504, names.own, "start");
        put(words[2], X, 604, fill(names.both, short(OWN * larger(state.times), 2)), "start");
      },
    };
  },

  "learn-2": (names) => {
    const [holder, steam] = [svg("g", { transform: "translate(400 270)" }), waves({ count: 4, gap: 44 })];
    const drawn = Object.fromEntries(Object.entries(things).map(([name, make]) => [name, svg("g", {}, make())]));
    const words = [said("sum-word on-stage"), said("beside-word")];
    let shown = null;
    return {
      node: [holder, svg("g", { transform: "translate(400 206)" }, steam.node), words],
      update(_, { thing }, passed) {
        if (shown !== thing) holder.replaceChildren(drawn[thing]);
        shown = thing;
        steam.node.style.display = thing === "hot" ? "" : "none";
        steam.move(4, passed);
        put(words[0], 400, 530, names.home[thing][0]);
        put(words[1], 400, 586, names.home[thing][1]);
      },
    };
  },

  "learn-3": (names) => {
    const own = against(names);
    const [run, sticks, words] = [line("fit-line of-motor"), line("fit-stick"), [said("beside-word on-paper", "start"), said("beside-word on-paper", "end")]];
    let [zero, scale] = [0, 1];
    return {
      node: [own.node, own.truth, run, sticks, words],
      update(_, state, passed) {
        [zero, scale] = [follow(zero, state.zero, passed * 12), follow(scale, state.scale, passed * 12)];
        const at = (g) => says({ zero, scale }, g);
        run.setAttribute("d", own.line([[-25, at(-25)], [525, at(525)]]));
        sticks.setAttribute("d", [0, 500].map((g) => own.line([[g, g], [g, at(g)]])).join(""));
        const off = [0, 500].map((g) => says(state, g) - g);
        put(words[0], own.x(8), own.y(0) + (off[0] < 0 ? 64 : 36), `${signed(off[0])} g`, "start");
        put(words[1], own.x(484), own.y(Math.max(500, at(500))) - 18, `${signed(off[1])} g`, "end");
      },
    };
  },

  "learn-4": (names) => {
    const own = against(names);
    const fan = every(1.3, 0.1, 0.8).map((scale) => line("possible", own.line([[0, 0], [500, 500 * scale]])));
    const [run, dots, ask] = [line("fit-line of-motor"), FIVE.map(() => dot(13)), said("sum-word", "middle", "?")];
    const bent = line("fit-line of-motor beyond", own.line(span(0, 500, 40).map((g) => [g, TARED.scale * bowed(g)])));
    let swing = 0;
    return {
      node: [own.node, own.truth, fan, bent, run, dots, ask],
      update(_, { tried, points }, passed) {
        swing += passed;
        const mode = tried ? points : "asked";
        const many = mode === "one" || mode === "asked";
        for (const one of fan) one.style.opacity = mode === "one" ? 1 : 0;
        bent.style.opacity = mode === "five" ? 1 : 0;
        const scale = mode === "one" ? 1.05 + 0.25 * Math.sin(swing * 1.4) : TARED.scale;
        run.setAttribute("d", mode === "asked" ? "" : own.line([[0, 0], [500, 500 * scale]]));
        run.classList.toggle("thin", mode === "five");
        place(own, dots, many ? [[0, 0]] : mode === "two" ? [[0, 0], [500, says(TARED, 500)]] : FIVE.map((g) => [g, TARED.scale * bowed(g)]));
        put(ask, own.x(500), own.y(560), mode === "asked" ? "?" : "");
      },
    };
  },

  "learn-5": (names) => {
    const [own] = papers(ONE, { to: 520, marks: every(500, 100), name: names.truth }, [{ to: 1500, marks: every(1400, 200), name: names.reading }]);
    const [guide, ring, dots] = [line("guide-line"), new Finger(), KNOWN.map(() => dot(13))];
    place(own, dots, KNOWN);
    return {
      node: [own.node, line("fit-line of-motor", own.line([[0, says(CELL, 0)], [520, says(CELL, 520)]])), guide, dots, ring.node],
      update(_, { way, reading }, passed) {
        const grams = truly(CELL, reading);
        const [x, y, foot, side] = [own.x(grams), own.y(reading), own.y(0), own.x(0)];
        guide.setAttribute("d", `M${x} ${foot}V${y}H${side}`);
        ring.along(grams < 10 ? null : way === "there" ? `M${x} ${foot}V${y}H${side}` : `M${side} ${y}H${x}V${foot}`);
        ring.move(320 * passed, 260);
        own.tell([{ time: grams, words: `${show(grams)} g` }, { value: reading, words: show(reading) }]);
      },
    };
  },

  "learn-6": (names) => {
    const [a, b] = papers(TWO, { to: 1900, marks: every(1800, 300), name: names.mv }, [{ to: 4300, marks: [0, 1000, 2000, 3000, 4000], name: names.number }, { from: -20, to: 10, marks: [-20, -10, 0, 10], show: (v) => show(v), name: names.wrong }]);
    const [run, guide] = [line("fit-line of-motor slim"), line("guide-line")];
    const eye = EYE * between(pointsOf(5), 1010) - EYE * between(pointsOf(5), 1009); // mV of so many numbers
    const band = svg("rect", { class: "eye-band", x: b.x(0), y: b.y(eye), width: b.x(1900) - b.x(0), height: b.y(-eye) - b.y(eye) });
    const [small, left, known] = [CHIP.map(() => dot(5)), CHIP.map(() => dot(7)), Array.from({ length: 7 }, () => dot(11, "used"))];
    const named = pointsOf(5).slice(1, 3).map(([mv, number], n) => text(a.x(mv) + (n ? 16 : 18), a.y(number) + 34, String(number), { class: "note-word on-paper", "text-anchor": "start" }));
    place(a, small, CHIP);
    let shown = null;
    return {
      node: [a.node, small, run, guide, known, named, b.node, band, left, text(b.x(1880), b.y(6.4), names.eye, { class: "note-word", "text-anchor": "end" })],
      update(_, { count }) {
        if (shown === count) return;
        shown = count;
        const points = pointsOf(count);
        run.setAttribute("d", a.line(points));
        place(a, known, points);
        place(b, left, missed(count));
        const found = between(points, ASKED);
        for (const one of named) one.style.display = count === 5 ? "" : "none";
        guide.setAttribute("d", count === 5 ? `M${a.x(0)} ${a.y(ASKED)}H${a.x(found)}V${a.y(0)}` : "");
      },
    };
  },

  "learn-7": (names) => {
    const [X, Y, ONE_G, AT] = [210, 330, 176, { now: 430, up: 556, down: 706 }];
    const [board, push, own] = [svg("g", {}, motionEdge(220)), arrow("push"), arrow("own")];
    const columns = Object.entries(AT).map(([name, x]) => ({ name, x, sand: svg("rect", { class: "turns", width: 44, x: x - 38 }), dark: svg("rect", { class: "stays", width: 22, x: x + 10 }), words: said("beside-word") }));
    push.set(X, 640, 0, -120);
    const kinds = [["turns", names.turns, `±${AXIS.scale} g`, 66], ["stays", names.stays, `${AXIS.zero} g`, 106]].map(([kind, words, much, y]) => ({ words, much, box: svg("rect", { class: kind, x: 390, y: y - 20, width: 24, height: 24 }), says: text(426, y, "", { class: "note-word", "text-anchor": "start" }) }));
    const under = [text(X + 26, 600, "1 g", { class: "beside-word", "text-anchor": "start" }), text(AT.up, 644, names.up, { class: "note-word" }), text(AT.down, 644, names.down, { class: "note-word" }), said("note-word")];
    let turn = 0;
    return {
      node: [push.node, board, own.node, line("zero-line", `M380 ${Y + 40}H752`), columns.map(({ sand, dark, words }) => [sand, dark, words]), kinds.map(({ box, says: words }) => [box, words]), under],
      update(_, state, passed) {
        turn = follow(turn, state.turn, passed * 10);
        const radians = (turn * Math.PI) / 180;
        turned(board, X, Y, -turn);
        own.set(X + 30 * Math.sin(radians), Y - 30 * Math.cos(radians), 130 * Math.sin(radians), -130 * Math.cos(radians));
        const zero = Y + 40;
        for (const { name, x, sand, dark, words } of columns) {
          const [angle, seen] = { now: [turn, true], up: [0, state.reached.has(0)], down: [180, state.reached.has(180)] }[name];
          const part = AXIS.scale * Math.cos((angle * Math.PI) / 180);
          for (const one of [sand, dark, words]) one.style.display = seen ? "" : "none";
          sand.setAttribute("y", zero - Math.max(0, part) * ONE_G);
          sand.setAttribute("height", Math.abs(part) * ONE_G);
          dark.setAttribute("y", zero - AXIS.zero * ONE_G);
          dark.setAttribute("height", AXIS.zero * ONE_G);
          put(words, x, part < 0 ? zero - part * ONE_G + 36 : zero - part * ONE_G - 16, `${show(part + AXIS.zero, 2)} g`);
        }
        for (const one of kinds) say(one.says, state.reached.has(180) ? `${one.words}: ${one.much}` : one.words);
        put(under[3], AT.now, 644, `${show(turn)}°`);
      },
    };
  },

  "learn-8": (names) => {
    const [X, Y] = [210, 90];
    const [cell, load] = [loadCell(), weight()];
    const [own] = papers([{ top: 330, foot: 594 }], { to: 5.3, marks: every(5, 1), name: names.load }, [{ from: -1, to: 4, marks: every(4, 1), name: names.off }]);
    const curve = (upto, one) => own.line(span(0, upto, 40).map((kg) => [kg, one(kg)]));
    const flat = curve(MAKER.full, () => 0);
    const [first, back, moves, now, words] = [line("fit-line of-motor"), line("fit-line of-motor beyond"), line("fit-stick"), dot(13), said("beside-word on-paper", "end")];
    const LASTS = 2.4;
    return {
      long: LASTS + 2,
      node: [svg("rect", { class: "robot-body", x: X - 72, y: 40, width: 72, height: 100, rx: 10 }), load.node, svg("g", { transform: `translate(${X} ${Y})` }, cell.node), own.node, first, back, moves, now, words],
      update(time, { does }) {
        const share = Math.min(1, time / LASTS);
        const kg = { load: 5 * share, unload: 5 * (1 - share), wait: 5, warm: 0 }[does];
        const off = { load: 0, unload: unloaded(kg), wait: SLIP * (1 - Math.exp(-4 * share)) / (1 - Math.exp(-4)), warm: SLIP * share }[does];
        first.setAttribute("d", does === "load" ? curve(Math.max(0.01, kg), () => 0) : flat);
        first.classList.toggle("pale-line", does !== "load");
        back.setAttribute("d", does === "unload" ? own.line(span(kg, 5, 40).map((one) => [one, unloaded(one)])) : does === "warm" ? own.line([[0, off], [5, off]]) : "");
        moves.setAttribute("d", off > 0.15 ? own.line([[kg, 0], [kg, off]]) : "");
        place(own, [now], [[kg, off]]);
        cell.sink(kg * 4);
        load.set(X + 236, Y + 24 + kg * 4, kg > 0.05 ? `${show(kg)} kg` : "", kg > 0.05 ? 1 : 0.01);
        load.node.style.opacity = kg > 0.05 ? 1 : 0;
        const right = does === "warm" || kg < 2;
        put(words, own.x(kg) + (right ? 24 : -24), own.y(off) - 22, `${off > 0.05 ? signed(off, 1) : 0} g${does === "wait" ? `, ${names.days}` : does === "warm" ? `, ${names.warm}` : ""}`, right ? "start" : "end");
      },
    };
  },

  "learn-9": (names) => {
    const own = against(names, { to: 600, from: 0 });
    const [used, fresh, words] = [[dot(13), dot(13)], Array.from({ length: 16 }, () => dot(11, "fresh")), said("beside-word on-paper", "end")];
    place(own, used, [[0, 0], [500, 500]]);
    const asked = said("sum-word", "middle", "?");
    return {
      long: 4,
      node: [own.node, own.truth, line("fit-line of-motor slim", own.line([[0, 0], [500, 500]])), used, fresh, words, asked],
      update(time, { tried, fault }) {
        const many = Math.floor(time / 0.15) + 1;
        const all = {
          test: [[200, 201]],
          noise: NOISY.slice(0, many),
          screw: LOADS.slice(0, many).map((g, n) => [g, n < 4 ? g : g + 90]),
          place: [[APPLE, 110]],
        }[fault];
        place(own, fresh, tried ? all : []);
        put(asked, own.x(200), own.y(320), tried ? "" : "?");
        const [y, what] = { test: [150, "200 g: 201 g"], noise: [70, names.again], screw: [150, many > 4 ? names.knock : ""], place: [45, names.rests] }[fault];
        put(words, own.x(515), own.y(y), tried ? what : "", "end");
      },
    };
  },

  "learn-10": () => {
    const own = program({ x: 60, y: 170, wide: 680, source: CARD });
    return { node: own.node, update: (_, { event }) => own.show(ANEW[event] ?? {}) };
  },

  "practice-0": (names) => {
    const [own, rows] = [gripper(), sayings(names)];
    const [grams, known] = OTHER.known;
    const weighed = truly(OTHER, OTHER.reading);
    return {
      node: [own.node, rows.node],
      update(_, { told }, passed) {
        const words = told ? `${show(weighed)} g` : "?";
        own.hold(words, OTHER.reading, weighed, passed);
        rows.show([[names.holds[0], OTHER.zero, "0 g"], [`${grams} g`, known, `${grams} g`], ["?", OTHER.reading, told ? words : "? g"]], 2);
      },
    };
  },

  "practice-1": () => FOUR.reduce((all, points, n) => {
    const [left, top] = [n % 2 ? 450 : 90, n < 2 ? 70 : 400];
    const own = sheet({ left, right: left + 280, top, foot: top + 220, across: { from: -30, to: 530, marks: [], squares: every(500, 125) }, up: { from: -110, to: 660, marks: [], squares: every(600, 100), name: "ABCD"[n], at: left } });
    const dots = points.map(() => dot(9));
    place(own, dots, points);
    all.node.push(own.node, line("goal-line", own.line([[0, 0], [500, 500]])), dots);
    return all;
  }, { node: [], update() {} }),

  "practice-2": (names) => {
    const [Y, STANDS] = [360, [[220, 0, TURNED.up, names.up], [580, 180, TURNED.down, names.down]]];
    const all = STANDS.map(([x, angle, value, words]) => {
      const [board, own] = [svg("g", {}, motionEdge(200)), arrow("own")];
      turned(board, x, Y, angle);
      own.set(x, angle ? Y + 30 : Y - 30, 0, angle ? 110 : -110);
      return [board, own.node, text(x, 170, `${show(value, 2)} g`, { class: "sum-word on-stage" }), text(x, 540, words, { class: "beside-word" })];
    });
    return { node: all, update() {} };
  },

  "practice-3": () => {
    const own = program({ x: 60, y: 170, wide: 680, source: CARD });
    return { node: own.node, update: (_, { tried, picked }) => own.show(tried ? ANEW[["start", "hand", "fell"][picked]] : {}) };
  },
};
