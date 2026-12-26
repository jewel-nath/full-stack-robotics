// Where the weight of a thing sits: a ruler on a finger, and then the robot's arm on the same finger. On one side of the middle it tips, because the
// longer part is heavier and hangs further out. The arrows are the pull of the two parts.

import { CM, arm } from "../drawing/arm.js";
import { follow, svg, text } from "../drawing/draw.js";
import { arrow, distance } from "../drawing/force.js";
import { finger } from "../drawing/hand.js";
import { ruler } from "../drawing/parts.js";
import { ARM, POSES, RULER, reach } from "./torque.js";

const [X, TIP] = [414, 268]; // of the finger
const MARK = 15; // units for 1 cm of the ruler
const SIDE = 9; // cm: where the finger is when the ruler tips
const HIGHEST = 13; // degrees, for the eye: a real one would fall off
const MIDDLE = reach(POSES.far, 0).middle; // cm from the shoulder to the arm's own
const THICK = 19; // units from the middle of the arm down to where the finger touches it

/** The sign of a centre of mass, as in drawings of machines: a disc in black and white quarters. */
export const centre = () => svg("g", { class: "middle" }, svg("circle", { r: 13 }), svg("path", { d: "M0 0V-13A13 13 0 0 1 13 0ZM0 0V13A13 13 0 0 1 -13 0Z" }));

export class Finger {
  now = { at: SIDE, tilt: 0, arm: 0 };

  constructor({ middle: words }, state) {
    this.state = state;
    this.ruler = svg("g", {}, ruler(RULER, MARK), [0, 15, 30].map((cm) => text(cm * MARK, -28, String(cm), { class: "mark-word" })), (this.rulerMiddle = svg("g", { transform: `translate(${15 * MARK} -9)` }, centre())));
    this.arm = arm(ARM.map(({ long }) => long));
    this.arm.pose(POSES.far);
    this.arm.holds(false);
    this.lying = svg("g", { class: "lying", transform: `translate(${X - MIDDLE * CM} ${TIP - THICK})` }, this.arm.node, svg("g", { transform: `translate(${MIDDLE * CM} 0)` }, centre()));
    this.pulls = [arrow("load"), arrow("load")];
    this.way = distance();
    this.name = text(X, TIP - 82, words);
    this.node = svg("svg", { class: "finger-picture", viewBox: "0 0 800 700", role: "group" }, svg("g", { transform: `translate(${X} ${TIP})` }, finger()), this.pulls.map((one) => one.node), this.ruler, this.lying, this.way.node, this.name);
  }

  open() {
    Object.assign(this.now, { at: SIDE, tilt: HIGHEST, arm: 0 });
  }

  update(seconds) {
    const { state: { on }, now } = this;
    const own = on === "arm"; // the arm of the robot lies there
    const goal = on === "side" ? SIDE : 15;
    now.at = follow(now.at, goal, seconds * 6);
    now.tilt = follow(now.tilt, on === "side" ? HIGHEST : 0, seconds * 4);
    now.arm = follow(now.arm, own ? 1 : 0, seconds * 7);
    const lean = (now.tilt * Math.PI) / 180;
    const level = now.tilt < 1;
    this.ruler.setAttribute("transform", `translate(${X} ${TIP}) rotate(${now.tilt}) translate(${-now.at * MARK} 0)`);
    this.ruler.style.opacity = 1 - now.arm;
    this.lying.style.opacity = now.arm;
    for (const one of [this.rulerMiddle, this.name]) one.classList.toggle("away", !level);
    [-now.at, RULER - now.at].forEach((far, n) => {
      const half = (far / 2) * MARK; // where the middle of this part is
      this.pulls[n].set(X + half * Math.cos(lean), TIP + 4 + half * Math.sin(lean), 0, own ? 0 : (Math.abs(far) / RULER) * 150);
    });
    const long = own ? MIDDLE * CM : now.at * MARK;
    this.way.node.classList.toggle("away", !level);
    this.way.set(X - long, X, TIP + 158, own ? `${MIDDLE.toFixed(1)} cm` : `${Math.round(now.at)} cm`);
  }
}
