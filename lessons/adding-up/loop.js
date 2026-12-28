// A program that adds up the way of its robot in a loop, and what happens when a round takes longer than the program believes: the pale robot is where it believes to be.

import { follow, svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { counted } from "./sums.js";

const ROAD = { y: 560, from: 70, metre: 122 };
const [LONG, REST] = [4, 1.6]; // s: the ten seconds are played faster

export class Loop {
  now = { time: 0, share: 1 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.lane = lane({ ...ROAD, marks: 5 });
    this.real = rider({ ...ROAD, size: 0.8 });
    this.pale = rider({ ...ROAD, size: 0.8, pale: true });
    this.names = names;
    this.lit = svg("rect", { class: "code-lit", x: 84, width: 632, height: 48, rx: 8 });
    this.node = svg("svg", { class: "loop-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "code-card", x: 60, y: 60, width: 680, height: 230, rx: 14 }), this.lit, names.code.map((line, n) => text(100 + (n && n < 3 ? 44 : 0), 122 + n * 56, line, { class: "code-line", "text-anchor": "start" })), this.lane.node, this.pale.node, this.real.node);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state } = this;
    now.time += seconds;
    if (now.time > LONG + REST) now.time = 0;
    const part = Math.min(1, now.time / LONG);
    const { believes, drove } = counted(state.loop / 1000);
    now.share = follow(now.share, believes / drove, seconds * 5);
    this.lit.setAttribute("y", 88 + (part < 1 ? 1 + (Math.floor(now.time / 0.28) % 2) : 1) * 56);
    this.real.to(drove * part, this.names.real);
    this.pale.to(drove * part * now.share, now.share < 0.96 ? this.names.believes : "", 44);
    this.lane.strip(drove * part * now.share, "");
  }
}
