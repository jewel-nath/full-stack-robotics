// A robot that turns on the spot towards a charger: the long way round, as the plain difference of two angles says, and the short one.

import { put, svg, text } from "../drawing/draw.js";
import { turning } from "../drawing/force.js";
import { standing } from "../drawing/frame.js";
import { ASKED, LONG, shorter } from "./places.js";

const [X, Y, R] = [400, 350, 236];
const DIAL = [0, 45, 90, 135, 180, 225, 270, 315];
const at = (angle, r) => [X + r * Math.cos((angle * Math.PI) / 180), Y - r * Math.sin((angle * Math.PI) / 180)];
const line = (angle, from, to) => `M${at(angle, from).map((one) => one.toFixed(1)).join(" ")}L${at(angle, to).map((one) => one.toFixed(1)).join(" ")}`;

export class Round {
  now = { time: 0 };

  constructor(words, state) {
    this.state = state;
    this.marks = svg("g");
    this.post = svg("g", {}, svg("rect", { class: "charger", x: -27, y: -27, width: 54, height: 54, rx: 9 }), svg("path", { class: "lightning", d: "M5 -20L-13 4H-2L-6 20L13 -5H2Z" }));
    this.looks = svg("path", { class: "sight" });
    this.robot = standing(1.7);
    this.arc = turning("axis body", 158);
    this.word = text(0, 0, "", { class: "round-word" });
    this.node = svg("svg", { class: "round-picture", viewBox: "0 0 800 700", role: "group" }, svg("circle", { class: "dial-round", cx: X, cy: Y, r: R }), svg("path", { class: "dial-marks", d: DIAL.map((one) => line(one, R, R + 12)).join("") }), this.marks, this.looks, this.post, svg("g", { transform: `translate(${X} ${Y})` }, this.arc.node), this.robot.node, this.word);
  }

  open(key) {
    this.asks = key !== "learn-9";
    this.turn = this.asks ? ASKED : LONG;
    this.now.time = 0;
    const { from, to } = this.turn;
    const [px, py] = at(to, R - 4);
    this.post.setAttribute("transform", `translate(${px} ${py})`);
    const names = this.asks ? [[0, "0°"], [90, "90°"], [180, "180°"], [270, "270°"]] : [[0, "0°"], [90, "90°"], [180, "±180°"], [-90, "−90°"]];
    this.marks.replaceChildren(...names.map(([angle, words]) => {
      const [x, y] = at(angle, R + (angle % 180 ? 38 : 58));
      return text(x, y + 9, words, { class: "dial-number" });
    }), ...[[from, `${from}°`], [to, `${to}°`.replace("-", "−")]].map(([angle, words]) => {
      const [x, y] = at(angle, R + 62);
      return text(x, y + (Math.sin((angle * Math.PI) / 180) > 0 ? -14 : 32), words, { class: "dial-number main" });
    }));
  }

  update(seconds) {
    const { now, state, asks, turn: { from, to } } = this;
    const shown = !asks || state.told;
    const way = asks || state.way === "short" ? shorter(to - from) : to - from;
    if (now.way !== way || now.shown !== shown) Object.assign(now, { way, shown, time: 0 });
    now.time += seconds;
    const long = Math.max(1, Math.abs(way) / 90); // s
    if (now.time > long + 1.9) now.time = 0;
    const gone = shown ? way * Math.min(1, Math.max(0, now.time - 0.5) / long) : 0;
    const looks = from + gone;
    this.robot.set([X, Y], looks);
    this.looks.setAttribute("d", line(looks, 40, R - 8));
    this.arc.set(from, from + gone);
    const [x, y] = [X, Y + 124];
    put(this.word, x, y, shown ? `${way > 0 ? "+" : "−"}${Math.abs(way)}°` : "?");
  }
}
