// What a matrix does to a drawing: squared paper with an F on it, the old steps in ink and the new ones in teal, and the matrix as it is written.

import { svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { axes, plan } from "../drawing/frame.js";
import { SAME } from "./grid.js";

const F = "M0 0V1.5H1V1.2H.3V.9H.75V.6H.3V0Z"; // an F turns out differently whatever one does to it
const REACH = 9; // squares: how far the lines go that are bent with it
const LINES = Array.from({ length: REACH * 2 + 1 }, (_, n) => n - REACH).map((n) => `M${n} ${-REACH}V${REACH}M${-REACH} ${n}H${REACH}`).join("");
const THIN = 0.1; // of its height: what is left of an F that was made flat
let clips = 0;

/** The paper. `set(matrix)` bends the lines and the F, and lays the two new steps over them.*/
export function paper({ at, step, across, up, names = ["x", "y"] }) {
  const floor = plan({ at, step, across, up });
  const { spot } = floor;
  const [[x1, y1], [x2, y2]] = [spot([across[0], up[1]]), spot([across[1], up[0]])];
  const id = `paper-${(clips += 1)}`;
  const lines = svg("path", { class: "bent-lines", d: LINES });
  const f = svg("path", { class: "letter", d: F });
  const pale = svg("path", { class: "letter pale", d: F });
  const own = axes("body", names);
  const old = svg("path", { class: "old-axes", d: `M${x1} ${spot([0, 0])[1]}H${x2}M${spot([0, 0])[0]} ${y1}V${y2}` });
  const move = arrow("axis room");
  const written = ([a, b, m = [0, 0]]) => `matrix(${[a[0] * step, -a[1] * step, b[0] * step, -b[1] * step, at[0] + m[0] * step, at[1] - m[1] * step].map((one) => one.toFixed(3)).join(" ")})`;
  pale.setAttribute("transform", written(SAME));
  return {
    spot,
    steps: own.node, // for whoever lays something under them
    node: svg("g", {}, svg("clipPath", { id }, svg("rect", { x: x1, y: y1, width: x2 - x1, height: y2 - y1 })), floor.node, svg("g", { "clip-path": `url(#${id})` }, lines), old, pale, f, move.node, own.node),
    /** With or without the F. */
    letter: (on) => [f, pale].forEach((one) => (one.style.display = on ? "" : "none")),
    set(matrix) {
      const [a, b, m = [0, 0]] = matrix;
      const zero = spot(m);
      lines.setAttribute("transform", written(matrix));
      f.setAttribute("transform", written(Math.abs(a[0] * b[1] - a[1] * b[0]) < 0.01 ? [a, [b[0], b[1] + THIN], m] : matrix)); // a browser draws nothing that has no height at all
      move.set(...at, zero[0] - at[0], zero[1] - at[1]);
      own.each(zero, [a, b].map(([x, y]) => [x * step, -y * step]));
    },
  };
}

/**
 * A matrix in its brackets, its middle at (x, y). `shape` is how many rows and columns, `cell` how wide and high one number is. `set(rows, lit)` writes it,
 * and lays yellow on the columns whose numbers are in `lit`. With `marks` a small arrow over each of the first two columns says which step it is.
 */
export function brackets({ x, y, shape: [high, wide], cell: [w, h], marks = false }) {
  const [left, top] = [x - (w * wide) / 2, y - (h * high) / 2];
  const cells = Array.from({ length: high }, (_, r) => Array.from({ length: wide }, (_, c) => text(left + (c + 0.5) * w, top + (r + 0.5) * h + 12, "", { class: "matrix-number" })));
  const glow = Array.from({ length: wide }, (_, c) => svg("rect", { class: "matrix-lit", x: left + c * w + 4, y: top + 3, width: w - 8, height: h * high - 6, rx: 9 }));
  const arrows = [0, 1].map((n) => {
    const one = arrow(`axis body${n ? " second" : ""}`);
    one.set(left + (n + 0.5) * w - 31, top - 24, 62, 0);
    return one.node;
  });
  const [l, r, b] = [left - 8, left + w * wide + 8, top + h * high];
  return {
    node: svg("g", { class: "matrix" }, glow, svg("path", { class: "matrix-edge", d: `M${l + 14} ${top}H${l}V${b}H${l + 14}M${r - 14} ${top}H${r}V${b}H${r - 14}` }), marks ? arrows : [], cells),
    wide: w * wide + 16,
    set(rows, lit = []) {
      cells.forEach((row, n) => row.forEach((one, c) => (one.textContent = rows[n]?.[c] ?? "")));
      glow.forEach((one, c) => (one.style.opacity = lit.includes(c) ? 1 : 0));
    },
  };
}
