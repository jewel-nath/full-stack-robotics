// Build: an F on squared paper is turned with four numbers, corner by corner. Then the same four numbers turn a heading in the browser.

import { svg, text } from "../drawing/draw.js";
import { plan } from "../drawing/frame.js";
import { ruler } from "../drawing/parts.js";
import { LETTER, PAPER, applied } from "./grid.js";

const FLOOR = { at: [398, 560], step: 62, across: [-5, 6], up: [0, 7], numbers: true };
const TURNED = LETTER.map((one) => applied(PAPER, one));
const STROKES = [[0, 1], [1, 2], [3, 4]]; // which corners a line joins

export class Bench {
  constructor(words) {
    const { names, kit } = words;
    this.kit = this.things(kit);
    this.floor = plan(FLOOR);
    const { spot } = this.floor;
    const line = (points, [a, b]) => `M${spot(points[a]).join(" ")}L${spot(points[b]).join(" ")}`;
    this.first = STROKES.map((one) => svg("path", { class: "pencil-line", d: line(LETTER, one) }));
    this.second = STROKES.map((one) => svg("path", { class: "pencil-line own-line", d: line(TURNED, one) }));
    this.dots = [LETTER, TURNED].map((all, n) => all.map((one) => svg("circle", { class: n ? "corner own-corner" : "corner", cx: spot(one)[0], cy: spot(one)[1], r: 9 })));
    const [x, y] = spot(LETTER[2]);
    const [tx, ty] = spot(TURNED[2]);
    this.words = [text(x + 14, y - 16, "(3, 5)", { class: "size-word", "text-anchor": "start" }), (this.asked = text(tx + 14, ty - 18, "(?, 5.8)", { class: "size-word", "text-anchor": "start" }))];
    this.sheet = svg("g", {}, this.floor.node, this.first, this.second, this.dots, this.words);
    this.browser = svg("g", {}, svg("rect", { class: "window", x: 60, y: 110, width: 680, height: 470, rx: 14 }), svg("path", { class: "window-bar", d: "M60 160H740" }), [92, 120, 148].map((cx) => svg("circle", { class: "window-dot", cx, cy: 136, r: 8 })),
      svg("path", { class: "window-lines", d: "M110 380H690M110 424H640M110 468H670M110 512H520" }), (this.head = svg("g", {}, svg("rect", { class: "heading-box", x: -150, y: -34, width: 300, height: 68, rx: 8 }), text(0, 13, names.heading, { class: "heading-word" }))));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.sheet, this.browser);
  }

  now = { turn: 0 };

  things(names) {
    const squares = svg("g", {}, svg("rect", { class: "paper-sheet", x: -76, y: -64, width: 152, height: 112 }), svg("path", { class: "plan-lines", d: Array.from({ length: 9 }, (_, n) => `M${-60 + n * 15} -64V48`).concat(Array.from({ length: 6 }, (_, n) => `M-76 ${-48 + n * 16}H76`)).join("") }));
    const pen = svg("g", { transform: "translate(-40 44) scale(1.5)" }, svg("path", { class: "pencil-wood", d: "M0 0L4 -21L32 -83L50 -75L22 -13Z" }), svg("path", { class: "pencil-tip", d: "M0 0L3 -14L14 -9Z" }));
    const computer = svg("g", {}, svg("rect", { class: "computer", x: -80, y: -66, width: 160, height: 100, rx: 9 }), svg("rect", { class: "computer-screen", x: -70, y: -56, width: 140, height: 80, rx: 4 }), svg("path", { class: "computer", d: "M-100 34H100L88 50H-88Z" }));
    const drawings = { paper: squares, ruler: svg("g", { transform: "translate(-126 12)" }, ruler(28, 9)), pencil: pen, computer };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 580 : 210} ${n < 2 ? 170 : 480})` }, drawings[name], text(0, 112, what, { class: "kit-name" }), text(0, 146, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now.turn = 0;
    [this.kit, this.sheet, this.browser].forEach((one, n) => (one.style.display = n === [0, 1, 1, 2][index] ? "" : "none"));
  }

  update(ticks, seconds, told) {
    const { index, now } = this;
    const show = (node, on) => (node.style.opacity = on ? 1 : 0);
    if (index === 1 || index === 2) {
      const own = index === 2;
      this.dots[0].forEach((one) => show(one, own || ticks.has(1)));
      this.first.forEach((one) => show(one, own || ticks.has(2)));
      show(this.words[0], own || ticks.has(1));
      this.dots[1].forEach((one) => show(one, own && ticks.has(1)));
      this.second.forEach((one) => show(one, own && ticks.has(2)));
      show(this.asked, own && ticks.has(1));
      this.asked.textContent = told ? "(−0.6, 5.8)" : "(?, 5.8)";
    }
    if (index !== 3) return;
    now.turn += ((ticks.has(2) ? 1 : 0) - now.turn) * Math.min(1, seconds * 5);
    const angle = Math.atan2(0.6, 0.8) * now.turn;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    this.head.setAttribute("transform", `matrix(${c} ${s} ${-s} ${c} 270 270)`);
  }
}
