// A load cell from the side: a bar of light metal with two holes that are one, held at its left end. A weight at its right end bends it where it is thinnest, and strips on its skin feel that.

import { svg } from "./draw.js";

const [LONG, HALF] = [260, 24]; // units: how long the bar is, and half of its height
const HOLES = [94, 166]; // x of the two holes

/**
 * Its left end is at (0, 0), in the middle of its height. `sink(units)` lets the other end go down by so much, many times more than a real one does.
 * That end stays level, for the bar is thin above and below both holes and bends there like a parallelogram.
 */
export function loadCell() {
  const [body, hole, strips] = [svg("path", { class: "cell-body" }), svg("path", { class: "cell-hole" }), svg("path", { class: "cell-strips" })];
  const screws = [22, 50].map((x) => svg("circle", { class: "cell-screw", cx: x, r: 7 }));
  return {
    node: svg("g", {}, body, hole, strips, screws),
    sink(down) {
      const [a, b] = HOLES;
      const side = (y) => [[0, y], [a, y], [b, y + down], [LONG, y + down]];
      const line = (points) => points.map((one) => one.join(" ")).join("L");
      body.setAttribute("d", `M${line(side(-HALF))}L${line(side(HALF).reverse())}Z`);
      hole.setAttribute("d", `M${a} -13A13 13 0 1 0 ${a} 13L${b} ${13 + down}A13 13 0 1 0 ${b} ${-13 + down}Z`);
      strips.setAttribute("d", `M${a - 16} ${-HALF}h32M${b - 16} ${-HALF + down}h32`);
    },
  };
}
loadCell.LONG = LONG;
