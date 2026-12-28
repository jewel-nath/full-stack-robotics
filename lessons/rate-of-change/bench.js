// Build: a marble rolls down a table that stands a little askew, and a phone films it together with a clock. From the film come three places, from these the speed, and from that the acceleration.

import { put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { books, place, ruler } from "../drawing/parts.js";
import { sheet } from "../drawing/sheet.js";
import { show, steps } from "./rate.js";

const [FROM, CM] = [110, 5.6]; // x where the marble begins, and units for 1 cm
const LEAN = 2.2; // degrees that the table is drawn askew
const LAST = 3; // s
const ROLLS = 5.8; // cm in the first second: a ball on a table of 1.2 m with one end 2 cm up. Computed

const marble = (r) => svg("g", {}, svg("circle", { class: "marble", r }), svg("circle", { class: "marble-light", cx: -r * 0.3, cy: -r * 0.35, r: r * 0.25 }));
const phone = () => svg("g", {}, svg("rect", { class: "phone-body", x: -32, y: -58, width: 64, height: 116, rx: 11 }), svg("rect", { class: "phone-screen", x: -26, y: -46, width: 52, height: 90, rx: 4 }), svg("circle", { class: "phone-lens", cx: 0, cy: -52, r: 3 }));

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.kit = this.things(words.kit);
    this.top = svg("g", { transform: `rotate(${LEAN} ${FROM} 330)` }, svg("rect", { class: "wood", x: 40, y: 330, width: 720, height: 18, rx: 3 }), place(ruler(112, CM), FROM, 330), (this.ball = marble(12)));
    this.legs = svg("path", { class: "table-legs", d: "M76 346V560M724 372V590" });
    this.under = place(books(1), 76, 590);
    this.clock = clock({ x: 700, y: 110 });
    this.phone = place(phone(), 400, 150);
    this.scene = svg("g", {}, svg("rect", { class: "ground-floor", x: -900, y: 590, width: 2600, height: 18 }), this.under, this.legs, this.top, this.clock.node, this.phone);
    this.paper = sheet({ left: 130, right: 740, top: 96, foot: 580, across: { to: 3, marks: [0, 1, 2, 3], name: names.time }, up: { to: 120, marks: [0, 20, 40, 60, 80, 100, 120], at: 40, name: names.rolled } });
    this.line = svg("path", { class: "drawn" });
    this.dots = [0, 1, 2, 3].map(() => svg("circle", { class: "chart-dot", r: 11 }));
    this.legsOf = svg("path", { class: "step-line" });
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.drawing = svg("g", {}, this.paper.node, this.legsOf, this.line, this.dots, this.says);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene, this.drawing);
  }

  things(names) {
    const watch = clock({ x: 0, y: 4 });
    watch.show(0);
    watch.node.lastChild.remove(); // without its words
    const drawings = {
      table: svg("g", {}, svg("rect", { class: "wood", x: -96, y: -34, width: 192, height: 16, rx: 3 }), svg("path", { class: "table-legs", d: "M-78 -18V44M78 -18V44" })), book: svg("g", { transform: "translate(0 24) scale(0.9)" }, books(1)), marble: marble(26),
      tape: svg("g", { transform: "translate(-88 8)" }, ruler(22, 8)), phone: svg("g", { transform: "scale(0.86)" }, phone()), page: watch.node,
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${100 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index === 0 ? "" : "none";
    this.scene.style.display = index === 1 ? "" : "none";
    this.drawing.style.display = index > 1 ? "" : "none";
    this.now.time = 0;
  }

  update(ticks, seconds) {
    if (this.index === 1) this.film(ticks, seconds);
    if (this.index > 1) this.draw();
  }

  film(ticks, seconds) {
    const { now } = this;
    now.time += seconds;
    const rolls = ticks.has(2);
    const round = now.time % 6;
    const time = rolls ? Math.max(0, Math.min(LAST, round - 1)) : 0;
    this.under.style.opacity = ticks.has(0) ? 1 : 0.25;
    this.top.style.opacity = 1;
    this.phone.style.opacity = ticks.has(1) ? 1 : 0;
    this.ball.setAttribute("transform", `translate(${FROM + 12 + ROLLS * time ** 2 * CM} 318)`);
    this.clock.show(now.time % 10);
  }

  draw() {
    const { state, paper: { x, y, line } } = this;
    const all = [0, state.p1, state.p2, state.p3];
    all.forEach((cm, n) => this.dots[n].setAttribute("transform", `translate(${x(n)} ${y(cm)})`));
    this.line.setAttribute("d", line(all.map((cm, n) => [n, cm])));
    this.legsOf.setAttribute("d", [0, 1, 2].map((n) => `M${x(n)} ${y(all[n])}H${x(n + 1)}V${y(all[n + 1])}`).join(""));
    const known = this.index === 3 || state.told;
    steps(all).forEach((one, n) => put(this.says[n], x(n + 0.5) - 4, y((all[n] + all[n + 1]) / 2) - 24, known || n < 2 ? `${show(one)} cm` : "?", n ? "end" : "middle"));
  }
}
