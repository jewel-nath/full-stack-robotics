// A gripper that holds a box of 6 N: each finger presses from its side, and friction at both holds it up.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { GRIPPED, HELD, PADS, holdsUp, show } from "./friction.js";

const [X, Y, HALF, HIGH] = [400, 400, 82, 170]; // the box: its middle, half as wide as it is, and its height

export class Grip {
  now = { squeeze: 12, fallen: 0, speed: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.box = svg("g", { class: "grip-box" }, svg("rect", { class: "crate-body", x: -HALF, y: -HIGH / 2, width: 2 * HALF, height: HIGH, rx: 8 }), svg("path", { class: "crate-boards", d: `M${-HALF} -46h${2 * HALF}M${-HALF} 46h${2 * HALF}` }));
    this.fingers = [-1, 1].map((side) => svg("g", {}, svg("path", { class: "grip-finger", d: `M${side * 6} -250H${side * 60}V96Q${side * 60} 112 ${side * 44} 112H${side * 22}Q${side * 6} 112 ${side * 6} 96Z` }), svg("rect", { class: "grip-pad", x: side < 0 ? -10 : 0, y: -70, width: 10, height: 150, rx: 3 })));
    this.arrows = ["hold", "hold", "hold", "hold", "load"].map(force);
    this.says = text(400, 660, "", { class: "pull-name" });
    this.node = svg("svg", { class: "grip-picture", viewBox: "0 0 800 700", role: "group" }, this.box, this.fingers, svg("rect", { class: "arm-motor", x: X - 176, y: 78, width: 352, height: 76, rx: 14 }), svg("rect", { class: "arm-part", x: X - 46, y: -80, width: 92, height: 166, rx: 10 }), this.arrows.map((one) => one.node), this.says);
  }

  open(key) {
    this.asks = key !== "learn-10";
    Object.assign(this.now, { squeeze: this.state.squeeze, fallen: 0, speed: 0 });
  }

  update(seconds) {
    const { now, state, words, asks } = this;
    const [weight, mu, squeeze] = asks ? [GRIPPED.weight, GRIPPED.mu, 15] : [HELD, PADS[state.pads], state.squeeze];
    now.squeeze = follow(now.squeeze, squeeze, seconds * 8);
    const holds = holdsUp(squeeze, mu) >= weight - 1e-9;
    if (holds) Object.assign(now, { fallen: follow(now.fallen, 0, seconds * 6), speed: 0 });
    else {
      const up = holdsUp(squeeze, mu) * 0.8;
      now.speed += ((weight - up) / weight) * 420 * seconds;
      now.fallen += now.speed * seconds;
      if (now.fallen > 620) Object.assign(now, { fallen: 0, speed: 0 }); // it is put back, and slips again
    }
    this.box.setAttribute("transform", `translate(${X} ${(Y + now.fallen).toFixed(1)})`);
    this.fingers.forEach((one, n) => one.setAttribute("transform", `translate(${X + (n ? HALF : -HALF)} ${Y})`));
    this.node.classList.toggle("soft-pads", asks || state.pads === "soft");
    const unit = asks ? 6 : 10; // for 1 N, the same for all arrows
    const edge = [X - HALF - 62, X + HALF + 62];
    const known = !asks || state.told;
    [0, 1].forEach((n) => {
      const way = n ? -1 : 1;
      const long = now.squeeze * unit;
      this.arrows[n].set(edge[n] - way * (long + 6), Y - 10, known ? way * long : 0, 0, `${show(squeeze)} N`, [edge[n] - way * (long / 2 + 6), Y - 40]);
      const up = holds ? weight / 2 : (holdsUp(squeeze, mu) * 0.8) / 2;
      const high = up * unit;
      const seen = now.fallen < 100 && known;
      this.arrows[2 + n].set(X + (n ? 1 : -1) * (HALF - 26), Y + now.fallen + 40, 0, seen ? -high : 0);
    });
    this.arrows[4].set(X, Y + now.fallen, 0, weight * unit * (known ? 1 : 0), `${weight} N`, [X, Y + now.fallen + HIGH / 2 + 40]);
    put(this.says, 90, 220, asks ? "" : holds ? words.holds : words.slips, "start");
  }
}
