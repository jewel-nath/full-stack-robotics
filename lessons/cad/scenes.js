// The flat pictures of Learn and Practice after the sketch: holes on a motor, a hole that ends too soon, a fillet on the wrong edge, two parts in one place, a drawing with three views, and a circle of triangles.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height as upright } from "../drawing/force.js";
import { thread, turned } from "../drawing/screw.js";
import { HEAD, NUT } from "../screws-and-inserts/screws.js";
import { EDGE, FLOOR, FOOT, HOLES, LEFT, MOTOR, RIGHT, ROUND, SCREW, THICK, TOP, TYPED, WIDE, air, closed, flat, height, holes, inner, leaves, profile, show } from "./holder.js";
import { footAbove, motor, motorSide, named, path, plate, rounded, view } from "./shapes.js";

const said = (words = "", kind = "beside-word", anchor = "middle") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);
const seen = (node, yes) => (node.style.display = yes ? "" : "none");
const ringed = (kind, r) => svg("circle", { class: kind, r });
const lay = (node, x, y) => node.setAttribute("transform", `translate(${x} ${y})`);

/** The plate lies on its motor, and its holes are measured from its left edge or from the shaft. */
function measured(names) {
  const on = view(520, 330, 8);
  const [body, wrong, zero] = [path("holder"), holes().map(({ wide }) => ringed("misses", (wide * on.mm) / 2)), svg("g", { class: "zero-cross" }, svg("path", { d: "M-24 0H24M0 -24V24" }))];
  const belong = path("belong-here", holes().map(({ x, y, wide }) => on.ring(x, y, wide)).join(""));
  const [near, far, says, note] = [distance(), distance(), said("", "sum-word on-stage"), text(400, 682, names.dashed, { class: "note-word" })];
  let wider = 0;
  return {
    node: [motor(on), body, belong, wrong, named(names.screw, [330, 186], [on.x(-MOTOR.back), on.y(MOTOR.gap / 2 + 1.7)]), named(names.bump, [456, 186], [on.x(-MOTOR.bumpBack), on.y(2.5)]), named(names.shaft, [582, 186], [on.x(1), on.y(4)]), near.node, far.node, zero, says, note],
    update(_, { wide, from }, passed) {
      wider = follow(wider, wide - WIDE, passed * 6);
      const aside = from === "edge" ? leaves(WIDE + wider) : 0;
      body.setAttribute("d", plate(on, { wider, aside }));
      holes().forEach(({ x, y }, n) => {
        lay(wrong[n], on.x(x - aside), on.y(y));
        seen(wrong[n], aside > 0.4);
      });
      for (const one of [belong, note]) seen(one, aside > 0.4);
      const edge = LEFT - wider;
      const screw = -MOTOR.back - aside;
      const [start, line] = from === "edge" ? [edge, 96] : [0, 96];
      near.set(on.x(start), on.x(screw), line, `${names.screw} ${from === "edge" ? EDGE : show(MOTOR.back)}`);
      far.set(on.x(start), on.x(from === "edge" ? -aside : -MOTOR.bumpBack), 536, from === "edge" ? `${names.shaft} ${show(MOTOR.back + EDGE)}` : `${names.bump} ${show(MOTOR.bumpBack)}`);
      lay(zero, on.x(start), on.y(0));
      put(says, 400, 636, aside > 0.4 ? fill(names.misses, { n: show(aside, 0) }) : names.fits);
    },
  };
}

/** A plate cut open through its hole, with the screw that has to go through. `deep` is how deep the hole goes, or Infinity. */
function drilled(x, name) {
  const [MM, LONG] = [28, 6.4]; // units for a mm, and how long the screw is
  const [TOP_Y, HALF] = [340, 130];
  const [left, right, floor, size, says, under] = [path("cut-open"), path("cut-open"), path("cut-open"), upright(), said(name), said("", "sum-word on-stage")];
  const [rod, head] = [thread(3 * MM, 0.5 * MM), turned(HEAD.wide * MM, HEAD.high * MM, { round: 8 })];
  const gap = (HOLES.screw * MM) / 2;
  const before = path("goal-line");
  return {
    node: svg("g", {}, rod.node, head.node, left, right, floor, before, size.node, says, under),
    set({ thick, deep, share, words, ghost = 0, sized = true }) {
      const [foot, end] = [TOP_Y + thick * MM, TOP_Y + Math.min(thick, deep) * MM];
      left.setAttribute("d", `M${x - HALF} ${TOP_Y}H${x - gap}V${foot}H${x - HALF}Z`);
      right.setAttribute("d", `M${x + HALF} ${TOP_Y}H${x + gap}V${foot}H${x + HALF}Z`);
      floor.setAttribute("d", closed(thick, deep) > 0.05 ? `M${x - gap - 1} ${end}H${x + gap + 1}V${foot}H${x - gap - 1}Z` : "");
      floor.classList.toggle("in-the-way", closed(thick, deep) > 0.05);
      before.setAttribute("d", ghost ? `M${x - HALF} ${foot}V${TOP_Y + ghost * MM}H${x + HALF}V${foot}` : "");
      const goes = closed(thick, deep) > 0.05 ? Math.min(thick, deep) * MM : LONG * MM;
      const tip = TOP_Y - 10 + share * (goes + 10);
      rod.set(x, tip - LONG * MM, tip);
      head.set(x, tip - (LONG + HEAD.high) * MM, share * 8);
      size.set(TOP_Y, sized ? foot : TOP_Y, x + HALF + 30, "");
      put(says, x, 48, name);
      put(under, x, 624, words);
    },
  };
}

/** One plate before the question, and after it the hole that is 3 deep beside the one that goes through all. */
function depth(names) {
  const [one, typed, through] = [drilled(400, names.deep_3), drilled(205, names.deep_3), drilled(595, names.deep_all)];
  const thick = said("", "beside-word", "start");
  return {
    long: 3, node: [one.node, typed.node, through.node, thick],
    update(time, { tried }) {
      seen(one.node, !tried);
      [typed, through].forEach(({ node }) => seen(node, tried));
      const share = Math.min(1, time / 1.2);
      if (tried) {
        typed.set({ thick: 5, deep: THICK, share, words: names.stuck });
        through.set({ thick: 5, deep: Infinity, share, words: names.goes, sized: false });
      } else one.set({ thick: THICK, deep: THICK, share, words: "", ghost: 5 });
      put(thick, tried ? 379 : 578, tried ? 420 : 392, `${tried ? 5 : THICK} mm`, "start");
    },
  };
}

/** The L from its side, with the fillet once on edge number 4 and once where the plate meets the foot. */
function edges(names) {
  const ways = [[268, names.by_number], [650, names.by_place]].map(([x, words], n) => {
    const on = view(x, 292, 11);
    const [body, bad, says] = [path("holder"), svg("g", {}, ringed("misses", 40)), said()];
    const tags = Array.from({ length: 7 }, (_, k) => svg("g", { class: "edge-tag" }, svg("circle", { r: 20 }), text(0, 9, String(k + 1))));
    return { on, body, bad, says, tags, words, byNumber: n === 0, node: svg("g", {}, body, bad, tags, text(on.x(-6.5), 44, words, { class: "beside-word" }), says) };
  });
  const OUT = 29; // units from a corner to its number
  const AWAY = [[0.9, -0.9], [-0.5, -1.1], [-1.1, 0.4], [-0.3, 1.1], [-0.9, 0.9], [-1, 0.7], [1, 0.7]]; // which way that is, for the seven corners with the slant; without it the fourth is missing
  return {
    node: ways.map(({ node }) => node),
    update(_, { bevel }) {
      const corners = profile({ bevel });
      const right = inner(corners);
      for (const { on, body, bad, says, tags, byNumber } of ways) {
        const taken = byNumber ? 4 : right;
        body.setAttribute("d", rounded(on, corners, taken, ROUND));
        tags.forEach((tag, n) => {
          seen(tag, n < corners.length);
          if (n >= corners.length) return;
          const [z, y] = corners[n];
          const [right_, up_] = AWAY[bevel ? n : n + (n > 2)];
          lay(tag, on.x(z) + right_ * OUT, on.y(y) - up_ * OUT);
          tag.classList.toggle("taken", n + 1 === taken);
        });
        seen(bad, taken !== right);
        lay(bad, on.x(0), on.y(corners[right - 1][1]));
        put(says, on.x(-6.5), 610, taken !== right ? names.sharp : "");
      }
    },
  };
}

/** Holder, motor and the floor of the robot from their side, and through a magnifier the place where a screw's head comes near the motor. */
const GLASS = 8;
function together(names) {
  const on = view(300, 246, 10.4);
  const [low, big] = [FLOOR.z, [628, 536, 132]];
  const near = view(big[0], big[1], on.mm * GLASS);
  const [floor, holder, heads, up, says, air_] = [path("robot-floor"), path("holder"), path("screw-body"), upright(), said("", "beside-word", "start"), said("", "sum-word on-stage")];
  const [bolts, nuts] = [path("screw-body"), path("screw-body")];
  const clip = svg("clipPath", { id: "magnifier" }, svg("circle", { cx: big[0], cy: big[1], r: big[2] }));
  const [closeMotor, closeHead, both] = [path("gearbox"), path("screw-body"), path("in-the-way")];
  const lens = svg("g", { "clip-path": "url(#magnifier)" }, svg("circle", { class: "lens-ground", cx: big[0], cy: big[1], r: big[2] }), closeHead, closeMotor, both);
  const [small, lead] = [svg("circle", { class: "lens-rim", r: big[2] / GLASS }), path("lens-lead")];
  let thick = THICK;
  return {
    node: [floor, holder, heads, motorSide(on), bolts, nuts, up.node, says, clip, lead, small, lens, named(names.screw, [462, 128], [on.x(THICK + 3), on.y(8)]), named(names.shaft, [462, 194], [on.x(MOTOR.out - 1), on.y(1.5)]), named(names.holder, [410, 60], [on.x(3), on.y(13)]), text(on.x(-MOTOR.deep / 2), on.y(3), names.motor, { class: "part-word" }), text(210, 556, names.floor, { class: "note-word" }), svg("circle", { class: "lens-rim", cx: big[0], cy: big[1], r: big[2] }), text(big[0] + 10, 384, names.times, { class: "note-word" }), air_],
    update(_, state, passed) {
      thick = follow(thick, state.thick, passed * 8);
      if (Math.abs(thick - state.thick) < 0.004) thick = state.thick;
      const high = state.rule === "typed" ? TYPED : height(thick);
      const [bottom, top] = [-high, thick - high];
      const free = air(thick, high);
      holder.setAttribute("d", rounded(on, profile({ thick, up: high }), 4, ROUND));
      floor.setAttribute("d", on.box(-28, bottom - 3, 44, 3));
      heads.setAttribute("d", `${on.box(low - HEAD.wide / 2, top, HEAD.wide, HEAD.high)}${on.box(low - 1.5, bottom - 3 - 2, 3, 2)}${on.box(low - NUT.wide / 2, bottom - 3 - NUT.high, NUT.wide, NUT.high)}`);
      bolts.setAttribute("d", [1, -1].map((side) => on.box(thick, (side * MOTOR.gap) / 2 - HEAD.wide / 2, HEAD.high, HEAD.wide)).join(""));
      nuts.setAttribute("d", [1, -1].map((side) => `${on.box(-MOTOR.deep - NUT.high, (side * MOTOR.gap) / 2 - NUT.wide / 2, NUT.high, NUT.wide)}${thick - SCREW < -MOTOR.deep - NUT.high ? on.box(thick - SCREW, (side * MOTOR.gap) / 2 - 1.5, SCREW - thick - MOTOR.deep - NUT.high, 3) : ""}`).join(""));
      up.set(on.y(0), on.y(bottom), 470, "");
      put(says, 486, on.y(-4), `height = ${show(high, 1)}`, "start");
      const half = MOTOR.wide / 2;
      const middle = -half - 0.3; // in mm: the glass is held here
      const zoom = view(near.x(0) - 0.6 * near.mm, near.y(-middle), near.mm);
      closeMotor.setAttribute("d", zoom.box(-4, -half, 8, 4));
      closeHead.setAttribute("d", zoom.box(-0.4, top + HEAD.high - 4, 6, 4));
      both.setAttribute("d", free < 0 ? zoom.box(-0.4, -half, 4, -free) : "");
      const eye = [on.x(low - HEAD.wide / 2 + 1), on.y(middle)];
      small.setAttribute("cx", eye[0]);
      small.setAttribute("cy", eye[1]);
      lead.setAttribute("d", `M${eye[0] + 18} ${eye[1] + 6}L${big[0] - big[2] * 0.97} ${big[1] - 30}`);
      put(air_, 230, 640, fill(free < 0 ? names.hits : names.air, { n: show(Math.abs(free)) }));
      air_.classList.toggle("clashes", free < 0);
    },
  };
}

/** A drawing on paper with three views. The size that was pressed is yellow in every view in which it can be seen. */
function drawing(names) {
  const MM = 7.4;
  const up = height(THICK);
  const [front, side, above] = [view(352, 410, MM), view(576, 410, MM), view(352, 236, MM)];
  const flip = (z) => THICK - z; // from the right one sees the outer face of the plate at the left
  const solid = [plate(front), rounded(side, profile().map(([z, y]) => [flip(z), y]), 4, ROUND), footAbove(above), above.box(LEFT, -THICK, WIDE, THICK)].join("");
  const across = (y, wide) => [y - wide / 2, y + wide / 2].map((at) => side.line([[0, at], [THICK, at]])).join("");
  const hidden = [front.line([[LEFT, THICK - up], [RIGHT, THICK - up]]), across(MOTOR.gap / 2, HOLES.screw), across(-MOTOR.gap / 2, HOLES.screw), across(0, HOLES.shaft), [-1, 1].map((way) => side.line([[flip(FLOOR.z) + (way * HOLES.screw) / 2, THICK - up], [flip(FLOOR.z) + (way * HOLES.screw) / 2, -up]])).join("")].join("");
  const LIT = {
    wide: front.line([[LEFT, -up], [RIGHT, -up]]) + above.line([[LEFT, -THICK], [RIGHT, -THICK]]),
    high: front.line([[0, 0], [0, -up]]) + side.line([[0, 0], [0, -up]]),
    gap: front.line([[-MOTOR.back, MOTOR.gap / 2], [-MOTOR.back, -MOTOR.gap / 2]]) + side.line([[THICK / 2, MOTOR.gap / 2], [THICK / 2, -MOTOR.gap / 2]]),
    thick: front.line([[RIGHT, -up], [RIGHT, THICK - up]]) + side.line([[0, TOP], [THICK, TOP]]) + side.line([[flip(-FOOT), -up], [flip(-FOOT), THICK - up]]) + above.line([[RIGHT, -THICK], [RIGHT, 0]]),
    foot: side.line([[flip(0), -up], [flip(-FOOT), -up]]) + above.line([[RIGHT, 0], [RIGHT, FOOT]]),
    hole: holes().slice(0, 2).map(({ x, y, wide }) => front.ring(x, y, wide)).join("") + FLOOR.x.map((x) => above.ring(x, -FLOOR.z, HOLES.screw)).join(""),
  };
  const lit = path("size-lit");
  const [wide, thick, high, gap] = [distance(), distance(), upright(), upright()];
  const [low, right] = [front.y(-up), side.x(THICK)];
  wide.set(front.x(LEFT), front.x(RIGHT), low + 58, String(WIDE));
  thick.set(side.x(0), right, side.y(TOP) - 22, String(THICK));
  high.set(side.y(0), low, side.x(0) - 26, show(up));
  gap.set(front.y(MOTOR.gap / 2), front.y(-MOTOR.gap / 2), front.x(LEFT) - 22, show(MOTOR.gap));
  const titles = [[names.above, front.x((LEFT + RIGHT) / 2), 92], [names.front, front.x((LEFT + RIGHT) / 2), low + 104], [names.side, side.x((THICK + FOOT) / 2), low + 104]].map(([words, x, y]) => text(x, y, words, { class: "note-word" }));
  return {
    node: [svg("rect", { class: "sheet-paper", x: 30, y: 44, width: 740, height: 630 }), lit, path("view-hidden", hidden), path("view-line", solid), path("view-axis", [front.line([[-6, 0], [6, 0]]), front.line([[0, -6], [0, 6]]), side.line([[-2, 0], [5, 0]])].join("")), [wide, thick, high, gap].map((one) => one.node), text(front.x(RIGHT) + 26, above.y(5), `4 × Ø ${HOLES.screw}`, { class: "distance-words", "text-anchor": "start" }), titles],
    update(_, { size, told }) {
      lit.setAttribute("d", LIT[told ? "foot" : size] ?? "");
    },
  };
}

/** A round hole as a file of triangles has it: a square plate, and a hole with so many straight sides. */
function triangles(names) {
  const [on, HALF] = [view(400, 300, 52), 4.9];
  const [face, lines, true_, says] = [path("holder see-through"), path("mesh-lines"), path("goal-line", on.ring(0, 0, HOLES.shaft)), said("", "sum-word on-stage")];
  const outer = [[HALF, HALF], [-HALF, HALF], [-HALF, -HALF], [HALF, -HALF]];
  return {
    node: [face, lines, true_, says],
    update(_, { sides }) {
      const points = Array.from({ length: sides }, (_, n) => [(HOLES.shaft / 2) * Math.cos((n / sides) * 2 * Math.PI), (HOLES.shaft / 2) * Math.sin((n / sides) * 2 * Math.PI)]);
      face.setAttribute("d", on.box(-HALF, -HALF, 2 * HALF, 2 * HALF) + on.line(points, "Z"));
      const quarter = sides / 4;
      lines.setAttribute("d", on.line(points, "Z") + on.box(-HALF, -HALF, 2 * HALF, 2 * HALF) + outer.map((corner, q) => Array.from({ length: quarter + 1 }, (_, n) => on.line([corner, points[(q * quarter + n) % sides]])).join("")).join(""));
      put(says, 400, 640, fill(names.off, { n: show(flat(sides), sides < 32 ? 2 : 3) }));
    },
  };
}

/** The outline of the holder from its side: six corners, and which sides are level or upright. */
function outline() {
  const on = view(440, 286, 14);
  const corners = profile({ thick: 8, up: 22 }); // thicker than it is, so that its signs have room
  const mark = ([a, b]) => {
    const level = a[1] === b[1];
    const node = svg("g", { class: "side-sign" }, svg("rect", { x: -17, y: -17, width: 34, height: 34, rx: 8 }), svg("path", { d: level ? "M-9 0H9" : "M0 -9V9" }));
    lay(node, on.x((a[0] + b[0]) / 2), on.y((a[1] + b[1]) / 2));
    return node;
  };
  const dots = corners.map(([z, y]) => svg("circle", { class: "corner", r: 12, cx: on.x(z), cy: on.y(y) }));
  return { node: [path("side", on.line(corners, "Z")), corners.map((one, n) => mark([one, corners[(n + 1) % 6]])), dots], update() {} };
}

/** A motor screw through a plate of 5 mm, the motor and its nut, with the thickness of each. */
function through(names) {
  const THICK_NOW = 5;
  const on = view(543, 300, 22);
  const parts = [[0, THICK_NOW, names.plate, 5], [-MOTOR.deep, MOTOR.deep, names.motor, MOTOR.deep], [-MOTOR.deep - NUT.high, NUT.high, names.nut, NUT.high]];
  const all = parts.map(([from, wide]) => {
    const one = distance();
    one.set(on.x(from), on.x(from + wide), 470, "");
    return one.node;
  });
  const words = parts.map(([from, wide, name, mm], n) => [text(on.x(from + wide / 2) + [10, 0, -10][n], 170, name, { class: "beside-word" }), text(on.x(from + wide / 2), 516, show(mm), { class: "distance-words" })]);
  const [whole, says] = [distance(), said("", "sum-word on-stage")];
  return {
    node: [path("gearbox", on.box(-MOTOR.deep, -4.5, MOTOR.deep, 9)), path("holder", on.box(0, -4.5, THICK_NOW, 9)), path("screw-body", `${on.box(-MOTOR.deep - NUT.high, -1.5, MOTOR.deep + NUT.high + THICK_NOW, 3)}${on.box(THICK_NOW, -HEAD.wide / 2, HEAD.high, HEAD.wide)}${on.box(-MOTOR.deep - NUT.high, -NUT.wide / 2, NUT.high, NUT.wide)}`), all, words, whole.node, says],
    update(_, { told }) {
      whole.set(on.x(-MOTOR.deep - NUT.high), on.x(THICK_NOW), 600, told ? "26" : "?");
    },
  };
}

/** Three files as cards, each with what it holds: the steps, the exact part, or triangles. */
export function files(names, taken = () => -1) {
  const cards = ["FCStd", "STEP", "STL"].map((name, n) => {
    const x = 32 + n * 252;
    const on = view(x + 154, 318, 6.6);
    const inside = [
      svg("g", {}, [0, 1, 2, 3].map((k) => svg("rect", { class: "tree-box", x: x + 34, y: 246 + k * 42, width: 164 - (k % 2) * 34, height: 28, rx: 6 }))),
      path("holder", rounded(on, profile(), 4, ROUND)),
      svg("g", {}, path("holder see-through", on.line(profile(), "Z")), path("mesh-lines", on.line(profile(), "Z") + on.line([profile()[0], profile()[2]]) + on.line([profile()[0], profile()[3]]) + on.line([profile()[3], profile()[5]]))),
    ][n];
    return svg("g", { class: "file-card" }, svg("path", { class: "code-card", d: `M${x} 130h176l56 56v330h-232Z` }), svg("path", { class: "card-fold", d: `M${x + 176} 130v56h56` }), text(x + 82, 178, name, { class: "file-name" }), inside, text(x + 116, 492, names[`file_${n}`], { class: "note-word" }));
  });
  return {
    node: cards,
    update: (_, state) => cards.forEach((one, n) => one.classList.toggle("taken", taken(state) === n)),
  };
}

export const SCENES = {
  "learn-4": measured, "learn-6": depth, "learn-7": edges, "learn-8": together, "learn-9": drawing, "learn-10": triangles,
  "practice-0": outline, "practice-2": through, "practice-3": drawing, "practice-4": (names) => files(names, ({ picked }) => picked),
};
