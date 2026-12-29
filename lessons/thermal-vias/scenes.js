// The pictures of this lesson, one for each screen of Learn and Practice. What is cut open is in cuts.js.

import { chart } from "../drawing/chart.js";
import { draggable } from "../drawing/drag.js";
import { follow, pressable, put, svg } from "../drawing/draw.js";
import { blanketed, boards, joined, two } from "./cuts.js";
import { legend, map } from "./map.js";
import { BIG, degrees, disc, heat, lay, line, overChip, rect, said, see } from "./pieces.js";
import { about, BOARD, BY_VIAS, CORNER, cutWarm, hot, LAYOUTS, LOST, OFF, OTHER, REGULATOR, ROOM, SECOND, SIDE_BY_SIDE, sideWay, SPOKE, SPOKED, SPOTS, STEP, TAB, taken, TAKEN, WARM, WATTS } from "./vias.js";

/** The chip from above with its vias, and beside it how warm it gets with so many. */
function setting(names) {
  const chip = overChip({ x: 196, y: 330, mm: 46 });
  const paper = chart({ left: 480, right: 770, top: 190, foot: 560, across: { name: names.count, to: 12, marks: [0, 4, 8, 12] }, up: { name: names.warm, to: 250, marks: [0, 50, 100, 150, 200, 250] } });
  const way = line("chart-line");
  const dots = BY_VIAS.map((one, n) => disc("chart-dot", paper.x(n), paper.y(hot(one)), 8));
  const here = disc("here-dot", 0, 0, 12);
  const [count, says] = [said("", 196, 560), said("", 196, 616, "middle", BIG)];
  let at = 0;
  return {
    node: [chip.node, svg("g", { class: "chart" }, paper.node, way), line("limit-line", `M480 ${paper.y(OFF)}H770`), said(names.limit.replace("{n}", OFF), 770, paper.y(OFF) - 12, "end", "limit-words"), dots, here, count, says, said(names.above, 196, 130, "middle", "note-word")],
    update(_, { vias, tried }, passed) {
      at = follow(at, vias, passed * 8);
      chip.show(vias);
      const known = tried ? 12 : 1; // until the learner has guessed, only what the text has said is drawn
      dots.forEach((one, n) => see(one, n <= Math.min(known, vias) || (n <= 1 && !tried) ? 1 : 0));
      const seen = Math.min(known, Math.max(at, tried ? 0 : 1));
      const [low, share] = [Math.min(11, Math.floor(seen)), seen - Math.min(11, Math.floor(seen))];
      const warm = (n) => hot(BY_VIAS[n]);
      const now = warm(low) + (warm(low + 1) - warm(low)) * share;
      way.setAttribute("d", `M${Array.from({ length: low + 1 }, (_, n) => `${paper.x(n)} ${paper.y(warm(n))}`).join("L")}L${paper.x(seen)} ${paper.y(now)}`);
      const open = vias > known;
      here.setAttribute("cx", paper.x(open ? 1 : at));
      here.setAttribute("cy", paper.y(open ? warm(1) : now));
      see(here, open ? 0 : 1);
      put(count, 196, 560, vias === 1 ? names.one_via : names.vias.replace("{n}", vias));
      put(says, 196, 616, open ? "? °C" : names.about.replace("{n}", about(warm(vias))));
      says.classList.toggle("too-much", !open && warm(vias) > OFF);
    },
  };
}

/** Where the °C are lost, as stairs: a bar for each place, as high as it is warm, and between two bars what is lost there. The largest loss lies on yellow. */
function stairs(names, of, asks = false) {
  const [FOOT, UP, WIDE] = [560, 1.78, 78];
  const x = (n) => 78 + n * 160;
  const bars = names.places.map(() => rect("warm-bar", 0, 0, 0, 0, 4));
  const values = bars.map(() => said("", 0, 0, "middle", "warm-value"));
  const drops = [0, 1, 2, 3].map(() => ({ ground: rect("largest", 0, 0, 86, 44, 8), says: said("", 0, 0, "middle", "drop-falls") }));
  const words = names.places.map((one, n) => { // two rows of names in turn, for they are longer than the bars are wide
    return said(one, x(n), FOOT + (n % 2 ? 78 : 40), "middle", "place-word");
  });
  const now = [ROOM, ROOM, ROOM, ROOM, ROOM];
  return {
    node: [line("size-line", `M20 ${FOOT}H780`), bars, values, drops.map(({ ground, says }) => [ground, says]), words],
    update(_, state, passed) {
      const goals = of(state);
      const shows = !asks || state.tried; // where the largest is asked for, it lies on yellow only after the answer
      const losses = goals.slice(1).map((one, n) => goals[n] - one);
      goals.forEach((goal, n) => {
        now[n] = follow(now[n], goal, passed * 5);
        lay(bars[n], x(n) - WIDE / 2, FOOT - now[n] * UP, WIDE, now[n] * UP);
        bars[n].classList.toggle("too-warm", n === 0 && goal > OFF);
        bars[n].classList.toggle("is-air", n === 4);
        put(values[n], x(n), FOOT - now[n] * UP - 14, degrees(goal));
      });
      drops.forEach(({ ground, says }, n) => {
        const y = FOOT - 60;
        lay(ground, x(n) + 80 - 40, y - 32, 80, 44);
        see(ground, shows && losses[n] === Math.max(...losses) ? 1 : 0);
        put(says, x(n) + 80, y, `−${losses[n]}`);
      });
    },
  };
}
/** How warm the five places are, rounded so that what is lost between them fits. */
export function places(losses, watts = WATTS) {
  const chip = about(hot(losses.reduce((sum, one) => sum + one, 0), watts));
  const out = Math.max(5, about(losses[0] * watts));
  const below = about(hot(losses[2] + losses[3], watts));
  return [chip, chip - out, below, about(hot(losses[3], watts)), ROOM];
}
const MANY = { none: 0, six: 6, twelve: 12 };

const chipOn = (px, py, mm) => svg("g", {}, rect("case-edge solid", px - 2.2 * mm, py - 2.5 * mm, 4.4 * mm, 5 * mm, 3));

/** The board with a ground that a hand pulls larger. */
function pulling(names) {
  const [X, Y, LONG] = [30, 60, 540];
  const [mm, middle] = [LONG / BOARD.large, [X + LONG / 2, Y + LONG / 2]];
  const own = map(X, Y, LONG);
  const [edge, corner, grip] = [rect("ground-edge"), disc("grip-dot", 0, 0, 15), disc("pull-grip", 0, 0, 44)];
  const [says, size, pull] = [said("", 684, 210, "middle", BIG), said("", 684, 390), said(names.drag, 0, 0, "middle", "on-map")];
  let hand;
  const node = svg("g", {}, own.node, chipOn(...middle, mm), edge, corner, pull, grip);
  const to = (side) => hand?.set("side", Math.max(20, Math.min(BOARD.large, about(side, STEP))));
  draggable({ node, grip, to: (x, y) => to((2 * Math.max(x - middle[0], y - middle[1])) / mm), by: (right, down) => to(hand.side + STEP * Math.sign(right + down)) });
  return {
    node: [node, said(names.chip, 684, 160), says, said(names.ground, 684, 346), size, legend(X, 622, LONG, names.legend), said(names.underside, X + LONG / 2, 42, "middle", "note-word")],
    update(_, state) {
      hand = state;
      const { side } = state;
      const half = (side / 2) * mm;
      own.show(`side ${side}`, { size: BOARD.large, side });
      lay(edge, middle[0] - half, middle[1] - half, 2 * half, 2 * half);
      for (const one of [corner, grip]) one.setAttribute("transform", `translate(${middle[0] + half} ${middle[1] + half})`);
      put(pull, middle[0] + half - 10, middle[1] + half + 46, side < 60 ? names.drag : "");
      put(says, 684, 210, degrees(about(hot(sideWay(side)))));
      says.classList.toggle("too-much", hot(sideWay(side)) >= OFF);
      put(size, 684, 390, names.side.replaceAll("{n}", side));
    },
  };
}

/** A regulator on more and more copper, what its maker measured, and what we work out. */
function tested(names) {
  const [MM, X, Y] = [11, 178, 330];
  const paper = chart({ left: 450, right: 770, top: 150, foot: 560, across: { name: names.copper, to: 7, marks: [0, 2, 4, 6] }, up: { name: names.ways, to: 150, marks: [0, 50, 100, 150] } });
  const way = (n) => `M${REGULATOR.filter((one) => one[n] <= 150).map((one) => `${paper.x(one[0]).toFixed(1)} ${paper.y(one[n]).toFixed(1)}`).join("L")}`;
  const [pour, here, ring] = [rect("copper-land"), disc("here-dot", 0, 0, 13), rect("solder-edge", X - (TAB.wide / 2) * MM, Y - (TAB.high / 2) * MM, TAB.wide * MM, TAB.high * MM, 3)];
  const size = said("", X, 540);
  let long = 1;
  return {
    node: [rect("map-board", 14, Y - 164, 328, 328, 10), pour, ring, rect("case-edge", X + 2.2 * MM, Y - 3.25 * MM, 3.5 * MM, 6.5 * MM, 3), size, said(names.tab, X, 590, "middle", "note-word"), svg("g", { class: "chart" }, paper.node, line("chart-line", way(1))), line("ours-line", way(2)), REGULATOR.map(([cm, one]) => disc("chart-dot", paper.x(cm), paper.y(one), 8)), here, said(names.measured, 652, paper.y(48), "middle", "beside-word"), said(names.ours, 604, paper.y(128), "start", "note-word")],
    update(_, { copper }, passed) {
      const [cm, measured] = REGULATOR[copper - 1];
      long = follow(long, Math.sqrt(cm) * 10, passed * 7);
      lay(pour, X - (long / 2) * MM, Y - (long / 2) * MM, long * MM, long * MM);
      here.setAttribute("cx", paper.x(cm));
      here.setAttribute("cy", paper.y(measured));
      put(size, X, 540, `${cm} cm²`);
    },
  };
}

/** The ground as a map, whole, with a cut, or with a second chip. */
function robbed(names) {
  const [X, Y, LONG] = [30, 60, 540];
  const mm = LONG / BOARD.small;
  const own = map(X, Y, LONG);
  const at = (x) => [X + x * mm, Y + CORNER[1] * mm];
  const other = chipOn(...at(CORNER[0] + SECOND), mm);
  const [says, also] = [said("", 684, 210, "middle", BIG), said("", 684, 420, "middle", BIG)];
  const [name, second] = [said(names.chip, 684, 160), said("", 684, 370)];
  return {
    node: [own.node, chipOn(...at(CORNER[0]), mm), other, name, says, second, also, legend(X, 622, LONG, names.legend), said(names.underside, X + LONG / 2, 42, "middle", "note-word")],
    update(_, { way, far }) {
      own.show(`${way} ${["whole", "second"].includes(way) ? "" : far}`, taken(way, far));
      see(other, way === "second" ? 1 : 0);
      const warm = degrees(about(way === "across" ? cutWarm(far) : TAKEN[way], 10));
      put(says, 684, 210, warm);
      put(second, 684, 370, way === "second" ? names.second : "");
      put(also, 684, 420, way === "second" ? warm : "");
    },
  };
}

/** A regulator's tab in its copper, joined all round and on four spokes. */
function spoked(names) {
  const [MM, Y, HALF] = [44, 270, 180];
  const [wide, high, gap, bridge] = [TAB.wide * MM, TAB.high * MM, SPOKE.gap * MM, SPOKE.wide * MM];
  const tab = (x) => rect("copper-pad", x - wide / 2, Y - high / 2, wide, high, 4);
  const sheet = (x) => rect("copper-land", x - HALF, Y - HALF, 2 * HALF, 2 * HALF, 8);
  const [A, B] = [204, 596];
  const free = [rect("map-board bare", B - wide / 2 - gap, Y - high / 2 - gap, wide + 2 * gap, high + 2 * gap), rect("copper-land plain", B - wide / 2 - gap - 1, Y - bridge / 2, wide + 2 * gap + 2, bridge), rect("copper-land plain", B - bridge / 2, Y - high / 2 - gap - 1, bridge, high + 2 * gap + 2)];
  const ways = [[A, 0], [B, 1]].map(([x, n]) => [[x, Y - high / 2 - 6, 0], [x, Y + high / 2 + 6, 180], [x + wide / 2 + 8, Y, 90], [x - wide / 2 - 8, Y, 270]].map(([px, py, turned]) => ({ n, ...heat(px, py, { count: n ? 1 : 3, gap: 26, turned }) }))).flat();
  const says = [A, B].map((x) => said("", x, 566, "middle", BIG));
  const goal = [SPOKED.whole, SPOKED.spokes].map((one) => about(hot(TAB.inside + one, 1)));
  return {
    node: [sheet(A), tab(A), sheet(B), free, tab(B), ways.map((one) => one.node), said(names.whole, A, 510), said(names.spokes, B, 510), says, said(names.part, 400, 660, "middle", "note-word")],
    update(_, { tried }, passed) {
      for (const one of ways) one.move(tried ? (one.n ? 0.8 : 3) : 0, passed);
      says.forEach((one, n) => put(one, one.getAttribute("x"), 566, tried ? names.about.replace("{n}", about(goal[n], n ? 10 : 5)) : "? °C"));
    },
  };
}

// ---- Practice ----

/** Six vias side by side, cut open. */
function sided(names) {
  const [TOP, FOOT, { each, count }] = [270, 430, SIDE_BY_SIDE];
  const x = (n) => 150 + n * 100;
  const ways = Array.from({ length: count }, (_, n) => heat(x(n), FOOT + 20, { count: 1 }));
  const says = said("", 400, 610, "middle", BIG);
  return {
    node: [rect("cut-core", 60, TOP, 680, FOOT - TOP), rect("cut-copper", 90, TOP - 12, 620, 12), rect("cut-copper", 60, FOOT, 680, 12),
      Array.from({ length: count }, (_, n) => [rect("cut-hole", x(n) - 14, TOP - 13, 28, FOOT - TOP + 26), rect("cut-copper", x(n) - 20, TOP - 1, 6, FOOT - TOP + 2), rect("cut-copper", x(n) + 14, TOP - 1, 6, FOOT - TOP + 2)]),
      ways.map((one) => one.node), said(names.single.replace("{n}", each), 400, 190), says, said(names.thick, 400, 670, "middle", "note-word")],
    update(_, { told }, passed) {
      for (const one of ways) one.move(1, passed);
      put(says, 400, 610, names.together.replace("{n}", told ? each / count : "?"));
    },
  };
}

/** Four grounds from below, each with its letter. After the answer they show how warm they are. */
function four() {
  const LONG = 250;
  const mm = LONG / BOARD.small;
  const [middle, cells] = [LONG / 2, [["A", 110, 40], ["B", 440, 40], ["C", 110, 370], ["D", 440, 370]]];
  const all = cells.map(([name, x, y]) => {
    const { side = BOARD.small, cuts = [], spots = SPOTS } = LAYOUTS[name];
    const heatMap = map(x, y, LONG);
    const half = (side / 2) * mm;
    const plain = svg("g", {}, rect("map-board", x, y, LONG, LONG), rect("copper-land plain", x + middle - half, y + middle - half, 2 * half, 2 * half), cuts.map(([a, b, w, h]) => rect("map-board bare", x + (a - w / 2) * mm, y + (b - h / 2) * mm, w * mm, h * mm)));
    return { name, heatMap, plain, says: said("", x + middle, y + LONG + 40), node: svg("g", {}, heatMap.node, plain, spots.map(([a, b]) => disc("via-dot", x + middle + a * mm, y + middle + b * mm, 2.6)), said(name, x - 26, y + 34, "middle", BIG)) };
  });
  return {
    node: all.map((one) => [one.node, one.says]),
    update(_, { tried }) {
      for (const { name, heatMap, plain, says } of all) {
        if (tried) heatMap.show(`layout ${name}`, LAYOUTS[name]);
        see(plain, tried ? 0 : 1);
        put(says, says.getAttribute("x"), says.getAttribute("y"), tried ? degrees(about(WARM[name])) : "");
      }
    },
  };
}

/** Four pads in a pour, to be pressed. Those that were pressed hang on spokes. */
function wanting(names) {
  const PADS = [["leg", 210, 226, 58, 28], ["chip", 590, 226], ["via", 210, 516, 26, 13], ["plug", 590, 516, 46, 22]];
  let hand;
  const all = PADS.map(([name, x, y, r, hole], n) => {
    const [half, tall] = r ? [r, r] : [62, 58];
    const round = (kind, by) => (r ? disc(kind, x, y, r + by) : rect(kind, x - half - by, y - tall - by, 2 * (half + by), 2 * (tall + by), 4));
    const free = svg("g", {}, round("map-board bare", 22), rect("copper-land plain", x - half - 26, y - 11, 2 * half + 52, 22), rect("copper-land plain", x - 11, y - tall - 26, 22, 2 * tall + 52));
    const spots = r ? disc("via-hole", x, y, hole) : [-36, 0, 36].flatMap((a) => [-28, 28].map((b) => disc("via-hole", x + a, y + b, 8)));
    const node = pressable(svg("g", { class: "spoke-pad", "data-pad": name, role: "button", "aria-label": names.pads[n] }, free, round("copper-pad", 0), spots, rect("hit", x - 130, y - 110, 260, 220, 12)), () => hand?.press(name));
    return { name, free, node: [node, said(names.pads[n], x, y + 132, "middle", "on-map")] };
  });
  return {
    node: [rect("copper-land", 30, 86, 740, 596, 16), all.map((one) => one.node)],
    update(_, state) {
      hand = state;
      for (const { name, free } of all) see(free, state.chosen.has(name) ? 1 : 0);
    },
  };
}

export const SCENES = {
  "learn-0": two, "learn-1": blanketed, "learn-2": setting, "learn-3": (names) => stairs(names, ({ many }) => places(LOST[MANY[many]])), "learn-4": pulling, "learn-5": tested, "learn-6": robbed, "learn-7": joined, "learn-8": spoked, "learn-9": boards,
  "practice-0": sided, "practice-1": (names) => stairs(names, () => places(OTHER, 1), true), "practice-2": four, "practice-3": wanting,
};
