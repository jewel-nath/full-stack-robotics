// The trace that the learner draws: a pen that goes over a grid from the plug to R1, one step after the other. It keeps the gap to all other copper, and changes sides through a via.
// No drawing here: route.js draws it, and track.test.js proves that what it draws joins the two pads and touches nothing else.

import { apart, meet, ring, track } from "../drawing/copper.js";
import { GAP, SCREWS, SHAPES, SIZE, VIA } from "../drawing/motor-switch.js";

export const NET = "SIGNAL";
export const GRID = 0.5; // mm for one step
const WIDE = 0.3; // mm, as on the board
const RIM = 0.5; // mm that stay free at the edge of the board
const START = [20, 8]; // on the pad of the plug
const others = SHAPES.filter((one) => one.net !== NET);
const [plug, goal] = ["J3", "R1"].map((name) => SHAPES.find((one) => one.part === name && one.net === NET));
export const GOAL = goal.middle;
/** How the board has it: below in front of V+, up behind it. */
export const WAY = [10.5, "dive", 16, "dive", 17]; // mm from the upper edge

/** The net of what comes too near to a piece of copper, "edge" or "part", or null where there is room. */
function blocker(shape) {
  if (shape.points.some(([x, y]) => x - shape.r < RIM || y - shape.r < RIM || x + shape.r > SIZE.wide - RIM || y + shape.r > SIZE.high - RIM) || SCREWS.some((one) => apart(one, shape) < RIM)) return "edge";
  const near = others.find((one) => meet(one, shape) && apart(one, shape) < GAP - 1e-9);
  return near ? near.net ?? "part" : null;
}

/** What is in the way of a via there, or null. */
const noVia = (at) => (apart(goal, { points: [at], r: 0 }) <= 0 ? "pad" : blocker(ring(NET, "via", at, VIA.wide, VIA.hole)));
const BACK = 1; // steps

export class Pen {
  way = [{ at: START, side: "top" }];

  get head() {
    return this.way.at(-1);
  }
  get shapes() {
    return this.way.slice(1).map(({ at, side }, n) => (side === this.way[n].side ? track(NET, side, WIDE, this.way[n].at, at)[0] : ring(NET, "via", at, VIA.wide, VIA.hole)));
  }
  get done() {
    return this.head.side === "top" && this.way.length > 1 && apart(goal, { points: [this.head.at], r: 0 }) <= 0;
  }

  /** One step to the right and down, each −1, 0 or 1. A step back takes the last one away. Returns what is in the way, or null. */
  step(right, down) {
    const { at: [x, y], side } = this.head;
    const to = [x + right * GRID, y + down * GRID];
    const last = this.way.at(-2);
    if (last && last.side === side && last.at[0] === to[0] && last.at[1] === to[1]) {
      this.way.pop();
      return null;
    }
    const block = blocker(track(NET, side, WIDE, [x, y], to)[0]);
    if (!block) this.way.push({ at: to, side });
    return block;
  }

  /** To the other side, through a via, which is wider than a trace: where it does not fit, the pen goes back a little. Where it has just come through one, it takes that away. */
  dive() {
    if (this.head.side === "top" && apart(plug, { points: [this.head.at], r: 0 }) <= 0) this.towards([START[0], WAY[0]]); // out of the pad first, for nobody drills there
    if (this.way.at(-2)?.at === this.head.at) {
      this.way.pop();
      return null;
    }
    const block = noVia(this.head.at);
    if (!block) this.way.push({ at: this.head.at, side: this.head.side === "top" ? "bottom" : "top" });
    const back = this.way.at(-1 - BACK);
    if (!block || back?.side !== this.head.side || noVia(back.at)) return block;
    this.way.splice(-BACK);
    return this.dive();
  }

  /** As near as it gets to a place in mm, step by step. Returns what stopped it, or null. */
  towards([x, y]) {
    for (let n = 0; n < 160; n++) {
      if (this.done) return null;
      const { at } = this.head;
      const off = [x - at[0], y - at[1]].map((one) => Math.round(one / GRID));
      const [right, down] = off.map(Math.sign);
      if (!right && !down) return null;
      const block = this.step(right, down);
      if (!block) continue;
      const aside = Math.abs(off[0]) > Math.abs(off[1]) ? [[right, 0], [0, down]] : [[0, down], [right, 0]]; // along what is in the way, but never away from the goal
      if (!right || !down || aside.every(([a, b]) => (!a && !b) || this.step(a, b))) return block;
    }
    return null;
  }
}
