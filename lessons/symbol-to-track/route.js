// Learn 8: every trace is there but one. The learner draws the last one with a finger, the mouse or the arrow keys, and V+ lies across the way.

import { board } from "../drawing/board.js";
import { outline } from "../drawing/copper.js";
import { draggable } from "../drawing/drag.js";
import { say, svg } from "../drawing/draw.js";
import { GAP } from "../drawing/motor-switch.js";
import { GOAL, Pen, WAY } from "./pen.js";
import { said, see, shown } from "./signs.js";
import { NEARLY } from "./track.js";

const [MM, LEFT, TOP] = [18, 14, 44]; // units for a mm, and where the board's corner lies
const BEAT = 0.07; // s for each step, while the lesson draws
const REPLIES = { edge: "edge", pad: "noVia", part: "partWay" };

export class Route {
  constructor({ names }) {
    this.names = names;
    this.board = board(NEARLY, { mm: MM });
    const grip = svg("circle", { class: "pull-grip hit", r: 42, role: "slider", "aria-label": "SIGNAL" });
    this.ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 21 }), svg("circle", { r: 21 }), grip);
    [this.drawn, this.left, this.near] = [svg("g"), svg("path", { class: "thin-line" }), svg("path", { class: "too-near" })];
    this.tells = said("", 400, 640, "middle", "panel-row");
    this.node = svg("svg", { class: "route-picture", viewBox: "0 0 800 700", role: "group" }, svg("g", { transform: `translate(${LEFT} ${TOP})` }, this.board.node, svg("g", { transform: `scale(${MM})` }, this.near, this.left, this.drawn), this.ring), this.tells);
    draggable({
      node: this.node, grip,
      to: (x, y) => this.hand(() => this.pen.towards([(x - LEFT) / MM, (y - TOP) / MM])),
      by: (right, down) => this.hand(() => this.pen.step(right, down)),
    });
    grip.addEventListener("keydown", (event) => event.key.toLowerCase() === "v" && this.dive());
  }

  open() {
    this.again();
  }
  again() {
    Object.assign(this, { pen: new Pen(), script: null, block: null });
    this.draw();
  }
  /** What a hand does. It takes the pen away from the lesson, and a finished trace stays as it is. */
  hand(does) {
    if (this.pen.done) return;
    this.script = null;
    this.block = does();
    this.draw();
    this.changed();
  }
  dive = () => this.hand(() => this.pen.dive());

  /** Draws it by itself, from the beginning. */
  play() {
    this.again();
    this.script = [...WAY];
    this.wait = 0.5;
  }

  update(seconds) {
    if (!this.script?.length) return;
    this.wait -= seconds;
    while (this.wait <= 0 && this.script.length) {
      const [goal] = this.script;
      const { pen } = this;
      if (goal === "dive") pen.dive();
      else pen.step(0, 1);
      if (goal === "dive" || pen.head.at[1] >= goal) this.script.shift();
      this.wait += goal === "dive" ? 8 * BEAT : BEAT;
    }
    this.draw();
    if (!this.script.length) this.changed();
  }
  changed = () => {};

  draw() {
    const { pen, names, block } = this;
    const [x, y] = pen.head.at;
    this.drawn.replaceChildren(...pen.shapes.map((one) => svg("g", {}, svg("path", { class: one.kind === "via" ? "copper-via lit-net" : `drawn-trace ${one.side}`, d: outline(one) }), one.hole ? svg("circle", { class: "board-hole", cx: one.middle[0], cy: one.middle[1], r: one.hole / 2 }) : [])));
    this.ring.setAttribute("transform", `translate(${x * MM} ${y * MM})`);
    see(this.ring, !pen.done);
    this.left.setAttribute("d", pen.done ? "" : `M${x} ${y}L${GOAL.join(" ")}`);
    const stops = NEARLY.shapes.filter((one) => block && one.net === block && one.kind === "track" && (one.side === pen.head.side || block === "GND"));
    this.near.setAttribute("d", stops.map((one) => outline({ ...one, r: one.r + GAP })).join(""));
    say(this.tells, pen.done ? names.joined : block ? names[REPLIES[block]] ?? names.blocked.replace("{net}", shown(block)) : names[pen.head.side === "top" ? "onTop" : "onBottom"]);
  }
}
