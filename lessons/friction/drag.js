// A crate on a floor that is pulled: how friction answers the pull, how its limit grows with the weight, what the floor does to it, and what is left once it slides.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { pushing } from "../drawing/hand.js";
import { table } from "../drawing/notes.js";
import { sheet } from "../drawing/sheet.js";
import { BOX, PAIRS, answers, limit, show } from "./friction.js";

const [WIDE, HIGH] = [170, 104]; // units: one crate
const UNIT = 15; // units for 1 N
const FLOORS = { concrete: "stone", wet: "stone", wood: "wood", ice: "ice" };
const ORDER = ["concrete", "wet", "wood", "ice"];
const SCENES = { "learn-1": { x: 330, y: 440 }, "learn-3": { x: 330, y: 480 }, "learn-4": { x: 330, y: 610 }, "learn-5": {}, "learn-6": { x: 330, y: 230 } };
const RISE = 1.6; // N more in each second, where the pull grows by itself
const LAST = 8; // s on the sheet

/** A crate that stands on (0, 0), so wide and high. */
function crate(wide = WIDE, high = HIGH) {
  const own = svg("g", { class: "crate" }, svg("rect", { class: "crate-body", x: -wide / 2, y: -high, width: wide, height: high, rx: 6 }), svg("path", { class: "crate-boards", d: Array.from({ length: Math.round(high / 35) - 1 }, (_, n) => `M${-wide / 2} ${-high + (n + 1) * 35}h${wide}`).join("") }));
  return own;
}

export class Drag {
  now = { pull: 0, boxes: 1, speed: 0, gone: 0, time: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.seams = svg("path", { class: "wood-lines" });
    this.slab = svg("rect", { class: "wood", x: -900, y: 0, width: 2600, height: 30 });
    this.floor = svg("g", {}, this.slab, this.seams);
    this.crates = [0, 1, 2].map((n) => svg("g", { transform: `translate(0 ${-n * HIGH})` }, crate()));
    this.stack = svg("g", {}, this.crates);
    this.rope = svg("path", { class: "pull-rope" });
    this.hand = pushing();
    [this.tug, this.friction, this.press] = ["own", "push", "load"].map(force);
    this.says = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.table = table({ x: 96, y: 60, wide: 600, columns: [[0, "start"], [600, "end"]], head: [names.pair, "µ"], line: 58 });
    this.rows = ORDER.map((name) => [names[name], show(PAIRS[name].holds)]);
    this.paper = sheet({ left: 130, right: 740, top: 376, foot: 596, across: { to: LAST, marks: [0, 2, 4, 6, 8], squares: Array.from({ length: 9 }, (_, n) => n), name: names.time }, up: { to: 12, marks: [0, 2, 4, 6, 8, 10, 12], at: 40, name: names.newtons } });
    this.lines = svg("g", {}, (this.pulls = svg("path", { class: "drawn pulls" })), (this.holds = svg("path", { class: "drawn holds" })));
    this.pair = svg("g", {}, svg("g", { transform: "translate(210 330)" }, crate(250, 90)), svg("g", { transform: "translate(210 640)" }, crate(90, 250)));
    this.pairArrows = [force("own"), force("push"), force("own"), force("push")];
    this.pairFloors = [330, 640].map((y) => svg("rect", { class: "wood", x: -900, y, width: 2600, height: 18 }));
    this.node = svg("svg", { class: "drag-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.stack, this.rope, this.hand, [this.press, this.tug, this.friction].map((one) => one.node), this.says, this.table.node, this.paper.node, this.lines, this.pairFloors, this.pair, this.pairArrows.map((one) => one.node));
  }

  open(key) {
    const { state } = this;
    this.key = key;
    this.scene = SCENES[key];
    const [stacks, chooses, compares, draws] = ["learn-3", "learn-4", "learn-5", "learn-6"].map((one) => key === one);
    Object.assign(this, { stacks, chooses, compares, draws });
    const shown = (nodes, on) => nodes.flat().forEach((node) => (node.style.display = on ? "" : "none"));
    shown([this.floor, this.stack, this.rope, this.hand, this.tug.node, this.friction.node], !compares);
    shown([this.table.node], chooses);
    shown([this.paper.node, this.lines], draws);
    shown([this.pair, ...this.pairFloors, ...this.pairArrows.map((one) => one.node)], compares);
    for (const one of [this.press, this.tug, this.friction, ...this.pairArrows]) one.none();
    for (const one of this.says) put(one, 0, 0, "");
    this.stack.classList.toggle("see-through", stacks); // the arrow in it is seen
    this.pair.childNodes.forEach((one, n) => one.setAttribute("transform", `translate(290 ${n ? 640 : 330})`));
    Object.assign(this.now, { pull: state.pull, boxes: state.boxes, speed: 0, time: 0, went: 0, points: [], run: state.run });
  }

  seam(gone) {
    this.seams.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - (gone % 200) + n * 200).toFixed(1)} 0v30`).join(""));
  }

  update(seconds) {
    if (this.compares) return this.compare(seconds);
    const { now, state, scene, stacks, chooses, draws, words } = this;
    const { x, y } = scene;
    const pair = PAIRS[chooses ? state.floor : "wood"];
    const press = BOX * (stacks ? state.boxes : 1);
    const most = limit(pair.holds, press);
    if (draws) this.draw(seconds);
    now.pull = follow(now.pull, stacks || chooses ? most : draws ? now.drawn : state.pull, draws ? 1 : seconds * 8);
    const real = draws ? now.drawn : stacks || chooses ? most : state.pull;
    const { friction, slides } = answers(real, press, pair);
    now.speed = slides ? Math.min(2.4, now.speed + ((real - friction) / 6) * seconds) : 0;
    now.gone += now.speed * 130 * seconds;
    this.floor.setAttribute("transform", `translate(0 ${y})`);
    this.slab.setAttribute("class", chooses ? FLOORS[state.floor] : "wood");
    this.seam(now.gone);
    this.stack.setAttribute("transform", `translate(${x} ${y})`);
    this.crates.forEach((one, n) => (one.style.display = !n || (stacks && n < state.boxes) ? "" : "none"));
    const [edge, back, rope] = [x + WIDE / 2, x - WIDE / 2, y - 62];
    const unit = stacks ? 5 : chooses ? 11 : UNIT;
    const long = now.pull * unit;
    const end = Math.max(edge + 130, edge + long + 36);
    this.rope.setAttribute("d", `M${edge} ${rope}H${end}`);
    this.hand.setAttribute("transform", `translate(${end} ${rope}) rotate(-90)`);
    this.tug.set(edge, rope, long, 0, `${show(real)} N`, [edge + Math.max(24, long / 2), rope - 30]);
    const grip = (slides ? friction : now.pull) * unit;
    this.friction.set(back - 2, y - 13, -grip, 0, `${show(friction)} N`, [back - 24, y - 44, "end"]);
    if (stacks) {
      const top = y - (state.boxes * HIGH) / 2;
      this.press.set(x, top, 0, press * 5, `${press} N`, [x + 22, y + 86, "start"]);
    }
    if (chooses) this.table.show(this.rows, ORDER.indexOf(state.floor));
    put(this.says[0], x, stacks ? 88 : y - HIGH - 34, slides ? words.slides : stacks || chooses ? "" : words.still);
    if (stacks) put(this.says[1], 400, 90, words.most);
  }

  /** The pull grows by itself, and a pencil writes down what friction does. */
  draw(seconds) {
    const { now, state, paper } = this;
    if (state.run !== now.run) Object.assign(now, { run: state.run, time: 0, points: [], speed: 0 });
    now.time = state.run ? Math.min(LAST, now.time + seconds) : 0;
    now.drawn = now.time * RISE;
    const points = Array.from({ length: Math.floor(now.time * 40) + 1 }, (_, n) => n / 40);
    this.pulls.setAttribute("d", paper.line(points.filter((t) => t * RISE <= 12).map((t) => [t, t * RISE])));
    this.holds.setAttribute("d", paper.line(points.map((t) => [t, answers(t * RISE, BOX, PAIRS.wood).friction])));
    paper.tell([]);
    if (now.drawn > 12) now.drawn = 12;
  }

  /** The same crate flat and on end, pulled equally hard. */
  compare(seconds) {
    const { now, state, words } = this;
    now.time = state.tried ? now.time + seconds : 0;
    const t = now.time % 7;
    const pull = state.tried ? Math.min(10.6, t * 4) : 0;
    const { friction, slides } = answers(pull, BOX, PAIRS.wood);
    now.went = t < 0.05 ? 0 : slides ? Math.min(120, now.went + (20 + now.went) * seconds) : 0;
    [[330, 125, 45], [640, 45, 60]].forEach(([y, half, high], n) => {
      const x = 290 + now.went;
      this.pair.childNodes[n].setAttribute("transform", `translate(${x} ${y})`);
      this.pairArrows[2 * n].set(x + half, y - high, pull * 9, 0, `${show(Math.min(10, pull))} N`, [x + half + 16 + pull * 9, y - high + 11, "start"]);
      this.pairArrows[2 * n + 1].set(x - half - 2, y - 12, -friction * 9, 0);
    });
    put(this.says[0], 400, 76, slides ? words.both : "");
  }
}
