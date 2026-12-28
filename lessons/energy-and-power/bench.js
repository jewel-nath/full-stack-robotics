// Build: somebody walks up some stairs. Their weight, the height and the time make their own power.

import { lined, put, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { kitchenScale, ruler } from "../drawing/parts.js";

const STEPS = 9;
const [X, FOOT, DEEP, RISE] = [210, 610, 58, 40]; // where the stairs begin, and one step
const stairs = (count, deep, rise) => `M0 0${Array.from({ length: count }, () => `v${-rise}h${deep}`).join("")}V0Z`;
const phone = () => svg("g", {}, svg("rect", { class: "phone-body", x: -32, y: -58, width: 64, height: 116, rx: 11 }), svg("rect", { class: "phone-screen", x: -26, y: -46, width: 52, height: 90, rx: 4 }));

/** A person from the side who stands on (0, 0). `walk(phase)` moves the legs. */
function person() {
  const legs = [0, 1].map(() => svg("path", { class: "limb" }));
  const over = [0, 1].map(() => svg("path", { class: "limb-inside" }));
  const body = lined("figure", svg("rect", { x: -17, y: -128, width: 34, height: 66, rx: 16 }), svg("circle", { cx: 3, cy: -148, r: 17 }));
  return {
    node: svg("g", {}, legs, over, body),
    walk(phase) {
      [0, Math.PI].forEach((shift, n) => {
        const swing = Math.sin(phase + shift);
        const way = `M0 -72L${(swing * 14 + 8).toFixed(1)} -38L${(swing * 20).toFixed(1)} ${(-Math.max(0, Math.cos(phase + shift)) * 12 - 4).toFixed(1)}h9`;
        for (const one of [legs[n], over[n]]) one.setAttribute("d", way);
      });
    },
  };
}

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.kit = this.things(words.kit);
    this.person = person();
    this.high = height();
    this.one = height();
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.clock = clock({ x: 700, y: 90 });
    const rail = `M${X - 10} ${FOOT - 92}L${X + STEPS * DEEP} ${FOOT - STEPS * RISE - 92}`;
    this.scene = svg("g", {}, svg("path", { class: "rail", d: `${rail}M${X + 16} ${FOOT - RISE}v-66M${X + STEPS * DEEP - 28} ${FOOT - STEPS * RISE}v-66` }), svg("path", { class: "wood", transform: `translate(${X} ${FOOT})`, d: stairs(STEPS, DEEP, RISE) }), svg("path", { class: "floor", d: `M-900 ${FOOT}H1700` }), this.person.node, this.high.node, this.one.node, this.says, this.clock.node);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const scale = kitchenScale();
    scale.show("60 kg");
    const drawings = {
      stairs: svg("g", { transform: "translate(-80 40)" }, svg("path", { class: "wood", d: stairs(4, 40, 24) })), scale: svg("g", { transform: "translate(0 -28) scale(0.8)" }, scale.node), ruler: svg("g", { transform: "translate(-88 8)" }, ruler(22, 8)), phone: svg("g", { transform: "scale(0.86)" }, phone()),
      bottle: svg("g", {}, svg("path", { class: "water-bottle", d: "M-24 56V-14Q-24 -30 -10 -36V-52H10V-36Q24 -30 24 -14V56Z" }), svg("rect", { class: "bottle-water", x: -21, y: -8, width: 42, height: 61 }), svg("rect", { class: "holder", x: -13, y: -64, width: 26, height: 14, rx: 3 })), paper: svg("g", {}, svg("rect", { class: "strap", x: -38, y: -52, width: 76, height: 100, rx: 3 }), svg("path", { class: "written-lines", d: "M-24 -30H24M-24 -10H24M-24 10H6" }), svg("path", { class: "pencil-shape", d: "M8 44L52 -14L62 -6L18 52L4 56Z" })),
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
    const { now, state, index, words } = this;
    if (!index) return;
    const goes = index === 1 ? ticks.has(2) : index === 2 ? state.tried : ticks.has(1);
    const long = index === 3 ? state.slow : index === 2 ? state.quick * 2 : state.quick;
    now.time = goes ? now.time + seconds : 0;
    if (now.time > long + 1.5) now.time = 0;
    const share = Math.min(1, now.time / long);
    const step = share * STEPS;
    const x = goes ? X - 34 + share * (STEPS * DEEP + 10) : X - 60;
    const y = FOOT - Math.min(STEPS, Math.floor(step) + (share > 0 && share < 1 ? Math.min(1, (step % 1) * 2) : 0)) * RISE;
    this.person.node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    this.person.walk(goes && share < 1 ? step * Math.PI : 0);
    const [weighed, measured] = index === 1 ? [ticks.has(0), ticks.has(1)] : [true, true];
    const right = X + STEPS * DEEP + 34;
    this.high.set(measured ? FOOT - STEPS * RISE : 0, measured ? FOOT : 0, right, "");
    put(this.says[0], right - 30, FOOT - 24, measured ? `${state.high} m` : "", "end");
    this.one.set(measured ? FOOT - RISE : 0, measured ? FOOT : 0, X - 22, "");
    put(this.says[1], 60, FOOT + 46, weighed ? `${state.mass} kg` : "", "start");
    put(this.says[2], X - 36, FOOT + 46, "", "end");
    this.clock.node.style.display = goes ? "" : "none";
    this.clock.show(Math.min(long, now.time));
  }
}
