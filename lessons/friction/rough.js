// Two surfaces from very near: they touch only at a few tips, and the harder they are pressed together, the more tips touch.

import { follow, put, svg, text } from "../drawing/draw.js";

const [X, Y, R] = [400, 430, 236]; // the glass through which one looks
const STEP = 6; // units between two points of a surface
const wave = (x, seed) => 15 * Math.sin(x * 0.041 + seed) + 11 * Math.sin(x * 0.093 + seed * 2.3) + 7 * Math.sin(x * 0.19 + seed * 4.1) + 4 * Math.sin(x * 0.37 + seed);
const PLACES = Array.from({ length: Math.ceil((2 * R) / STEP) + 1 }, (_, n) => X - R + n * STEP);
const LOWER = PLACES.map((x) => wave(x, 1.7));
const UPPER = PLACES.map((x) => wave(x * 1.13 + 300, 5.2));
const GAPS = PLACES.map((_, n) => LOWER[n] - UPPER[n]).sort((a, b) => b - a); // how far the lower one stands towards the upper one

export class Rough {
  now = { press: 20 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.upper = svg("path", { class: "rough-upper" });
    this.lower = svg("path", { class: "rough-lower" });
    this.tips = svg("path", { class: "rough-tips" });
    this.says = text(X, 92, "", { class: "pull-name" });
    this.node = svg("svg", { class: "rough-picture", viewBox: "0 0 800 700", role: "group" }, svg("clipPath", { id: "rough-glass" }, svg("circle", { cx: X, cy: Y, r: R })),
      svg("rect", { class: "wood", x: 40, y: 150, width: 220, height: 20 }), svg("rect", { class: "crate-body", x: 84, y: 66, width: 132, height: 84, rx: 6 }), svg("path", { class: "crate-boards", d: "M84 108h132" }), svg("path", { class: "glass-lines", d: `M138 154L${X - 214} ${Y - 100}M162 150L${X + 20} ${Y - R}` }), svg("circle", { class: "glass-spot", cx: 150, cy: 151, r: 13 }),
      svg("g", { "clip-path": "url(#rough-glass)" }, svg("rect", { class: "rough-air", x: X - R, y: Y - R, width: 2 * R, height: 2 * R }), this.lower, this.upper, this.tips), svg("circle", { class: "glass-ring", cx: X, cy: Y, r: R }), this.says);
  }

  open() {
    this.now.press = this.state.press;
  }

  update(seconds) {
    const { now, state, words } = this;
    now.press = follow(now.press, state.press, seconds * 7);
    const share = 0.05 * (now.press / 20); // so much of the surface touches, twice as much with twice the press
    const gap = GAPS[Math.round(share * GAPS.length)]; // how far the upper one has come down
    const at = (n) => Y + LOWER[n] * -1;
    const top = (n) => Y - gap - UPPER[n];
    const line = (one) => PLACES.map((x, n) => `${x} ${one(n).toFixed(1)}`).join("L");
    this.lower.setAttribute("d", `M${line((n) => Math.max(at(n), top(n)))}V${Y + R + 9}H${X - R}Z`);
    this.upper.setAttribute("d", `M${line(top)}V${Y - R - 9}H${X - R}Z`);
    this.tips.setAttribute("d", PLACES.map((x, n) => (at(n) <= top(n) ? `M${x - STEP / 2 - 1} ${top(n).toFixed(1)}h${STEP + 2}` : "")).join(""));
    put(this.says, 560, 116, `${words.press} ${state.press} N`);
  }
}
