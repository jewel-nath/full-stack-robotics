// How a floor pushes: soft foam gives way until it pushes as hard as the earth pulls, and so does a table, only that nobody sees it.

import { follow, put, svg, text } from "../drawing/draw.js";
import { centre, height } from "../drawing/force.js";
import { force } from "../drawing/cut.js";
import { robot } from "../drawing/robot.js";
import { FOAM, GRAVITY, SHAPE, show, sinks } from "./free.js";

const [X, TOP, SIZE] = [390, 330, 1.45];
const HIGH = 150; // units of the foam
const CM = 17; // units: 1 cm that it gives way
const UNIT = 6; // units for 1 N
const [LEFT, RIGHT] = [120, 660]; // the edges of foam and table

export class Foam {
  now = { sag: 0, held: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.foam = svg("path", { class: "foam-body" });
    this.springs = svg("path", { class: "spring" });
    this.table = svg("g", {}, svg("rect", { class: "wood", x: LEFT - 30, y: TOP, width: RIGHT - LEFT + 60, height: 28, rx: 4 }), [LEFT, RIGHT - 26].map((x) => svg("rect", { class: "wood", x, y: TOP + 28, width: 26, height: 252 })));
    this.ground = svg("path", { class: "floor" });
    this.robot = svg("g", {}, svg("g", { class: "see-through" }, robot().node), svg("g", { transform: `translate(${SHAPE.middle} ${-SHAPE.high}) scale(0.8)` }, centre()));
    [this.weight, this.rear, this.front] = ["load", "push", "push"].map(force);
    this.depth = height();
    this.kg = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "foam-picture", viewBox: "0 0 800 700", role: "group" }, this.ground, this.table, this.foam, this.springs, this.robot, [this.weight, this.rear, this.front, this.depth].map((one) => one.node), this.kg);
  }

  open() {
    Object.assign(this.now, { sag: 0, on: this.state.under });
  }

  update(seconds) {
    const { now, state, words } = this;
    if (now.on !== state.under) Object.assign(now, { on: state.under, sag: 0 }); // it is put down anew
    const weight = state.kg * GRAVITY;
    const soft = state.under === "foam";
    now.sag = follow(now.sag, weight, seconds * (soft ? 2.2 : 6)); // in N that the floor pushes with, for that is what it gives way with
    const down = soft ? (now.sag / FOAM) * CM : 0;
    const y = TOP + down;
    const [back, ahead] = [SHAPE.rear, SHAPE.front].map((one) => X + one * SIZE);
    this.foam.style.display = this.springs.style.display = soft ? "" : "none";
    this.table.style.display = soft ? "none" : "";
    this.ground.setAttribute("d", `M-900 ${soft ? TOP + HIGH : TOP + 280}H1700`);
    const [from, to] = [back - 60, ahead + 60];
    this.foam.setAttribute("d", `M${LEFT} ${TOP}H${from - 40}Q${from - 6} ${TOP} ${from} ${y}H${to}Q${to + 6} ${TOP} ${to + 40} ${TOP}H${RIGHT}V${TOP + HIGH}H${LEFT}Z`);
    this.springs.setAttribute("d", Array.from({ length: 13 }, (_, n) => {
      const x = LEFT + 30 + n * 40;
      const top = (x > from && x < to ? y : TOP) + 10;
      const step = (TOP + HIGH - 10 - top) / 8;
      return `M${x} ${top}${Array.from({ length: 7 }, (_, k) => `L${x + (k % 2 ? -9 : 9)} ${(top + (k + 1) * step).toFixed(1)}`).join("")}L${x} ${TOP + HIGH - 10}`;
    }).join(""));
    this.robot.setAttribute("transform", `translate(${X} ${y}) scale(${SIZE})`);
    const middle = [X + SHAPE.middle * SIZE, y - SHAPE.high * SIZE];
    this.weight.set(...middle, 0, weight * UNIT, `${words.weight} ${show(weight)} N`, [middle[0], 84]);
    const half = (now.sag / 2) * UNIT;
    const name = `${soft ? words.foam : words.table} 2 × ${show(now.sag / 2)} N`;
    this.rear.set(back, y + 8 + half, 0, -half);
    this.front.set(ahead, y + 8 + half, 0, -half, name, [middle[0], soft ? TOP + HIGH + 90 : TOP + 170]);
    put(this.kg, middle[0], 134, `${state.kg} kg`);
    this.depth.set(TOP, y, to + 74, "");
    put(this.depth.node.querySelector("text"), 790, TOP - 26, words.sinks.replace("{n}", soft ? `${show(now.sag / FOAM)} cm` : `${show(sinks(now.sag, "table") * 10, 2)} mm`), "end");
  }
}
