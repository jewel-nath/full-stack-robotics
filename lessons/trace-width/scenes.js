// Copper seen from above and from its end: the board with its widest trace, a square, a neck, a via that is rolled out. One scene for each screen of Learn and
// Practice. The lines on paper are in graphs.js.

import { board } from "../drawing/board.js";
import { outline, track } from "../drawing/copper.js";
import { Flow, follow, pace, put, svg, text } from "../drawing/draw.js";
import { kitchenScale } from "../drawing/parts.js";
import { thermometer, waves } from "../drawing/heat.js";
import { DESIGN } from "../drawing/motor-switch.js";
import { along, arriving, reading, warmingUp, widths } from "./graphs.js";
import { AIR, AMPS, BARREL, BOARD, FACTORY, FEED, FIRST, HOT, MAIN, MORE, NECK, OZ, STRIP, STRONG, TIGHT, lostOn, neckAt, show, squares, viasFor, warmer } from "./trace.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, x, y, width, height) => Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) }).forEach(([name, value]) => node.setAttribute(name, value));
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const at = (x, y, words, anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
const BIG = "sum-word on-stage";
const LIMIT = BOARD - AIR; // °C warmer, and the board has enough
/** Copper that gets warm: from its own colour, or from `cold`, to red when it is as warm as the board bears. */
const glow = (degrees, cold = "--copper") => `color-mix(in srgb, var(--danger) ${(100 * Math.min(1, degrees / LIMIT) ** 2).toFixed(0)}%, var(${cold}))`;
const arrow = (x, y, long) => line("flow-arrow", `M${x} ${y}h${long}m-14 -11l14 11l-14 11`);

/** The motor switch, `mm` units for each millimetre. `set(wide, colour)` makes V+ as wide as one wants. */
function motorSwitch(mm, x, y) {
  const own = board(DESIGN, { mm, parts: true });
  const main = [...own.node.querySelectorAll('[data-net="V+"]')].find((one) => one.getAttribute("d") === outline(MAIN.shape));
  const [[x1, y1], [x2, y2]] = MAIN.shape.points;
  const flow = new Flow();
  flow.along(`M${x + x1 * mm} ${y + y1 * mm}L${x + x2 * mm} ${y + y2 * mm}`);
  own.show({ net: "V+" });
  let last;
  return {
    node: [svg("g", { transform: `translate(${x} ${y})` }, own.node), flow.node],
    middle: [x + ((x1 + x2) / 2) * mm, y + ((y1 + y2) / 2) * mm],
    set(wide, colour) {
      if (wide !== last) main.setAttribute("d", outline(track("V+", "top", wide, [x1, y1], [x2, y2])[0]));
      last = wide;
      main.style.fill = colour;
    },
    move: (seconds) => flow.move(pace(AMPS) * 0.5 * seconds),
  };
}

/** The board as it is built. When the learner has guessed, its V+ is as thin as the factory can make it, and too hot. */
function tooThin(names) {
  const own = motorSwitch(18, 40, 56);
  const [warm, name, degrees] = [waves({ count: 6, gap: 40 }), said(), said("", "middle", `${BIG} too-much`)];
  let wide = MAIN.wide;
  return {
    node: [own.node, svg("g", { class: "hot", transform: `translate(${own.middle[0]} ${own.middle[1] - 18})` }, warm.node), name, degrees],
    update(_, { tried }, passed) {
      wide = follow(wide, tried ? FACTORY.least : MAIN.wide, passed * 6);
      own.set(wide, tried ? "var(--danger)" : "var(--lit)");
      own.move(passed);
      warm.move(tried ? 6 : 0, passed);
      put(name, 400, 642, tried ? names.now_thin : names.as_built.replace("{n}", show(MAIN.wide)));
      put(degrees, 400, 684, tried ? names.over.replace("{n}", "140") : "");
    },
  };
}

/** A copper wire from its end, round or pressed flat onto a board. Its area stays the same. */
function pressed(names) {
  const [MM, FOOT, MIDDLE] = [2200, 420, 400];
  const [FLAT, area] = [{ wide: NECK, high: OZ }, NECK * OZ];
  const round = 2 * Math.sqrt(area / Math.PI);
  const [copper, across, up, wide, high, name] = [rect("copper-cut"), line("size-line"), line("size-line"), said(), said("", "start"), said("", "middle", BIG)];
  let share = 0; // 0 is round, 1 is flat
  return {
    node: [rect("board-cut", 60, FOOT, 680, 130, 6), at(400, FOOT + 76, names.board), copper, across, up, wide, high, name, at(400, 660, names.end_on, "middle", "note-word")],
    update(_, { flat }, passed) {
      share = follow(share, flat ? 1 : 0, passed * 3);
      const tall = round + (FLAT.high - round) * share;
      const corner = (tall / 2) * (1 - share * 0.9);
      const long = (area + (4 - Math.PI) * corner ** 2) / tall;
      lay(copper, MIDDLE - (long * MM) / 2, FOOT - tall * MM, long * MM, tall * MM);
      copper.setAttribute("rx", corner * MM);
      const done = Math.abs(share - (flat ? 1 : 0)) < 0.04;
      const [left, right, top] = [MIDDLE - (long * MM) / 2, MIDDLE + (long * MM) / 2, FOOT - tall * MM];
      across.setAttribute("d", done ? `M${left} ${top - 34}V${top - 14}M${left} ${top - 24}H${right}M${right} ${top - 34}V${top - 14}` : "");
      up.setAttribute("d", done && flat ? `M${right + 12} ${top}H${right + 32}M${right + 22} ${top}V${FOOT}M${right + 12} ${FOOT}H${right + 32}` : "");
      put(wide, MIDDLE, top - 46, done ? `${flat ? FLAT.wide : show(round)} mm` : "");
      put(high, right - 56, top - 46, done && flat ? `${FLAT.high} mm` : "", "start");
      put(name, MIDDLE, 110, flat ? names.copper_flat : names.copper_round);
    },
  };
}

/** One square of copper that can be made larger, and V+ divided into squares. */
function counting(names) {
  const [MM, FROM, TOP] = [44, [270, 190], 470];
  const scale = 700 / MAIN.long;
  const [leads, own, edge, size, flow] = [rect("copper-lead"), rect("copper-cut"), rect("lit-edge"), said(), new Flow()];
  const [strip, cuts, number] = [rect("copper-cut"), line("square-cuts"), said("", "middle", BIG)];
  let [side, wide] = [1, MAIN.wide];
  flow.along(`M40 ${FROM[1]}H500`);
  return {
    node: [leads, own, edge, flow.node, size, at(550, FROM[1] - 14, names.square, "start"), at(550, FROM[1] + 34, "0.49 mΩ", "start", BIG), strip, cuts, number, at(400, 640, `V+: ${show(MAIN.long, 1)} mm`)],
    update(_, { side: goal, lies }, passed) {
      side = follow(side, goal, passed * 9);
      wide = follow(wide, lies === "one" ? 1 : MAIN.wide, passed * 6);
      const units = side * MM;
      lay(leads, 40, FROM[1] - units / 2, 460, units);
      for (const one of [own, edge]) lay(one, FROM[0] - units / 2, FROM[1] - units / 2, units, units);
      put(size, FROM[0], FROM[1] + units / 2 + 42, `${show(goal, 1)} × ${show(goal, 1)} mm`);
      flow.move(60 * passed);
      const high = wide * scale;
      const count = squares(MAIN.long, wide);
      lay(strip, 50, TOP - high / 2, 700, high);
      cuts.setAttribute("d", Array.from({ length: Math.floor(count) }, (_, n) => `M${50 + (n + 1) * high} ${TOP - high / 2}v${high}`).join(""));
      put(number, 400, TOP + 86, names.counted.replace("{n}", show(squares(MAIN.long, lies === "one" ? 1 : MAIN.wide), 1)));
    },
  };
}

/** The board beside a thermometer, while V+ gets thinner. */
function thinner(names) {
  const [own, glass, warm, name] = [motorSwitch(13, 14, 110), thermometer({ x: 592, foot: 596, tall: 420, low: 20, high: 140, limit: BOARD }), waves({ count: 6, gap: 34 }), said("", "middle", BIG)];
  const value = glass.node.querySelector(".degrees");
  const height = (degrees) => 596 - 34 - ((degrees - 20) / 120) * 420;
  const hot = svg("g", { transform: `translate(${own.middle[0]} ${own.middle[1] - 18})` }, warm.node);
  let wide = MAIN.wide;
  return {
    node: [own.node, hot, glass.node, line("size-line", `M566 ${height(AIR)}H618`), at(628, height(AIR) + 9, `${AIR} °C`, "start"), at(628, height(AIR) + 47, names.air, "start"), at(628, height(BOARD) + 47, names.board_bears, "start"), name],
    update(_, { wide: goal }, passed) {
      wide = Math.abs(wide - goal) < 0.004 ? goal : follow(wide, goal, passed * 9);
      const degrees = warmer(AMPS, wide);
      own.set(wide, glow(degrees, "--lit"));
      own.move(passed);
      hot.classList.toggle("hot", degrees > LIMIT);
      warm.move(degrees / 11, passed);
      glass.show(Math.min(140, AIR + degrees));
      if (AIR + degrees > 140) value.textContent = "> 140 °C";
      put(name, 274, 580, `V+: ${show(goal)} mm`);
    },
  };
}

/** A wide trace with a neck from above, and below it how warm each place is. Until the learner has guessed, that stays open. */
function necked(names) {
  const [MM, MIDDLE, Y, PIECES] = [20, 400, 130, 40];
  const [sides, pieces, flow, paper] = [[rect("copper-cut"), rect("copper-cut")], Array.from({ length: PIECES }, () => rect("neck-piece")), new Flow(), along(names)];
  const says = said("", "middle", BIG);
  let long = 1;
  flow.along(`M40 ${Y}H760`);
  return {
    node: [sides, pieces, flow.node, says, paper.node],
    update(_, { neck, tried }, passed) {
      long = follow(long, neck, passed * 8);
      const half = (long / 2) * MM;
      const high = MAIN.wide * MM;
      lay(sides[0], 40, Y - high / 2, MIDDLE - half - 40, high);
      lay(sides[1], MIDDLE + half, Y - high / 2, 760 - MIDDLE - half, high);
      pieces.forEach((one, n) => {
        const from = -long / 2 + (long * n) / PIECES;
        lay(one, MIDDLE + from * MM, Y - (NECK * MM) / 2, (long * MM) / PIECES + 0.5, NECK * MM);
        one.style.fill = tried ? glow(neckAt(long, from + long / PIECES / 2)) : "var(--copper)";
      });
      flow.move(pace(AMPS) * 0.5 * passed);
      put(says, MIDDLE, 58, names.neck.replace("{n}", show(neck, 1)));
      paper.show(long, tried, neck);
    },
  };
}

/** Vias from above: a trace on this side, a dull one on the other, and the holes between. */
function overlap(x, y, wide, holes, r) {
  const high = wide / 2;
  return [rect("copper-below", x - 20, y - high, 180, wide, 4), rect("copper-cut", x - 160, y - high, 180, wide, 4), holes.map(([dx, dy]) => [svg("circle", { class: "via-ring", cx: x + dx, cy: y + dy, r: r * 2.1 }), svg("circle", { class: "via-hole", cx: x + dx, cy: y + dy, r })])];
}

/** The copper in the hole of a via, rolled up or rolled out, and below it what a sum and what a measurement say about it. */
function rolled(names) {
  const [MM, X, FLOOR] = [430, 400, 214];
  const [wall, name, same, trace] = [line("via-wall"), said("", "middle", BIG), said(), rect("copper-cut")];
  wall.setAttribute("stroke-width", BARREL.wall * MM);
  const count = viasFor(MAIN.wide);
  let share = 0; // 0 is rolled up, 1 is flat
  return {
    node: [wall, name, trace, same, line("part-line", "M30 356H770M400 372V684"),
      at(210, 400, names.sum_says, "middle", BIG), overlap(210, 500, 72, Array.from({ length: count }, (_, n) => [0, (n - (count - 1) / 2) * 17]), 4), at(210, 614, names.sum_count),
      at(590, 400, names.measured, "middle", BIG), overlap(590, 500, 160, [[0, 0]], 5), at(590, 614, names.measured_count), at(590, 648, names.via_warm), at(590, 682, names.trace_warm)],
    update(_, { open }, passed) {
      share = follow(share, open ? 1 : 0, passed * 4);
      const angle = 2 * Math.PI * Math.max(0.001, 1 - share);
      const r = BARREL.round / angle;
      wall.setAttribute("d", `M${Array.from({ length: 61 }, (_, n) => angle * (n / 60 - 0.5)).map((a) => `${(X + r * Math.sin(a) * MM).toFixed(1)} ${(FLOOR - r * (1 - Math.cos(a)) * MM).toFixed(1)}`).join("L")}`);
      put(name, X, 44, open ? names.sheet : names.tube);
      const shown = open && share > 0.9;
      lay(trace, X - (BARREL.wide * MM) / 2, 262, shown ? BARREL.wide * MM : 0, OZ * MM);
      put(same, X, 322, shown ? names.trace_of : "");
    },
  };
}

/** One trace with more copper in three ways: cut across, from above, and how warm it gets. */
function enough(names) {
  const [MM, THICK, FOOT, Y] = [60, 10, 250, 458];
  const [cut, above, warm, name, degrees] = [rect("copper-cut"), rect("copper-cut"), waves({ count: 6, gap: 40 }), said("", "middle", BIG), said("", "middle", BIG)];
  let now = { ...MORE.none };
  return {
    node: [rect("board-cut", 60, FOOT, 680, 70, 6), cut, at(400, 348, names.thick, "middle", "note-word"), rect("board-above", 60, Y - 70, 680, 140, 8), above, svg("g", { transform: `translate(400 ${Y - 14})` }, warm.node), at(400, Y + 104, names.from_above, "middle", "note-word"), name, degrees],
    update(_, { more }, passed) {
      const goal = MORE[more];
      now = { wide: follow(now.wide, goal.wide, passed * 6), thick: follow(now.thick, goal.thick, passed * 6) };
      const gets = warmer(STRONG.amps, now.wide, now.thick);
      const ends = warmer(STRONG.amps, goal.wide, goal.thick);
      lay(cut, 400 - (now.wide * MM) / 2, FOOT - now.thick * THICK * MM, now.wide * MM, now.thick * THICK * MM);
      lay(above, 400 - (STRONG.long * 20) / 2, Y - now.wide * 6, STRONG.long * 20, now.wide * 12);
      cut.style.fill = above.style.fill = glow(gets);
      warm.move(gets / 9, passed);
      put(name, 400, 110, names.oz[more]);
      put(degrees, 400, 632, names.warmer.replace("{n}", show(ends, 0)));
    },
  };
}

// ---- Practice ----

/** A trace with its two sizes. After the right answer its squares can be counted. */
function sized() {
  const [LEFT, LONG, Y] = [50, 700, 340];
  const high = (FIRST.wide / FIRST.long) * LONG;
  const each = LONG / squares(FIRST.long, FIRST.wide);
  const cuts = line("square-cuts slim", Array.from({ length: squares(FIRST.long, FIRST.wide) - 1 }, (_, n) => `M${LEFT + (n + 1) * each} ${Y - high / 2}v${high}`).join(""));
  const flow = new Flow();
  flow.along(`M${LEFT} ${Y}H${LEFT + LONG}`);
  return {
    node: [rect("board-above", 20, 210, 760, 260, 14), rect("copper-cut", LEFT, Y - high / 2, LONG, high), flow.node, cuts,
      line("size-line", `M${LEFT} 392v20M${LEFT} 402H${LEFT + LONG}M${LEFT + LONG} 392v20`), at(400, 442, `${FIRST.long} mm`, "middle", "beside-word on-board"), line("size-line", `M${LEFT + 60} ${Y - high / 2 - 34}v28m-8 -10l8 10l8 -10M${LEFT + 60} ${Y + high / 2 + 34}v-28m-8 10l8 -10l8 10`), at(LEFT + 84, Y - 28, `${FIRST.wide} mm`, "start", "beside-word on-board")],
    update(_, { told }, passed) {
      cuts.style.opacity = told ? 1 : 0;
      flow.node.style.opacity = told ? 0 : 1;
      flow.move(60 * passed);
    },
  };
}

/** The same current through a pour, a neck, a long thin trace and three vias. */
function four() {
  const [MM, UP, DOWN] = [14, 170, 470];
  const [wide, thin] = [2 * MM, HOT.wide * MM];
  const copper = (x, y, width, height) => rect("copper-cut", x, y, width, height, 3);
  const long = rect("copper-cut", 640 - HOT.long * MM, DOWN - thin / 2, HOT.long * MM, thin);
  const [warm, flow, degrees] = [waves({ count: 5, gap: 40 }), new Flow(), said("", "middle", `${BIG} on-board`)];
  flow.along(`M50 ${UP}H714V${DOWN}H50`);
  const letter = (x, y, one) => at(x, y, one, "middle", `${BIG} on-board`);
  return {
    node: [rect("board-above", 20, 40, 760, 610, 14), copper(50, UP - 5 * MM, 200, 10 * MM), copper(240, UP - wide / 2, 200, wide), copper(440, UP - thin / 2, HOT.neck * MM, thin), copper(440 + HOT.neck * MM, UP - wide / 2, 274, wide), copper(700, UP - wide / 2, wide, DOWN - UP + wide), copper(640, DOWN - wide / 2, 88, wide), long,
      rect("copper-below", 40, DOWN - wide / 2, 180, wide), copper(190, DOWN - wide / 2, 640 - HOT.long * MM - 190, wide), [-8, 0, 8].map((dy) => svg("circle", { class: "via-hole", cx: 206, cy: DOWN + dy, r: 2.8 })),
      flow.node, letter(150, UP + 112, "A"), letter(447, UP + 60, "B"), letter(465, DOWN + 60, "C"), letter(206, DOWN + 60, "D"), svg("g", { class: "hot", transform: `translate(465 ${DOWN - 14})` }, warm.node), degrees],
    update(_, { tried }, passed) {
      flow.move(pace(HOT.amps) * 0.5 * passed);
      const gets = neckAt(HOT.long, 0, HOT.wide, HOT.amps);
      long.style.fill = tried ? "var(--danger)" : "";
      warm.move(tried ? 5 : 0, passed);
      put(degrees, 465, DOWN + 104, tried ? `+${show(gets, 0)} °C` : "");
    },
  };
}

/** Two rows of parts with little room between, and what each answer would lay there. */
function between(names) {
  const [MM, Y] = [40, 300];
  const ways = [{ wide: TIGHT.room, thick: OZ }, { wide: TIGHT.room, thick: 2 * OZ }, { wide: FACTORY.least, thick: OZ }];
  const [trace, says, warm] = [rect("copper-cut"), said("", "middle", BIG), waves({ count: 6, gap: 44 })];
  const row = (y) => [0, 1, 2, 3].map((n) => rect("part-dark", 66 + n * 172, y, 150, 100, 8));
  const hot = svg("g", { transform: `translate(400 ${Y - 20})` }, warm.node);
  return {
    node: [rect("board-above", 30, 130, 740, 340, 14), row(Y - MM - 104), row(Y + MM + 4), trace, hot, line("size-line", `M752 ${Y - MM}h16M760 ${Y - MM}V${Y + MM}M752 ${Y + MM}h16`), at(400, 98, names.free), says, at(141, 216, names.parts, "middle", "beside-word on-part"), at(141, 404, names.parts, "middle", "beside-word on-part")],
    update(_, { picked }, passed) {
      const own = ways[picked];
      const gets = own ? warmer(TIGHT.amps, own.wide, own.thick) : 0;
      lay(trace, 50, Y - ((own?.wide ?? 0) * MM) / 2, 690, (own?.wide ?? 0) * MM);
      trace.style.fill = gets > LIMIT || (own && picked === 0) ? "var(--danger)" : "var(--copper)";
      hot.classList.toggle("hot", picked !== 1);
      warm.move(own ? Math.min(6, gets / 5) : 0, passed);
      put(says, 400, 556, !own ? "? °C" : gets > 1000 ? names.burns : names.warmer.replace("{n}", show(gets, 0)));
    },
  };
}

// ---- Build, between the steps on the table ----

/** A metre of foil, folded up, on the kitchen scale. */
function weighing(names) {
  const scale = kitchenScale();
  return {
    node: [svg("g", { transform: "translate(400 330) scale(2.1)" }, svg("path", { class: "foil", d: "M-62 0V-9L-52 -16H56L64 -8V0Z" }), line("foil-fold", "M-60 -5H62M-56 -11H58"), scale.node), at(400, 262, names.weighed)],
    update: (_, { grams }) => scale.show(`${grams} g`),
  };
}

/** The strip with its marks. The 40 squares between them are there to be counted. */
function marked(names) {
  const [LEFT, CM, Y] = [50, 14, 330];
  const [from, to] = [LEFT + 5 * CM, LEFT + 45 * CM];
  return {
    node: [rect("cardboard", LEFT - 14, Y - 60, 728, 120, 8), rect("foil", LEFT, Y - CM / 2, 50 * CM, CM), line("square-cuts slim", Array.from({ length: 41 }, (_, n) => `M${from + n * CM} ${Y - CM / 2}v${CM}`).join("")),
      line("size-line", `M${from} ${Y - 38}V${Y + 26}M${to} ${Y - 38}V${Y + 26}`), at(from, Y - 76, names.mark), at(to, Y - 76, names.mark), at(400, Y + 104, `${STRIP.between / 10} cm`), at(400, 660, names.from_above, "middle", "note-word")],
    update() {},
  };
}

export const SCENES = {
  "learn-0": tooThin, "learn-1": pressed, "learn-2": counting, "learn-3": thinner, "learn-4": widths, "learn-5": warmingUp, "learn-6": necked, "learn-7": rolled,
  "learn-8": (names) => arriving(names, (wide) => FEED.volts - lostOn(wide)), "learn-9": enough,
  "practice-0": sized, "practice-1": reading, "practice-2": four, "practice-3": between, "build-1": weighing, "build-3": marked,
};
