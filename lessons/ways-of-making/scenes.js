// What the learner sees in Learn and Practice, one scene for each screen: five holders, a cutter, a laser, a bent sheet, a mould, and lines of prices.
// How far a cutter bends, a hole warps and a wall sinks is drawn by feel. Everything with a number comes from ways.js.

import { FLOOR, HOLES, LEFT, holes } from "../cad/holder.js";
import { draggable } from "../drawing/drag.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance, height } from "../drawing/force.js";
import { sheet } from "../drawing/sheet.js";
import { bent, drawn } from "./bent.js";
import { cutter, fill, line, note, part, pocket, rect, said, see, sheetL, soft, wide, word } from "./parts.js";
import { MAKING, Solid, WAYS } from "./solid.js";
import { HOLDER, RIB, SHEETS, beats, dollars, flat, joint, leans, needs, show, starts, total } from "./ways.js";

const { wide: WIDE, tall: TALL, foot: FOOT, thick: THICK, shaft: SHAFT } = HOLDER;
const EACH_WAY = 2.8; // s that each way is shown, until somebody chooses one

/** The holder as it comes about in one of the five ways. */
function making(names) {
  const [solid, name, how] = [new Solid({ scale: 10, x: 400, y: 330 }), said("sum-word on-stage"), said()];
  return {
    long: EACH_WAY * WAYS.length,
    node: [solid.node, name, how],
    update(time, { way }) {
      const now = way ?? WAYS[Math.min(WAYS.length - 1, Math.floor(time / EACH_WAY))];
      solid.set(MAKING[now](soft(part(time % EACH_WAY, 0.1, 2))));
      put(name, 400, 604, names[now]);
      put(how, 400, 650, names[`way_${now}`]);
    },
  };
}

/** The pocket from above, which the learner cuts. */
function cutting(names) {
  const [own, size, rule] = [pocket(names), said("sum-word on-stage"), said()];
  let last;
  const scene = {
    node: [own.node, note(400, 42, names.above), size, rule],
    update(_, state, passed) {
      last = state;
      own.set(state, passed);
      const radius = state.cutter / 2;
      put(size, 400, 600, fill(names.radius, show(radius)));
      put(rule, 400, 650, state.box ? names[state.ear ? "box_in" : "box_out"] : wide(radius) ? "" : names.rule);
    },
  };
  return hands(scene, own.grip, (x, y) => !last.box && own.to(x, y, (last.cutter / 2) * 11, last.ear), (right, down) => !last.box && own.by(right, down, (last.cutter / 2) * 11, last.ear));
}
/** Lets a hand take hold in a scene as soon as it stands in the picture. */
function hands(scene, grip, to, by) {
  requestAnimationFrame(() => draggable({ node: grip.ownerSVGElement, grip, to, by }));
  return scene;
}

/** The holder in the mill: on its side, on its plate, and held. */
function milled(names) {
  const [FLOOR_Y, MM] = [560, 10.5];
  const table = rect("mill-table", 70, FLOOR_Y, 660, 22, 3);
  const deep = height();
  const says = said();
  const thin = cutter(6 * MM, (WIDE + 3) * MM);
  const X = 470; // the left face of the plate
  const side = svg("g", {}, rect("raw behind", X - FOOT * MM, FLOOR_Y - WIDE * MM, FOOT * MM, WIDE * MM), rect("raw", X, FLOOR_Y - WIDE * MM, THICK * MM, WIDE * MM), word(X - FOOT * MM + 14, FLOOR_Y - 16, names.foot, "start"), word(X + THICK * MM + 14, FLOOR_Y - 60, names.plate, "start"), thin.node);
  const fat = cutter(12 * MM, 23 * MM);
  const [left, up] = [250, FLOOR_Y - 10 * MM];
  const lying = svg("g", {}, line("raw", `M${left} ${up}V${up - (FOOT + THICK) * MM}h${THICK * MM}V${up - THICK * MM}H${left + TALL * MM}V${up}Z`), word(left - 14, up - 13 * MM, names.foot, "end"), word(left + TALL * MM - 8, up - THICK * MM - 14, names.plate, "end"), fat.node);
  const spare = svg("g", {}, rect("raw spare", left, up, TALL * MM, 10 * MM), line("goal-line", `M${left - 40} ${up}H${left + TALL * MM + 40}`));
  const jaws = svg("g", {}, rect("jaw", left - 104, up + 16, 104, 10 * MM - 16, 4), rect("jaw", left + TALL * MM, up + 16, 104, 10 * MM - 16, 4), word(left - 52, up + 72, names.vice), word(left + TALL * MM + 52, up + 72, names.vice));
  let clock = 0;
  return {
    node: [table, side, spare, lying, jaws, deep.node, says],
    update(_, { lie }, passed) {
      clock += passed;
      const onSide = lie === "side";
      const held = lie === "grip";
      see(side, onSide);
      see(lying, !onSide);
      see(spare, held);
      see(jaws, held);
      const drop = held ? 0 : 10 * MM;
      lying.setAttribute("transform", `translate(0 ${drop})`);
      thin.node.setAttribute("transform", `translate(${X - 3 * MM - 16} ${FLOOR_Y - 2})`);
      thin.set(-26 + 9 * Math.sin(clock * 21), clock);
      const sweep = 0.5 - 0.5 * Math.cos(clock * 1.5);
      fat.node.setAttribute("transform", `translate(${left + (THICK + 6.1 + sweep * 17) * MM} ${up - THICK * MM})`);
      fat.set(0, clock);
      if (onSide) deep.set(FLOOR_Y - WIDE * MM, FLOOR_Y, X - FOOT * MM - 24, `${WIDE} mm`);
      else deep.set(up + drop - (FOOT + THICK) * MM, up + drop - THICK * MM, left + TALL * MM + 104, `${FOOT} mm`);
      put(says, 400, 640, names[onSide ? "bends" : held ? "gripped" : "stiff"]);
    },
  };
}

/** Two flat pieces that a laser cuts, and below them the tab in its slot, with the play drawn ten times as large. */
function lasered(names) {
  const [MM, TOP, A, B] = [5.4, 66, 130, 440];
  const circle = (x, y, across) => `M${x - (across / 2) * MM} ${y}a${(across / 2) * MM} ${(across / 2) * MM} 0 1 0 ${across * MM} 0a${(across / 2) * MM} ${(across / 2) * MM} 0 1 0 ${-across * MM} 0Z`;
  const notch = (n) => (n ? 22 : 4) * MM;
  const plate = `M${A} ${TOP}h${WIDE * MM}v${TALL * MM}h${-4 * MM}v${-THICK * MM}h${-10 * MM}v${THICK * MM}h${-8 * MM}v${-THICK * MM}h${-10 * MM}v${THICK * MM}h${-4 * MM}Z`;
  const foot = `M${B} ${TOP + THICK * MM}h${notch(0)}v${-THICK * MM}h${10 * MM}v${THICK * MM}h${8 * MM}v${-THICK * MM}h${10 * MM}v${THICK * MM}h${4 * MM}v${FOOT * MM}h${-WIDE * MM}Z`;
  const pierced = holes().map(({ x, y, wide: across }) => circle(A + (x - LEFT) * MM, TOP + (TALL - SHAFT - y) * MM, across)).join("") + FLOOR.x.map((x) => circle(B + (x - LEFT) * MM, TOP + (THICK - FLOOR.z) * MM, HOLES.screw)).join("");
  const [cut, spot] = [line("laser-cut", plate + foot), svg("circle", { class: "laser-spot", r: 8 })];
  const pieces = [svg("path", { class: "sheet-piece", "fill-rule": "evenodd", d: plate + pierced }), svg("path", { class: "sheet-piece", "fill-rule": "evenodd", d: foot + pierced })];
  const way = svg("path", { d: `${plate}` });
  const [BIG, Y, X] = [20, 470, 400];
  const [slotted, tab, says, wideTab, wideSlot] = [line("sheet-piece"), rect("tab-end", 0, Y, 0, 96), said("sum-word on-stage"), said("beside-word on-tab"), said()];
  let clock = 0;
  return {
    node: [rect("raw-sheet", 100, 36, 600, 236, 4), pieces, cut, spot, note(400, 306, names.sheet), slotted, tab, wideTab, wideSlot, note(400, 656, names.play), says],
    update(_, { kerf, larger }, passed) {
      clock += passed;
      const long = way.getTotalLength();
      const { x, y } = way.getPointAtLength((clock * 330) % long);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      const { made, loose } = joint(kerf, larger);
      const play = loose * BIG * 10;
      const half = 100 + play / 2;
      slotted.setAttribute("d", `M${X - 290} 376H${X + 290}V566H${X + half}V${Y}H${X - half}V566H${X - 290}Z`);
      tab.setAttribute("x", X - 100 + (play / 2) * Math.sin(clock * 5));
      tab.setAttribute("width", 200);
      put(wideTab, X, 528, fill(names.tab, show(made.tab)));
      put(wideSlot, X, 440, fill(names.slot, show(made.slot)));
      put(says, X, 618, fill(names.loose_by, show(loose)));
    },
  };
}

/** The sheet that is bent, with its holes and what has to stay free: in a cut on the left, and the plate from the front on the right. */
function tooNear(names) {
  const PLACE = { x: 60, y: 490, mm: 11.5 };
  const front = { x: 480, y: 490, mm: 7.4 };
  const [body, free, gaps, says, tells] = [sheetL(PLACE), line("keep-free"), line("sheet-gap"), said(), said()];
  const [band, face, round, bad] = [rect("keep-free", front.x, 0, WIDE * front.mm, 0), rect("sheet-face", front.x, front.y - TALL * front.mm, WIDE * front.mm, TALL * front.mm), svg("g"), line("warped-hole")];
  const [begin, from] = [said("beside-word", "start"), height()];
  round.append(...holes().filter(({ name }) => name !== "lower").map(({ x, y, wide: across }) => svg("circle", { class: "made-hole", cx: front.x + (x - LEFT) * front.mm, cy: front.y - (SHAFT + y) * front.mm, r: (across / 2) * front.mm })));
  return {
    long: 6,
    node: [free, body.node, gaps, face, band, round, bad, note(180, 60, names.side), note(front.x + (WIDE * front.mm) / 2, 60, names.front), from.node, begin, says, tells],
    update(time, state) {
      const own = SHEETS[state.sheet];
      const turned = soft(part(time, 0.2, 1.5));
      const deep = FOOT + Math.round(own.thick);
      const shape = body.set(own, TALL, deep, 90 * turned);
      const need = needs(own);
      const begins = starts(own);
      const plate = (outer) => shape.foot + shape.bend + outer - own.thick - own.radius;
      const foot = (outer) => shape.foot - (outer - own.thick - own.radius);
      const strip = (from, to) => drawn([...shape.along(from, to, -1.2), ...shape.along(from, to, own.thick + 1.2).reverse()], PLACE);
      free.setAttribute("d", strip(foot(need), plate(need)));
      gaps.setAttribute("d", [[plate(begins.plate), 1], [foot(begins.foot), -1]].map(([s, way]) => drawn(shape.piece(...[s, s + way * HOLES.screw].sort((a, b) => a - b)), PLACE)).join(""));
      const near = begins.plate < need;
      const stretch = near ? 1 + 0.5 * turned : 1;
      const [cx, cy, r] = [front.x + (holes()[1].x - LEFT) * front.mm, front.y - (SHAFT + holes()[1].y) * front.mm, (HOLES.screw / 2) * front.mm];
      bad.setAttribute("d", `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}A${r} ${r * (2 * stretch - 1)} 0 0 1 ${cx - r} ${cy}Z`);
      bad.classList.toggle("bad", near);
      band.setAttribute("y", front.y - need * front.mm);
      band.setAttribute("height", need * front.mm);
      from.set(PLACE.y - begins.plate * PLACE.mm, PLACE.y, PLACE.x + (deep + 2.6) * PLACE.mm, "");
      see(from.node, turned === 1);
      put(begin, PLACE.x + (deep + 4.6) * PLACE.mm, PLACE.y - (begins.plate / 2) * PLACE.mm + 9, turned === 1 ? "7.7 mm" : "", "start");
      put(says, front.x + (WIDE * front.mm) / 2, 530, names.keep_free);
      put(tells, front.x + (WIDE * front.mm) / 2, 200, turned < 1 ? "" : names[near ? "warped" : "stays_round"]);
    },
  };
}

/** The L that is unfolded onto a line of its two outer sizes. */
function unfolding(names) {
  const PLACE = { x: 120, y: 470, mm: 11.4 };
  const [body, outer, real, up, deep] = [sheetL(PLACE), distance(), distance(), height(), distance()];
  const total51 = TALL + 18;
  let degrees = 90;
  return {
    node: [body.node, up.node, deep.node, outer.node, real.node],
    update(_, { fold, tried }, passed) {
      degrees = follow(degrees, fold, passed * 5);
      const shape = body.set(SHEETS[2], TALL, 18, degrees);
      const folded = degrees > 88;
      up.set(folded ? PLACE.y - TALL * PLACE.mm : 0, folded ? PLACE.y : 0, PLACE.x + 18 * PLACE.mm + 118, folded ? "33 mm" : "");
      deep.set(PLACE.x, folded ? PLACE.x + 18 * PLACE.mm : PLACE.x, PLACE.y + 52, folded ? "18 mm" : "");
      const level = degrees < 2;
      real.set(PLACE.x, level ? PLACE.x + shape.whole * PLACE.mm : PLACE.x, PLACE.y - 56, level ? (tried ? `${show(shape.whole)} mm` : names.ask_flat) : "");
      outer.set(PLACE.x, tried ? PLACE.x + total51 * PLACE.mm : PLACE.x, PLACE.y + 130, tried ? names.outside : "");
    },
  };
}

/** The bend, much larger, with its neutral axis in three pieces. */
function reckoned(names) {
  const sheet2 = SHEETS[2];
  const BIG = { x: -470, y: 560, mm: 56 };
  const SMALL = { x: 590, y: 330, mm: 7 };
  const id = "bend-window";
  const [body, small] = [sheetL(BIG), sheetL(SMALL)];
  const [parts, inset] = [[0, 1, 2].map(() => line("axis-part")), [0, 1, 2].map(() => line("axis-part small"))];
  const shape = bent(sheet2, TALL, 18, 90);
  const deep = sheet2.k * sheet2.thick;
  const ranges = [[0, shape.foot], [shape.foot, shape.foot + shape.bend], [shape.foot + shape.bend, shape.whole]];
  ranges.forEach(([from, to], n) => {
    parts[n].setAttribute("d", drawn(shape.along(from, to, deep), BIG, false));
    inset[n].setAttribute("d", drawn(shape.along(from, to, deep), SMALL, false));
  });
  body.set(sheet2, TALL, 18, 90);
  small.set(sheet2, TALL, 18, 90);
  const centre = [BIG.x + shape.centre[0] * BIG.mm, BIG.y - shape.centre[1] * BIG.mm];
  const [cx, cy] = centre;
  const spoke = line("spoke", `M${cx} ${cy}l${(sheet2.radius + deep) * BIG.mm * Math.SQRT1_2} ${(sheet2.radius + deep) * BIG.mm * Math.SQRT1_2}`);
  const curve = said("beside-word");
  return {
    node: [svg("clipPath", { id }, rect("", 60, 90, 500, 500)), svg("g", { "clip-path": `url(#${id})` }, body.node, parts), spoke, svg("circle", { class: "spoke-dot", cx, cy, r: 6 }), word(cx - 14, cy - 16, "1.94 mm", "end"), small.node, inset, word(SMALL.x + 18 * 7 + 20, SMALL.y - 128, "30", "start"), word(SMALL.x + 44, SMALL.y + 48, "15"), curve, word(70, 470, names.axis, "start")],
    update(_, { piece }) {
      for (const all of [parts, inset]) all.forEach((one, n) => one.classList.toggle("lit", piece === (n === 1 ? "curve" : "straight")));
      put(curve, SMALL.x + 18 * 7 + 14, SMALL.y + 48, "3.05");
    },
  };
}

/** The mould in a cut. A half goes away by itself, until a hand takes it. */
function moulded(names) {
  const PLACE = { x: 470, y: 520, mm: 10 }; // the inner face of the plate, and the floor
  const at = (z, y) => `${PLACE.x + z * PLACE.mm} ${PLACE.y - y * PLACE.mm}`;
  const area = (a, b, low, high) => `M${at(a, low)}L${at(b, low)}L${at(b, high)}L${at(a, high)}Z`;
  const [first, second, plastic, pale, ring, says, pull] = [line("steel-half"), line("steel-half"), line("cast"), line("cast behind"), svg("circle", { class: "catch-ring", r: 38 }), said("sum-word on-stage"), arrow("own")];
  for (const one of [first, second, plastic]) one.setAttribute("fill-rule", "evenodd");
  const grip = rect("pull-grip hit", 0, 0, 0, 0);
  const pinWord = said("beside-word on-steel");
  const pins = holes().filter(({ name }) => name !== "bump" && name !== "lower").map(({ y, wide: across }) => [SHAFT + y - across / 2, SHAFT + y + across / 2]);
  const [near, far] = [FLOOR.z + HOLES.screw / 2, FLOOR.z - HOLES.screw / 2];
  const key = svg("g", {}, rect("cast", 110, 40, 34, 24, 4), word(158, 61, names.part, "start"), rect("steel-half", 290, 40, 34, 24, 4), word(338, 61, names.half, "start"));
  const beside = svg("g", {}, rect("cast behind", 450, 40, 34, 24, 4), word(498, 61, names.beside, "start"));
  const [L, R, LOW, HIGH] = [-FOOT - 8, THICK + 9, -7, TALL + 6];
  const plateHoles = pins.map(([low, high]) => area(0, THICK, low, high)).join("");
  const MOST = 21; // mm that a half can go away
  let [clock, mode, hand, open] = [0, "", null, 0];
  const catches = () => mode !== "slots";
  const limit = () => (catches() ? 0.8 : MOST);
  const scene = {
    node: [key, beside, pale, plastic, first, second, pinWord, ring, pull.node, says, grip],
    update(_, { opens }, passed) {
      if (mode !== opens) [mode, clock, hand] = [opens, 0, null];
      clock += passed;
      open = hand ?? limit() * soft(part(clock, 0.6, 1.9));
      const up = mode === "upward";
      const slotted = mode === "slots";
      see(beside, slotted);
      const end = slotted ? near : -FOOT;
      const foot = slotted ? area(near, 0, 0, THICK) : area(-FOOT, far, 0, THICK) + area(near, 0, 0, THICK);
      plastic.setAttribute("d", area(0, THICK, 0, TALL) + plateHoles + foot);
      pale.setAttribute("d", area(-FOOT, end, 0, THICK));
      if (up) {
        first.setAttribute("d", area(L, 0, THICK, HIGH) + area(0, THICK, TALL, HIGH) + pins.map(([low, high]) => area(0, THICK, low, high)).join(""));
        second.setAttribute("d", `${area(L, R, LOW, 0)}${area(THICK, R, 0, HIGH)}${area(L, -FOOT, 0, THICK)}${area(far, near, 0, THICK)}`);
      } else {
        first.setAttribute("d", area(L, 0, THICK, HIGH) + area(L, 0, LOW, 0) + area(L, end, 0, THICK) + (slotted ? "" : area(far, near, 0, THICK)));
        second.setAttribute("d", area(THICK, R, LOW, HIGH) + area(0, THICK, TALL, HIGH) + area(0, THICK, LOW, 0) + plateHoles);
      }
      const away = open * PLACE.mm;
      first.setAttribute("transform", up ? `translate(0 ${-away})` : `translate(${-away} 0)`);
      put(pinWord, PLACE.x + FLOOR.z * PLACE.mm - (up ? 0 : away), PLACE.y + 48, names.pin);
      const stuck = catches() && open >= limit() - 0.01;
      const [rx, ry] = up ? [THICK / 2, SHAFT] : [FLOOR.z, THICK / 2];
      ring.setAttribute("cx", PLACE.x + rx * PLACE.mm);
      ring.setAttribute("cy", PLACE.y - ry * PLACE.mm);
      ring.setAttribute("r", up ? 54 : 34);
      see(ring, stuck);
      if (up) pull.set(PLACE.x - 12 * PLACE.mm, PLACE.y - 20 * PLACE.mm - away, 0, -90);
      else pull.set(PLACE.x - 12 * PLACE.mm - away, PLACE.y - 20 * PLACE.mm, -90, 0);
      const grabbed = { x: PLACE.x + L * PLACE.mm - (up ? 0 : away), y: PLACE.y - HIGH * PLACE.mm - (up ? away : 0), width: -L * PLACE.mm, height: (HIGH - THICK) * PLACE.mm };
      for (const [name, value] of Object.entries(grabbed)) grip.setAttribute(name, value);
      put(says, 420, 662, stuck ? names.catches : !catches() && open > FOOT + near ? names.free : "");
    },
  };
  const to = (mm) => (hand = Math.max(0, Math.min(limit(), mm)));
  let held = null; // where the hand took hold, as mm that were open there
  grip.addEventListener("pointerdown", () => (held = null));
  return hands(scene, grip, (x, y) => {
    const now = (mode === "upward" ? -y : -x) / PLACE.mm;
    held ??= now - open;
    to(now - held);
  }, (right, down) => to(open + (mode === "upward" ? -down : -right) * 2));
}

/** A leaning wall that leaves the steel, a thick place that sinks, and a rib. */
function leaning(names) {
  const [MM, X, FOOTY] = [15, 400, 520];
  const [steel, wall, marks, says, tells] = [line("steel-half"), line("cast"), line("rubbed"), said("sum-word on-stage"), said()];
  const [slab, core, dent] = [line("cast"), svg("ellipse", { class: "warm-core" }), arrow("own")];
  const three = height();
  const lean = svg("g", {}, steel, wall, marks);
  const thick = svg("g", {}, slab, core, dent.node, three.node);
  return {
    long: 3,
    node: [lean, thick, says, tells],
    update(time, { draft, wants }) {
      const leaningOne = wants === "lean";
      see(lean, leaningOne);
      see(thick, !leaningOne);
      if (leaningOne) {
        const [half, off, deep] = [2.6 * MM, leans(draft) * MM, FOOT * MM];
        const outline = `M${X - half - off} ${FOOTY - deep}L${X - half} ${FOOTY}H${X + half}L${X + half + off} ${FOOTY - deep}`;
        steel.setAttribute("d", `M200 ${FOOTY - deep}V${FOOTY + 70}H600V${FOOTY - deep}H${X + half + off}L${X + half} ${FOOTY}H${X - half}L${X - half - off} ${FOOTY - deep}Z`);
        wall.setAttribute("d", `${outline}h40v-46H${X - half - off - 40}v46Z`);
        const out = 190 * soft(part(time, 0.5, 2.3));
        wall.setAttribute("transform", `translate(0 ${-out})`);
        const rubs = draft === 0 && out > 0;
        marks.setAttribute("d", rubs ? [X - half, X + half].map((x) => `M${x} ${FOOTY - deep}V${FOOTY - out}`).join("") : "");
        put(says, 400, 640, out ? names[draft === 0 ? "rubs" : "loose"] : "");
        put(tells, 400, 684, "");
        return;
      }
      const [LEFT_X, RIGHT_X, TOP] = [130, 670, 300];
      const [deep, across] = wants === "thick" ? [8 * 15, 170] : [THICK * 15 + 9 * 15, RIB * 15];
      const cold = part(time, 0.4, 2.2);
      const sunk = wants === "thick" ? 20 * soft(cold) : 0;
      slab.setAttribute("d", `M${LEFT_X} ${TOP}H${X - 110}Q${X - 50} ${TOP} ${X} ${TOP + sunk}Q${X + 50} ${TOP} ${X + 110} ${TOP}H${RIGHT_X}v${THICK * 15}H${X + across / 2}V${TOP + deep}H${X - across / 2}V${TOP + THICK * 15}H${LEFT_X}Z`);
      const warm = wants === "thick" ? 1 - cold : 0;
      for (const [name, value] of Object.entries({ cx: X, cy: TOP + deep / 2 + 4, rx: 66 * warm, ry: 40 * warm })) core.setAttribute(name, value);
      dent.set(X, TOP - 84, 0, wants === "thick" ? 78 : 0);
      three.set(TOP, TOP + THICK * 15, LEFT_X - 14, `${THICK} mm`);
      put(says, 400, wants === "thick" ? 190 : 230, wants === "thick" ? names.sinks : names.even);
      put(tells, 400, TOP + deep + 56, wants === "thick" ? names.thick_place : names.rib);
    },
  };
}

const LINES = ["print", "mould", "sheet", "mill"];
const OTHERS = { sheet: "bend" }; // what a line of the prices is called in the names
const called = (names, way) => names[way === "dear" ? "mould" : OTHERS[way] ?? way];

/** Prices against pieces, on paper: a normal mould, or a dear one on a scale 15 times as wide. */
function priced(names) {
  const thousands = (value) => dollars(value);
  const views = [
    { ways: LINES, to: 1000, high: 6000, across: [0, 250, 500, 750, 1000], up: [0, 2000, 4000, 6000], ends: { print: [905, 4000, "start"], mould: [1000, 3000, "end"], sheet: [500, 5350, "end"], mill: [208, 5400, "end"] } },
    { ways: ["print", "dear"], to: 15000, high: 80000, across: [0, 5000, 10000, 15000], up: [0, 20000, 40000, 60000, 80000], ends: { print: [9500, 58000, "end"], dear: [6200, 41500, "end"] } },
  ].map(({ ways, to, high, across, up, ends }) => {
    const own = sheet({ left: 130, right: 690, top: 80, foot: 470, across: { to, marks: across, show: thousands, name: names.pieces }, up: { to: high, marks: up, show: thousands, name: names.cost, at: 40 } });
    const id = `prices-${to}`;
    const lines = ways.map((way) => [way, line(`price-line ${way}`)]);
    const dots = ways.map((way) => [way, svg("circle", { class: "chart-dot", r: 9 })]);
    const marker = line("goal-line");
    const tags = ways.map((way) => [way, said("beside-word on-paper")]);
    const node = svg("g", {}, own.node, svg("clipPath", { id }, rect("", 130, 80, 560, 390)), svg("g", { "clip-path": `url(#${id})` }, marker, lines.map(([, one]) => one), dots.map(([, one]) => one)), tags.map(([, one]) => one));
    return {
      node, ways,
      set(pieces, upTo, tried) {
        const end = to * upTo;
        own.tell(tried && upTo > 0.9 ? [{ time: pieces, words: dollars(pieces) }] : []);
        for (const [way, one] of lines) one.setAttribute("d", tried || way === "print" || way === "mould" ? own.line([[0, total(way, 0)], [end, total(way, end)]]) : "");
        for (const [way, one] of tags) {
          const [at, value, anchor] = tried ? ends[way] : [end + 20, total(way, end) - 60, "start"];
          put(one, own.x(at), own.y(value), called(names, way), anchor);
          see(one, tried ? upTo > 0.9 : way === "print" || way === "mould");
        }
        for (const [way, one] of dots) {
          one.setAttribute("cx", own.x(pieces));
          one.setAttribute("cy", own.y(total(way, pieces)));
          see(one, tried && upTo > 0.9);
        }
        marker.setAttribute("d", tried && upTo > 0.9 ? `M${own.x(pieces)} 80V470` : "");
      },
    };
  });
  const cells = Array.from({ length: 4 }, () => [said(), said("sum-word on-stage"), said("note-word")]);
  return {
    long: 8,
    node: [views.map((one) => one.node), cells],
    update(time, { tried, pieces, dear }) {
      const shown = views[dear && tried ? 1 : 0];
      for (const one of views) see(one.node, one === shown);
      const many = dear ? beats("dear") : pieces;
      shown.set(many, tried ? 0.12 + 0.88 * soft(part(time, 0, 1.4)) : 0.12, tried);
      cells.forEach(([name, all], n) => {
        const way = tried ? shown.ways[n] : null;
        const x = shown.ways.length > 2 ? 110 + n * 193 : 260 + n * 280;
        put(name, x, 612, way ? called(names, way) : "");
        put(all, x, 654, way ? `$${dollars(total(way, many))}` : "");
      });
    },
  };
}

/** All five side by side, each with what changed in it. */
function together(names) {
  const PLACES = [[145, 175], [400, 175], [655, 175], [262, 500], [538, 500]];
  const own = WAYS.map((way, n) => {
    const [x, y] = PLACES[n];
    const solid = new Solid({ scale: 4.7, x, y });
    solid.set(way === "print" ? MAKING.print(1, 0) : MAKING[way](1));
    return { way, node: svg("g", {}, solid.node, word(x, y + 142, names[way]), note(x, y + 174, names[`changed_${way}`])) };
  });
  return { node: own.map((one) => one.node), update: (_, { way }) => own.forEach((one) => (one.node.style.opacity = !way || way === one.way ? 1 : 0.3)) };
}

/** Practice 1: a square motor in a pocket. */
function square(names) {
  const [own, says] = [pocket(names, names.motor_box), said()];
  const ASKED = [8, 20, 2]; // mm: the cutter that each answer means
  return {
    node: [own.node, says],
    update(_, { picked }, passed) {
      own.set({ cutter: ASKED[picked] ?? 8, ear: picked === 1, box: picked !== null }, passed);
      put(says, 400, 610, picked === null ? names.above : names[picked === 1 ? "box_in" : "box_out"]);
    },
  };
}

/** Practice 2: another L, with its sizes. */
function another(names) {
  const PLACE = { x: 230, y: 540, mm: 10.5 };
  const L = { thick: 2, radius: 2, k: 0.42 };
  const [body, up, deep, says, bend] = [sheetL(PLACE), height(), distance(), said("sum-word on-stage"), said("beside-word", "end")];
  body.set(L, 40, 30, 90, { neutral: true });
  up.set(PLACE.y - 40 * PLACE.mm, PLACE.y, PLACE.x + 30 * PLACE.mm + 124, "40 mm");
  deep.set(PLACE.x, PLACE.x + 30 * PLACE.mm, PLACE.y + 58, "30 mm");
  return {
    node: [body.node, up.node, deep.node, bend, says],
    update(_, { told }) {
      put(bend, PLACE.x + 26 * PLACE.mm - 14, PLACE.y - 52, told ? "4.46 mm" : "", "end");
      put(says, 400, 70, told ? "36 + 26 + 4.46 = 66.46 mm" : "");
    },
  };
}

/** Practice 3: three lids between their two halves of steel. */
function lids() {
  const MM = 7;
  const own = ["A", "B", "C"].map((name, n) => {
    const [x, top] = [145 + n * 255, 280];
    const [half, high, wall] = [11 * MM, 20 * MM, 3 * MM];
    const lean = n === 0 ? 14 : 0;
    /** One side of the lid as corners, from its top down and up again inside. */
    const side = (way) => {
      const [out, inner] = [x + way * half, x + way * (half - wall)];
      const foot = n === 1 ? [[inner - way * 16, top + high], [inner - way * 16, top + high - wall], [inner, top + high - wall]] : [[inner + way * lean, top + high]];
      return [[out, top], [out + way * lean, top + high], ...foot, [inner, top + wall]];
    };
    const lid = line("cast", `M${[...side(1), ...side(-1).reverse()].map((one) => one.join(" ")).join("L")}Z`);
    const hole = n === 2 ? [top + 9 * MM, 4 * MM] : null;
    const inside = half - wall;
    const waist = n === 1 ? `L${x + inside} ${top + high - wall}H${x + inside - 16}V${top + high}` : `L${x + inside + lean} ${top + high}`;
    const other = n === 1 ? `V${top + high}H${x - inside + 16}V${top + high - wall}H${x - inside}` : `V${top + high}H${x - inside - lean}`;
    const core = line("steel-half", `M${x - inside} ${top + wall}H${x + inside}${waist}H${x + half + 26}v34H${x - half - 26}${other}Z`);
    const cover = line("steel-half", `M${x - half - 26} ${top - 46}H${x + half + 26}V${top + high}H${x + half + lean}L${x + half} ${top}H${x - half}L${x - half - lean} ${top + high}H${x - half - 26}Z`);
    const pin = hole ? rect("steel-half pin", x + inside - 2, hole[0], wall + 4, hole[1]) : svg("g");
    const ring = svg("circle", { class: "catch-ring", r: 28, cx: x + (n === 1 ? inside - 8 : half - wall / 2), cy: n === 1 ? top + high - wall / 2 : top + 11 * MM });
    return { lid, core, cover, pin, ring, node: svg("g", {}, lid, core, cover, pin, ring, text(x, 655, name, { class: "sum-word on-stage" })), free: n === 0 };
  });
  return {
    long: 3.4,
    node: own.map((one) => one.node),
    update(time, { picked }) {
      const open = picked === null ? 0 : soft(part(time, 0.3, 1.6));
      for (const { core, cover, pin, ring, free } of own) {
        const down = open * (free ? 96 : 5);
        core.setAttribute("transform", `translate(0 ${down})`);
        const lifted = `translate(0 ${-open * (pin.tagName === "rect" ? 5 : 90)})`;
        cover.setAttribute("transform", lifted);
        pin.setAttribute("transform", lifted);
        see(ring, picked !== null && !free && open === 1);
      }
    },
  };
}

/** Practice 4: two offers as price tags, and afterwards as lines. */
function offers(names) {
  const own = sheet({ left: 140, right: 700, top: 120, foot: 540, across: { to: 100, marks: [0, 20, 40, 60, 80, 100], name: names.pieces }, up: { to: 1200, marks: [0, 300, 600, 900, 1200], name: names.cost, at: 40 } });
  const [a, b, dot] = [line("price-line mould"), line("price-line print"), svg("circle", { class: "chart-dot", r: 10, cx: own.x(30), cy: own.y(320) })];
  const paper = svg("g", {}, own.node, a, b, dot, text(own.x(98), own.y(600) + 46, "A", { class: "beside-word on-paper" }), text(own.x(88), own.y(900) - 22, "B", { class: "beside-word on-paper", "text-anchor": "end" }));
  const tag = (y, name, start, each) => svg("g", {}, rect("offer", 150, y, 500, 150, 10), text(210, y + 92, name, { class: "sum-word" }), text(300, y + 66, `$${start}`, { class: "beside-word on-paper", "text-anchor": "start" }), text(300, y + 112, `+ $${each} ${names.each}`, { class: "beside-word on-paper", "text-anchor": "start" }));
  const tags = svg("g", {}, tag(170, "A", 200, 4), tag(380, "B", 20, 10));
  return {
    long: 2,
    node: [tags, paper],
    update(time, { told }) {
      see(tags, !told);
      see(paper, told);
      const end = 100 * soft(part(time, 0, 1.2));
      a.setAttribute("d", own.line([[0, 200], [end, 200 + 4 * end]]));
      b.setAttribute("d", own.line([[0, 20], [end, 20 + 10 * end]]));
      see(dot, end > 30);
    },
  };
}

export const SCENES = {
  "learn-0": making, "learn-1": cutting, "learn-2": milled, "learn-3": lasered, "learn-4": tooNear, "learn-5": unfolding, "learn-6": reckoned, "learn-7": moulded,
  "learn-8": leaning, "learn-9": priced, "learn-10": together, "practice-0": square, "practice-1": another, "practice-2": lids, "practice-3": offers,
};
