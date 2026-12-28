// Build: a skewer with two cells that hangs from two threads and turns to and fro, first with the cells near its middle, then far out.

import { put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { ruler } from "../drawing/parts.js";
import { STICK } from "./inertia.js";

const CM = 19; // units for 1 cm of the skewer
const [X, TOP, LOW] = [400, 90, 470]; // the middle, and y of the table's edge and of the skewer
const TURN = 0.55; // rad: how far it is twisted, about 30°

/** An AA cell lying on y = 0, round x = 0, wrapped in tape. */
const cell = (wide = STICK.long * CM) => svg("g", {}, svg("rect", { class: "aa-cell", x: -wide / 2, y: -15, width: wide, height: 30, rx: 5 }), svg("rect", { class: "copper", x: wide / 2, y: -6, width: 6, height: 12, rx: 2 }), svg("rect", { class: "strap", x: -13, y: -17, width: 26, height: 34 }));
const phone = () => svg("g", {}, svg("rect", { class: "phone-body", x: -32, y: -58, width: 64, height: 116, rx: 11 }), svg("rect", { class: "phone-screen", x: -26, y: -46, width: 52, height: 90, rx: 4 }));

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.kit = this.things(words.kit);
    this.skewer = svg("rect", { class: "wood", y: LOW - 5, height: 10, rx: 4 });
    this.cells = [0, 1].map(() => ({ body: svg("rect", { class: "aa-cell", y: LOW - 15, height: 30, rx: 5 }), band: svg("rect", { class: "strap", y: LOW - 17, height: 34 }) }));
    this.threads = svg("path", { class: "thread" });
    this.mark = svg("path", { class: "middle-mark" });
    this.far = distance();
    this.apart = distance();
    this.clock = clock({ x: 720, y: 640 });
    this.count = text(90, 654, "", { class: "speed-words" });
    this.scene = svg("g", {}, svg("rect", { class: "wood", x: -900, y: TOP - 40, width: 2600, height: 40 }), this.threads, this.skewer, this.mark, this.cells.map((one) => [one.body, one.band]), this.far.node, this.apart.node, this.clock.node, this.count);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const drawings = {
      stick: svg("path", { class: "skewer", d: "M-104 0H92L108 4L92 8H-104Z" }), cells: svg("g", {}, svg("g", { transform: "translate(0 -22)" }, cell(110)), svg("g", { transform: "translate(0 22)" }, cell(110))), tape: svg("path", { class: "strap", d: "M-46 -16H46L38 -8L46 0L38 8L46 16H-46Z" }),
      thread: svg("path", { class: "thread", d: "M-70 -24C-20 -60 10 20 70 -16M-70 18C-20 -18 10 62 70 26" }), ruler: svg("g", { transform: "translate(-88 8)" }, ruler(22, 8)), phone: svg("g", { transform: "scale(0.86)" }, phone()),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${100 + Math.floor(n / 2) * 222})` }, drawings[name], text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
    this.now.time = 0;
  }

  update(ticks, seconds) {
    const { now, state, index } = this;
    if (!index) return;
    const far = (index === 2 && state.tried) || (index === 3 && ticks.has(0));
    const [ties, hangs, holds, swings] = index === 1 ? [0, 1, 2, 3].map((n) => ticks.has(n)) : [true, true, true, index === 2 ? state.tried : ticks.has(1)];
    now.time = swings ? now.time + seconds : 0;
    const ten = far ? (index === 3 ? state.second : state.first * 1.92) : state.first;
    const turned = swings ? TURN * Math.cos((2 * Math.PI * now.time * 10) / ten) : 0;
    const shrink = Math.cos(turned); // from the side it looks shorter while it is turned
    const half = (STICK.length / 2) * CM * shrink;
    this.skewer.setAttribute("x", X - half);
    this.skewer.setAttribute("width", 2 * half);
    this.mark.setAttribute("d", `M${X} ${LOW - 13}v26`);
    const knot = STICK.gap * CM;
    this.threads.setAttribute("d", ties ? [-1, 1].map((side) => (hangs ? `M${X + side * knot} ${TOP}L${X + side * knot * shrink} ${LOW}` : `M${X + side * knot} ${LOW}q${side * 30} 60 ${side * 10} 120`)).join("") : "");
    const out = far ? STICK.far : STICK.near;
    this.cells.forEach(({ body, band }, n) => {
      const side = n ? 1 : -1;
      const wide = STICK.long * CM * shrink;
      body.setAttribute("x", X + side * out * CM * shrink - wide / 2);
      body.setAttribute("width", wide);
      band.setAttribute("x", X + side * out * CM * shrink - 13);
      band.setAttribute("width", 26);
      for (const one of [body, band]) one.style.opacity = holds ? 1 : 0;
    });
    this.far.set(holds ? X : 0, holds ? X + out * CM : 0, LOW + 78, holds ? `${out} cm` : "");
    this.apart.set(ties ? X - knot : 0, ties ? X : 0, LOW - 44, ties ? `${STICK.gap} cm` : "");
    this.clock.node.style.display = swings ? "" : "none";
    this.clock.show(Math.min(ten, now.time % (ten + 2)));
    put(this.count, 60, 654, swings ? `${Math.min(10, Math.floor(((now.time % (ten + 2)) / ten) * 10))} / 10` : "", "start");
  }
}
