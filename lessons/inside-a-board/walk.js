// Learn 4: the motor switch from above. Any net can light up, and a yellow ring goes along SIGNAL with a finger: at a via the board turns over, for the way goes on below.

import { board } from "../drawing/board.js";
import { draggable } from "../drawing/drag.js";
import { follow, put, svg } from "../drawing/draw.js";
import { DESIGN, DIVE, SIZE } from "../drawing/motor-switch.js";
import { said } from "./cuts.js";

const [MM, LEFT, TOP] = [19, 20, 40]; // units for a mm, and where the board's corner lies
const [FROM, TO] = [6.6, 17.3]; // mm from the upper edge: the pad of the plug, and that of R1
const ALONE = 1.6; // mm a second, while nobody has taken the ring
const SHOWN = 2.2; // s for each side of GND, which lies on both

export class Walk {
  at = FROM;
  turned = 0;
  held = false;
  way = 1;
  time = 0; // s since this net was chosen

  constructor({ names }, state) {
    Object.assign(this, { names, state });
    this.board = board(DESIGN, { mm: MM, press: (net) => this.press(net) });
    const grip = svg("circle", { class: "pull-grip hit", r: 44, role: "slider", "aria-label": "SIGNAL" });
    this.ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 24 }), svg("circle", { r: 24 }), grip);
    this.side = said("", 400, TOP + SIZE.high * MM + 52);
    this.node = svg("svg", { class: "walk-picture", viewBox: "0 0 800 700", role: "group" }, svg("g", { transform: `translate(${LEFT} ${TOP})` }, this.board.node, this.ring), this.side);
    const go = (mm) => {
      this.held = true;
      this.at = Math.max(FROM, Math.min(TO, mm));
    };
    draggable({ node: this.node, grip, to: (_, y) => go((y - TOP) / MM), by: (_, down) => go(this.at + down * 0.8) });
  }

  press = () => {};

  open() {
    Object.assign(this, { at: FROM, held: false, way: 1, time: 0 });
  }

  update(seconds) {
    const { state, names } = this;
    const walks = state.net === "SIGNAL";
    if (walks && !this.held) {
      this.at += this.way * ALONE * seconds;
      if (this.at > TO || this.at < FROM) this.way = this.at > TO ? -1 : 1;
      this.at = Math.max(FROM, Math.min(TO, this.at));
    }
    this.time = state.net === this.net ? this.time + seconds : 0;
    this.net = state.net;
    const under = walks ? this.at > DIVE.from && this.at < DIVE.to : state.net === "GND" && this.time % (2 * SHOWN) > SHOWN;
    this.turned = follow(this.turned, under ? 1 : 0, seconds * 6);
    this.board.show({ turned: this.turned, net: state.net });
    this.ring.style.display = walks ? "" : "none";
    this.ring.setAttribute("transform", `translate(${DIVE.x * MM} ${(this.at * MM).toFixed(1)})`);
    put(this.side, 400, TOP + SIZE.high * MM + 52, this.turned < 0.5 ? names.top_side : names.under_side);
  }
}
