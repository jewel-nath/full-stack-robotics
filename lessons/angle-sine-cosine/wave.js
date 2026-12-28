// An arm that goes round and round, and a pencil that draws how high its end is: a wave. A second arm, a quarter turn ahead, draws the cosine.

import { svg, text } from "../drawing/draw.js";
import { pencil } from "../drawing/sheet.js";
import { link, spot } from "./arm.js";
import { along, high } from "./turn.js";

const MIDDLE = [166, 350]; // of the arm
const R = 118; // units, its length: the sheet is twice as high
const [LEFT, RIGHT] = [336, 768]; // of the sheet
const ROUND = 7; // s for one turn
const REST = 1.6; // s at the end of a sheet
const x = (angle) => LEFT + (angle / 360) * (RIGHT - LEFT);
const y = (value) => MIDDLE[1] - value * R;
const curve = (what, to) => (to <= 0 ? "" : `M${Array.from({ length: Math.ceil(to / 6) + 1 }, (_, n) => Math.min(to, n * 6)).map((angle) => `${x(angle).toFixed(1)} ${y(what(1, angle)).toFixed(1)}`).join("L")}`);

export class Wave {
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.sine = svg("path", { class: "drawn" });
    this.cosine = svg("path", { class: "drawn ahead-line" });
    this.same = svg("path", { class: "level-with" });
    [this.arm, this.ahead] = [link("", false), link("pale-link", false)];
    this.pencil = pencil(0.8);
    this.names = [text(x(98), y(1) - 20, "sin", { class: "wave-name" }), text(x(12), y(1) - 20, "cos", { class: "wave-name with-cos" })];
    this.node = svg("svg", { class: "wave-picture", viewBox: "0 0 800 700", role: "group" },
      svg("rect", { class: "sheet-paper", x: LEFT, y: y(1) - 12, width: RIGHT - LEFT, height: 2 * R + 24 }),
      svg("path", { class: "sheet-squares", d: [90, 180, 270].map((angle) => `M${x(angle)} ${y(1) - 12}V${y(-1) + 12}`).join("") + [1, -1].map((one) => `M${LEFT} ${y(one)}H${RIGHT}`).join("") }),
      svg("path", { class: "wave-zero", d: `M${LEFT} ${y(0)}H${RIGHT}` }),
      [1, 0, -1].map((one) => text(LEFT - 12, y(one) + 9, String(one).replace("-", "−"), { class: "chart-word", "text-anchor": "end" })),
      [0, 90, 180, 270, 360].map((angle) => text(x(angle) - (angle === 360 ? 14 : 0), y(-1) + 50, `${angle}°`, { class: "chart-word" })),
      text((LEFT + RIGHT) / 2, y(-1) + 98, words.angle, { class: "sheet-name" }),
      svg("circle", { class: "round-way", cx: MIDDLE[0], cy: MIDDLE[1], r: R }), this.same, this.cosine, this.sine, this.ahead.node, this.arm.node, svg("circle", { class: "joint", cx: MIDDLE[0], cy: MIDDLE[1], r: 20 }), svg("circle", { class: "hub", cx: MIDDLE[0], cy: MIDDLE[1], r: 6 }), this.names, this.pencil.node);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    this.time = (this.time + seconds) % (ROUND + REST);
    const angle = Math.min(360, (this.time / ROUND) * 360);
    const { cosine } = this.state;
    this.node.classList.toggle("with-cosine", cosine);
    this.arm.set(MIDDLE, R, angle);
    this.ahead.set(MIDDLE, R, angle + 90);
    this.sine.setAttribute("d", curve(high, angle));
    this.cosine.setAttribute("d", cosine ? curve(along, angle) : "");
    this.names.forEach((one, n) => (one.style.opacity = angle > (n ? 70 : 150) ? 1 : 0)); // when the pencil has gone by
    const [tipX, tipY] = spot(MIDDLE, R, angle);
    this.same.setAttribute("d", `M${tipX} ${tipY}H${x(angle)}`);
    this.pencil.to(x(angle), tipY);
  }
}
