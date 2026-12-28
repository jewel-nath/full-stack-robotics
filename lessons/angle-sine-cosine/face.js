// A robot from above that turns to a ball: from the place of the ball to the angle.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arc } from "./arm.js";
import { bySlope, show, towards } from "./turn.js";

const [X, Y] = [400, 350];
const CM = 10; // units
const FAR = 30; // cm, as far as the ball can lie to each side

const above = () => svg("g", { class: "robot-above" }, [[-34, -38], [14, -38], [-34, 26], [14, 26]].map(([x, y]) => svg("rect", { class: "above-wheel", x, y, width: 26, height: 12, rx: 4 })),
  svg("rect", { class: "robot-body", x: -46, y: -30, width: 92, height: 60, rx: 14 }), svg("path", { class: "robot-band", d: "M-20 -28V28" }), [-13, 13].map((y) => [svg("circle", { class: "robot-eye", cx: 34, cy: y, r: 8 }), svg("circle", { class: "robot-pupil", cx: 37, cy: y, r: 4 })]));

export class Face {
  now = { x: 30, y: 20, angle: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    const lines = Array.from({ length: 2 * (FAR / 10) + 1 }, (_, n) => (n * 10 - FAR) * CM);
    this.robot = above();
    this.legs = svg("path", { class: "legs" });
    this.sight = svg("path", { class: "ray" });
    this.sector = svg("path", { class: "sector" });
    this.ball = svg("circle", { class: "ball", r: 21 });
    [this.ahead, this.left, this.angle] = ["leg-word", "leg-word", "angle-word"].map((name) => text(0, 0, "", { class: name }));
    this.node = svg("svg", { class: "face-picture", viewBox: "0 0 800 700", role: "group" },
      svg("path", { class: "floor-squares", d: lines.map((one) => `M${X + one} ${Y - 300}V${Y + 300}M${X - 300} ${Y + one}H${X + 300}`).join("") }), svg("path", { class: "plumb", d: `M${X} ${Y}H740` }), text(752, Y + 9, "0°", { class: "dial-number" }),
      this.sector, this.legs, this.sight, this.ball, this.robot, this.ahead, this.left, this.angle);
  }

  open() {
    Object.assign(this.now, { x: this.state.ahead, y: this.state.left, angle: this.goal });
  }

  /** Which way the robot turns, by the function that the screen is about. */
  get goal() {
    const { tool, ahead, left } = this.state;
    return (tool === "atan" ? bySlope : towards)(ahead, left);
  }

  update(seconds) {
    const { state, now } = this;
    now.x = follow(now.x, state.ahead, seconds * 6);
    now.y = follow(now.y, state.left, seconds * 6);
    const { goal } = this;
    now.angle = follow(now.angle, goal, seconds * 4);
    const [x, y] = [X + now.x * CM, Y - now.y * CM];
    const r = 82;
    this.robot.setAttribute("transform", `translate(${X} ${Y}) rotate(${-now.angle})`);
    this.ball.setAttribute("cx", x);
    this.ball.setAttribute("cy", y);
    this.sight.setAttribute("d", `M${X} ${Y}L${x} ${y}`);
    this.legs.setAttribute("d", `M${X} ${Y}H${x}V${y}`);
    this.sector.setAttribute("d", Math.abs(now.angle) < 1 ? "" : `${arc([X, Y], r, now.angle)}L${X} ${Y}Z`);
    put(this.ahead, state.ahead ? X + (state.ahead * CM) / 2 + Math.sign(state.ahead) * 36 : 0, Y + (state.left < 0 ? -16 : 38), state.ahead ? show(state.ahead) : "");
    put(this.left, X + state.ahead * CM + (state.ahead < 0 ? -34 : 34), Y - (state.left * CM) / 2 + 10, state.left ? show(state.left) : "", state.ahead < 0 ? "end" : "start");
    put(this.angle, X, Y + (goal < 0 ? -112 : 128), state.ahead || state.left ? `${show(goal)}°` : "");
  }
}
