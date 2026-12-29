// The pictures of Build: what one needs, the jar with its ruler beside its own graph, the board on each of its six sides, and the board at a slant.

import { bottle } from "../drawing/bottle.js";
import { svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { motionBoard, motionEdge } from "../drawing/motion.js";
import { table } from "../drawing/notes.js";
import { kitchenScale, ruler } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { AXES, JAR, POURED, SLANT, fromTurning, says, show, together, truly, wideAt } from "./calibrate.js";
import { line, moved, turned } from "./scenes.js";

const [JAR_AT, FOOT, TALL] = [146, 596, 416]; // x of the jar's middle, where it stands, and how many units its graph is high
const PAPER = { left: 440, right: 752 };
const range = (to, by) => Array.from({ length: Math.floor(to / by) + 1 }, (_, n) => n * by);
/** The learner's own jar, as wide as its scale says. Where its neck begins only they know, so it is drawn just above the second mark. */
function shaped({ line: { zero, scale }, heights: [, top], example }) {
  if (example) return JAR;
  const wide = Math.sqrt(4000 / (Math.PI * scale));
  return { foot: Math.max(0, zero), wide, neck: wide * 0.72, begins: top + 15, ends: top + 24, high: top + 48 };
}
/** The jar on the table. A cm of it is `cm` units. */
function glass(jar, cm) {
  const own = bottle({ cm, high: jar.high / 10, wideAt: (up) => wideAt(jar, up * 10) / 10 });
  own.tape(false);
  const bottom = svg("rect", { class: "glass-foot", x: (-jar.wide / 20) * cm, y: (-jar.foot / 10) * cm, width: (jar.wide / 10) * cm, height: (jar.foot / 10) * cm });
  return { fill: own.fill, node: svg("g", {}, own.node, bottom) };
}

const drawings = {
  jar() {
    const own = glass(JAR, 9);
    own.fill(8);
    return own.node;
  },
  ruler: () => moved(ruler(9, 15), -68, -10), kitchen: () => moved(kitchenScale().node, 0, -84),
  cup: () => [svg("path", { class: "cup-handle", d: "M46 -66C82 -70 82 -26 42 -28" }), svg("path", { class: "cup-body", d: "M-50 -84H50L40 0H-40Z" }), svg("path", { class: "cup-tea", d: "M-47 -62H47L39 -3H-39Z" })],
  towel: () => [svg("rect", { class: "towel", x: -74, y: -62, width: 148, height: 62, rx: 8 }), line("towel-fold", "M-74 -42H74M-74 -22H74")],
  sensor: () => moved(motionBoard({ named: false }).node, 0, -66, 0.46),
  brain: () => [svg("rect", { class: "brain-plate", x: -76, y: -76, width: 90, height: 66, rx: 6 }), svg("rect", { class: "steel", x: -66, y: -64, width: 34, height: 42, rx: 3 }), svg("rect", { class: "steel", x: 6, y: -54, width: 24, height: 22, rx: 3 }), line("usb-line", "M30 -43C64 -43 40 -100 76 -92")],
  box: () => svg("rect", { class: "wood", x: -72, y: -92, width: 144, height: 92, rx: 4 }),
};
const KIT = { jar: [142, 186], ruler: [400, 186], kitchen: [670, 186], cup: [265, 386], towel: [535, 386], sensor: [130, 598], brain: [400, 598], box: [670, 598] };
const WITH_CHIP = ["sensor", "brain", "box"];

/** The jar beside its own graph. `points(state)` says what stands there: `known` and `asked` dots as [g, mm], whether the `line` is drawn, how high the water is, and what the kitchen scale says. */
function jarred(points) {
  return (names) => {
    const [holder, scale] = [svg("g", { class: "jar-graph" }), kitchenScale()];
    const note = text(196, 678, names.example, { class: "note-word" });
    let [made, own, now] = [null, null, 0];
    function build(data) {
      const jar = shaped(data);
      const most = Math.ceil((jar.high + 4) / 20) * 20;
      const mm = TALL / most;
      const by = most > 160 ? 50 : 20;
      const paper = sheet({ ...PAPER, top: FOOT - TALL, foot: FOOT, across: { from: 0, to: 640, marks: [0, 200, 400, 600], squares: range(600, 100), name: names.water }, up: { to: most, marks: range(most - 1, by), name: names.high, at: 352 } });
      const [vessel, dots] = [glass(jar, mm * 10), Array.from({ length: 4 }, () => svg("circle", { class: "heap-dot", r: 12 }))];
      const [run, level, inside, guess] = [line("fit-line of-motor"), line("level-with"), line("level-with"), svg("circle", { class: "foretold", r: 17 })];
      const upright = svg("g", { transform: `translate(${JAR_AT + (jar.wide / 2) * mm + 38} ${FOOT}) rotate(-90)` }, ruler(Math.floor(most / 10) - 1, mm * 10));
      holder.replaceChildren(moved(vessel.node, JAR_AT, FOOT), upright, level, paper.node, run, inside, ...dots, guess);
      return { jar, mm, paper, vessel, dots, run, level, inside, guess };
    }
    return {
      node: [holder, svg("rect", { class: "table-top", x: -900, y: FOOT, width: 1296, height: 14 }), moved(scale.node, 640, 26), note],
      update(_, state, passed) {
        const { data } = state;
        if (made !== data.key) [made, own, now] = [data.key, build(data), 0];
        const { known, asked = null, told = null, drawn = false, water, kitchen } = points(data, state);
        now += (water - now) * Math.min(1, passed * 5);
        own.vessel.fill(now / 10);
        const all = [...known, ...(told ? [told] : [])];
        own.dots.forEach((one, n) => {
          one.style.display = all[n] ? "" : "none";
          one.classList.toggle("fresh", n >= known.length);
          if (all[n]) for (const [name, value] of Object.entries({ cx: own.paper.x(all[n][0]), cy: own.paper.y(all[n][1]) })) one.setAttribute(name, value.toFixed(1));
        });
        own.run.setAttribute("d", drawn ? own.paper.line([[Math.max(0, truly(data.line, 0)), Math.max(0, data.line.zero)], [620, says(data.line, 620)]].filter(([, mm]) => mm >= 0)) : "");
        const wide = (wideAt(own.jar, now) / 2) * own.mm;
        const to = asked ? own.paper.x(asked[0]) : PAPER.left;
        const y = own.paper.y(now).toFixed(1);
        own.level.setAttribute("d", `M${JAR_AT + wide} ${y}H${PAPER.left}`);
        own.inside.setAttribute("d", asked ? `M${PAPER.left} ${y}H${to.toFixed(1)}V${FOOT}` : "");
        own.guess.style.display = asked ? "" : "none";
        if (asked) for (const [name, value] of Object.entries({ cx: to, cy: own.paper.y(asked[1]) })) own.guess.setAttribute(name, value.toFixed(1));
        scale.show(kitchen === null ? "? g" : `${show(kitchen)} g`);
        note.style.opacity = data.example ? 1 : 0;
      },
    };
  };
}
const both = ({ heights }) => heights.map((mm, n) => [POURED[n], mm]);
/** A screen on which first the mm are read, then the g foretold and weighed. */
const foretelling = (name) => jarred((data, { seen, met }) => {
  const [mm, grams] = data[name];
  return { known: both(data), drawn: true, water: seen ? mm : data.heights[1], asked: seen ? [truly(data.line, mm), mm] : null, told: met ? [grams, mm] : null, kitchen: met ? grams : null };
});

/** The six sides in the order in which the text asks for them: which arrow, up or down, and how the board stands. */
export const SIDES = [["Z", 1], ["Z", -1], ["X", 1], ["X", -1], ["Y", 1], ["Y", -1]];
const leans = { X: { 1: 90, "-1": -90 }, Y: { 1: 0, "-1": 180 } };

export const BENCH = {
  kit: (kit) => () => {
    const items = Object.entries(KIT).map(([name, [x, y]]) => ({ name, node: svg("g", { class: "kit-item", transform: `translate(${x} ${y})` }, drawings[name](), text(0, 34, kit[name][0], { class: "kit-name" }), text(0, 66, kit[name][1], { class: "kit-job" })) }));
    return { node: items.map((one) => one.node), update(_, { way }) { for (const { name, node } of items) node.classList.toggle("not-now", WITH_CHIP.includes(name) !== (way === "chip")); } };
  },

  two: jarred((data, { count }) => ({ known: both(data).slice(0, data.example ? 2 : count), water: data.heights[count === 1 ? 0 : 1], kitchen: POURED[count === 1 ? 0 : 1] })),
  line: jarred((data, { told }) => ({ known: both(data), drawn: told, water: data.heights[1], kitchen: POURED[1] })),
  unknown: foretelling("unknown"),
  neck: foretelling("neck"),

  six: (names) => {
    const STEP = 1.3; // s for each side
    const tiles = SIDES.map(([axis, way], n) => {
      const [x, y] = [150 + (n % 3) * 250, 190 + Math.floor(n / 3) * 230];
      const board = svg("g");
      if (axis === "Z") {
        board.append(motionEdge(150));
        turned(board, x - 18, way > 0 ? y : y - 20, way > 0 ? 0 : 180);
      } else {
        board.append(moved(motionBoard({ named: false }).node, 0, 0, 0.44));
        turned(board, x - 18, y - (axis === "X" ? 66 : 62), leans[axis][way]);
      }
      const behind = svg("rect", { class: "wood", x: x - 100, y: y - 118, width: 164, height: 118 });
      const which = arrow("own");
      which.set(x + 90, y - 58 + way * 30, 0, -way * 60);
      const ground = svg("rect", { class: "table-top", x: x - 112, y, width: 224, height: 8 });
      return svg("g", { class: "six-tile" }, svg("rect", { class: "six-lit", x: x - 116, y: y - 146, width: 232, height: 200, rx: 12 }), axis === "Z" ? [] : behind, ground, board, which.node, text(x, y + 42, `${axis} ${way > 0 ? "up" : "down"}`, { class: "beside-word" }));
    });
    const lines = [0, 1].map((n) => text(96, 556 + n * 42, "", { class: "code-text six-says", "text-anchor": "start" }));
    return {
      long: STEP * SIDES.length + 2,
      node: [tiles, svg("rect", { class: "code-card", x: 70, y: 512, width: 660, height: 120, rx: 12 }), lines],
      update(time) {
        const n = Math.min(SIDES.length - 1, Math.floor(time / STEP));
        tiles.forEach((one, k) => one.classList.toggle("on", k === n));
        const [axis, way] = SIDES[n];
        lines[0].textContent = `${axis} ${way > 0 ? "up" : "down"}: ${says(AXES[axis], way).toFixed(3)} g. Still missing: ${SIDES.length - 1 - n}`;
        const { zero, scale } = fromTurning(says(AXES.X, 1), says(AXES.X, -1));
        lines[1].textContent = n === SIDES.length - 1 ? `X: zero ${zero.toFixed(3)} g, scale ${scale.toFixed(3)}` : "";
      },
    };
  },

  slant: (names) => {
    const [board, push] = [svg("g", {}, moved(motionBoard({ named: false }).node, 0, 0, 0.8)), arrow("push")];
    turned(board, 400, 128, 24);
    push.set(400, 318, 0, -70);
    const rows = table({ x: 66, y: 330, wide: 668, line: 52, most: 4, columns: [[0, "start"], [262, "end"], [376, "end"], [496, "end"], [668, "end"]], head: names.columns });
    const raw = Object.keys(AXES).map((axis) => says(AXES[axis], SLANT[axis]));
    return {
      node: [board, push.node, rows.node],
      update(_, { told }) {
        rows.show([...Object.entries(AXES).map(([axis, { zero, scale }], n) => [axis, `${show(raw[n], 3)}`, show(zero, 2), show(scale, 2), axis === "X" && !told ? "?" : show(SLANT[axis], 2)]),
          [names.together, told ? show(together(raw), 2) : "?", "", "", told ? show(together(Object.values(SLANT)), 2) : "?"]], told ? 3 : 0);
      },
    };
  },
};
