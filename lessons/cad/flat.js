// The holder drawn flat, but seen from a corner, for as long as the 3D one is not there. Like that one it is seen from the side of the motor.
// And what stands below both of them: the named numbers, or the steps that the part is made of.

import { put, svg, text } from "../drawing/draw.js";
import { FLOOR, FOOT, HOLES, LEFT, RIGHT, ROUND, THICK, TOP, WIDE, height, holes, show, tall } from "./holder.js";
import { path } from "./shapes.js";

const [X, Y, MM] = [300, 200, 7.6];
const at = ([x, y, z]) => `${(X - (x - 0.45 * z) * MM).toFixed(1)} ${(Y - (y + 0.35 * z) * MM).toFixed(1)}`;
const face = (...points) => `M${points.map(at).join("L")}Z`;
const ring = (wide, where) => face(...Array.from({ length: 36 }, (_, n) => where((wide / 2) * Math.cos(n / 5.73), (wide / 2) * Math.sin(n / 5.73))));

function faces(thick, step) {
  const [deep, foot, up] = [step === 1 ? 0.2 : thick, step >= 3 ? FOOT : 0, height(thick)];
  const low = foot ? thick - up : -up;
  const own = step >= 4 ? holes().map(({ x, y, wide }) => ring(wide, (a, b) => [x + a, y + b, 0])).join("") : "";
  const floor = step >= 4 ? FLOOR.x.slice(0, step >= 5 ? 2 : 1).map((x) => ring(HOLES.screw, (a, b) => [x + a, low, FLOOR.z + b])).join("") : "";
  const bend = step >= 6 ? ROUND : 0;
  return [
    face([LEFT, TOP, 0], [RIGHT, TOP, 0], [RIGHT, TOP, deep], [LEFT, TOP, deep]),
    face([LEFT, low + bend, 0], [RIGHT, low + bend, 0], [RIGHT, TOP, 0], [LEFT, TOP, 0]) + own,
    ...(foot ? [face([LEFT, low, -bend], [RIGHT, low, -bend], [RIGHT, low, -foot], [LEFT, low, -foot]) + floor, face([LEFT, -up, -foot], [RIGHT, -up, -foot], [RIGHT, low, -foot], [LEFT, low, -foot])] : []),
    ...(bend ? [face([LEFT, low, -bend], [RIGHT, low, -bend], [RIGHT, low + bend, 0], [LEFT, low + bend, 0])] : []),
    foot ? face([LEFT, -up, deep], [LEFT, TOP, deep], [LEFT, TOP, 0], [LEFT, low + bend, 0], [LEFT, low, -bend], [LEFT, low, -foot], [LEFT, -up, -foot]) : face([LEFT, -up, deep], [LEFT, TOP, deep], [LEFT, TOP, 0], [LEFT, -up, 0]),
  ];
}

export class Flat {
  parts = Array.from({ length: 6 }, () => path("holder-face"));
  node = svg("g", { class: "flat-holder" }, this.parts);

  update(thick, step) {
    const all = faces(thick, step);
    this.parts.forEach((one, n) => one.setAttribute("d", all[n] ?? ""));
    this.node.classList.toggle("drawn-only", step === 1);
  }
}

/** The numbers of the part as they would stand at the head of a program. */
export class Constants {
  lines = [0, 1, 2].map(() => text(0, 0, "", { class: "code-line" }));
  node = svg("g", {}, svg("rect", { class: "code-card", x: 90, y: 480, width: 620, height: 176, rx: 12 }), svg("rect", { class: "code-lit", x: 106, y: 494, width: 588, height: 48, rx: 8 }), this.lines);

  update(thick) {
    [`thick = ${show(thick)}   // plate and foot`, `wide = ${WIDE}   // plate`, `height = thick + 15.2  →  ${show(height(thick))}`].forEach((words, n) => put(this.lines[n], 124, 529 + n * 52, words, "start"));
  }
}

const STEPS = [`Sketch, ${WIDE} × ${show(tall())}`, `Extrude, ${THICK}`, `Foot, ${THICK} × ${FOOT}`, "Holes", "Pattern, 2 ×", `Fillet, ${ROUND}`];

/** The steps of the part, one below the other. The one that was done last is yellow, and those that are still to come are pale. */
export class Tree {
  rows = STEPS.map((words, n) => {
    const [x, y] = [48 + (n > 2) * 362, 492 + (n % 3) * 58];
    return svg("g", { class: "tree-step" }, svg("rect", { class: "tree-box", x, y, width: 342, height: 50, rx: 8 }), text(x + 18, y + 35, `${n + 1}  ${words}`, { class: "code-line", "text-anchor": "start" }));
  });
  node = svg("g", {}, this.rows);

  update(step) {
    this.rows.forEach((one, n) => {
      one.classList.toggle("last", n === step - 1);
      one.classList.toggle("later", n >= step);
    });
  }
}
Tree.LONG = STEPS.length;
