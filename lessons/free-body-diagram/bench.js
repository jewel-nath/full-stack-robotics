// Build: a kitchen scale does the work of a floor. A bottle on it is pulled up by a thread, and a finger is dipped into a glass of water.

import { cutting, force } from "../drawing/cut.js";
import { follow, svg, text } from "../drawing/draw.js";
import { pushing, finger } from "../drawing/hand.js";
import { kitchenScale, place } from "../drawing/parts.js";
import { bottle } from "../drawing/bottle.js";
import { newtons, show } from "./free.js";

const TABLE = 600; // y
const [X, SIZE] = [210, 1.5]; // of the scale, and how large it is
const PLATE = TABLE - kitchenScale.HIGH * SIZE; // y on which things stand
const FREE = 570; // x of the free-body diagram beside it
const DIPS = [0, 5, 5]; // cm that the finger is in the water, after each step
const GRAMS = 2; // for each cm: a finger 1.6 cm thick. Computed
const GLASS = { high: 170, cm: 13, wide: 118 };
const wideAt = (cm) => (cm < 13 ? 7 : cm < 17 ? 7 - (cm - 13) * 1.05 : 2.8);

const newBottle = (cm) => {
  const one = bottle({ cm, high: 20, wideAt });
  one.fill(12.5);
  one.tape(false);
  return one.node;
};
const glass = () => {
  const { high, wide } = GLASS;
  const water = svg("path", { class: "bottle-water" });
  const top = svg("path", { class: "bottle-top" });
  const side = (y) => wide / 2 - 14 + (14 * y) / high; // half as wide as it is at a height
  return {
    back: svg("path", { class: "bottle-inside", d: `M${-side(0)} 0L${-side(high)} ${-high}H${side(high)}L${side(0)} 0Z` }),
    front: svg("g", {}, water, top, svg("path", { class: "bottle-glass", d: `M${-side(high)} ${-high}L${-side(0)} 0H${side(0)}L${side(high)} ${-high}` })),
    fill(y) {
      water.setAttribute("d", `M${-side(3)} -3L${-side(y)} ${-y}H${side(y)}L${side(3)} -3Z`);
      top.setAttribute("d", `M${-side(y)} ${-y}H${side(y)}`);
    },
  };
};
const thread = (d) => svg("path", { class: "string", d });

export class Bench {
  now = { deep: 0, on: 0, pull: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.kit = this.things(words.kit);
    this.scale = kitchenScale();
    this.bottle = newBottle(14);
    this.thread = thread("");
    this.hand = pushing();
    this.glass = glass();
    this.finger = finger();
    this.scene = svg("g", {}, svg("rect", { class: "wood", x: -900, y: TABLE, width: 2600, height: 24 }), svg("g", { transform: `translate(${X} ${PLATE}) scale(${SIZE})` }, this.scale.node), this.bottle, this.thread, this.hand, (this.behind = place(this.glass.back, X, PLATE)), this.finger, (this.before = place(this.glass.front, X, PLATE)));
    this.small = svg("g", { class: "see-through" }, newBottle(9));
    const small = glass();
    this.smallGlass = svg("g", {}, small.back, small.front);
    small.fill(126);
    this.rounds = [cutting("M-42 9H42V-128Q42 -140 22 -150V-190H-22V-150Q-42 -140 -42 -128Z"), cutting("M-62 10H62L76 -182H-76Z")];
    [this.weight, this.left, this.right, this.up, this.down] = ["load", "push", "push", "own", "own"].map(force);
    this.drawing = svg("g", {}, place(this.small, FREE, 360), svg("g", { class: "see-through", transform: `translate(${FREE} 360)` }, this.smallGlass), this.rounds.map((one) => place(one.node, FREE, 360)), [this.weight, this.left, this.right, this.up, this.down].map((one) => one.node));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene, this.drawing);
  }

  things(names) {
    const scale = kitchenScale();
    scale.show("0 g");
    const water = glass();
    water.fill(126);
    const drawings = {
      scale: svg("g", { transform: "translate(0 -34)" }, scale.node), bottle: place(newBottle(6), 0, 50), thread: svg("g", {}, svg("ellipse", { class: "spool", cy: -28, rx: 34, ry: 9 }), svg("rect", { class: "spool-thread", x: -24, y: -28, width: 48, height: 66 }), svg("ellipse", { class: "spool", cy: 40, rx: 34, ry: 9 }), thread("M24 20Q70 30 62 -10T96 -28")),
      glass: svg("g", { transform: "translate(0 50) scale(0.66)" }, water.back, water.front), finger: svg("g", { transform: "translate(0 -62) scale(0.8)" }, finger()), cloth: svg("path", { class: "cloth", d: "M-70 -34Q-20 -50 20 -36T74 -34L66 44Q20 30 -16 42T-66 38Z" }),
    };
    const clip = svg("clipPath", { id: "finger-end" }, svg("rect", { x: -100, y: -80, width: 200, height: 132 }));
    return svg("g", {}, clip, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 580 : 210} ${106 + Math.floor(n / 2) * 222})` }, svg("g", name === "finger" ? { "clip-path": "url(#finger-end)" } : {}, drawings[name]), text(0, 92, what, { class: "kit-name" }), text(0, 124, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
    this.drawing.style.display = index ? "" : "none";
    const pulls = index === 1;
    for (const node of [this.bottle, this.thread, this.hand, this.small]) node.style.display = pulls ? "" : "none";
    for (const node of [this.finger, this.behind, this.before, this.smallGlass]) node.style.display = pulls ? "none" : "";
    this.rounds.forEach((one, n) => one.set(pulls === !n ? 1 : 0));
    for (const one of [this.weight, this.left, this.right, this.up, this.down]) one.none();
    Object.assign(this.now, { deep: 0, time: 0, g: 0 });
  }

  update(ticks, seconds) {
    if (!this.index) return;
    this.now.time += seconds;
    if (this.index === 1) this.lift(ticks, seconds);
    else this.dip(ticks, seconds);
  }

  /** The weight, the push of the scale and what the learner does, at the thing that was cut free. */
  draw(weight, push, scale, names) {
    const { words } = this;
    const foot = 360;
    this.weight.set(FREE, foot - 66, 0, weight, names[0], [FREE - 84, foot - 28, "end"]);
    [this.left, this.right].forEach((one, n) => one.set(FREE + (n ? 34 : -34), foot + 14 + push / 2, 0, -push / 2, n ? `${words.scale} ${scale}` : "", [FREE, foot + 62 + Math.max(weight - 66, push / 2)]));
  }

  lift(ticks, seconds) {
    const { now, state, words } = this;
    const on = ticks.has(0);
    const tied = on && ticks.has(1);
    now.g = follow(now.g, tied ? state.now : state.before, seconds * 7);
    this.scale.show(on ? `${Math.round(now.g / 5) * 5} g` : "0 g");
    this.bottle.setAttribute("transform", `translate(${on ? X : 450} ${on ? PLATE : TABLE})`);
    const neck = PLATE - 18 * 14;
    this.thread.style.opacity = this.hand.style.opacity = tied ? 1 : 0;
    this.thread.setAttribute("d", `M${X - 20} ${neck}H${X + 20}M${X} ${neck}V74`);
    this.hand.setAttribute("transform", `translate(${X} 70) rotate(180)`);
    const [before, after] = [newtons(state.before), newtons(tied ? state.now : state.before)];
    const unit = 20;
    this.drawing.style.opacity = on ? 1 : 0;
    this.draw(before * unit, after * unit, `${show(after, 2)} N`, [`${words.weight} ${show(before, 2)} N`]);
    if (tied && before > after) this.up.set(FREE, 360 - 194, 0, -(before - after) * unit, `${words.thread} ${state.told ? `${show(before - after, 2)} N` : "? N"}`, [FREE + 24, 146, "start"]);
    else this.up.none();
  }

  dip(ticks, seconds) {
    const { now, state, index, words } = this;
    const asks = index === 2;
    const wet = asks ? state.tried : ticks.has(1);
    const moves = !asks && ticks.has(2);
    const goal = wet ? DIPS[1] + (moves ? Math.sin(now.time * 1.3) * 2.2 : 0) : -4;
    now.deep = follow(now.deep || -4, goal, seconds * 5);
    const deep = Math.max(0, now.deep);
    const surface = PLATE - 126 - deep * 1.6;
    this.glass.fill(126 + deep * 1.6);
    this.finger.setAttribute("transform", `translate(${X} ${surface + now.deep * GLASS.cm}) rotate(180) scale(1.1)`);
    const more = deep * GRAMS;
    const zero = !asks && ticks.has(0);
    this.scale.show(zero ? `${Math.round(more)} g` : `${412 + Math.round(more)} g`);
    const push = wet ? 34 + deep * 4 : 0;
    this.drawing.style.opacity = asks && !state.tried ? 0 : 1;
    this.draw(120, 120 + push, "", [words.weight]);
    if (wet && deep > 0.5) this.down.set(FREE, 360 - 148 - push, 0, push, words.finger, [FREE + 24, 360 - 196, "start"]);
    else this.down.none();
  }
}
