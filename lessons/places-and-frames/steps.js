// One step ahead and one step to the left, each 1 m long, seen from near. Their shadows on the room's axes say how far each one leads in the room.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { axes, plan, standing } from "../drawing/frame.js";
import { along, high, show } from "./places.js";

const FLOOR = { at: [400, 350], step: 236, across: [-1, 1], up: [-1, 1] };

export class Steps {
  now = { looks: 0 };

  constructor(words, state) {
    this.state = state;
    this.floor = plan(FLOOR);
    this.room = axes("room");
    this.round = svg("circle", { class: "round-way", cx: 400, cy: 350, r: FLOOR.step });
    this.rays = svg("path", { class: "drops" });
    this.bars = svg("path", { class: "shadow-bar" });
    this.robot = standing(0.95);
    this.ahead = arrow("axis body");
    this.left = arrow("axis second body");
    this.words = Array.from({ length: 4 }, (_, n) => text(0, 0, "", { class: n < 2 ? "leg-word" : "bar-word" }));
    this.names = words.names;
    this.node = svg("svg", { class: "steps-picture", viewBox: "0 0 800 700", role: "group" }, this.floor.node, this.round, this.room.node, this.rays, this.bars, this.robot.node, this.left.node, this.ahead.node, this.words);
  }

  open() {
    this.now.looks = this.state.looks;
  }

  update(seconds) {
    const { now, state, names, words: [ahead, left, across, up] } = this;
    now.looks = follow(now.looks, state.looks, seconds * 6);
    const { at: [x, y], step } = FLOOR;
    this.room.set([x, y], 0, 306, 300);
    this.robot.set([x, y], now.looks);
    const [c, s] = [along(1, now.looks) * step, high(1, now.looks) * step];
    this.ahead.set(x, y, c, -s);
    this.left.set(x, y, -s, -c);
    const first = state.step === "ahead";
    this.ahead.node.classList.toggle("quiet-step", !first);
    this.left.node.classList.toggle("quiet-step", first);
    const [dx, dy] = first ? [c, s] : [-s, c];
    this.rays.setAttribute("d", `M${x + dx} ${y - dy}V${y}M${x + dx} ${y - dy}H${x}`);
    this.bars.setAttribute("d", `${Math.abs(dx) > 2 ? `M${x} ${y}H${x + dx}` : ""}${Math.abs(dy) > 2 ? `M${x} ${y}V${y - dy}` : ""}`);
    const out = 1.17;
    put(ahead, x + c * out, y - s * out + 10, names.ahead);
    put(left, x - s * out, y - c * out + 10, names.left);
    const value = first ? [along(1, state.looks), high(1, state.looks)] : [-high(1, state.looks), along(1, state.looks)];
    put(across, x + dx / 2, y + (dy >= 0 ? 38 : -20), Math.abs(value[0]) > 0.1 ? show(value[0], 2) : "");
    put(up, x + (dx >= 0 ? -18 : 18), y - dy / 2 + 9, Math.abs(value[1]) > 0.1 ? show(value[1], 2) : "", dx >= 0 ? "end" : "start");
  }
}
