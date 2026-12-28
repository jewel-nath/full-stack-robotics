// One robot that is tilted over its front wheels by hand: where the string from its centre of mass ends, what its weight does then, and what happens when one lets go.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, turning } from "../drawing/force.js";
import { force } from "../drawing/cut.js";
import { pushing } from "../drawing/hand.js";
import { HALF, MIDDLE, WEIGHT, behind, centreOf, show, tips } from "./mass.js";
import { CM, LYING, plumb, tower } from "./tower.js";

const [X, FLOOR, SIZE] = [290, 540, 0.95]; // where the robot's middle stands
const EDGE = tips(HALF, centreOf(0, MIDDLE).high);

export class Lean {
  now = { tilt: 0, speed: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.tower = tower();
    this.string = plumb();
    this.hand = pushing();
    this.hinge = svg("circle", { class: "hinge", r: 13 });
    this.gap = distance();
    this.weight = force("load");
    this.round = turning("load", 120);
    this.says = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "lean-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 22 }), svg("g", { transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, this.tower.node, this.hand), this.string.node, this.hinge, this.weight.node, this.round.node, this.gap.node, this.says);
  }

  open(key) {
    this.why = key === "learn-4";
    Object.assign(this.now, { tilt: this.state.tilt, speed: 0 });
    this.hinge.setAttribute("transform", `translate(${X + HALF * CM * SIZE} ${FLOOR})`);
    this.hinge.style.display = this.round.node.style.display = this.why ? "" : "none";
    this.string.node.style.display = this.why ? "none" : "";
    this.tower.node.classList.toggle("faint-tower", this.why); // so that the arrows are seen
    this.weight.none();
  }

  update(seconds) {
    const { now, state, words, why } = this;
    if (state.let) {
      const [x, high] = [HALF, centreOf(0, MIDDLE).high];
      now.speed += -behind(now.tilt, x, high) * 26 * seconds;
      now.tilt += now.speed * seconds;
      if (now.tilt <= 0) Object.assign(now, { tilt: 0, speed: Math.abs(now.speed) < 25 ? 0 : -now.speed * 0.25 }); // back on its wheels, with a small hop
      if (now.tilt >= LYING) Object.assign(now, { tilt: LYING, speed: 0 });
    } else {
      now.speed = 0;
      now.tilt = follow(now.tilt, state.tilt, seconds * 7);
    }
    const one = this.tower;
    one.lean(now.tilt);
    const { x, high } = one.own;
    const [cx, cy] = one.at(x, high, now.tilt).map((value) => value * SIZE);
    const [px, py] = [X + cx, FLOOR + cy];
    const wheel = X + HALF * CM * SIZE;
    const [hx, hy] = one.at(-7.8, 30, now.tilt);
    this.hand.setAttribute("transform", `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${90 + now.tilt})`);
    this.hand.style.opacity = state.let ? 0 : 1;
    if (!why) {
      this.string.set(px, py, FLOOR - 2);
      const back = state.tilt < EDGE;
      put(this.says, 400, 64, state.let ? (back ? words.back : words.over) : "");
      this.gap.set(0, 0, 0, "");
      return;
    }
    const far = behind(now.tilt, HALF - x, high);
    const goal = behind(state.tilt, HALF - x, high);
    const says = Math.abs(goal) < 0.35 ? "0 cm" : `${show(Math.abs(goal))} cm`;
    this.weight.set(px, py, 0, WEIGHT * 5, `${WEIGHT} N`, [px - 24, py + 66, "end"]);
    this.round.node.setAttribute("transform", `translate(${px} ${py})`);
    this.round.set(90, 90 + Math.max(-150, Math.min(150, far * 15)));
    this.gap.set(px, wheel, FLOOR + 62, "");
    put(this.says, (px + wheel) / 2, FLOOR + 112, says);
  }
}
