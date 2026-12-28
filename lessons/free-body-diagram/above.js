// From above: two hands push the robot just as hard against each other. In one line nothing happens, beside each other they turn it.

import { force } from "../drawing/cut.js";
import { follow, svg } from "../drawing/draw.js";
import { pushing } from "../drawing/hand.js";
import { fromAbove } from "../drawing/robot.js";
import { HANDS } from "./free.js";

const [X, Y, SIZE] = [400, 350, 3.6];
const CM = 12; // units: the robot is 20 cm long
const HALF = 26 * SIZE; // from its middle to its side
const LONG = 104; // units of an arrow
const MOST = 62; // degrees: then it begins again

export class Above {
  now = { apart: 0, turned: 0, speed: 0, rests: 0 };

  constructor(words, state) {
    Object.assign(this, { state });
    this.robot = svg("g", {}, svg("g", { transform: `scale(${SIZE}) translate(0 -33)` }, fromAbove()));
    this.hands = [pushing(), pushing()];
    this.pushes = [force("own"), force("own")];
    this.lines = svg("path", { class: "plumb" });
    this.gap = svg("path", { class: "gap-line" });
    this.node = svg("svg", { class: "above-picture", viewBox: "0 0 800 700", role: "group" }, this.lines, this.robot, this.hands, this.pushes.map((one) => one.node), this.gap);
  }

  open() {
    Object.assign(this.now, { apart: this.state.apart, turned: 0, speed: 0, rests: 0 });
  }

  update(seconds) {
    const { now, state } = this;
    if (Math.abs(now.apart - state.apart) > 0.5) Object.assign(now, { turned: now.turned * 0.7, speed: 0 });
    now.apart = follow(now.apart, state.apart, seconds * 8);
    if (now.turned >= MOST) {
      now.rests += seconds;
      if (now.rests > 1.2) Object.assign(now, { turned: 0, speed: 0, rests: 0 });
    } else if (state.apart) {
      now.speed += state.apart * 3.2 * seconds;
      now.turned = Math.min(MOST, now.turned + now.speed * seconds);
    } else now.turned = follow(now.turned, 0, seconds * 6);
    const half = (now.apart / 2) * CM;
    const lean = (now.turned * Math.PI) / 180;
    this.robot.setAttribute("transform", `translate(${X} ${Y}) rotate(${now.turned.toFixed(2)})`);
    [-1, 1].forEach((side, n) => {
      const [ownX, ownY] = [side * HALF, side * half]; // the place on the robot where it is touched
      const [x, y] = [X + ownX * Math.cos(lean) - ownY * Math.sin(lean), Y + ownX * Math.sin(lean) + ownY * Math.cos(lean)];
      this.hands[n].setAttribute("transform", `translate(${(x + side * 12).toFixed(1)} ${y.toFixed(1)}) rotate(${-side * 90 + now.turned})`);
      const [dx, dy] = [-side * LONG * Math.cos(lean), -side * LONG * Math.sin(lean)];
      this.pushes[n].set(x + side * 6 - dx, y - dy, dx, dy, `${HANDS} N`, [X + side * 226, y + (side < 0 ? -50 : 74)]);
    });
    const still = now.turned < 4 && now.apart > 2;
    this.lines.setAttribute("d", still ? `M120 ${Y - half}H680M120 ${Y + half}H680` : "");
    this.gap.setAttribute("d", still ? `M${X - 9} ${Y - half}h18M${X - 9} ${Y + half}h18M${X} ${Y - half}V${Y + half}` : "");
  }
}
