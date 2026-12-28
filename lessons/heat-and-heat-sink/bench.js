// Build: two pieces of ice, one on a metal pan and one on a wooden board. Both lie in the same room, and the pan melts its piece many times as fast.

import { put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { clock } from "../drawing/lane.js";
import { kitchenScale } from "../drawing/parts.js";

const [METAL, WOOD] = [4, 25]; // minutes that a piece of 20 g takes: assumed
const [LONG, REST] = [26, 2]; // a minute takes a second

const ice = (size = 1) => svg("g", { class: "ice" }, svg("rect", { class: "ice-body", x: -46 * size, y: -84 * size, width: 92 * size, height: 84 * size, rx: 12 * size }), svg("path", { class: "ice-shine", d: `M${-26 * size} ${-62 * size}L${-10 * size} ${-70 * size}M${-28 * size} ${-44 * size}L${2 * size} ${-60 * size}` }));
const pan = () => svg("g", {}, svg("path", { class: "pan-body", d: "M-150 -20H150L134 22Q132 28 124 28H-124Q-132 28 -134 22Z" }), svg("path", { class: "pan-handle", d: "M148 -8L236 -34" }));
const board = () => svg("rect", { class: "wood", x: -160, y: -4, width: 320, height: 32, rx: 6 });

export class Bench {
  now = { time: 0 };

  constructor(words) {
    const { names, kit } = words;
    this.kit = this.things(kit);
    this.clock = clock({ x: 716, y: 90, unit: names.minute });
    this.blocks = [ice(), ice()];
    this.pools = [svg("ellipse", { class: "pool", cy: 0, rx: 0, ry: 8 }), svg("ellipse", { class: "pool", cy: 0, rx: 0, ry: 8 })];
    this.heat = [waves({ count: 5, gap: 26 }), waves({ count: 5, gap: 26 })];
    this.done = [text(210, 420, "", { class: "sum-word" }), text(588, 420, "", { class: "sum-word" })];
    this.names = names;
    const places = [[210, 340], [588, 340]];
    this.scene = svg("g", {}, places.map(([x, y], n) => svg("g", { transform: `translate(${x} ${y})` }, n ? board() : pan(), svg("g", { transform: `translate(0 ${n ? -4 : 20})` }, this.pools[n], this.blocks[n]), svg("g", { transform: "translate(0 104)" }, this.heat[n].node))),
      svg("path", { class: "table-top", d: "M20 470H780V484H20Z" }), names.boards.map((one, n) => text(places[n][0], 530, one, { class: "kit-name" })), this.done, this.clock.node);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene);
  }

  things(names) {
    const small = (node, x, y, size) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
    const scale = kitchenScale();
    scale.show("20 g");
    const drawings = { ice: [small(ice(), -56, 60, 1), small(ice(), 56, 60, 1)], pan: small(pan(), -20, 40, 0.78), board: small(board(), 0, 40, 0.8), scale: [small(scale.node, 0, -10, 0.9), small(clock({ x: 0, y: 0 }).node.firstChild, 128, 20, 1)] };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.now.time = 0;
    this.kit.style.display = index ? "none" : "";
    this.scene.style.display = index ? "" : "none";
  }

  update(seconds) {
    const { now } = this;
    now.time += seconds;
    if (now.time > LONG + REST) now.time = 0;
    const t = Math.min(LONG, now.time);
    this.clock.show(Math.floor(t));
    [METAL, WOOD].forEach((long, n) => {
      const left = Math.max(0, 1 - t / long);
      const size = left ** (1 / 3);
      this.blocks[n].setAttribute("transform", `scale(${Math.max(0.001, size)})`);
      this.pools[n].setAttribute("rx", 74 * Math.sqrt(1 - left));
      this.heat[n].move(left ? [4.5, 0.9][n] : 0, seconds);
      put(this.done[n], [210, 588][n], 222, left ? "" : `${long} ${this.names.minute}`);
    });
  }
}
