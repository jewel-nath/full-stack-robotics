// Build: a nut on a string swings, and its beat depends on the string alone. One says it beforehand and counts ten swings.

import { put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { ruler } from "../drawing/parts.js";
import { SWINGS, swing } from "./waves.js";

const CM = 4.6; // units
const [X, TOP] = [330, 70];
const nut = (size = 1) => svg("g", { class: "swing-nut", transform: `scale(${size})` }, svg("path", { d: "M-26 0L-13 -23H13L26 0L13 23H-13Z" }), svg("circle", { r: 11 }));

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.string = svg("path", { class: "swing-string" });
    this.weight = svg("g", {}, nut());
    this.rule = svg("g", { transform: `translate(70 ${TOP}) rotate(90)` }, ruler(100, CM));
    this.length = svg("path", { class: "period-mark" });
    this.says = text(0, 0, "", { class: "swing-word", "text-anchor": "start" });
    this.clock = clock({ x: 720, y: 110 });
    this.count = text(745, 230, "", { class: "swing-count", "text-anchor": "end" });
    this.tap = arrow("own");
    this.scene = svg("g", {}, this.tap.node, svg("rect", { class: "wood", x: 180, y: TOP - 26, width: 330, height: 24, rx: 4 }), this.rule, this.length, this.string, this.weight, this.says, this.clock.node, this.count);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const small = (node, x, y, size, turn = 0) => svg("g", { transform: `translate(${x} ${y}) scale(${size}) rotate(${turn})` }, node);
    const string = svg("path", { class: "swing-string", d: "M-90 20C-60 -60 -20 60 0 -10S50 -60 60 10S20 60 90 40" });
    const drawings = { string, nut: small(nut(), 0, 0, 1.7), rule: small(ruler(20, 10), -100, 20, 1), clock: small(clock({ x: 0, y: 0 }).node.firstChild, -5, 0, 1.6) };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now = { time: 0 };
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
  }

  update(seconds) {
    const { now, index, state, names } = this;
    if (!index) return;
    const cm = index === 1 ? 25 : index === 2 ? (state.tried ? [50, 100, 200][state.picked] ?? 100 : 25) : index === 3 ? state.long : 100;
    if (cm !== now.cm) Object.assign(now, { cm, time: 0 });
    now.time += seconds;
    const long = swing(cm);
    const all = SWINGS * long;
    if (now.time > all + 2.5) now.time = 0;
    const t = Math.min(all, now.time);
    const taps = index === 4; // each tap in its own beat adds to the swing, and at any other time it does not
    const grows = taps ? (state.tried && state.picked === 1 ? 0.02 + (0.3 * t) / all : 0.025 + 0.012 * Math.sin(now.time * 2.3)) : 0.2; // small swings
    const angle = grows * Math.cos((2 * Math.PI * now.time) / long);
    const seen = Math.min(cm, 112) * CM; // two metres do not fit
    const [x, y] = [X + Math.sin(angle) * seen, TOP + Math.cos(angle) * seen];
    this.string.setAttribute("d", `M${X} ${TOP}L${x} ${y}`);
    this.weight.setAttribute("transform", `translate(${x} ${y})`);
    const hits = taps && (state.tried && state.picked !== 1 ? now.time % 0.45 < 0.16 : (now.time + long * 0.02) % long < 0.3);
    this.tap.set(x + 96, y, hits ? -58 : 0, 0);
    this.length.setAttribute("d", `M196 ${TOP}h18M205 ${TOP}V${TOP + seen}M196 ${TOP + seen}h18`);
    put(this.says, 104, Math.min(TOP + seen + 40, 670), names.cm.replace("{n}", cm), "start");
    this.clock.show(t);
    put(this.count, 745, 230, names.counted.replace("{n}", Math.floor(t / long + 1e-6)), "end");
  }
}
