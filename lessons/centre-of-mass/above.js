// The robot from above, its nose up: a band runs round its wheels, and the string from its centre of mass ends on a dot. The nearest edge of the band is where it falls first.

import { follow, put, svg, text } from "../drawing/draw.js";
import { centre } from "../drawing/force.js";
import { WHEELS, nearest, show } from "./mass.js";

const [X, Y, S] = [400, 360, 21]; // the middle of the robot, and units for 1 cm
const spot = ([ahead, right]) => [X + right * S, Y - ahead * S];

export class Above {
  now = { shift: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.band = svg("path", { class: "wheel-band" });
    this.wheels = [0, 1, 2, 3].map(() => svg("rect", { class: "above-wheel", x: -16, y: -40, width: 32, height: 80, rx: 10 }));
    this.body = svg("g", { class: "above-body" }, svg("rect", { class: "robot-body", x: X - 150, y: Y - 190, width: 300, height: 380, rx: 46 }), [-60, 60].map((x) => [svg("circle", { class: "robot-eye", cx: X + x, cy: Y - 146, r: 24 }), svg("circle", { class: "robot-pupil", cx: X + x, cy: Y - 154, r: 10 })]));
    this.line = svg("path", { class: "nearest-line" });
    this.mark = svg("g", {}, centre());
    this.says = text(0, 0, "", { class: "pull-name" });
    this.front = text(X, 60, words.names.front, { class: "around-name" });
    this.node = svg("svg", { class: "above-picture", viewBox: "0 0 800 700", role: "group" }, this.body, this.band, this.wheels, this.line, this.mark, this.says, this.front);
  }

  open(key) {
    this.asks = key !== "learn-8";
    this.now.shift = this.asks ? 0 : this.state.shift;
  }

  update(seconds) {
    const { now, state, asks } = this;
    now.shift = follow(now.shift, asks ? 0 : state.shift, seconds * 7);
    const wheels = WHEELS[asks ? "three" : state.wheels];
    this.wheels.forEach((one, n) => {
      one.style.display = wheels[n] ? "" : "none";
      if (wheels[n]) one.setAttribute("transform", `translate(${spot(wheels[n]).join(" ")})`);
    });
    this.band.setAttribute("d", `M${wheels.map((one) => spot(one).join(" ")).join("L")}Z`);
    const from = spot([now.shift, 0]);
    this.mark.setAttribute("transform", `translate(${from.join(" ")}) scale(1.7)`);
    const { at } = nearest([now.shift, 0], wheels);
    const { far } = nearest([asks ? 0 : state.shift, 0], wheels);
    const to = spot(at);
    const known = !asks || state.tried;
    this.line.setAttribute("d", known ? `M${from.join(" ")}L${to.map((one) => one.toFixed(1)).join(" ")}` : "");
    put(this.says, to[0] + (to[0] < X - 20 ? -26 : 26), to[1] + 10, known ? `${show(far)} cm` : "", to[0] < X - 20 ? "end" : "start");
  }
}
