// Where friction is not wanted: a wheel on a steel axle that somebody flicks, dry and oiled.

import { put, svg, text } from "../drawing/draw.js";
import { wheel } from "../drawing/robot.js";
import { PAIRS, show } from "./friction.js";

const [X, Y, R] = [400, 330, 190];
const EVERY = 7; // s between two flicks
const FAST = 9; // radians a second at the beginning

export class Axle {
  now = { time: 0, turned: 0, speed: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.wheel = wheel(R);
    this.oil = svg("circle", { class: "oil-film", r: R * 0.23 });
    this.says = text(X, 612, "", { class: "pull-name" });
    this.node = svg("svg", { class: "axle-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "arm-motor", x: X - 30, y: Y, width: 60, height: 236, rx: 6 }), svg("rect", { class: "wood", x: 180, y: 556, width: 440, height: 20 }), svg("g", { transform: `translate(${X} ${Y})` }, this.wheel.node, this.oil, svg("circle", { class: "axle-pin", r: R * 0.17 }), svg("circle", { class: "robot-pupil", r: 5 })), this.says);
  }

  open() {
    Object.assign(this.now, { time: 0, speed: FAST, oil: this.state.oil });
  }

  update(seconds) {
    const { now, state, words } = this;
    if (state.oil !== now.oil) this.open();
    now.time += seconds;
    if (now.time > EVERY) Object.assign(now, { time: 0, speed: FAST });
    const { slides } = PAIRS[state.oil ? "oil" : "dry"];
    now.speed = Math.max(0, now.speed - slides * 17 * seconds);
    now.turned += now.speed * seconds;
    this.wheel.turn(now.turned);
    this.oil.style.opacity = state.oil ? 1 : 0;
    put(this.says, X, 630, `${state.oil ? words.oiled : words.dried}: µ ${show(slides, 2)}`);
  }
}
