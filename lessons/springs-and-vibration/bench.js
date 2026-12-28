// Build: a ruler that sticks out over the edge of a table is an arm. How far a few coins make it sink says how fast it will shake.

import { bar, hanging } from "../drawing/bar.js";
import { put, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { clock } from "../drawing/lane.js";
import { heavyBook, ruler } from "../drawing/parts.js";
import { beatOf, left } from "./springs.js";

const [EDGE, TOP] = [230, 300]; // the edge of the table and its height
const [LONG, CM] = [450, 40]; // units: how far the ruler sticks out, and a centimetre of the way that it sinks
const SLOW = 0.5;

const coins = (size = 1) => svg("g", { transform: `scale(${size})` }, [0, 1, 2, 3].map((n) => svg("rect", { class: "coin", x: -28, y: -14 - n * 12, width: 56, height: 12, rx: 4 })), svg("path", { class: "tape-strip", d: "M-36 0V-54Q-36 -62 -28 -62H28Q36 -62 36 -54V0" }));

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.stick = bar({ high: 13, across: 12, kind: "wood" });
    this.coins = coins();
    this.foam = svg("path", { class: "foam" });
    this.sinks = height();
    this.says = text(0, 0, "", { class: "beside-word" });
    this.level = svg("path", { class: "goal-line", d: `M${EDGE} ${TOP - 7}H${EDGE + LONG + 70}` });
    this.clock = clock({ x: 740, y: 90 });
    this.count = text(765, 180, "", { class: "swing-count", "text-anchor": "end" });
    this.rule = svg("g", { transform: `translate(${EDGE + LONG + 84} ${TOP - 7}) rotate(90)` }, ruler(7, CM));
    this.scene = svg("g", {}, svg("rect", { class: "wood", x: 30, y: TOP, width: EDGE - 30, height: 30, rx: 4 }), svg("rect", { class: "wood", x: 60, y: TOP + 30, width: 30, height: 300 }), this.level, this.rule, this.stick.node, this.foam, this.coins, svg("g", { transform: `translate(132 ${TOP - 13})` }, heavyBook()), this.sinks.node, this.says, this.clock.node, this.count);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const drawings = {
      rule: svg("g", { transform: "translate(-120 20)" }, ruler(24, 10)), coins: svg("g", { transform: "translate(0 40)" }, coins(1.4)),
      book: svg("g", { transform: "translate(0 40) scale(1.3)" }, heavyBook()), clock: svg("g", { transform: "translate(0 0) scale(1.6)" }, clock({ x: 0, y: 0 }).node.firstChild),
    };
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
    const cm = Number(state.sag);
    const half = index === 3 && state.tried;
    const long = half ? LONG / 2 : LONG;
    const rests = index === 1 ? (state.ticks >= 3 ? cm : 0) : half ? cm / 8 : cm;
    const hertz = beatOf(half ? cm / 8 : cm);
    const mark = `${index}${cm}${half}${state.ticks}`;
    if (now.mark !== mark) Object.assign(now, { mark, time: 0 });
    now.time += seconds;
    const moves = index > 1;
    const lasts = 10 / hertz;
    const t = moves ? now.time * (index === 4 ? 1 : SLOW * (half ? 0.6 : 1)) : 0;
    if (moves && t > lasts + 1.4) now.time = 0;
    const damp = index === 4 ? 0.08 : 0.006;
    const swing = moves ? 1.3 * left(t, hertz, damp) : 0;
    now.rests = (now.rests ?? 0) + (rests - (now.rests ?? 0)) * Math.min(1, seconds * 6);
    const points = hanging(long, (now.rests + (moves ? swing : 0)) * CM, { x: EDGE, y: TOP - 7 });
    this.stick.set([[60, TOP - 7], ...points]);
    const [x, y] = points.at(-1);
    const [x0, y0] = points.at(-4);
    const lean = (Math.atan2(y - y0, x - x0) * 180) / Math.PI;
    this.coins.setAttribute("transform", `translate(${(x - 32).toFixed(1)} ${(y - 6).toFixed(1)}) rotate(${lean.toFixed(1)})`);
    this.coins.style.opacity = index > 1 || state.ticks >= 3 ? 1 : 0;
    this.rule.style.opacity = index === 1 ? 1 : 0;
    this.foam.setAttribute("d", index === 4 ? `M${points.slice(2, 26).map((one) => `${one[0].toFixed(1)} ${(one[1] + 15).toFixed(1)}`).join("L")}` : "");
    const down = index === 1 ? now.rests * CM : 0;
    this.sinks.set(TOP - 7, TOP - 7 + down, EDGE + LONG + 56, "");
    put(this.says, EDGE + LONG + 62, TOP + down + 44, down > 12 ? `${cm} cm` : "", "end");
    this.clock.node.style.opacity = this.count.style.opacity = moves ? 1 : 0;
    this.clock.show(Math.min(t, lasts));
    put(this.count, 765, 180, names.counted.replace("{n}", Math.min(10, Math.floor(t * hertz + 1e-6))), "end");
  }
}
