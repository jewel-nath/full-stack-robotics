// The loop with the coil, rolled out into a line. The coil is a slope: it falls where the coil works against the current, lies level where it does nothing,
// and rises where it pushes the current on.

import { Fade, svg, text, tint } from "../drawing/draw.js";
import { humps } from "../drawing/inductor.js";
import { tower } from "../drawing/ladder.js";
import { KINDS, Walk } from "../drawing/walk.js";
import { COIL, FULL } from "./jump.js";

const HALF = 44; // units from the middle of the coil to its ends
const TURNS = 5;
const CUT = 12; // V: the coil's push when its current stops within 5 ms
const [BATTERY, WIRE, WOUND, GATE] = [0, 1, 2, 3];
const LIFTS = { start: [FULL, 0, -FULL, 0], steady: [FULL, -FULL, 0, 0], cut: [FULL, -FULL, CUT, -CUT] }; // V of the four things, in the first moment of each
const BEADS = { start: 0.25, steady: 1.5, cut: 1.1 }; // a second

const OWN = {
  /** The battery as one thing, so that its + and − have room. */
  whole({ volts }, { unit, full }) {
    const one = tower({ x: 0, foot: 0, volt: unit, full });
    one.show(volts);
    const node = svg("g", {}, one.node);
    return { node, says: null, lay: (x, from, to) => (node.setAttribute("transform", `translate(${x} ${from})`), [[x, from], [x, to]]) };
  },
  /** A resistor with its volts on the left, where there is room. */
  narrow: (step, walk) => ({ ...KINDS.fall(step, walk), says: [-172, 0] }),
  slope() {
    const fade = new Fade([0, 0], [1, 0]);
    const [line, gap] = [svg("path", { class: "coil-line", stroke: fade.paint }), svg("path", { class: "coil-gap" })];
    const signs = ["+", "−"].map((one) => svg("g", { class: "coil-sign" }, svg("circle", { r: 20 }), text(0, 11, one)));
    return {
      says: null,
      node: svg("g", {}, fade.node, gap, line, signs),
      lay(x, from, to, [a, b]) {
        const long = Math.hypot(2 * HALF, to - from);
        const lean = Math.atan2(to - from, 2 * HALF);
        gap.setAttribute("d", `M${x - HALF} ${from}H${x + 9}M${x - 9} ${to}H${x + HALF}`); // the level wire ends where the coil begins
        line.setAttribute("transform", `translate(${x - HALF} ${from}) rotate(${(lean * 180) / Math.PI})`);
        line.setAttribute("d", `M0 0${humps(long, { count: TURNS })}`);
        fade.node.setAttribute("x2", long);
        fade.set(a, b);
        const falls = to > from;
        signs.forEach((one, n) => {
          const first = falls === (n === 0); // whether this sign stands at the end where the current comes in
          one.setAttribute("transform", `translate(${x + (first ? -HALF - 20 : HALF + 20)} ${(first ? from : to) + (n ? 38 : -38)})`);
          one.style.opacity = Math.max(0, Math.min(1, (Math.abs(to - from) - 60) / 40));
        });
        const r = long / TURNS / 2;
        return Array.from({ length: TURNS * 6 + 1 }, (_, n) => { // along the humps
          const [hump, angle] = [Math.min(TURNS - 1, Math.floor(n / 6)), n === TURNS * 6 ? Math.PI : ((n % 6) * Math.PI) / 6];
          const [on, up] = [r * (2 * hump + 1 - Math.cos(angle)), -r * Math.sin(angle)];
          return [x - HALF + on * Math.cos(lean) - up * Math.sin(lean), from + on * Math.sin(lean) + up * Math.cos(lean)];
        });
      },
    };
  },
  gate() {
    const [upper, lower, lever] = [svg("path", { class: "wire" }), svg("path", { class: "wire" }), svg("path", { class: "coil-lever" })];
    const dots = [0, 1].map(() => svg("circle", { class: "contact", r: 8 }));
    return {
      says: [-166, 0],
      node: svg("g", {}, upper, lower, lever, dots),
      lay(x, from, to, [a, b]) {
        const open = Math.abs(to - from) > 30;
        const [top, foot] = open ? [(from + to) / 2 - 34, (from + to) / 2 + 34] : [from, to];
        for (const [one, d, part] of [[upper, `M${x} ${from}V${top}`, a], [lower, `M${x} ${foot}V${to}`, b]]) {
          one.setAttribute("d", open ? d : "");
          one.style.stroke = tint(part);
        }
        const ends = open ? [[x, foot], [x, top]] : [[x - 32, from], [x + 32, from]];
        dots.forEach((one, n) => (one.setAttribute("cx", ends[n][0]), one.setAttribute("cy", ends[n][1])));
        lever.setAttribute("d", open ? `M${x} ${foot}l36 -56` : `M${x - 32} ${from}H${x + 32}`);
        return [[x, from], [x, to]];
      },
    };
  },
};

export class Ends {
  constructor({ names }, state) {
    Object.assign(this, { names, state });
    this.walk = new Walk({ full: FULL, foot: 590, unit: 34, each: FULL, ends: names.ends, kinds: OWN });
    this.more = text(84, this.walk.y(CUT) + 9, `${CUT} V`, { class: "rung", "text-anchor": "end" });
    this.node = svg("svg", { class: "ends-picture", viewBox: "0 0 800 700", role: "group" }, this.walk.node, this.more);
  }

  open() {
    const { walk, names } = this;
    walk.lay([{ kind: "whole", volts: FULL, name: names.battery }, { kind: "narrow", ohms: COIL.ohms, volts: 0, name: `${COIL.ohms} Ω` }, { kind: "slope", volts: -FULL, name: names.coil }, { kind: "gate", volts: 0, name: names.switch }], { rolled: true });
  }

  update(seconds) {
    const { walk, state } = this;
    const now = state.told ? "cut" : state.phase;
    [BATTERY, WIRE, WOUND, GATE].forEach((n) => walk.lift(n, LIFTS[now][n]));
    walk.speed = BEADS[now];
    walk.update(seconds);
    this.more.style.opacity = now === "cut" ? 1 : 0;
  }
}
