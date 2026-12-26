// How far does the pen in the robot's hand reach? 0.3 m and 50 mm added as they stand make 50.3: the picture zooms out until that has room.
// Brought to one unit first, they are 350 mm.

import { CM, SHOULDER, arm } from "../drawing/arm.js";
import { say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { read } from "../drawing/thousands.js";
import { PARTS } from "./sticks.js";
import { ARM, PEN, PITCH, UNTHINKING } from "./units.js";

const [NEAR, FAR] = [{ x: 124, metre: 1500 }, { x: 70, metre: 13 }]; // x of the shoulder, and units for 1 m
const GROUND = 408;
const TAKES = 1.8; // s for the way out or back
const inMetres = (value) => value / 1e6;
const between = (a, b, part) => a + (b - a) * part;

export class Reach {
  out = 0; // 0 near, 1 far

  constructor(words, state) {
    this.words = words;
    this.state = state;
    const robot = arm(PARTS);
    robot.pose([0, 0, 0]);
    robot.holds(false);
    const tip = 100 * inMetres(ARM) * CM;
    this.arm = svg("g", {}, svg("path", { class: "pen", d: `M${tip - 40} -7H${tip + 34}V7H${tip - 40}Z` }), svg("path", { class: "pen-tip", d: `M${tip + 34} -7L${tip + 100 * inMetres(PEN) * CM} 0L${tip + 34} 7Z` }), robot.node);
    this.ways = [distance(), distance(), distance()];
    this.pitches = [0, 1, 2].map((n) => {
      const long = n < 2 ? PITCH : UNTHINKING - 2 * PITCH;
      const stumps = (x) => [-5, 0, 5].map((aside) => `M${x + aside} 0v-26`).join("");
      return { from: n * PITCH, long, stumps, ground: svg("rect", { class: "pitch", height: 16 }), ends: svg("path", { class: "stumps" }) };
    });
    this.flag = svg("g", {}, svg("path", { class: "flag-pole", d: "M0 0V-150" }), svg("path", { class: "flag", d: "M0 -150H-150V-94H0Z" }), text(-75, -111, `${UNTHINKING} m`, { class: "flag-words" }));
    [this.here, this.pitch] = [text(FAR.x - 40, GROUND - 74, words.here, { "text-anchor": "start" }), text(FAR.x, GROUND + 60, words.pitch, { "text-anchor": "start" })];
    this.hint = svg("path", { class: "hint-line", d: `M${FAR.x} ${GROUND - 62}V${GROUND - 14}` });
    this.sum = text(400, 640, "", { class: "readout" });
    this.nearby = svg("g", {}, this.ways.map((one) => one.node), this.sum);
    this.faraway = svg("g", {}, this.pitches.map(({ ground, ends }) => [ground, ends]), this.flag, this.here, this.hint, this.pitch);
    this.node = svg("svg", { class: "reach-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "table-top", x: -900, y: GROUND, width: 2600, height: 14 }), this.faraway, this.arm, this.nearby);
  }

  open() {
    this.out = 0;
  }

  update(seconds) {
    const { added } = this.state;
    const goal = added === "plain" ? 1 : 0;
    this.out += Math.sign(goal - this.out) * Math.min(Math.abs(goal - this.out), seconds / TAKES);
    const part = this.out * this.out * (3 - 2 * this.out);
    const metre = NEAR.metre * (FAR.metre / NEAR.metre) ** part; // each moment zooms out by the same factor
    const x = between(NEAR.x, FAR.x, part);
    const size = metre / (100 * CM);
    this.arm.setAttribute("transform", `translate(${x.toFixed(2)} ${(GROUND - SHOULDER * size).toFixed(2)}) scale(${size.toFixed(5)})`);

    this.nearby.style.opacity = Math.max(0, 1 - part * 6);
    const [elbow, end] = [x + inMetres(ARM) * metre, x + inMetres(ARM + PEN) * metre];
    this.ways[0].set(x, elbow, GROUND + 66, "0.3 m");
    this.ways[1].set(elbow, end, GROUND + 66, "50 mm");
    this.ways[2].set(x, end, GROUND + 138, added === "same" ? "300 mm + 50 mm" : "?");
    say(this.sum, added === "same" ? `${read(ARM + PEN, "m")} mm = ${read(ARM + PEN, "")} m` : "");

    this.faraway.style.opacity = Math.max(0, (part - 0.8) * 5);
    for (const { from, long, stumps, ground, ends } of this.pitches) {
      const [a, b] = [x + from * metre, x + (from + long) * metre];
      for (const [name, one] of Object.entries({ x: a, y: GROUND - 1, width: b - a })) ground.setAttribute(name, one.toFixed(1));
      ends.setAttribute("d", stumps(a) + (long < PITCH ? "" : stumps(b)));
      ends.setAttribute("transform", `translate(0 ${GROUND})`);
    }
    this.flag.setAttribute("transform", `translate(${(x + UNTHINKING * metre).toFixed(1)} ${GROUND})`);
  }
}
