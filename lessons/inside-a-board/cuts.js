// Cuts through a board, all true to scale: how thin its copper is, how a via is made, two kinds of pad, two layers and four, and a via that is broken.

import { Flow, follow, put, svg, text } from "../drawing/draw.js";
import { LEG } from "../drawing/motor-switch.js";
import { FOUR, NEAREST, PAPER, THICK, spanAt } from "./inside.js";

export const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
export const line = (kind, d = "") => svg("path", { class: kind, d });
export const said = (words = "", x = 0, y = 0, anchor = "middle", kind = "beside-word") => text(x, y, words, { class: kind, "text-anchor": anchor });
export const ringed = (x, y, r) => svg("circle", { class: "fault-ring", cx: x, cy: y, r });
export const see = (one, share) => (one.style.opacity = share);
/** Puts a rectangle between two places from left to right. */
export function lay(one, from, to, y, high) {
  for (const [name, value] of Object.entries({ x: from, y, width: Math.max(0, to - from), height: Math.max(0, high) })) one.setAttribute(name, value.toFixed(2));
}

/** 2: the motor switch, cut from its upper edge to its lower one at x = 17 mm, where only V+ lies on top and the pour below. One goes nearer until its copper can be seen. */
const PLUS = [12, 14]; // mm from the upper edge
export function thin(names) {
  const [Y, NEAR_TO] = [334, 13.95]; // the middle of the board in the picture, and the mm at which one looks in the end: the edge of V+
  const [core, plus, cover, over, under, pour] = ["core", "copper", "mask", "mask", "mask", "copper"].map((one) => rect(`cut-${one}`));
  const [paper, tall, lead] = [rect("cut-paper"), line("size-line"), line("size-line thin")];
  const [thick, copper, sheet, across] = [said(), said(), said(), said("", 0, 0, "middle", "note-word")];
  let near = 0;
  return {
    node: [core, plus, cover, over, under, pour, paper, tall, lead, thick, copper, sheet, across],
    update(_, state, passed) {
      near = follow(near, state.near, passed * 6);
      const [mm, share] = [800 / spanAt(near), near / NEAREST];
      const middle = NEAR_TO + (15 - NEAR_TO) * (1 - share) ** 2;
      const x = (at) => Math.max(-20, Math.min(820, 400 + (at - middle) * mm));
      const [top, foot, c, m] = [Y - (THICK.board / 2) * mm, Y + (THICK.board / 2) * mm, THICK.copper * mm, THICK.mask * mm];
      lay(core, x(0), x(30), top + m + c, foot - top - 2 * (m + c));
      lay(plus, x(PLUS[0]), x(PLUS[1]), top + m, c);
      lay(cover, x(PLUS[0]), x(PLUS[1]), top, m);
      lay(over, x(PLUS[1]), x(30), top + c, m);
      lay(pour, x(0.5), x(29.5), foot - m - c, c);
      lay(under, x(0), x(30), foot - m, m);
      const close = Math.max(0, share - 0.45) / 0.55;
      lay(paper, 540, 770, foot + 24, PAPER * mm);
      put(sheet, 770, foot + 24 + PAPER * mm + 32, names.paper, "end");
      for (const one of [paper, sheet]) see(one, close);
      tall.setAttribute("d", `M688 ${top}h24M688 ${foot}h24M700 ${top}V${foot}`);
      put(thick, 700 - 130 * share, top - 26 + (Y - top + 36) * share, "1.6 mm");
      const spot = Math.max(210, x(13)); // on V+
      lead.setAttribute("d", `M${spot} ${top + m + c / 2}V${top - 24}`);
      put(copper, spot, top - 38, share > 0.45 ? names.thin_copper : names.no_copper);
      put(across, share > 0.45 ? 210 : 400, 672, share < 0.05 ? names.whole : names.across.replace("{n}", mm < 80 ? Math.round(800 / mm) : Number((800 / mm).toFixed(1))));
    },
  };
}

/** 5: how a via is made. `make` is how many steps are done: drilled, plated, etched, masked, printed. */
export function made(names) {
  const [MM, X, TOP] = [300, 400, 110];
  const FOOT = TOP + THICK.board * MM;
  const [full, mask, wall, hole, pad, gap] = [THICK.copper, THICK.mask, THICK.wall, 0.15, 0.35, 0.3].map((mm) => mm * MM);
  const drill = svg("g", {}, line("drill-body", `M${-hole} -640H${hole}V-26L0 0L${-hole} -26Z`), line("drill-twist", Array.from({ length: 10 }, (_, n) => `M${-hole} ${-50 - n * 60}L${hole} ${-84 - n * 60}`).join("")));
  const bore = rect("cut-hole");
  const walls = [0, 1].map(() => rect("cut-copper"));
  const faces = Array.from({ length: 6 }, () => rect("cut-copper"));
  const covers = Array.from({ length: 6 }, () => rect("cut-mask"));
  const print = rect("cut-print", 60, TOP - full - mask - 5, 110, 5);
  const flow = new Flow();
  flow.along(`M0 ${TOP - full / 2}H${X - hole + wall / 2}V${FOOT + full / 2}H800`);
  const opening = rect("cut-hole", X - hole + wall, FOOT - 1, 2 * (hole - wall), full + mask + 4); // the current goes round the hole, not through the air in it
  const [track, away, inside, lead, print_is] = [said(names.track, 20, 62, "start"), said(names.etched_away, 640, 62), said(names.wall, X + 80, TOP + 250, "start"), line("size-line thin", `M${X + hole - 3} ${TOP + 241}H${X + 70}`), said(names.print, 115, 40)];
  const now = { drilled: 0, plated: 0, etched: 0, masked: 0, printed: 0 };
  let drilling = 0; // s since it was asked to drill
  return {
    node: [rect("cut-core", 0, TOP, 800, FOOT - TOP), faces, bore, walls, covers, print, svg("g", { class: "drill" }, drill), flow.node, opening, track, away, lead, inside, print_is],
    update(_, { make }, passed) {
      drilling = make === 1 ? drilling + passed : 0;
      Object.keys(now).forEach((name, n) => {
        const goal = make > n ? 1 : 0;
        now[name] = name === "drilled" ? Math.max(0, Math.min(1, now[name] + (goal ? 1 : -4) * passed)) : follow(now[name], goal, passed * 5);
      });
      const tip = now.drilled < 1 ? now.drilled : Math.max(-0.6, 1 - (drilling - 1) * 1.6); // down in a second, and out again
      drill.setAttribute("transform", `translate(${X} ${(TOP - full + tip * (FOOT - TOP + 2 * full + 26)).toFixed(1)})`);
      see(drill, make === 1 && tip > -0.55 ? 1 : 0);
      const [thick, open] = [(full / 2) * (1 + now.plated), gap * now.etched];
      const [edge, below] = [now.drilled > 0 ? hole : 0, now.drilled > 0.96 ? hole : 0];
      const above = TOP - thick;
      lay(bore, X - hole, X + hole, TOP - full - 2, now.drilled * (FOOT - TOP + 2 * full + 4));
      walls.forEach((one, n) => lay(one, n ? X + hole - wall * now.plated : X - hole, n ? X + hole : X - hole + wall * now.plated, TOP - 1, FOOT - TOP + 2));
      [[0, X - edge, above], [X + edge, X + pad, above], [X + pad + open, 800, above], [X + below, 800, FOOT], [X - pad, X - below, FOOT], [0, X - pad - open, FOOT]].forEach(([a, b, y], n) => lay(faces[n], a, b, y, thick));
      const [up, down] = [TOP - full - mask, FOOT + full];
      [[0, X - hole, up], [X + hole, X + pad, up], [X + pad, X + pad + gap, TOP - mask], [X + pad + gap, 800, up], [X + hole, 800, down], [0, X - hole, down]].forEach(([a, b, y], n) => lay(covers[n], a, b, y, mask));
      covers.forEach((one) => see(one, now.masked));
      for (const one of [print, print_is, flow.node, opening]) see(one, now.printed);
      see(track, make === 3 || make === 4 ? now.etched : 0);
      see(away, make === 3 ? now.etched : 0);
      for (const one of [inside, lead]) see(one, make >= 2 ? now.plated : 0);
      flow.move(passed * 70);
    },
  };
}

/** 6: a leg of the battery's terminal, and a resistor of 2 mm, each on its pads. The solder runs to the one that is spoken of. */
export function pads(names) {
  const [MM, TOP, LEGS, CHIP] = [92, 330, 195, 585];
  const [FOOT, c] = [TOP + THICK.board * MM, THICK.copper * MM];
  const [hole, out, leg, edge] = [(LEG.hole / 2) * MM, (LEG.wide / 2) * MM, 0.5 * MM, 14];
  const [far, half, long] = [0.9125 * MM, (1.025 / 2) * MM, MM]; // the pads of an 0805, and half of its own length
  const cone = (y, up) => { // solder that climbs up the leg on one side of the board
    const at = (by) => y + up * by;
    return `M${LEGS - out + edge} ${y}Q${LEGS - leg - 6} ${at(14)} ${LEGS - leg} ${at(62)}H${LEGS + leg}Q${LEGS + leg + 6} ${at(14)} ${LEGS + out - edge} ${y}Z`;
  };
  const drops = {
    leg: svg("g", {}, line("solder", cone(TOP - c, -1)), rect("solder", LEGS - hole, TOP - c, 2 * hole, FOOT - TOP + 2 * c), line("solder", cone(FOOT + c, 1))),
    chip: svg("g", {}, [-1, 1].map((n) => line("solder", `M${CHIP + n * (far + half - 4)} ${TOP - c}Q${CHIP + n * (long + 8)} ${TOP - 10} ${CHIP + n * long} ${TOP - 42}V${TOP - c - 6}H${CHIP + n * (far - half + 6)}V${TOP - c}Z`))),
  };
  const pads2 = [-1, 1].map((n) => rect("cut-copper", CHIP + n * far - half, TOP - c, 2 * half, c));
  const rings = [-1, 1].flatMap((n) => [TOP - c, FOOT].map((y) => rect("cut-copper", LEGS + (n < 0 ? -out : hole), y, out - hole, c)));
  const inner = [LEGS - hole - 3, LEGS + hole].map((x) => rect("cut-copper", x, TOP, 3, FOOT - TOP));
  const poured = { leg: 0, chip: 0 };
  return {
    node: [
      rect("cut-core", 20, TOP, 760, FOOT - TOP), rect("cut-hole", LEGS - hole, TOP - c, 2 * hole, FOOT - TOP + 2 * c), rings, inner, pads2, Object.values(drops),
      rect("part-leg", LEGS - leg, TOP - 130, 2 * leg, FOOT - TOP + 222, 4), rect("part-case", LEGS - 150, TOP - 262, 300, 150, 8), svg("circle", { class: "part-screw", cx: LEGS, cy: TOP - 190, r: 42 }), line("part-screw-slot", `M${LEGS - 28} ${TOP - 190}h56`),
      rect("part-ends", CHIP - long, TOP - c - 47, 2 * long, 46, 3), rect("part-case", CHIP - 0.6 * MM, TOP - c - 49, 1.2 * MM, 50),
      said(names.leg, LEGS, FOOT + 130), said(names.hole_pad, LEGS, FOOT + 166, "middle", "note-word"), said(names.chip, CHIP, TOP - 92), said(names.flat_pad, CHIP, FOOT + 46, "middle", "note-word"),
    ],
    update(_, { pad }, passed) {
      for (const [name, one] of Object.entries(drops)) see(one, (poured[name] = follow(poured[name], pad === name ? 1 : 0, passed * 2.4)));
    },
  };
}

/** 9: two layers, or four, in a board of the same thickness. */
export function stacks(names) {
  const [MM, X, WIDE, TOP] = [300, 40, 330, 100];
  const two = [THICK.copper, THICK.board - 2 * THICK.copper, THICK.copper];
  const middles = (list) => list.map((own, n) => TOP + (list.slice(0, n).reduce((a, b) => a + b, 0) + own / 2) * MM);
  const slabs = (list, kinds) => middles(list).map((y, n) => rect(kinds[n], X, y - (list[n] * MM) / 2, WIDE, list[n] * MM));
  const tells = (list, words, aside) => middles(list).filter((_, n) => n % 2 === 0).map((y, n) => [line("size-line thin", `M${X + WIDE + 6} ${y}L${X + WIDE + 36} ${y + aside[n]}`), said(words[n], X + WIDE + 44, y + aside[n] + 9, "start")]);
  const views = {
    two: svg("g", {}, slabs(two, ["cut-copper", "cut-core", "cut-copper"]), tells(two, names.two_layers, [0, 0])),
    four: svg("g", {}, slabs(FOUR, ["cut-copper", "cut-fill", "cut-copper", "cut-core", "cut-copper", "cut-fill", "cut-copper"]), tells(FOUR, names.four_layers, [-10, 6, -6, 10])),
  };
  return {
    node: [Object.values(views), said(names.both_thick, 400, 660, "middle", "note-word")],
    update(_, { layers }) {
      for (const [name, one] of Object.entries(views)) one.style.display = layers === name ? "" : "none";
    },
  };
}

/** Practice 3: a via whose copper is broken at B. A and C are as they should be. */
export function broken(names) {
  const [MM, X, TOP] = [300, 400, 110];
  const [FOOT, hole, pad, c, wall, mask] = [TOP + THICK.board * MM, 45, 105, THICK.copper * MM, THICK.wall * MM, THICK.mask * MM];
  const spot = (letter, x, y, toX, toY) => svg("g", { class: "spot" }, line("size-line thin", `M${x} ${y}L${toX} ${toY}`), svg("circle", { cx: x, cy: y, r: 24 }), said(letter, x, y + 10));
  const fault = ringed(X, 392, 74);
  const sides = [-1, 1].map((n) => {
    const x = n < 0 ? X - hole : X + hole - wall;
    const [a, b] = n < 0 ? [378, 398] : [384, 408]; // where nothing is left
    return [rect("cut-copper", x, TOP - 1, wall, a - TOP), rect("cut-copper", x, b, wall, FOOT - b + 1)];
  });
  return {
    node: [
      rect("cut-core", 0, TOP, 800, FOOT - TOP), rect("cut-hole", X - hole, TOP - c, 2 * hole, FOOT - TOP + 2 * c), sides,
      rect("cut-copper", 0, TOP - c, X - hole, c), rect("cut-copper", X + hole, TOP - c, pad - hole, c), rect("cut-copper", X + hole, FOOT, 800 - X - hole, c), rect("cut-copper", X - pad, FOOT, pad - hole, c),
      rect("cut-mask", 0, TOP - c - mask, X - hole, mask), rect("cut-mask", X + hole, TOP - c - mask, pad - hole, mask), rect("cut-mask", X + pad, TOP - mask, 800 - X - pad, mask), rect("cut-mask", X + hole, FOOT + c, 800 - X - hole, mask), rect("cut-mask", 0, FOOT, X - pad, mask), rect("cut-mask", X - pad, FOOT + c, pad - hole, mask),
      fault, spot("A", 620, 52, 590, TOP - 2), spot("B", 560, 392, X + hole + 3, 392), spot("C", 190, 652, 225, FOOT + 3), said(names.upper, 20, 62, "start"), said(names.lower, 780, 660, "end"),
    ],
    update: (_, { told }) => see(fault, told ? 1 : 0),
  };
}
