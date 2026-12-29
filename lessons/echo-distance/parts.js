// What the pictures of sound and light share: a call and its echo, those who ask, and the things that send the wave back.
// What leaves is always full ink. What comes back is hollow.

import { svg, text } from "../drawing/draw.js";

export const line = (kind, d = "") => svg("path", { class: kind, d });
export const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
export const small = (words, y = 670) => text(400, y, words, { class: "note-word" });
export const to = (node, x, y, more = "") => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})${more}`);
export const seen = (node, on) => (node.style.opacity = on ? 1 : 0);

const bows = [0, 1, 2].map((n) => `M${-n * 14} ${-30 + n * 7}Q${18 - n * 11} 0 ${-n * 14} ${30 - n * 7}`).join("");

/** A short sound on its way along a level line, or a flash of light. `at(gone, from, till, y)` puts it `gone` units along the way from one x to the other and back. Before and after that it is not seen. */
export function runner(light = false) {
  const shape = light ? "M-34 0H0" : bows;
  const [out, edge, back] = [line("call", shape), line("echo-edge", shape), line("echo", shape)];
  const node = svg("g", { class: "runner" }, out, edge, back);
  return {
    node,
    at(gone, from, till, y) {
      const way = Math.abs(till - from);
      const side = Math.sign(till - from);
      const returns = gone > way;
      seen(node, gone > 0 && gone < 2 * way);
      seen(out, !returns);
      seen(edge, returns);
      seen(back, returns);
      to(node, from + side * (returns ? 2 * way - gone : gone), y, ` scale(${returns ? -side : side} 1)`);
    },
  };
}

/** A wall, or whatever else is in the way, whose near side is at x. `to(x)` moves it. A `ghost` is one that is only believed. */
export function barrier(top, foot, { ghost = false, wide = 30 } = {}) {
  const node = svg("rect", { class: ghost ? "ghost" : "wood", y: top, width: wide, height: foot - top });
  return { node, to: (x) => node.setAttribute("x", x.toFixed(1)) };
}

/** A bat that flies to the right, its mouth at (0, 0). */
export const bat = () => svg("g", { class: "bat" },
  svg("path", { class: "bat-wing", d: "M-30 -2Q-44 -62 -104 -70Q-92 -48 -100 -26Q-84 -32 -76 -14Q-60 -20 -50 2Z" }),
  svg("path", { class: "bat-body", d: "M0 0Q-6 -13 -16 -14L-20 -30L-28 -15Q-56 -12 -78 10Q-52 16 -26 12Q-6 10 0 0Z" }), svg("circle", { class: "bat-eye", cx: -13, cy: -4, r: 2.6 }));

/** A moth whose near side is at (0, 0). */
export const moth = () => svg("g", { class: "moth" }, svg("path", { class: "moth-wing", d: "M16 -4Q6 -40 34 -42Q48 -22 26 -2ZM16 4Q8 30 30 32Q42 18 26 2Z" }), svg("rect", { class: "moth-body", x: 0, y: -6, width: 42, height: 12, rx: 6 }), svg("path", { class: "moth-feeler", d: "M4 -4Q-6 -10 -8 -18M6 -5Q0 -14 2 -22" }));

/** An ultrasonic sensor from the side, its mouth at (0, 0). */
export const module = () => svg("g", { class: "module" }, svg("rect", { class: "module-eye", x: -22, y: -15, width: 22, height: 30, rx: 3 }), svg("rect", { class: "module-board", x: -30, y: -24, width: 9, height: 48, rx: 2 }));

/** A lidar from the side that stands on (0, 0). Its light leaves 22 units above that. */
export const puck = () => svg("g", { class: "puck" }, svg("rect", { class: "module-board", x: -26, y: -8, width: 52, height: 8, rx: 2 }), svg("rect", { class: "puck-head", x: -21, y: -34, width: 42, height: 26, rx: 6 }), svg("rect", { class: "puck-slit", x: 5, y: -27, width: 16, height: 10 }));
