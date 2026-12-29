// Readings as dots on a scale: they make a heap, a beam balances at their mean, a band shows their spread, and means of several make a narrower heap.

import { follow, put, svg, text } from "../drawing/draw.js";
import { bellLine, heap } from "../drawing/heap.js";
import { clock, lane, rider } from "../drawing/lane.js";
import { robot } from "../drawing/robot.js";
import { FIVE, LOOSE, MEANS, NINE, READINGS, SCALE, SENSOR, SHEETS, TWENTY, WISH, cost, enough, mean, median, spread } from "./spread.js";

const FOREVER = 1e6; // s: a scene that runs on and does not begin again
const RATE = 1 / SENSOR.seconds; // readings that fall in a second
const MM = { from: 480, to: 560, bin: 5, marks: [480, 500, 520, 540, 560] };

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word", anchor = "middle") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
const minus = (value) => (value > 0 ? `+${value}` : String(value).replace("-", "−"));
const fill = (words, n) => words.replace("{n}", n);

/** An upright line on a scale with its name above it. */
export function marker(kind) {
  const [stem, words] = [line(`marker ${kind}`), said("", "beside-word")];
  return {
    node: svg("g", {}, stem, words),
    put(x, top, foot, name, anchor = "middle") {
      stem.setAttribute("d", name ? `M${x.toFixed(1)} ${foot}V${top}` : "");
      put(words, x + (anchor === "middle" ? 0 : anchor === "start" ? 12 : -12), anchor === "middle" ? top - 12 : top + 20, name, anchor);
    },
  };
}

/** The band from the mean to both sides, behind the dots. */
export function band() {
  const node = svg("rect", { class: "band", rx: 4 });
  return { node, put: (from, to, top, foot) => lay(node, { x: from.toFixed(1), y: top, width: Math.max(0, to - from).toFixed(1), height: foot - top }) };
}

/** The robot before its wall, with the light of its sensor. */
function facing({ floor, wall = 710, x = 170 }) {
  const own = robot();
  return svg("g", {}, svg("path", { class: "floor", d: `M-900 ${floor}H1700` }), line("corridor-wall", `M${wall} ${floor}v-150`), line("light", `M${x + 92} ${floor - 66}H${wall - 8}`), svg("g", { transform: `translate(${x} ${floor})` }, own.node));
}

/** What one works out by hand: `stage` 0 shows the readings, 1 how far they are from the mean, 2 the squares of that, 3 their mean as one square, 4 its side. `unit` is how long 1 is drawn. */
function byHand(names, values, { unit, measure }) {
  const [MIDDLE, TOP, STEP] = [430, 92, values.length > 4 ? 46 : 56];
  const [FLOOR, LAST] = [466, 652];
  const middle = mean(values);
  const away = values.map((value) => value - middle);
  const wide = away.reduce((sum, one) => sum + Math.abs(one) * unit + 26, -26);
  const starts = away.map((_, n) => 400 - wide / 2 + away.slice(0, n).reduce((sum, one) => sum + Math.abs(one) * unit + 26, 0));
  const y = (n) => TOP + n * STEP;
  const side = spread(values) * unit;
  const stem = marker("of-mean");
  const rows = values.map((value, n) => ({ stick: line("stick"), dot: svg("circle", { class: "heap-dot", r: 11, cy: y(n) }), value: text(70, y(n) + 9, `${value} ${measure}`, { class: "beside-word", "text-anchor": "start" }), says: said("", "beside-word") }));
  const squares = away.map((one, n) => ({ node: svg("rect", { class: "square-of", x: starts[n] }), says: said("", "beside-word") }));
  const [last, edge, area, long] = [svg("rect", { class: "square-of last" }), line("side"), said(), said()];
  const [first, second, third] = [0, 1, 2].map(() => said("", "note-word"));
  const now = { away: 0, square: 0, last: 0 };
  return {
    node: [stem.node, rows.map((one) => [one.stick, one.dot, one.value, one.says]), squares.map((one) => [one.node, one.says]), last, edge, area, long, first, second, third],
    set(stage, passed) {
      Object.assign(now, { away: follow(now.away, stage > 0 ? 1 : 0, passed * 6), square: follow(now.square, stage > 1 ? 1 : 0, passed * 6), last: follow(now.last, stage > 2 ? 1 : 0, passed * 6) });
      stem.put(MIDDLE, TOP - 28, TOP + (values.length - 0.5) * STEP, stage > 0 ? `${names.mean} ${middle}` : "");
      rows.forEach(({ stick, dot, says }, n) => {
        const x = MIDDLE + away[n] * unit;
        stick.setAttribute("d", `M${MIDDLE} ${y(n)}H${(MIDDLE + (x - MIDDLE) * now.away).toFixed(1)}`);
        dot.setAttribute("cx", x);
        put(says, x + (away[n] < 0 ? -24 : 24), y(n) + 9, stage > 0 ? minus(away[n]) : "", away[n] < 0 ? "end" : "start");
      });
      squares.forEach(({ node, says }, n) => {
        const size = Math.abs(away[n]) * unit * now.square;
        lay(node, { y: FLOOR - size, width: size, height: size });
        node.style.display = size > 2 ? "" : "none";
        const inside = Math.abs(away[n]) * unit > 60;
        put(says, starts[n] + (Math.abs(away[n]) * unit) / 2, inside ? FLOOR - (Math.abs(away[n]) * unit) / 2 + 9 : FLOOR - Math.abs(away[n]) * unit - 10, now.square > 0.9 ? String(away[n] ** 2) : "");
      });
      const size = side * now.last;
      lay(last, { x: 150, y: LAST - size, width: size, height: size });
      last.style.display = size > 2 ? "" : "none";
      edge.setAttribute("d", stage > 3 ? `M150 ${LAST}H${150 + side}` : "");
      put(area, 150 + side / 2, LAST - side / 2 + 9, now.last > 0.9 ? String(spread(values) ** 2) : "");
      put(long, 150 + side / 2, LAST + 32, stage > 3 ? `${spread(values)} ${measure}` : "");
      put(first, 400, TOP + values.length * STEP + 4, stage > 0 ? fill(names.away, measure) : "");
      put(second, 400, FLOOR + 34, stage > 1 ? fill(names.squares, measure) : "");
      put(third, 172 + side, LAST - side / 2 + 9, stage > 2 ? names.side : "", "start");
    },
  };
}

/** Rings to shoot at, and where the shots went. */
const target = (x, y, shots) => svg("g", { transform: `translate(${x} ${y})` }, [92, 62, 32].map((r) => svg("circle", { class: "ring", r })), svg("circle", { class: "bull", r: 7 }), shots.map(([dx, dy]) => svg("circle", { class: "heap-dot", cx: dx, cy: dy, r: 8 })));
const PRECISE = [[40, -36], [52, -30], [46, -48], [34, -26], [58, -44], [44, -20], [30, -42]];
const ACCURATE = [[-52, 12], [38, -44], [20, 54], [-28, -48], [64, 14], [-34, 42], [-8, -30]];

export const SCENES = {
  "learn-0": (names) => { // the number on the plate never stands still, and after the answer each reading falls onto the scale
    const pile = heap({ ...MM, top: 330, foot: 590, name: names.readings });
    const says = said("", "reads-word");
    return {
      long: FOREVER,
      node: [facing({ floor: 250 }), says, pile.node],
      update(time, { tried }) {
        const falling = tried && time * RATE < READINGS.length;
        put(says, 480, 88, `${READINGS[Math.floor(falling ? time * RATE : time / 0.6) % READINGS.length]} mm`);
        pile.put(READINGS, tried ? time * RATE : 0);
      },
    };
  },
  "learn-1": (names) => {
    const pile = heap({ ...MM, name: names.readings });
    const says = said("", "sum-word on-stage");
    let shown = 0;
    return {
      node: [pile.node, says],
      update(_, { amount, bars }, passed) {
        const goal = amount + 5; // until the last one has fallen
        shown = shown > goal ? goal : Math.min(goal, shown + passed * RATE);
        pile.put(READINGS, shown);
        pile.dots.forEach((dot, n) => n >= amount && (dot.style.display = "none"));
        pile.bars(bars && amount === 100);
        put(says, 400, 56, fill(names.count, amount));
      },
    };
  },
  "learn-2": (names) => {
    const x = (mm) => 80 + (mm - 500) * 9.4;
    const [BEAM, SCALE_AT] = [360, 560];
    const dots = FIVE.map((_, n) => svg("circle", { class: `heap-dot ${n === 1 ? "chosen" : ""}`, r: 21 }));
    const [post, words] = [line("pivot"), said("", "sum-word on-stage")];
    let seen = 520;
    return {
      node: [line("chart-axes", `M50 ${SCALE_AT}H750${[500, 510, 520, 530, 540, 550, 560, 570].map((mm) => `M${x(mm)} ${SCALE_AT}v12`).join("")}`), [500, 510, 520, 530, 540, 550, 560, 570].map((mm) => text(x(mm), SCALE_AT + 42, mm, { class: "chart-word" })), text(400, SCALE_AT + 86, names.mm, { class: "note-word" }), line("balance-beam", `M60 ${BEAM}H752`), post, dots, words],
      update(_, { fifth }, passed) {
        const all = FIVE.map((value, n) => (n === 1 ? fifth : value));
        seen = follow(seen, mean(all), passed * 8);
        const levels = {};
        all.forEach((value, n) => {
          levels[value] = (levels[value] ?? -1) + 1;
          lay(dots[n], { cx: x(value), cy: BEAM - 30 - levels[value] * 44 });
        });
        post.setAttribute("d", `M${x(seen)} ${BEAM + 9}l34 62h-68Z`);
        put(words, x(seen), BEAM + 116, `${names.mean} ${mean(all)}`);
      },
    };
  },
  "learn-3": (names) => {
    const pile = heap({ from: 240, to: 1560, bin: 40, marks: [500, 1000, 1500], name: names.readings, top: 250, most: 9 });
    const [middle, half] = [marker("of-mean"), marker("of-median")];
    const tables = {};
    let seen = 520;
    return {
      node: [half.node, middle.node, pile.node],
      update(_, { wild, tried }, passed) {
        const all = (tables[wild] ??= [...NINE, wild]);
        pile.put(all);
        pile.dots[9].classList.add("wild");
        seen = tried ? follow(seen, mean(all), passed * 6) : 520;
        middle.put(pile.x(seen), 110, 580, tried ? `${names.mean} ${mean(all)}` : "", "start");
        half.put(pile.x(median(all)), 190, 580, tried ? `${names.median} ${median(all)}` : "", "end");
      },
    };
  },
  "learn-4": (names) => {
    const own = byHand(names, FIVE, { unit: 8, measure: "mm" });
    return { node: own.node, update: (_, { stage }, passed) => own.set(stage, passed) };
  },
  "learn-5": (names) => {
    const scale = { ...MM, from: 475, to: 565, top: 130 };
    const pile = heap({ ...scale, name: names.readings });
    const [strip, middle, over, says] = [band(), marker("of-mean"), line("bell-line"), said("", "sum-word on-stage")];
    const heaps = { bell: READINGS, loose: LOOSE };
    for (const kind of Object.keys(heaps)) heaps[kind] = [...heaps[kind]].sort((a, b) => a - b); // so that in each column those outside lie together
    let seen = 0;
    return {
      node: [strip.node, middle.node, pile.node, over, says],
      update(_, { times, kind }, passed) {
        const all = heaps[kind];
        const [at, wide] = [mean(all), spread(all)];
        seen = Math.abs(seen - times) < 0.01 ? times : follow(seen, times, passed * 7);
        pile.put(all);
        pile.dots.forEach((dot, n) => dot.classList.toggle("outside", Math.abs(all[n] - at) > seen * wide));
        strip.put(pile.x(Math.max(465, at - seen * wide)), pile.x(Math.min(575, at + seen * wide)), 112, 580);
        middle.put(pile.x(at), 112, 580, " ");
        over.setAttribute("d", kind === "loose" ? "" : bellLine(pile, { middle: at, wide, count: 100, bin: 5, foot: 580 }));
        put(says, 400, 76, fill(names.band, times));
      },
    };
  },
  "learn-6": (names) => { // the band stays, and the heaps change
    const pile = heap({ ...MM, bin: 2, top: 170, most: 26, name: names.readings });
    const heaps = Object.fromEntries(Object.entries({ single: 1, double: 0.5, limit: 1 / 3 }).map(([kind, share]) => [kind, READINGS.map((value) => SENSOR.mean + (value - SENSOR.mean) * share)]));
    const [strip, sheet, says] = [band(), said("", "sum-word on-stage"), said()];
    return {
      long: FOREVER,
      node: [strip.node, pile.node, sheet, says],
      update(time, { pm }) {
        const all = heaps[pm];
        const outside = all.map((value) => Math.abs(value - SENSOR.mean) > 10.001);
        pile.put(all, time * 80);
        pile.dots.forEach((dot, n) => dot.classList.toggle("outside", outside[n]));
        strip.put(pile.x(510), pile.x(530), 160, 580);
        put(sheet, 400, 64, `520 ± 10 mm ${{ single: "(1σ)", double: "(2σ)", limit: "max." }[pm]}`);
        put(says, 400, 112, fill(names.outside, outside.filter(Boolean).length));
      },
    };
  },
  "learn-7": (names) => {
    const scale = { from: 490, to: 550, bin: 1, marks: [490, 500, 510, 520, 530, 540, 550] };
    const above = heap({ ...scale, top: 60, foot: 178, most: 10, name: names.readings });
    const below = heap({ ...scale, top: 300, foot: 586, most: 32 });
    const strips = [band(), band()];
    const [says, asks] = [said("", "note-word"), said("?", "reads-word")];
    return {
      long: FOREVER,
      node: [strips.map((one) => one.node), above.node, below.node, says, asks],
      update(time, { size, tried }) {
        above.put(MEANS[1]);
        below.put(MEANS[size], tried ? time * 60 : 0);
        [[above, 1, 60, 178], [below, size, 300, 586]].forEach(([own, n, top, foot], at) => {
          const [middle, wide] = [mean(MEANS[n]), at && !tried ? 0 : spread(MEANS[n])];
          strips[at].put(own.x(middle - wide), own.x(middle + wide), top, foot);
        });
        put(says, 400, 672, fill(names.means, tried ? size : 4));
        put(asks, 400, 470, tried ? "" : "?");
      },
    };
  },
  "learn-8": (names) => {
    const [FROM, METRE, FLOOR] = [180, 275, 470];
    const [road, car, watch] = [lane({ y: FLOOR, from: FROM, metre: METRE }), rider({ y: FLOOR, from: FROM, metre: METRE }), clock({ x: 700, y: 70 })];
    const taken = Array.from({ length: 100 }, (_, n) => svg("circle", { class: "heap-dot", cx: 136 + (n % 25) * 22, cy: 160 + Math.floor(n / 25) * 26, r: 8 }));
    const [says, blind] = [said("", "sum-word on-stage"), said("", "driven-words")];
    const own = {
      long: 1,
      node: [road.node, line("corridor-wall", `M${FROM + 2 * METRE} ${FLOOR}v-124`), [0, 1, 2].map((way) => text(FROM + way * METRE, FLOOR + 70, way === 2 ? "2 m" : way, { class: "chart-word" })), car.node, watch.node, taken, says, blind],
      update(time, { wanted }) {
        const count = enough(SENSOR.spread, wanted);
        const all = cost(count);
        own.long = all.seconds;
        const share = Math.min(1, time / all.seconds);
        taken.forEach((dot, n) => (dot.style.display = n < Math.round(share * count) ? "" : "none"));
        watch.show(time);
        car.to(share * all.way);
        road.strip(share * all.way);
        put(says, 300, 86, fill(names.count, count));
        put(blind, 400, FLOOR + 126, share === 1 ? fill(names.blind, all.way.toFixed(2)) : "");
      },
    };
    return own;
  },
  "learn-9": (names) => {
    const pile = heap({ ...MM, top: 130, foot: 330, name: names.readings });
    const [middle, tape, shift, says] = [marker("of-mean"), marker("of-tape"), line("shift"), said()];
    const before = svg("g", {}, facing({ floor: 640 }), svg("rect", { class: "tape-body", x: 262, y: 652, width: 440, height: 24 }), line("tape-marks", Array.from({ length: 23 }, (_, n) => `M${262 + n * 20} 652v${n % 5 ? 9 : 15}`).join("")), text(482, 556, "? mm", { class: "reads-word" }));
    const after = svg("g", {}, target(200, 535, PRECISE), target(600, 535, ACCURATE), text(200, 668, names.precise, { class: "beside-word" }), text(600, 668, names.accurate, { class: "beside-word" }));
    return {
      node: [middle.node, tape.node, pile.node, shift, says, before, after],
      update(_, { tried }) {
        const [from, to] = [pile.x(SENSOR.truth), pile.x(SENSOR.mean)];
        pile.put(READINGS);
        middle.put(to, 96, 330, `${names.mean} 520`, "start");
        tape.put(from, 96, 330, tried ? names.tape : "", "end");
        shift.setAttribute("d", tried ? `M${from + 6} 76H${to - 6}m-16 -11l16 11l-16 11` : "");
        put(says, (from + to) / 2, 54, tried ? names.offset : "");
        before.style.display = tried ? "none" : "";
        after.style.display = tried ? "" : "none";
      },
    };
  },
  "practice-0": (names) => {
    const own = byHand(names, SCALE, { unit: 14, measure: "g" });
    return { node: own.node, update: (_, { told }, passed) => own.set(told ? 4 : 0, passed) };
  },
  "practice-1": (names) => {
    const scale = { from: -40, to: 40, bin: 2, marks: [-36, -24, -12, 0, 12, 24, 36], show: (value) => String(value).replace("-", "−") };
    const own = heap({ ...scale, top: 130, most: 27, name: names.mm });
    const lines = [[WISH.spread, "bell-line wide-one"], [WISH.wanted, "bell-line"]].map(([wide, kind]) => line(kind, bellLine(own, { middle: 0, wide, count: 100, bin: 2, foot: 580 })));
    const block = svg("g", {}, Array.from({ length: enough(WISH.spread, WISH.wanted) }, (_, n) => svg("circle", { class: "heap-dot", cx: 130 + (n % 4) * 34, cy: 130 + Math.floor(n / 4) * 34, r: 13 })), text(181, 296, "4 × 4", { class: "beside-word" }));
    return {
      node: [own.node, lines, text(620, 420, names.wide, { class: "beside-word" }), text(530, 170, names.wish, { class: "beside-word" }), block],
      update: (_, { told }) => (block.style.display = told ? "" : "none"),
    };
  },
  "practice-2": (names) => {
    const scale = { from: -30, to: 30, bin: 1, marks: [-15, 0, 15], show: (value) => String(value).replace("-", "−"), most: 13 };
    const piles = [heap({ ...scale, top: 130, foot: 280 }), heap({ ...scale, top: 440, foot: 590 })];
    const strips = [band(), band()];
    const values = [0.5, 1].map((share) => READINGS.map((value) => (value - SENSOR.mean) * share));
    const says = said();
    strips.forEach((strip, n) => strip.put(piles[n].x(n ? -SHEETS.sigma : -SHEETS.limit), piles[n].x(n ? SHEETS.sigma : SHEETS.limit), n ? 420 : 110, n ? 590 : 280));
    const edges = line("goal-line", [[110, 280], [420, 590]].flatMap(([top, foot]) => [-SHEETS.limit, SHEETS.limit].map((mm) => `M${piles[0].x(mm)} ${top}V${foot}`)).join(""));
    return {
      long: FOREVER,
      node: [strips.map((one) => one.node), edges, piles.map((one) => one.node), text(400, 76, `A: ± ${SHEETS.limit} mm max.`, { class: "sum-word on-stage" }), text(400, 388, `B: ± ${SHEETS.sigma} mm (1σ)`, { class: "sum-word on-stage" }), says],
      update(time, { tried }) {
        const outside = values[1].map((value) => Math.abs(value) > SHEETS.limit);
        piles.forEach((pile, n) => pile.put(values[n], tried ? time * 80 : 0));
        piles[1].dots.forEach((dot, n) => dot.classList.toggle("far", outside[n]));
        put(says, 400, 680, tried ? fill(names.outside, outside.filter(Boolean).length) : "");
      },
    };
  },
  "practice-3": (names) => {
    const pile = heap({ from: 770, to: 1030, bin: 10, marks: [800, 900, 1000], top: 330, foot: 590, name: names.readings });
    const middle = marker("of-mean");
    const good = TWENTY.filter((value) => value < 900);
    return {
      node: [text(400, 56, names.unsorted, { class: "note-word" }), TWENTY.map((value, n) => text(160 + (n % 5) * 120, 108 + Math.floor(n / 5) * 44, value, { class: "beside-word" })), middle.node, pile.node],
      update(_, { picked }) {
        pile.put(TWENTY);
        pile.dots.forEach((dot, n) => dot.classList.toggle("wild", picked === 1 && TWENTY[n] > 900));
        const at = mean(picked === 1 ? good : TWENTY);
        middle.put(pile.x(at), 330, 590, picked === null || picked === 2 ? "" : `${names.mean} ${at.toFixed(0)}`, "start");
      },
    };
  },
};
