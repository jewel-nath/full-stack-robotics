// Build: the distance of two holes is measured, the plate is drawn on paper around the shaft, cut out of card and laid on the motor. Then the same plate in FreeCAD, and printed at its true size.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height as upright } from "../drawing/force.js";
import { ruler } from "../drawing/parts.js";
import { thread, turned } from "../drawing/screw.js";
import { FOOT, HOLES, LEFT, MOTOR, RIGHT, THICK, TOP, WIDE, height, holes, show } from "./holder.js";
import { motor, named, path, plate, view } from "./shapes.js";

const up = height(THICK);
const CM = 10; // mm
const seen = (node, yes) => (node.style.opacity = yes ? 1 : 0);
const group = (x, y, turn, ...inside) => svg("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, inside);

/** A ruler against the upper edges of the two holes. */
function measuring(names) {
  const on = view(600, 330, 10);
  const from = MOTOR.gap / 2 + MOTOR.hole / 2;
  const edges = path("goal-line", [from, from - MOTOR.gap].map((y) => `M${on.x(-34)} ${on.y(y)}H${on.x(-MOTOR.back)}`).join(""));
  const size = upright();
  const says = text(0, 0, "", { class: "sum-word on-stage" });
  size.set(on.y(from), on.y(from - MOTOR.gap), on.x(-42), "");
  return {
    node: svg("g", {}, motor(on), group(on.x(-24.5), on.y(from), 90, ruler(4, CM * on.mm)), edges, size.node, says, [[names.shaft, 0], [names.bump, -MOTOR.bumpBack]].map(([words, x]) => named(words, [on.x(x) + (x ? -20 : 40), 180], [on.x(x), on.y(4)]))),
    update({ told }) {
      put(says, 190, 600, told ? `${show(MOTOR.gap)} mm` : "? mm");
    },
  };
}

/** The plate grows on the paper as its steps are ticked off, and then lies on the motor. `before` steps are done already. */
function onPaper(names, before = 0) {
  const on = view(490, 232, 9);
  const PARTS = [
    path("pencil-line", on.line([[-23, 0], [5, 0]]) + on.line([[0, -5], [0, 5]]) + on.line([[-20, -13], [-20, 13]])),
    path("pencil-line", [[-20, MOTOR.gap / 2], [-20, -MOTOR.gap / 2], [-MOTOR.bumpBack, 0]].map(([x, y]) => on.ring(x, y, 1)).join("")),
    path("pencil-line", on.box(LEFT, -up, WIDE, TOP + up) + on.box(LEFT, -up - FOOT, WIDE, FOOT)),
  ];
  const [under, card, foot, bolts] = [svg("g", {}, motor(on)), path("card see-through", plate(on)), path("card fold", ""), path("screw-body", holes().slice(0, 2).map(({ x, y }) => on.ring(x, y, 5.5)).join(""))];
  const paper = svg("rect", { class: "sheet-paper", x: 70, y: 40, width: 660, height: 560 });
  const folds = text(on.x((LEFT + RIGHT) / 2), 650, names.fold, { class: "note-word" });
  let deep = FOOT;
  return {
    node: svg("g", {}, paper, PARTS, under, foot, card, bolts, folds),
    update({ ticks: now }, passed) {
      const ticks = now + before;
      PARTS.forEach((one, n) => (one.style.opacity = ticks > 3 || ticks < n ? 0 : ticks === n ? 0.3 : 1)); // the next one is pale
      seen(paper, ticks < 4);
      seen(card, ticks >= 4);
      seen(foot, ticks >= 4);
      seen(under, ticks >= 5);
      seen(bolts, ticks >= 5);
      seen(folds, ticks === 3 || ticks === 4 || ticks === 5);
      deep = follow(deep, ticks >= 6 ? 1.2 : FOOT, passed * 5);
      foot.setAttribute("d", on.box(LEFT, -up - deep, WIDE, deep));
    },
  };
}

/** The same plate in the program, with `before` steps done already. When the distance grows by 2 mm, each of the two holes goes 1 mm. */
function inProgram(before = 0) {
  const on = view(500, 270, 13);
  const [body, gap, frame, zero] = [path("holder see-through"), upright(), [distance(), upright()], path("sketch-axis", on.line([[-28, 0], [13, 0]]) + on.line([[0, -20.5], [0, 17]]))];
  const old = path("goal-line", holes().slice(0, 2).map(({ x, y, wide }) => on.ring(x, y, wide)).join(""));
  frame[0].set(on.x(LEFT), on.x(RIGHT), on.y(-up) + 62, String(WIDE));
  frame[1].set(on.y(TOP), on.y(-up), on.x(RIGHT) + 104, "33");
  let more = 0;
  return {
    node: svg("g", {}, body, old, zero, gap.node, frame.map((one) => one.node)),
    update({ ticks: now, told }, passed) {
      const ticks = now + before;
      more = follow(more, told ? 2 : 0, passed * 4);
      const wide = MOTOR.gap + more;
      const all = holes({ ...MOTOR, gap: wide });
      body.setAttribute("d", plate(on, { all: ticks >= 2 ? all : [] }));
      body.classList.toggle("only-sketched", ticks < 5);
      seen(old, more > 0.1);
      gap.set(on.y(wide / 2), on.y(-wide / 2), on.x(LEFT) - 26, ticks >= 4 ? show(wide, 1) : "");
      seen(gap.node, ticks >= 4);
    },
  };
}

/** The printed sheet with a ruler under the plate, and the two files. */
function printed(names) {
  const on = view(478, 190, 9);
  const front = path("view-line", plate(on));
  const rule = svg("g", { transform: `translate(${on.x(LEFT)} ${on.y(-up) + 26})` }, ruler(5, CM * on.mm));
  const files = ["STEP", "3MF"].map((name, n) => svg("g", {}, svg("path", { class: "code-card", d: `M${240 + n * 180} 556h96l40 40v84h-136Z` }), text(308 + n * 180, 648, name, { class: "file-name" })));
  const says = text(400, 460, "", { class: "beside-word on-paper" });
  return {
    node: svg("g", {}, svg("rect", { class: "sheet-paper", x: 90, y: 30, width: 620, height: 490 }), front, rule, says, files),
    update({ ticks }) {
      seen(front, ticks >= 2);
      seen(rule, ticks >= 3);
      put(says, 400, 490, ticks >= 3 ? names.true_size : "");
      files.forEach((one) => seen(one, ticks >= 5));
    },
  };
}

function things(kit) {
  const [rod, head, nut] = [thread(20, 5), turned(38, 22, { round: 5 }), turned(38, 17, { sides: 6 })];
  rod.set(66, -60, 60);
  head.set(66, -80);
  nut.set(66, 24);
  const drawings = {
    motor: svg("g", { transform: "translate(62 0)" }, motor(view(0, 0, 3.4))),
    rule: svg("g", { transform: "translate(-115 10)" }, ruler(5, 42)),
    card: svg("g", {}, svg("path", { class: "sheet-paper", d: "M-104 -80H6V70H-104Z" }), svg("path", { class: "card", d: "M-6 -56H104V76H-6Z" })),
    tools: svg("g", {}, svg("g", { class: "scissors", transform: "translate(-50 10) rotate(-60) scale(2.2)" }, svg("path", { d: "M-6 0L34 -11L36 -7L2 5Z" }), svg("path", { d: "M-6 0L34 11L36 7L2 -5Z" }), svg("circle", { cx: -14, cy: -9, r: 8 }), svg("circle", { cx: -14, cy: 9, r: 8 })), rod.node, head.node, nut.node),
  };
  return svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
}

export class Bench {
  constructor({ names, kit }, state) {
    this.state = state;
    this.tables = { 0: { node: things(kit), update() {} }, 1: measuring(names), 2: onPaper(names), 3: onPaper(names, 3), 5: inProgram(), 6: inProgram(4), 7: printed(names) }; // the one without a table has the picture of a sketch
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" });
  }

  open(index) {
    this.table = this.tables[index];
    this.node.replaceChildren(this.table.node);
  }

  update = (passed) => this.table.update(this.state, passed);
}
