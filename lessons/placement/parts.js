// What the pictures of this lesson are made of: the parts of the board, each drawn round its own middle, and a hand that moves one of them.

import { outline } from "../drawing/copper.js";
import { draggable } from "../drawing/drag.js";
import { svg, text } from "../drawing/draw.js";
import { POUR } from "../drawing/motor-switch.js";
import { PIECES } from "./layout.js";

export const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
export const line = (kind, d) => svg("path", { class: kind, d });
export const disc = (kind, cx, cy, r) => svg("circle", { class: kind, cx, cy, r });
export const said = (words, x, y, kind = "", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
export const see = (node, on) => (node.style.display = on ? "" : "none");
export const at = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x} ${y})${more}`);
export const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);

const box = (kind, [x, y, wide, high], rx = 0) => rect(kind, x, y, wide, high, rx);
const screws = () => [0, 5.08].map((x) => [disc("part-metal", x, 0, 1.9), line("part-slot", `M${x} -1.3v2.6`)]);
const LOOKS = { // each body as it lies in its library, not turned, in mm
  TERMINAL: (body) => [box("part-block", body, 0.4), screws()],
  JST_PH: ([x, y, wide, high]) => [rect("part-white", x, y, wide, high, 0.3), rect("part-slot-white", x + 0.9, y + high - 4.4, wide - 1.8, 4.4)],
  D_SMA: ([x, y, wide, high]) => [rect("part-dark", x, y, wide, high, 0.2), rect("part-white", x + 0.4, y, 0.6, high)],
  SOT_23: (body) => [box("part-dark", body, 0.15)],
  C_1206: ([x, y, wide, high]) => [rect("part-metal", x, y, wide, high), rect("part-sand", x + 0.5, y, wide - 1, high)],
  R_0805: ([x, y, wide, high]) => [rect("part-metal", x, y, wide, high), rect("part-dark", x + 0.4, y, wide - 0.8, high)],
  LED_0805: ([x, y, wide, high]) => [rect("part-white", x, y, wide, high), disc("part-lamp", 0, 0, 0.42), line("part-bar", `M${x + 0.3} ${y}v${high}`)],
};
/** One of the ten parts with its pads, in mm. Pads of ground are darker: no thin line goes there. */
export function piece(name) {
  const { kind, pads, body } = PIECES[name];
  return svg("g", { class: "piece" }, pads.map((one) => svg("path", { class: one.net === POUR.net ? "copper-pad to-ground" : "copper-pad", d: outline(one) })), LOOKS[kind](body));
}

const LIFT = 92; // units that a part floats above a finger, which would hide it

/**
 * Lets a hand take `grip` in the picture `node`. `where()` is the middle of the thing now, `to(x, y)` hears where it is wanted, in units of the picture,
 * and `by(right, down)` hears an arrow key. A thing under a finger floats above it, one under a mouse stays where it was taken.
 */
export function movable({ node, grip, where, to, by, take = () => {} }) {
  let off = [0, 0];
  grip.addEventListener("pointerdown", (event) => {
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(node.getScreenCTM().inverse());
    const [a, b] = where();
    off = [a - x, b - y - (event.pointerType === "touch" ? LIFT : 0)];
    take();
  });
  grip.addEventListener("focus", take);
  draggable({ node, grip, to: (x, y) => to(x + off[0], y + off[1]), by });
}
