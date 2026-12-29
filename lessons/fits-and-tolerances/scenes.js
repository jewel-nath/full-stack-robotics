// The pictures of Learn and Practice: a heap of rings, two zones, what goes into what, a row of parts, holes from a datum, and a face and a hole that have to stay in their zones.

import { cutOpen } from "../drawing/bearing.js";
import { draggable } from "../drawing/drag.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { heap } from "../drawing/heap.js";
import { plate, view } from "../cad/shapes.js";
import { FACE, HAIR, HOLES, JOBS, MAKERS, PAIRS, PLACE, RING, RINGS, ROBOTS, ROW, TEN, THREE, TWENTY, WIDE, air, beside, fit, goesIn, inZone, kept, off, show, usual, worst } from "./fits.js";
import { fill, moved, path, room, said, seen, signed, zones } from "./zones.js";

const FOREVER = 1e6; // s: a scene that runs on and does not begin again
const minus = (value) => show(value, 2);
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
const flag = (letter, x, y) => svg("g", { class: "datum-flag", transform: `translate(${x} ${y})` }, svg("rect", { x: -20, y: -20, width: 40, height: 40 }), text(0, 10, letter));

/** The signs of a drawing in their frame: the sign itself, then what stands beside it, each in a box of its own. */
const SIGNS = { flat: "M-10 -8H16L8 8H-18Z", square: "M-15 10H15M0 10V-13", place: "M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M-16 0H16M0 -16V16" };
function frame(kind, words, x, y) {
  const wide = words.map((one) => 24 + one.length * 15);
  const ends = wide.reduce((all, one) => [...all, all.at(-1) + one], [56]);
  return svg("g", { class: "sign-frame", transform: `translate(${x - ends.at(-1) / 2} ${y})` }, svg("rect", { width: ends.at(-1), height: 46 }), path("", ends.slice(0, -1).map((at) => `M${at} 0V46`).join("")), svg("path", { d: SIGNS[kind], transform: "translate(28 23)" }), words.map((one, n) => text(ends[n] + wide[n] / 2, 33, one)));
}

/** The printed shaft that does not go into the printed hole, and after the answer the 100 rings on their scale. */
function rings(names) {
  const [X, TOP] = [400, 178];
  const pile = heap({ left: 80, right: 720, from: 9.69, to: 10.11, bin: 0.01, marks: [9.7, 9.8, 9.9, 10, 10.1], show: (value) => value.toFixed(1), top: 400, foot: 584, most: 14, name: names.rings });
  const rod = svg("g", {}, rect("fit-shaft", X - 62, -150, 124, 150, 3), text(X, -66, "10", { class: "on-part" }));
  const block = svg("g", {}, path("fit-hole", `M${X - 210} ${TOP}H${X - 61}V${TOP + 84}H${X - 210}ZM${X + 61} ${TOP}H${X + 210}V${TOP + 84}H${X + 61}Z`), text(X, TOP + 54, "10", { class: "beside-word" }));
  const drawn = svg("g", {}, path("goal-line", `M${pile.x(10)} 350V584`), text(pile.x(10), 340, names.drawn, { class: "beside-word" }));
  const [from, end] = RING.holes;
  const holes = svg("g", {}, rect("zone-box of-hole", pile.x(from), 318, pile.x(end) - pile.x(from), 18, 3), text((pile.x(from) + pile.x(end)) / 2, 304, fill(names.holes, { from, to: end }), { class: "beside-word" }));
  const asks = text(pile.x(9.88), 500, "?", { class: "big-question" });
  return {
    long: FOREVER,
    node: [rod, block, pile.node, drawn, holes, asks],
    update(time, { tried }) {
      const beat = (time % 2.4) / 2.4;
      const down = beat < 0.35 ? (beat / 0.35) ** 2 : beat < 0.7 ? 1 : 1 - (beat - 0.7) / 0.3;
      rod.setAttribute("transform", `translate(0 ${(TOP - 22 + 22 * down).toFixed(1)})`);
      pile.put(RINGS, tried ? time * 45 : 0);
      seen(holes, tried);
      seen(asks, !tried);
    },
  };
}

/** The same rings, and the zone in which they are good. */
function limits(names) {
  const [TOP, FOOT] = [150, 580];
  const pile = heap({ from: 9.74, to: 10.02, bin: 0.01, marks: [9.8, 9.9, 10], show: (value) => value.toFixed(1), top: TOP + 60, foot: FOOT, name: names.rings });
  const [band, edges, good, bad] = [rect("zone-good", 0, TOP, 0, FOOT - TOP), path("zone-edge"), said(names.good, "sum-word on-stage"), said()];
  let shown = 0;
  return {
    node: [band, edges, pile.node, good, bad],
    update(_, { limit }, passed) {
      shown = shown ? follow(shown, limit, passed * 8) : limit;
      const [from, end] = [pile.x(RING.mean - shown), pile.x(RING.mean + shown)];
      lay(band, { x: from, width: end - from });
      edges.setAttribute("d", `M${from} ${TOP}V${FOOT}M${end} ${TOP}V${FOOT}`);
      pile.put(RINGS);
      pile.dots.forEach((dot, n) => dot.classList.toggle("far", Math.abs(RINGS[n] - RING.mean) > limit + 1e-9));
      put(good, pile.x(RING.mean), TOP - 22, `${names.good}: ${kept(limit)}`);
      put(bad, 400, 60, fill(names.thrown, { n: RINGS.length - kept(limit) }));
    },
  };
}

/** Zones that can be moved, and ten pairs that somebody took blindly: a ring round a dot that is thinner, or fills it. */
function moving(names) {
  const own = zones(names, { zero: 322, unit: 6.8, marks: [-30, -20, -10, 0, 10, 20, 30], wide: 180 });
  const [verdict, both, step, count] = [said("", "sum-word on-stage"), said(), text(400, 602, names.pairs, { class: "note-word" }), said()];
  const pairs = PAIRS.map((_, n) => svg("circle", { class: "pair-shaft", cx: 175 + n * 50, cy: 635 }));
  const around = PAIRS.map((_, n) => svg("circle", { class: "pair-hole", cx: 175 + n * 50, cy: 635, r: 18 }));
  let at = null;
  return {
    node: [own.node, verdict, both, text(400, 570, names.step, { class: "note-word" }), step, around, pairs, count],
    update(_, { shift }, passed) {
      at = at === null || Math.abs(at - shift) < 0.05 ? shift : follow(at, shift, passed * 8);
      own.set(TEN.H7, [at, at + WIDE]);
      const now = [shift, shift + WIDE];
      const { least, most } = air(TEN.H7, now);
      put(verdict, 400, 44, names[fit(TEN.H7, now)]);
      put(both, 400, 82, `${room(names, least)} … ${room(names, most)}`);
      const thick = PAIRS.map(([one, other]) => inZone(TEN.H7, one) < inZone(now, other));
      pairs.forEach((one, n) => {
        one.setAttribute("r", thick[n] ? 18 : 10);
        one.classList.toggle("tight", thick[n]);
      });
      const tight = thick.filter(Boolean).length;
      put(count, 400, 687, `${fill(names.has_air, { n: 10 - tight })}, ${fill(names.too_thick, { n: tight })}`);
    },
  };
}

/** 10 H7/g6 with its five parts, and what each one says about the zones. */
function reading(names) {
  const own = zones(names, { zero: 400, unit: 11, marks: [-20, -10, 0, 10, 20], wide: 150 });
  own.set(TEN.H7, TEN.g6);
  const PARTS = [["size", "10", 236], ["hole", "H", 330], ["seven", "7", 378], ["slash", "/", 420], ["shaft", "g", 464], ["six", "6", 510]];
  const signs = PARTS.map(([name, words, x]) => ({ name, node: svg("g", { class: "code-sign" }, rect("code-lit", x - (words.length > 1 ? 46 : 23), 30, words.length > 1 ? 92 : 46, 74, 10), text(x, 88, words)) }));
  const [lit, says] = [path("zone-lit"), said("", "beside-word", "start")];
  const [left, right] = [[own.left, own.left + own.wide], [own.right, own.right + own.wide]];
  const across = ([from, end], um) => `M${from} ${own.y(um)}H${end}`;
  const upright = ([, end], [from, to]) => `M${end + 12} ${own.y(from)}V${own.y(to)}m-9 0h18M${end + 3} ${own.y(from)}h18`;
  const LIT = {
    size: [`M${own.left - 14} ${own.y(0)}H${own.right + own.wide}`, "", 0], hole: [across(left, 0), names.begins, 0], seven: [upright(left, TEN.H7), fill(names.wide, { n: 15 }), 7],
    shaft: [across(right, -5), names.ends, -5], six: [upright(right, TEN.g6), fill(names.wide, { n: 9 }), -9.5],
  };
  return {
    node: [signs.map(({ node }) => node), own.node, lit, says, text(400, 678, names.step, { class: "note-word" })],
    update(_, { sign }) {
      const [d, words, um] = LIT[sign];
      signs.forEach(({ name, node }) => node.classList.toggle("lit", name === sign));
      lit.setAttribute("d", d);
      if (sign === "hole") put(says, own.left + own.wide / 2, own.y(0) + 40, words, "middle");
      else if (sign === "seven") put(says, own.left + own.wide + 34, own.y(um) + 9, words, "start");
      else if (sign === "shaft") put(says, own.right + own.wide + 10, own.y(um) + 40, words, "start");
      else put(says, own.right + own.wide + 34, own.y(um) + 9, words, "start");
    },
  };
}

/** Five jobs: the thing slides, is pushed or is pressed into its place, and beside it stand the zones. */
function jobs(names) {
  const [X, Y] = [225, 330]; // the middle of the block
  const LID = 175; // so far the box and its lid stand to the right, for they have no zones beside them
  const own = zones(names, { x: 640, zero: 330, unit: 6, marks: [-20, -10, 0, 10, 20], wide: 84, size: "" });
  const block = (half) => path("fit-hole", `M${X - 60} ${Y - 170}h150V${Y - half}h-150ZM${X - 60} ${Y + half}h150V${Y + 170}h-150Z`);
  const stripes = path("shaft-stripes");
  const rod = (half) => rect("fit-shaft", -140, -half, 290, 2 * half, 4);
  const bearing = cutOpen({ hole: 8, outside: 22, wide: 7, ball: 4 }, 7.2);
  const push = path("pushes", "M-250 0h74m-20 -16l20 16l-20 16");
  const PLACES = {
    axle: { still: block(43), moves: [rod(38), stripes], fast: 0.7 }, pin: { still: block(38), moves: [rod(38), push], fast: 2.4 },
    hub: { still: [rect("tyre", X - 40, Y - 190, 110, 380, 16), rect("rim", X - 48, Y - 100, 126, 200, 8), rect("bearing-gap", X - 48, Y - 39.5, 126, 79)], moves: [rod(38)], fast: 1.5 },
    seat: { still: path("fit-hole", `M${X - 26} ${Y - 170}h116V${Y + 170}h-116v-90h52v-160h-52Z`), moves: [bearing.node], fast: 1, end: 0 },
    lid: { still: path("fit-hole", `M${X - 110} ${Y - 20}h14v150h192v-150h14v164h-220Z`), moves: [path("fit-shaft", "M-126 0h252v84h-12v-68h-228v68h-12Z")], fast: 1, down: true },
  };
  const all = Object.entries(PLACES).map(([name, { still, moves, ...rest }]) => {
    const [thing, node] = [svg("g", {}, moves), svg("g")];
    if (rest.down) node.setAttribute("transform", `translate(${LID} 0)`);
    node.append(...[name === "hub" ? [still, thing] : [thing, still]].flat(Infinity));
    return { name, thing, node, ...rest };
  });
  const [code, does, limits_] = [said("", "sum-word on-stage"), said(), said("", "note-word")];
  return {
    long: 5,
    node: [all.map(({ node }) => node), own.node, code, does, limits_],
    update(time, { job }) {
      const { hole, shaft, words } = JOBS[job];
      for (const { name, thing, node, fast, down, end = 0 } of all) {
        seen(node, name === job);
        if (name !== job) continue;
        const share = Math.min(1, Math.max(0, time - 0.2) / fast);
        const way = name === "pin" ? Math.floor(share * 5) / 5 + Math.min(1, ((share * 5) % 1) * 3) / 5 : 1 - (1 - share) ** 2; // a press pushes it on in strokes
        const gone = share >= 1 ? 1 : way;
        thing.setAttribute("transform", down ? `translate(${X} ${Y - 200 + 154 * gone})` : `translate(${X - 20 - 170 * (1 - gone) + (name === "seat" ? 20 : 0) + end} ${Y})`);
      }
      const turned = Math.max(0, time - 0.9) * 60;
      stripes.setAttribute("d", [0, 1, 2, 3].map((n) => ((((turned + n * 24) % 96) + 96) % 96) - 48).filter((y) => Math.abs(y) < 34).map((y) => `M-128 ${y}H-90`).join(""));
      seen(own.node, Boolean(hole));
      if (hole) own.set(hole, shaft, job === "seat" ? names.ring : undefined);
      put(code, 400, 60, words);
      put(does, hole ? X : X + LID, 566, names[job]);
      const zone = hole && air(hole, shaft);
      put(limits_, 400, 640, zone ? (zone.most <= 0 ? fill(names.thick, { n: `${show(-zone.most, 0)} … ${show(-zone.least, 0)}` }) : fill(names.air, { n: `${show(zone.least, 0)} … ${show(zone.most, 0)}` })) : "");
    },
  };
}

/** How wide a zone each way of making needs, all on one scale. Before the answer only the hole that is asked for. */
function makers(names) {
  const [MIDDLE, UNIT] = [400, 1.06];
  const bar = (um, kind, y, high = 46) => rect(`zone-box ${kind}`, MIDDLE - (um * UNIT) / 2, y, um * UNIT, high, 3);
  const rows = Object.entries(MAKERS).map(([name, [narrow, broad]], n) => {
    const y = [118, 246, 374, 520][n];
    return { name, node: svg("g", {}, broad && broad !== narrow ? bar(broad, "pale", y) : "", bar(narrow, name === "h7" ? "of-hole" : "of-shaft", y), text(80, y - 18, names[name], { class: "beside-word", "text-anchor": "start" }), text(720, y - 18, names[`zone_${name}`], { class: "note-word", "text-anchor": "end" })) };
  });
  return {
    node: [rows.map(({ node }) => node), bar(HAIR, "a-hair", 626, 14), text(MIDDLE, 676, names.hair, { class: "note-word" })],
    update: (_, { tried }) => rows.forEach(({ name, node }) => (node.style.opacity = tried || name === "h7" ? 1 : 0)),
  };
}

/** Parts between two walls, with what is too much or too little drawn ten times as large. */
function between(names) {
  const [LEFT, FLOOR, MM, HIGH] = [66, 420, 2.6, 116];
  const MIXED = [1, -0.5, 0.5, -1, 0.5, -0.5, 1, -0.5];
  const blocks = Array.from({ length: ROW.most }, () => ({ body: rect("fit-shaft", 0, FLOOR - HIGH, 0, HIGH, 3), says: said("", "on-part on-block") }));
  const [wall, over, gap, verdict] = [path("corridor-wall"), rect("too-much", 0, FLOOR - HIGH, 0, HIGH), path("empty"), said("", "sum-word on-stage")];
  const size = distance();
  const ends = Array(ROW.most).fill(30 * MM);
  return {
    node: [path("floor", `M-900 ${FLOOR + 2}H1700`), path("corridor-wall", `M${LEFT - 5} ${FLOOR}V${FLOOR - 200}`), wall, blocks.map(({ body, says }) => [body, says]), over, gap, size.node, verdict, text(400, 672, names.tens, { class: "note-word" })],
    update(_, { count, errors }, passed) {
      const each = blocks.map((_, n) => ROW.limit * { long: 1, less: -1, mixed: MIXED[n] }[errors]);
      const right = LEFT + count * ROW.long * MM;
      let x = LEFT;
      blocks.forEach(({ body, says }, n) => {
        ends[n] = follow(ends[n], (ROW.long + each[n] * 10) * MM, passed * 7);
        seen(body, n < count);
        if (n >= count) return put(says, 0, 0, "");
        put(says, (x + Math.min(x + ends[n], right)) / 2, FLOOR - HIGH / 2 + 8, signed(Number(each[n].toFixed(2))));
        lay(body, { x, width: ends[n] });
        x += ends[n];
      });
      const all = each.slice(0, count).reduce((sum, one) => sum + one, 0);
      wall.setAttribute("d", `M${right + 5} ${FLOOR}V${FLOOR - 200}`);
      lay(over, { x: right, width: Math.max(0, x - right) });
      gap.setAttribute("d", x < right - 1 ? `M${x} ${FLOOR - HIGH}H${right}V${FLOOR}H${x}Z` : "");
      size.set(LEFT, right, FLOOR + 76, fill(names.room, { n: count * ROW.long }));
      put(verdict, 400, 130, Math.abs(all) < 0.005 ? names.even : fill(all > 0 ? names.over : names.under, { n: Math.abs(all).toFixed(1) }));
    },
  };
}

/** 200 robots and how far off their rows are. */
function robots(names) {
  const [TOP, FOOT] = [150, 580];
  const pile = heap({ left: 70, right: 730, from: -1.1, to: 1.1, bin: 0.05, marks: [-1, -0.5, 0, 0.5, 1], show: minus, top: TOP, foot: FOOT, most: 52, name: names.robots });
  const near = usual(ROW.count);
  const band = svg("g", {}, rect("zone-good", pile.x(-near), TOP, pile.x(near) - pile.x(-near), FOOT - TOP), text(pile.x(0), TOP - 18, names.inside, { class: "sum-word on-stage" }));
  const far = [-1, 1].map((way) => svg("g", {}, path("goal-line", `M${pile.x(way * worst(ROW.count))} 110V${FOOT}`), text(pile.x(way) + way * 60, 92, names.worst, { class: "note-word", "text-anchor": way < 0 ? "start" : "end" })));
  const asks = text(pile.x(0), 380, "?", { class: "big-question" });
  far[0].lastChild.setAttribute("x", 20);
  far[1].lastChild.setAttribute("x", 780);
  return {
    long: FOREVER,
    node: [band, far, pile.node, asks],
    update(time, { tried, box }) {
      const all = ROBOTS[box];
      pile.put(all, tried ? time * 90 : 0);
      pile.dots.forEach((dot, n) => dot.classList.toggle("far", Math.abs(all[n]) > near));
      seen(band, tried);
      seen(asks, !tried);
    },
  };
}

/** A strip with five holes. Each has the zone in which its middle may lie, and wanders in it, as if it was made again and again. */
function holesInRow(names) {
  const [EDGE, MM, TOP, HIGH] = [84, 4.1, 300, 130];
  const x = (n) => EDGE + n * HOLES.apart * MM;
  const many = Array.from({ length: HOLES.count }, (_, n) => n + 1);
  const all = many.map((n) => ({ n, zone: rect("zone-good", 0, TOP - 16, 0, HIGH + 32), ring: svg("circle", { class: "strip-hole", r: 19, cy: TOP + HIGH / 2 }), dot: svg("circle", { class: "hole-dot", r: 6, cy: TOP + HIGH / 2 }) }));
  const sizes = many.map(() => distance());
  const [last, share] = [said("", "sum-word on-stage"), { now: 1 }];
  return {
    long: FOREVER,
    node: [rect("fit-shaft", EDGE, TOP, 5 * HOLES.apart * MM + 66, HIGH, 4), all.map(({ zone }) => zone), all.map(({ ring, dot }) => [ring, dot]), sizes.map(({ node }) => node), path("datum-edge", `M${EDGE} ${TOP - 26}V${TOP + HIGH + 26}`), flag("A", EDGE, TOP + HIGH + 50), last, text(400, 596, names.zone, { class: "note-word" }), text(400, 632, names.tens, { class: "note-word" })],
    update(time, { from }, passed) {
      share.now = follow(share.now, from === "chain" ? 1 : 0, passed * 6);
      let sum = 0;
      all.forEach(({ n, zone, ring, dot }) => {
        const wide = (share.now * off(n, "chain") + (1 - share.now) * off(n, "datum")) * 10 * MM;
        lay(zone, { x: x(n) - wide, width: 2 * wide });
        const own = HOLES.limit * Math.sin(time * (0.9 + n * 0.23) + n * 2);
        sum += own;
        const at = x(n) + (from === "chain" ? sum : own) * 10 * MM;
        for (const one of [ring, dot]) one.setAttribute("cx", at.toFixed(1));
      });
      sizes.forEach((one, n) => (from === "chain" ? one.set(x(n), x(n + 1), 214, "30") : one.set(EDGE, x(n + 1), 226 - n * 46, String((n + 1) * HOLES.apart))));
      sizes.forEach((one, n) => from === "datum" && lay(one.node.lastChild, { x: x(n + 1) - 28, y: 214 - n * 46 }));
      put(last, 400, 540, fill(names.last, { n: off(HOLES.count, from).toFixed(1) }));
    },
  };
}

/** A plate that is bowed, or a wall that leans, and the two lines between which its face has to stay. */
function crooked(names) {
  const [UNIT, L, FOOT] = [1000, 560, 560]; // units for a mm of the bend, how long the plate is, and where it lies
  const [body, face, edges, verdict] = [path("fit-shaft"), path("face-line"), path("zone-edge"), said("", "sum-word on-stage")];
  const zone = path("zone-good");
  const [floor, a] = [rect("fit-hole", 120, FOOT, 560, 44), flag("A", 640, FOOT + 22)];
  const frames = { flat: frame("flat", ["0.1"], 400, 28), square: frame("square", ["0.1", "A"], 400, 28) };
  let now = 0;
  return {
    node: [zone, floor, a, body, edges, face, Object.values(frames), verdict, text(400, 686, names.hundred, { class: "note-word" })],
    update(_, { shape, bent }, passed) {
      now = follow(now, bent, passed * 7);
      const [high, wide] = [now * UNIT, FACE.zone * UNIT];
      const flat = shape === "flat";
      if (flat) {
        const [left, y] = [400 - L / 2, 520];
        const arc = (up, back) => `Q400 ${(up - 2 * high).toFixed(1)} ${back ? left : left + L} ${up}`;
        body.setAttribute("d", `M${left} ${y}${arc(y, false)}V${y + 30}${arc(y + 30, true)}Z`);
        face.setAttribute("d", `M${left} ${y}${arc(y, false)}`);
        zone.setAttribute("d", `M60 ${y - wide}H740V${y}H60Z`);
        edges.setAttribute("d", `M60 ${y}H740M60 ${y - wide}H740`);
      } else {
        const [x, top] = [330, 130];
        body.setAttribute("d", `M${x} ${FOOT}L${(x + high).toFixed(1)} ${top}h-50L${x - 50} ${FOOT}Z`);
        face.setAttribute("d", `M${x} ${FOOT}L${(x + high).toFixed(1)} ${top}`);
        zone.setAttribute("d", `M${x} ${FOOT}V104H${x + wide}V${FOOT}Z`);
        edges.setAttribute("d", `M${x} ${FOOT}V104M${x + wide} ${FOOT}V104`);
      }
      for (const one of [floor, a]) seen(one, !flat);
      for (const [name, one] of Object.entries(frames)) seen(one, name === shape);
      put(verdict, 400, 650, bent <= FACE.zone + 1e-9 ? names.within : names.outside);
      verdict.classList.toggle("beyond", bent > FACE.zone + 1e-9);
    },
  };
}

/** The screw that stands still, and the hole that a hand drags. What is in the way of the screw is red. */
export const PULL = 0.36; // mm: so far the hole can be dragged to each side
function inPlace(names) {
  const [X, Y, MM] = [290, 322, 118];
  const [HOLE, SCREW, ZONE] = [PLACE.hole, PLACE.screw, PLACE.zone].map((one) => (one * MM) / 2);
  const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const clip = svg("clipPath", { id: "in-the-screw" }, svg("circle", { cx: X, cy: Y, r: SCREW }));
  const sheet = (kind) => svg("path", { class: kind, "fill-rule": "evenodd" });
  const [body, red] = [sheet("fit-shaft"), sheet("too-much")];
  const zone = { round: svg("circle", { class: "place-zone", cx: X, cy: Y, r: ZONE }), box: rect("place-zone", X - ZONE, Y - ZONE, 2 * ZONE, 2 * ZONE) };
  const [dot, grip] = [svg("circle", { class: "hole-dot", r: 8 }), svg("circle", { class: "pull-grip", cx: X, cy: Y, r: HOLE + 20 })];
  const [verdict, note] = [said("", "sum-word on-stage"), said()];
  const small = view(700, 236, 5.4);
  const own = {
    grip, at: (x, y) => [(x - X) / MM, (Y - y) / MM],
    node: [clip, body, svg("circle", { class: "screw-body", cx: X, cy: Y, r: SCREW }), svg("g", { "clip-path": "url(#in-the-screw)" }, red), zone.round, zone.box, dot, text(X, Y + 120, names.screw, { class: "beside-word" }), path("scale-bar", `M${X - 59} 588h${MM}m0 -9v18m${-MM} -18v18`), text(X + 74, 597, "1 mm", { class: "chart-word", "text-anchor": "start" }),
      svg("path", { class: "fit-shaft", d: plate(small), "fill-rule": "evenodd" }), svg("circle", { class: "chosen-hole", cx: small.x(-19.85), cy: small.y(8.8), r: 13 }), path("part-lead", `M${small.x(0)} ${small.y(-4)}V${small.y(-18)}V356`), flag("B", small.x(0), 376), flag("A", small.x(-14), 376), path("part-lead", `M${small.x(-14)} 356V${small.y(-13)}`), svg("circle", { class: "hole-dot", r: 6, cx: small.x(-14), cy: small.y(-13) }), frame("place", ["Ø 0.4", "A", "B"], 656, 440), text(656, 528, names.face_a, { class: "note-word" }), text(656, 560, names.hole_b, { class: "note-word" }), verdict, note, grip],
    update(_, { beside: [x, y], outline }) {
      const middle = [X + x * MM, Y - y * MM];
      const d = `M${X - 236} ${Y - 236}h472v472h-472Z${ring(...middle, HOLE)}`;
      for (const one of [body, red]) one.setAttribute("d", d);
      lay(dot, { cx: middle[0], cy: middle[1] });
      for (const [name, one] of Object.entries(zone)) seen(one, name === outline);
      put(verdict, 290, 652, goesIn(x, y) ? names.goes : names.jams);
      verdict.classList.toggle("beyond", !goesIn(x, y));
      put(note, 290, 692, fill(names.beside, { n: beside(x, y).toFixed(2) }));
    },
  };
  return own;
}

/** The zones of 20 H7/k6, and after the answer the two pairs that are furthest apart. */
function asked(names) {
  const own = zones(names, { zero: 420, unit: 13, marks: [0, 10, 20], wide: 170, size: "20 mm" });
  own.set(TWENTY.H7, TWENTY.k6);
  const { least, most } = air(TWENTY.H7, TWENTY.k6);
  const says = [text(400, 540, `${room(names, least)}`, { class: "beside-word" }), text(400, 584, `${room(names, most)}`, { class: "beside-word" })];
  return { node: [text(400, 80, "20 H7/k6", { class: "big-code" }), own.node, says, text(400, 660, names.step, { class: "note-word" })], update: (_, { tried }) => says.forEach((one) => seen(one, tried)) };
}

/** Three parts of different lengths in a row. */
function three(names) {
  const [LEFT, MM, Y] = [92, 8, 300];
  let x = LEFT;
  const parts = THREE.map(({ long, limit }) => {
    const from = x;
    x += long * MM;
    return [rect("fit-shaft", from, Y, long * MM, 130, 3), text((from + x) / 2, Y - 26 - (long < 20 ? 40 : 0), `${long} ± ${limit}`, { class: "beside-word" }), long < 20 ? path("part-lead", `M${(from + x) / 2} ${Y - 58}V${Y - 6}`) : ""];
  });
  const size = distance();
  return {
    node: [parts, size.node],
    update: (_, { told }) => size.set(LEFT, x, Y + 214, told ? "77 ± 0.5" : "77 ± ?"),
  };
}

/** A wheel from its end, whose shaft turns alone until the fit holds. */
function slips(names) {
  const own = zones(names, { x: 634, zero: 320, unit: 7, marks: [-10, 0, 10, 20], wide: 84, size: "" });
  const [X, Y] = [220, 330];
  const mark = (from, to) => path("bearing-mark", `M0 ${-from}V${-to}`);
  const [shaft, wheel] = [svg("g", {}, svg("circle", { class: "fit-shaft", r: 56 }), mark(14, 50)), svg("g", {}, svg("circle", { class: "tyre", r: 176 }), svg("circle", { class: "rim", r: 128 }), mark(64, 120))];
  const code = said("", "big-code");
  let [turned, rolled] = [0, 0];
  return {
    long: FOREVER,
    node: [moved(wheel, X, Y), moved(shaft, X, Y), own.node, code],
    update(_, { told }, passed) {
      turned += passed * 130;
      if (told) rolled += passed * 130;
      shaft.setAttribute("transform", `rotate(${turned % 360})`);
      wheel.setAttribute("transform", `rotate(${rolled % 360})`);
      own.set(TEN.H7, told ? TEN.p6 : TEN.g6);
      put(code, 400, 72, told ? "10 H7/p6" : "10 H7/g6");
    },
  };
}

/** Three drawings of the same strip with four holes. After the answer: how far off its last hole may be. */
function drawings(names) {
  const [EDGE, STEP] = [170, 128];
  const rows = [["A", names.from_hole, 0.4], ["B", names.from_edge, 0.1], ["C", names.digits, 0.4]].map(([letter, words, mm], n) => {
    const y = [92, 278, 520][n];
    const each = [1, 2, 3, 4].map((k) => {
      const one = distance();
      if (letter === "B") {
        one.set(EDGE, EDGE + k * STEP, y + 100 + k * 17, "");
        return [one.node, text(EDGE + k * STEP - 30, y + 95 + k * 17, String(k * 25), { class: "small-size" })];
      }
      one.set(EDGE + (k - 1) * STEP, EDGE + k * STEP, y + 106, "");
      return [one.node, text(EDGE + (k - 0.5) * STEP, y + 138, letter === "C" ? "25.00" : "25", { class: "small-size" })];
    });
    return { says: text(EDGE + 4 * STEP + 48, y + 44, `± ${mm}`, { class: "beside-word", "text-anchor": "start" }), node: [text(110, y + 46, letter, { class: "big-code" }), text(EDGE, y - 16, words, { class: "note-word", "text-anchor": "start" }), rect("fit-shaft", EDGE, y, 4 * STEP + 40, 68, 3), [1, 2, 3, 4].map((k) => svg("circle", { class: "strip-hole", cx: EDGE + k * STEP, cy: y + 34, r: 14 })), each] };
  });
  return { node: rows.map(({ node, says }) => [node, says]), update: (_, { tried }) => rows.forEach(({ says }) => seen(says, tried)) };
}

export const SCENES = {
  "learn-0": rings, "learn-1": limits, "learn-2": moving, "learn-3": reading, "learn-4": jobs, "learn-5": makers, "learn-6": between, "learn-7": robots, "learn-8": holesInRow, "learn-9": crooked, "learn-10": inPlace,
  "practice-0": asked, "practice-1": three, "practice-2": slips, "practice-3": drawings,
};

/** The hole of the last screen of Learn follows a hand. `move(x, y)` gets its new place in mm, `by(right, up)` how many steps of the arrow keys. */
export function pullable(node, scene, { move, by }) {
  draggable({ node, grip: scene.grip, to: (x, y) => move(...scene.at(x, y)), by: (right, down) => by(right, -down) });
}
