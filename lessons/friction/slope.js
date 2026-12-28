// A crate on a board that is lifted: along the board its weight pulls it down, friction holds it, and at one angle that is no longer enough.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { BOX, PAIRS, answers, show, sloped } from "./friction.js";

const [FX, FY, LONG] = [90, 590, 690]; // the foot of the board, and its length
const [START, WIDE, HIGH, UNIT] = [390, 150, 92, 9];

export class Slope {
  now = { slope: 10, along: START };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.board = svg("rect", { class: "wood", x: 0, y: 0, width: LONG, height: 20, rx: 4 });
    this.crate = svg("g", {}, svg("g", { class: "see-through" }, svg("rect", { class: "crate-body", x: -WIDE / 2, y: -HIGH, width: WIDE, height: HIGH, rx: 6 }), svg("path", { class: "crate-boards", d: `M${-WIDE / 2} ${-HIGH + 32}h${WIDE}M${-WIDE / 2} ${-HIGH + 62}h${WIDE}` })));
    this.leaning = svg("g", {}, this.board, this.crate);
    this.arc = svg("path", { class: "sector-line" });
    this.angle = text(0, 0, "", { class: "pull-name" });
    this.says = text(400, 70, "", { class: "pull-name" });
    [this.pull, this.friction, this.press] = ["load", "push", "load"].map(force);
    this.node = svg("svg", { class: "slope-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "ground-floor", x: -900, y: FY + 22, width: 2600, height: 18 }), this.arc, this.leaning, [this.press, this.pull, this.friction].map((one) => one.node), this.angle, this.says);
  }

  open() {
    Object.assign(this.now, { slope: this.state.slope, along: START, speed: 0 });
  }

  update(seconds) {
    const { now, state, words } = this;
    now.slope = follow(now.slope, state.slope, seconds * 7);
    const goal = sloped(BOX, state.slope);
    const { friction, slides } = answers(goal.along, goal.press, PAIRS.wood);
    if (slides) {
      now.speed += ((goal.along - friction) / BOX) * 900 * seconds;
      now.along -= now.speed * seconds;
      if (now.along < WIDE / 2 + 110) Object.assign(now, { along: WIDE / 2 + 110, speed: 0, rest: (now.rest ?? 0) + seconds });
      if (now.rest > 1.4) Object.assign(now, { along: START, speed: 0, rest: 0 });
    } else Object.assign(now, { along: follow(now.along, START, seconds * 4), speed: 0, rest: 0 });
    const lean = (now.slope * Math.PI) / 180;
    this.leaning.setAttribute("transform", `translate(${FX} ${FY}) rotate(${-now.slope})`);
    this.crate.setAttribute("transform", `translate(${now.along.toFixed(1)} 0)`);
    const [ux, uy] = [Math.cos(lean), -Math.sin(lean)]; // up along the board
    const at = (along, high) => [FX + ux * along + uy * high, FY + uy * along - ux * high];
    const middle = at(now.along, HIGH / 2);
    const foot = at(now.along - WIDE / 2, HIGH / 2);
    const head = at(now.along + WIDE / 2, 14);
    this.press.set(...middle, -uy * goal.press * UNIT, ux * goal.press * UNIT);
    this.pull.set(...foot, -ux * goal.along * UNIT, -uy * goal.along * UNIT, `${show(goal.along)} N`, [foot[0] - ux * goal.along * UNIT * 0.5 - 14, foot[1] - uy * goal.along * UNIT * 0.5 - 34, "end"]);
    this.friction.set(...head, ux * friction * UNIT, uy * friction * UNIT, slides ? "" : `${show(friction)} N`, [head[0] + ux * friction * UNIT + 14, head[1] + uy * friction * UNIT - 22, "start"]);
    const far = 150;
    this.arc.setAttribute("d", now.slope > 2 ? `M${FX + far} ${FY + 20}A${far} ${far} 0 0 0 ${(FX + far * ux).toFixed(1)} ${(FY + 20 + far * uy).toFixed(1)}` : "");
    put(this.angle, FX + far + 18, FY + 12, `${state.slope}°`, "start");
    put(this.says, 400, 70, slides ? words.slides : words.still);
  }
}
