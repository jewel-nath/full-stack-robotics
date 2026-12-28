// Two balls of 1 kg and 5 kg fall side by side, four times slower than really. They leave a trace every tenth of a second.

import { force } from "../drawing/cut.js";
import { put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { DROP, G, falls } from "./motion.js";

const [TOP, FLOOR, R] = [120, 640, 44]; // y of the middle of a ball at first, and of the floor
const PLACES = [150, 390];
const SLOW = 0.25;
const LONG = falls(DROP.high);
const UNIT = 3; // units for 1 N

export class Fall {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const far = FLOOR - R - TOP;
    this.at = (time) => TOP + far * Math.min(1, (time / LONG) ** 2);
    this.traces = PLACES.map((x) => Array.from({ length: 5 }, (_, n) => svg("circle", { class: "ball-trace", cx: x, cy: this.at(n * 0.1), r: R })));
    this.balls = DROP.masses.map((mass) => svg("g", {}, svg("circle", { class: "ball", r: R }), text(0, 10, `${mass} kg`, { class: "ball-word" })));
    this.arrows = DROP.masses.map(() => force("load"));
    this.links = svg("path", { class: "level-with" });
    this.clock = clock({ x: 720, y: 90 });
    this.says = text(0, 0, "", { class: "speed-words" });
    this.node = svg("svg", { class: "fall-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 26 }), this.links, this.traces, this.arrows.map((one) => one.node), this.balls, this.clock.node, this.says);
  }

  open() {
    this.now.time = -0.4;
  }

  update(seconds) {
    const { now, state } = this;
    now.time = state.tried ? now.time + seconds : -0.4;
    if (now.time > LONG / SLOW + 1.8) now.time = -0.4;
    const time = Math.min(LONG, Math.max(0, now.time) * SLOW);
    const y = this.at(time);
    const down = time === LONG;
    PLACES.forEach((x, n) => {
      this.balls[n].setAttribute("transform", `translate(${x} ${y})`);
      const pull = DROP.masses[n] * G;
      if (down) this.arrows[n].none();
      else this.arrows[n].set(x + R + 26, y - 20, 0, pull * UNIT, `${pull.toFixed(1).replace(".0", "")} N`, [x + R + 48, y + 10, "start"]);
      this.traces[n].forEach((one, step) => (one.style.opacity = time > step * 0.1 + 0.02 ? 1 : 0));
    });
    this.links.setAttribute("d", [0, 1, 2, 3, 4].filter((step) => time > step * 0.1 + 0.02).map((step) => `M${PLACES[0] + R} ${this.at(step * 0.1)}H${PLACES[1] - R}`).join(""));
    this.clock.show(time);
    put(this.says, 270, 60, down ? this.words.lands : "");
  }
}
