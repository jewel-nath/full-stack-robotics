// Pieces of a board from above: two tracks that have to cross, how near two pads may be, pads in a pour, and the small board of Practice.

import { board, layer } from "../drawing/board.js";
import { Flow, follow, put, svg } from "../drawing/draw.js";
import { DESIGN, LEG, SPOKE } from "../drawing/motor-switch.js";
import { broken, lay, line, made, pads, rect, ringed, said, see, stacks, thin } from "./cuts.js";
import { LIMITS, PUZZLE } from "./inside.js";

const disc = (kind, cx, cy, r) => svg("circle", { class: kind, cx, cy, r });

/** A track that has to get to the other side of V+: from above, and below in a cut. `of(state)` is "wish", "over", "paint" or "dive". */
function crossing(names, of) {
  const [Y, TOP, FOOT, C] = [190, 440, 560, 10]; // the cut is drawn thicker than it is
  const [LEFT, RIGHT, DOWN, UP, PAD] = [180, 620, 300, 500, 32];
  const both = [LEFT, RIGHT].map((x) => [rect("plan-pad", x - PAD, Y - PAD, 2 * PAD, 2 * PAD, 6), rect("cut-copper", x - PAD, TOP - C, 2 * PAD, C)]);
  const tube = (x) => [rect("cut-hole", x - 10, TOP - C - 1, 20, FOOT - TOP + 2 * C + 2), rect("cut-copper", x - 17, TOP, 7, FOOT - TOP), rect("cut-copper", x + 10, TOP, 7, FOOT - TOP)];
  const flow = new Flow();
  flow.along(`M${LEFT} ${TOP - C / 2}H${DOWN - 13}V${FOOT + C / 2}H${UP - 13}V${TOP - C / 2}H${RIGHT}`);
  const views = {
    wish: line("plan-wish", `M${LEFT + PAD} ${Y}H${RIGHT - PAD}`),
    over: svg("g", {}, line("plan-track", `M${LEFT} ${Y}H${RIGHT}`), rect("cut-copper", LEFT, TOP - C, RIGHT - LEFT, C), ringed(400, Y, 46), ringed(400, TOP - C / 2, 40)),
    paint: svg("g", {}, line("plan-track", `M${LEFT} ${Y}H350M450 ${Y}H${RIGHT}`), rect("cut-copper", LEFT, TOP - C, 350 - LEFT, C), rect("cut-copper", 450, TOP - C, RIGHT - 450, C), rect("cut-mask", 350, TOP - C - 7, 100, 7), rect("plan-paint", 350, Y - 36, 100, 72)),
    dive: svg("g", {},
      line("plan-track", `M${LEFT} ${Y}H${DOWN}M${UP} ${Y}H${RIGHT}`), line("plan-below", `M${DOWN} ${Y}H${UP}`), [DOWN, UP].map((x) => [disc("plan-via", x, Y, 23), disc("plan-hole", x, Y, 10)]),
      rect("cut-copper", LEFT, TOP - C, DOWN + 23 - LEFT, C), rect("cut-copper", UP - 23, TOP - C, RIGHT - UP + 23, C), rect("cut-copper", DOWN - 23, FOOT, UP - DOWN + 46, C), tube(DOWN), tube(UP), flow.node, rect("cut-hole", DOWN - 10, FOOT - 1, 20, C + 4), rect("cut-hole", UP - 10, TOP - C - 3, 20, C + 3)), // the current goes round the holes, not through the air in them
  };
  return {
    node: [
      rect("plan-board", 90, 70, 620, 240, 14), rect("cut-core", 90, TOP, 620, FOOT - TOP), views.wish, views.dive, rect("plan-other", 372, 70, 56, 240), rect("cut-copper", 372, TOP - C, 56, C), views.over, views.paint, both,
      said("V+", 400, 54), said(names.from_above, 90, 344, "start", "note-word"), said(names.in_a_cut, 90, 612, "start", "note-word"),
    ],
    update(_, state, passed) {
      const now = of(state);
      for (const [name, one] of Object.entries(views)) one.style.display = now === name ? "" : "none";
      flow.move(passed * 90);
    },
  };
}

/** 7: four pads of a small chip with their tracks. `room` is the gap in mm, `mask` says whether there is mask between the pads. */
function gaps(names) {
  const [MM, TOP, PADS, FOOT, COUNT] = [250, 130, 200, 520, 4];
  const WIDE = 0.3 * MM;
  const [bare, bridge, rest, spot, ruler] = [rect("plan-core"), rect("solder too-much", 0, 0, 0, 0, 24), rect("plan-dull"), ringed(400, 440, 30), line("size-line")];
  const strips = Array.from({ length: COUNT }, () => ({ dull: rect("plan-dull"), pad: rect("plan-pad"), drop: rect("solder", 0, 0, 0, 0, 26) }));
  const webs = strips.slice(1).map(() => rect("plan-board"));
  const [size, tells, thread] = [said(), said("", 400, 92, "middle", "on-mask"), said(names.thread, 590, 449, "start", "on-mask")];
  let seen = 0.2;
  return {
    node: [rect("plan-board", 40, 40, 720, FOOT - 40, 14), bare, webs, strips.map(({ dull }) => dull), rest, spot, strips.map(({ pad, drop }) => [pad, drop]), bridge, ruler, size, tells, thread],
    update(_, { room, mask }, passed) {
      seen = follow(seen, room, passed * 7);
      const x = (n) => 400 + (n - (COUNT - 1) / 2) * (WIDE + seen * MM) - WIDE / 2;
      const narrow = room < LIMITS.gap - 1e-9;
      const runs = !mask || narrow;
      strips.forEach(({ dull, pad, drop }, n) => {
        lay(dull, x(n), x(n) + WIDE, TOP + PADS - 10, FOOT - TOP - PADS + 10);
        lay(pad, x(n), x(n) + WIDE, TOP, PADS);
        lay(drop, x(n) + 6, x(n) + WIDE - 6, TOP + 12, PADS - 24);
      });
      webs.forEach((one, n) => lay(one, x(n) + WIDE, x(n + 1), TOP - 12, runs ? 0 : PADS + 24));
      lay(bare, x(0) - 12, x(COUNT - 1) + WIDE + 12, TOP - 12, PADS + 24);
      lay(bridge, x(1) + 16, x(2) + WIDE - 16, TOP + 70, runs ? 60 : 0);
      lay(rest, x(1) + WIDE - 2, x(2) + 2, 434, narrow ? 12 : 0);
      for (const one of [spot, thread]) see(one, narrow ? 1 : 0);
      ruler.setAttribute("d", `M${x(2) + WIDE} ${FOOT + 8}v22M${x(3)} ${FOOT + 8}v22M${x(2) + WIDE} ${FOOT + 19}H${x(3)}`);
      put(size, x(3) - (seen * MM) / 2, FOOT + 62, `${room.toFixed(2)} mm`);
      put(tells, 400, 92, runs ? names.short : names.apart);
    },
  };
}

/** 8: two legs in the pour of the underside. A is joined to it all round, B through four spokes. */
function spokes(names) {
  const [MM, Y] = [64, 300];
  const [out, hole, wide] = [(LEG.wide / 2) * MM, (LEG.hole / 2) * MM, SPOKE.wide * MM];
  const far = out + SPOKE.gap * MM;
  const [FULL, FOUR] = [215, 585];
  const ways = (x, angles) => svg("g", { class: "heat-ways" }, angles.map((a) => svg("path", { d: `M${out + 8} 0H${out + 60}M${out + 46} -11L${out + 62} 0L${out + 46} 11`, transform: `translate(${x} ${Y}) rotate(${a})` })));
  const heat = [ways(FULL, Array.from({ length: 12 }, (_, n) => n * 30)), ways(FOUR, [0, 90, 180, 270])];
  const leg = (x) => [disc("plan-hole", x, Y, hole), disc("part-ends", x, Y, hole * 0.76)];
  const pool = disc("solder", FOUR, Y, 0);
  const lump = line("solder", `M${FULL + 26} ${Y - 44}q34 -16 44 14q8 30 -20 38q-34 4 -40 -18q-4 -24 16 -34Z`);
  const words = [said(names.lump, FULL, Y + far + 100, "middle", "on-mask"), said(names.flows, FOUR, Y + far + 100, "middle", "on-mask")];
  let [warm, beat] = [0, 0];
  return {
    node: [
      rect("plan-pour", 20, 60, 760, 480, 14), disc("plan-free", FOUR, Y, far), rect("plan-spoke", FOUR - far - 2, Y - wide / 2, 2 * far + 4, wide), rect("plan-spoke", FOUR - wide / 2, Y - far - 2, wide, 2 * far + 4), [FULL, FOUR].map((x) => disc("plan-pad", x, Y, out)),
      pool, leg(FULL), leg(FOUR), lump, heat, words, said("A", FULL, 118, "middle", "pour-letter"), said("B", FOUR, 118, "middle", "pour-letter"),
    ],
    update(_, { tried }, passed) {
      warm = tried ? Math.min(1, warm + passed / 1.8) : 0;
      beat += passed;
      pool.setAttribute("r", ((out - 6) * warm).toFixed(1));
      for (const one of [lump, ...words]) see(one, tried ? 1 : 0);
      for (const one of heat) see(one, tried ? 0.6 + 0.4 * Math.sin(beat * 5) : 0);
    },
  };
}

/** Practice 2: four pads on two sides, which can be turned over. */
function puzzle(names) {
  const [MM, MIDDLE] = [24, 360];
  const own = board(PUZZLE, { mm: MM });
  const letters = PUZZLE.shapes.filter((one) => one.part).map(({ part, middle: [x, y] }) => ({ x: x * MM, node: said(part, 0, y * MM + 10, "middle", "pad-letter") }));
  const side = said("", 400, 640);
  let turned = 0;
  return {
    node: [svg("g", { transform: "translate(40 60)" }, own.node, letters.map((one) => one.node)), side],
    update(_, { below, told }, passed) {
      turned = follow(turned, below ? 1 : 0, passed * 5);
      own.show({ turned, net: told ? "one" : null });
      for (const { x, node } of letters) {
        node.setAttribute("x", MIDDLE + (x - MIDDLE) * Math.cos(turned * Math.PI));
        see(node, turned < 0.5 ? 1 : 0);
      }
      put(side, 400, 640, turned < 0.5 ? names.top_side : names.under_side);
    },
  };
}

const ANSWERS = ["over", "dive", "paint"]; // of Learn 5
export const SCENES = {
  "learn-2": thin, "learn-4": (names) => crossing(names, ({ picked }) => ANSWERS[picked] ?? "wish"), "learn-5": made, "learn-6": pads, "learn-7": gaps, "learn-8": spokes, "learn-9": stacks,
  "practice-0": () => ({ node: svg("g", { transform: "translate(40 80) scale(18)" }, layer(DESIGN, "mask")), update() {} }),
  "practice-1": puzzle, "practice-2": broken, "practice-3": (names) => crossing(names, ({ told }) => (told ? "dive" : "wish")),
};
