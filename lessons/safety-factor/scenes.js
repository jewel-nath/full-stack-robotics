// A line that says what a part bears, and under it the blocks of what is asked: how many fit is the safety factor.

import { weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { ARM, BATTERY, BLUNT, BORNE, HEAP, HOOK, LATE, MOTOR, PART, PRINT, SHARP, asked, deepest, dip, forgot, knock, motors, needs, one, sag, show, snaps, stress, weighs } from "./safety.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word", anchor = "middle") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
const MOST = 24; // blocks that are drawn at most
const DRAWN = 3; // how many times as far as in truth an arm is drawn to sink

/** The line at `top`, and blocks on a floor at `foot`. In `set` each number is a share of what is borne: one block, and `ends`, how many blocks high each of its parts reaches. `room` shows how many more would fit. `side` is where the words of the line stand. */
export function stack({ x, wide = 130, top = 170, foot = 620, side = "left" }) {
  const parts = [0, 1, 2, 3].map((n) => rect(`asked part-${n}`, x - wide / 2, foot, wide, 0));
  const [over, cuts, free, limit, floor, says] = [rect("too-much", x - wide / 2, 0, wide, 0), line("block-cuts"), line("free-blocks"), line("goal-line", `M${x - wide / 2 - 22} ${top}H${x + wide / 2 + 22}`), line("floor-line", `M${x - wide / 2 - 24} ${foot}H${x + wide / 2 + 24}`), text(0, 0, "", { class: "beside-word" })];
  const place = { left: [x - wide / 2 - 30, top + 9, "end"], right: [x + wide / 2 + 30, top + 9, "start"], above: [x, top - 18, "middle"] }[side];
  let seen = null;
  const y = (share) => foot - share * (foot - top);
  return {
    node: svg("g", {}, free, parts, over, cuts, floor, limit, says),
    y,
    /** The middle of a part, for the words beside it. */
    middle: (n) => y(((n ? seen.ends[n - 1] : 0) + seen.ends[n]) * 0.5 * seen.each),
    set(each, ends, words = "", { passed = 1, room = true } = {}) {
      const full = [0, 1, 2, 3].map((n) => ends[n] ?? ends.at(-1));
      seen = seen ? { each: follow(seen.each, each, passed * 7), ends: seen.ends.map((end, n) => follow(end, full[n], passed * 7)) } : { each, ends: full };
      const height = seen.ends[3] * seen.each;
      parts.forEach((part, n) => {
        const [from, to] = [n ? seen.ends[n - 1] : 0, seen.ends[n]].map((end) => y(end * seen.each));
        lay(part, { y: to, height: Math.max(0, from - to) });
      });
      lay(over, { y: y(height), height: Math.max(0, top - y(height)) });
      cuts.setAttribute("d", Array.from({ length: Math.min(MOST, Math.ceil(seen.ends[3] - 0.02)) }, (_, n) => (n ? `M${x - wide / 2} ${y(n * seen.each)}h${wide}` : "")).join(""));
      cuts.style.strokeWidth = Math.min(5, seen.each * (foot - top) * 0.18);
      const fits = Math.floor(1 / seen.each + 0.001);
      free.setAttribute("d", room ? Array.from({ length: Math.min(MOST, fits) }, (_, n) => (n + 1 > seen.ends[3] ? `M${x - wide / 2} ${y(n * seen.each)}V${y((n + 1) * seen.each)}h${wide}V${y(n * seen.each)}` : "")).join("") : "");
      put(says, place[0], place[1], words, place[2]);
    },
  };
}

/** The arm that grows out of its block, from (x, y) to the right, `mm` units for each millimetre. `set` bends its tip down by `sink` units and gives back where its upper edge is there. */
function rooted({ x, y, mm, back = 60, long = ARM.long }) {
  const [body, crack] = [line("bar-body plastic"), line("crack")];
  return {
    node: svg("g", {}, body, crack),
    set({ high = ARM.high, radius = BLUNT, sink = 0, broken = false }) {
      const round = Array.from({ length: 9 }, (_, n) => (n * Math.PI) / 16).map((turn) => [radius * (1 - Math.cos(turn)), high / 2 + radius * (1 - Math.sin(turn))]);
      const edge = [...round, ...Array.from({ length: 24 }, (_, n) => [radius + ((long - radius) * (n + 1)) / 24, high / 2])];
      const down = (along) => sink * ((3 * (along / long) ** 2 - (along / long) ** 3) / 2);
      const place = (way) => edge.map(([along, up]) => `${(x + along * mm).toFixed(1)} ${(y - way * up * mm + down(along)).toFixed(1)}`);
      body.setAttribute("d", `M${x - back} ${y - high * mm}H${x}L${place(1).join("L")}L${place(-1).reverse().join("L")}L${x} ${y + high * mm}H${x - back}Z`);
      crack.setAttribute("d", broken ? `M${x + 3} ${y - (high / 2) * mm - 6}l5 ${high * mm * 0.4}l-7 ${high * mm * 0.3}l5 ${high * mm * 0.3 + 12}` : "");
      return y - (high / 2) * mm + sink;
    },
  };
}

/** A box of 1 kg that stands on (x, y), on a string or without one. */
function box() {
  const [string, body, says] = [line("string"), rect("weight-block", -38, -62, 76, 62, 5), text(0, -22, "1 kg", { class: "weight-says" })];
  const node = svg("g", {}, string, body, says);
  return {
    node,
    set(x, y, held) {
      string.setAttribute("d", held ? `M0 -62V${-y}` : "");
      node.setAttribute("transform", `translate(${x} ${y.toFixed(1)})`);
    },
  };
}

/** The arm on which 1 kg is let go, beside its blocks. `of(time, state)` says how deep it is, in times the depth at rest, how deep it was at most, and whether it broke. The `first` screen has no numbers of the later ones yet. */
function falling(names, of, long, first = false) {
  const [X, Y, MM] = [110, 390, 1.75];
  const [body, load, blocks] = [rooted({ x: X, y: Y, mm: MM }), box(), stack({ x: 660 })];
  const [rest, still, says, small] = [line("goal-line"), said("", "note-word", "start"), said("", "sum-word on-stage"), text(285, 672, names.drawn, { class: "note-word" })];
  return {
    long,
    node: [body.node, rest, load.node, blocks.node, still, says, small],
    update(time, state) {
      const { deep, most, held = false, done = false, broken = false } = of(time, state);
      const unit = sag() * MM * DRAWN;
      const tip = body.set({ radius: SHARP, sink: Math.max(0, broken ? 1 : deep) * unit, broken });
      const flat = Y - (ARM.high / 2) * MM;
      load.set(X + ARM.long * MM - 34, broken ? 612 : deep < 0 ? flat + deep * sag() * MM : tip - 4, held);
      rest.setAttribute("d", first ? "" : `M${X + ARM.long * MM - 90} ${flat + unit}h124`);
      put(still, X + ARM.long * MM + 42, flat + unit + 9, first ? "" : names.still, "start");
      const each = stress({ radius: SHARP }) / BORNE.worst;
      blocks.set(each, [Math.max(0, most)], first ? names.kilos : names.mega.replace("{n}", BORNE.worst));
      put(says, broken ? 220 : 285, 600, broken ? names.broke : done && !first ? names.times.replace("{n}", show(most)) : "");
    },
  };
}
/** How deep a fall takes the arm, now and at most so far, and whether it broke. */
function fell(time, fall) {
  const [deep, peak, broken] = [dip(time, fall), knock(fall), time > snaps(fall)];
  const done = broken || time > deepest(fall);
  return { deep, most: done ? peak : Math.max(0, deep), done, broken };
}

/** Two lines side by side: the worst moment, and every day. `of(state)` gives MPa of one bare load, the factors needed, and whether the second is still secret. */
function two(names, xs, of, more = {}) {
  const [top, foot] = [430, 640];
  const both = xs.map((x) => stack({ x, top, foot, wide: more.wide ?? 120 }));
  const heads = [names.worst, names.daily].map((words, n) => text(xs[n], 684, words, { class: "beside-word" }));
  const secret = said("?", "sum-word on-stage");
  return {
    node: [both.map((one) => one.node), heads, secret],
    set(state, passed) {
      const { plain, need, hidden = false, each = plain } = of(state);
      [BORNE.worst, BORNE.daily].forEach((borne, n) => {
        const own = Array.isArray(each) ? each[n] : each;
        const none = hidden && n === 1;
        both[n].set(none ? 0.0001 : own / borne, [Math.min(1, need[n]), need[n]], names.mega.replace("{n}", borne), { passed, room: !none });
      });
      put(secret, xs[1], 550, hidden ? "?" : "");
    },
  };
}

/** Two joints with their motors, whose size follows their weight. */
function joints(names) {
  const [Y, STEP] = [330, 235];
  const beam = line("arm-line", `M150 ${Y}H${150 + 2 * STEP}`);
  const [elbow, shoulder] = [0, 1].map(() => rect("motor-box", 0, 0, 0, 0, 8));
  const [load, spans, words] = [weight(), [distance(), distance()], [said("", "sum-word on-stage"), said("", "sum-word on-stage")]];
  let seen = 1;
  spans.forEach((span, n) => span.set(150 + n * STEP, 150 + (n + 1) * STEP, 190, "20 cm"));
  const place = (node, x, grams) => {
    const side = 5.2 * Math.sqrt(grams); // so that its face grows with its weight
    lay(node, { x: x - side / 2, y: Y - side / 2, width: side, height: side });
    return side / 2;
  };
  return {
    node: [load.node, beam, shoulder, elbow, words, spans.map((span) => span.node), text(150, 520, names.shoulder, { class: "beside-word" }), text(150 + STEP, 520, names.elbow, { class: "beside-word" })],
    update(_, { factor }, passed) {
      seen = follow(seen, factor, passed * 7);
      const now = motors(seen);
      place(shoulder, 150, now.shoulder);
      place(elbow, 150 + STEP, now.elbow);
      load.set(150 + 2 * STEP, Y, "1 kg", 1);
      put(words[0], 150, 566, `${show(motors(factor).shoulder, 0)} g`);
      put(words[1], 150 + STEP, 566, `${show(motors(factor).elbow, 0)} g`);
    },
  };
}

/** The customs on one ruler from 0 to 10. */
function customs(names) {
  const [LEFT, EACH] = [90, 64];
  const at = (value) => LEFT + value * EACH;
  const row = ([key, from, to = from, kind = "breaks"], n) => {
    const y = 90 + n * 88;
    return svg("g", {}, text(at(0), y, names[key], { class: "beside-word", "text-anchor": "start" }), rect(`custom ${kind}`, at(0), y + 14, from * EACH, 30, 4), to > from ? rect(`custom ${kind} up-to`, at(from), y + 14, (to - from) * EACH, 30, 4) : [],
      text(at(to) + 12, y + 38, to > from ? `${from}–${to}` : from, { class: "beside-word", "text-anchor": "start" }));
  };
  return {
    node: [[["craft", 1.4], ["plane", 1.5], ["tank", 1.5, 1.5, "yields"], ["tank_too", 3, 4], ["glass", 3, 5], ["people", 10]].map(row), [0, 2, 4, 6, 8, 10].map((n) => text(at(n), 644, n, { class: "chart-word" })), line("chart-axes", `M${at(0)} 612H${at(10)}${Array.from({ length: 11 }, (_, n) => `M${at(n)} 606v14`).join("")}`),
      rect("custom breaks", 120, 660, 34, 26, 4), text(166, 682, names.breaks, { class: "note-word", "text-anchor": "start" }), rect("custom yields", 440, 660, 34, 26, 4), text(486, 682, names.yields, { class: "note-word", "text-anchor": "start" })],
    update() {},
  };
}

const PARTS = ["plain", "knocked", "forgotten", "print"];

/** The words beside each part of the blocks, from below to above, and never on each other. `sizes` are what they multiply by. */
function named(names, blocks, words, x, sizes) {
  let last = Infinity;
  words.forEach((word, n) => {
    const gone = n && sizes[n] === 1;
    const y = Math.min(blocks.middle(n) + 9, last - 37);
    if (!gone) last = y;
    put(word, x, y, gone ? "" : names[PARTS[n]].replace("{n}", show(sizes[n], 2)), "start");
  });
}

export const SCENES = {
  "learn-0": (names) => falling(names, (time, { tried }) => (tried ? fell(time, 30) : { deep: -30 / sag(), most: 0, held: true }), 4, true),
  "learn-1": (names) => {
    const [body, load, blocks] = [rooted({ x: 110, y: 300, mm: 1.75 }), weight(), stack({ x: 640 })];
    const says = said("", "sum-word on-stage");
    let seen = 1;
    return {
      node: [load.node, body.node, blocks.node, says],
      update(_, { kilo }, passed) {
        seen = follow(seen, kilo, passed * 7);
        const each = stress({ radius: SHARP, kilo }) / BORNE.worst;
        const broken = each > 1;
        const tip = body.set({ radius: SHARP, sink: Math.min(3.6, seen) * sag() * 1.75, broken });
        load.set(445, tip + 14, `${show(kilo)} kg`, 0.98 + seen * 0.08);
        blocks.set(each, [1], names.mega.replace("{n}", BORNE.worst), { passed });
        put(says, 280, 600, broken ? names.broke : names.fits.replace("{n}", show(1 / each)));
      },
    };
  },
  "learn-2": (names) => falling(names, (time, { way, fall }) => {
    if (way === "drop") return fell(time, fall);
    const deep = Math.min(1, time / 2);
    return { deep, most: deep, held: true, done: deep === 1 };
  }, 9),
  "learn-3": (names) => { // each dot is one print, on the MPa where it breaks
    const [LEFT, EACH, FOOT] = [80, 32, 560];
    const at = (mpa) => LEFT + (mpa - 40) * EACH;
    const heights = {};
    const dots = HEAP.map((mpa) => {
      const column = Math.round(mpa);
      heights[column] = (heights[column] ?? 0) + 1;
      return { mpa, node: svg("circle", { class: "print-dot", cx: at(column), cy: FOOT - 16 - (heights[column] - 1) * 29, r: 13 }) };
    });
    const [load, says, name] = [line("load-line"), said("", "sum-word on-stage"), said(names.load)];
    let seen = 42;
    return {
      node: [line("chart-axes", `M${LEFT - 20} ${FOOT}H${at(61)}${[42, 45, 48, 51, 54, 57, 60].map((mpa) => `M${at(mpa)} ${FOOT}v12`).join("")}`), [42, 45, 48, 51, 54, 57, 60].map((mpa) => text(at(mpa), FOOT + 44, mpa, { class: "chart-word" })), text(400, 660, names.breaks_at, { class: "note-word" }), dots.map((dot) => dot.node), load, name, says],
      update(_, { push }, passed) {
        seen = follow(seen, push, passed * 7);
        const weaker = dots.filter(({ mpa, node }) => {
          const gone = mpa < seen - 0.02;
          node.classList.toggle("gone", gone);
          return gone;
        }).length;
        load.setAttribute("d", `M${at(seen).toFixed(1)} ${FOOT}V130`);
        put(name, Math.max(130, at(seen)), 112, names.load);
        put(says, 400, 56, names.of_100.replace("{n}", weaker));
      },
    };
  },
  "learn-4": (names) => {
    const blocks = stack({ x: 330, wide: 170, top: 370 });
    const words = PARTS.map(() => said("", "beside-word", "start"));
    return {
      node: [blocks.node, words, text(330, 672, names.corner, { class: "note-word" })],
      update(_, { fall, grams, radius }, passed) {
        const [first, second] = [one(knock(fall)), one(forgot(grams))];
        const ends = [1, first, first * second, first * second * PRINT];
        blocks.set(stress({ radius }) / BORNE.worst, ends, names.mega.replace("{n}", BORNE.worst), { passed });
        named(names, blocks, words, 446, [1, first, second, PRINT]);
      },
    };
  },
  "learn-5": (names) => {
    const own = two(names, [240, 560], ({ tried }) => ({ plain: stress(), need: Object.values(needs()), hidden: !tried }));
    const [body, load] = [rooted({ x: 80, y: 90, mm: 1.7 }), weight()];
    return {
      long: 2 * Math.PI - 1.6,
      node: [load.node, body.node, own.node],
      update(time, state, passed) {
        load.set(406, body.set({ sink: 12 - 12 * Math.cos(time * 3) }) + 14, "1 kg", 0.75);
        own.set(state, passed);
      },
    };
  },
  "learn-6": (names) => {
    const own = two(names, [400, 690], ({ high }) => ({ plain: stress({ high }), need: Object.values(needs({ high })) }), { wide: 100 });
    const [X, Y, MM] = [150, 190, 9];
    const body = rooted({ x: X, y: Y, mm: MM, back: 90, long: 20 });
    const [tall, grams] = [said("", "sum-word on-stage", "start"), said("", "sum-word on-stage")];
    let seen = ARM.high;
    return {
      node: [body.node, own.node, tall, grams, text(150, 610, names.whole, { class: "note-word" })],
      update(_, state, passed) {
        const { high } = state;
        seen = follow(seen, high, passed * 7);
        body.set({ high: seen });
        put(tall, 346, Y + 12, `${high} mm`, "start");
        put(grams, 150, 570, `${show(weighs(high), 0)} g`);
        own.set(state, passed);
      },
    };
  },
  "learn-7": customs,
  "learn-8": joints,
  "learn-9": (names) => { // the large number on the label, and the one to count on
    const [motor, cell] = [stack({ x: 220, top: 470, side: "above" }), stack({ x: 580, top: 250, side: "above" })];
    const label = (x, y, words) => [line("label-line", `M${x - 100} ${y}H${x + 100}`), text(x, y - 16, words, { class: "note-word" })];
    const [stall, full] = [620 - (150 * MOTOR.stall) / MOTOR.rated, 620 - 370 / BATTERY.share];
    return {
      node: [label(220, stall, names.stall), motor.node, label(580, full, names.label), cell.node, text(220, 672, names.motor, { class: "beside-word" }), text(580, 672, names.battery, { class: "beside-word" })],
      update() {
        motor.set(MOTOR.asked / MOTOR.rated, [1, MOTOR.spare], names.rated, { room: false });
        cell.set(1, [1], names.counted, { room: false });
      },
    };
  },
  "practice-0": (names) => {
    const [blocks, says] = [stack({ x: 400, wide: 170, side: "above" }), said("", "beside-word", "start")];
    return {
      node: [blocks.node, says],
      update(_, { told }, passed) {
        blocks.set(HOOK.holds / HOOK.bears, [1], names.newton.replace("{n}", HOOK.bears), { passed, room: told });
        put(says, 510, blocks.middle(0) + 10, `${HOOK.holds} N`, "start");
      },
    };
  },
  "practice-1": (names) => {
    const [blocks, says] = [stack({ x: 400, wide: 170, side: "above" }), said("", "beside-word", "start")];
    return {
      node: [blocks.node, says],
      update(_, { told }, passed) {
        blocks.set(1 / PART.factor, [1], names.newton.replace("{n}", PART.bears), { passed });
        put(says, 510, blocks.middle(0) + 10, told ? `${PART.bears / PART.factor} N` : "? N", "start");
      },
    };
  },
  "practice-2": (names) => {
    const own = two(names, [240, 560], ({ told }) => ({ each: [LATE.worst, told ? LATE.daily * 0.6 : LATE.daily], need: [1, 1] }));
    return { node: own.node, update: (_, state, passed) => own.set(state, passed) };
  },
  "practice-3": (names) => {
    const blocks = stack({ x: 330, wide: 170, top: 250, side: "above" });
    const words = PARTS.map(() => said("", "beside-word", "start"));
    return {
      node: [blocks.node, words],
      update(_, { picked }, passed) {
        const less = [picked === 1 ? 1.5 : 3, picked === 0 ? 1.15 : 1.3, picked === 2 ? 1.1 : PRINT];
        const ends = less.reduce((all, more) => [...all, all.at(-1) * more], [1]);
        blocks.set(1 / 4.7, ends, names.enough, { passed, room: false });
        named(names, blocks, words, 446, [1, ...less]);
      },
    };
  },
};
