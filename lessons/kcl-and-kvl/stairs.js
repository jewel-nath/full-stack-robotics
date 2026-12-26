// The cells of a robot's battery as stairs, and one of them in backwards: then its step leads down. Above them the robot, which drives as fast as the
// volts let it. In Practice there are six cells. They lie in their holder until somebody has answered.

import { lined, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, SLOW, robot } from "../drawing/robot.js";
import { Walk } from "../drawing/walk.js";
import { CELL, CELLS, lifted, speed } from "./circuit.js";

const MANY = 6; // cells in Practice
const WRONG = 3; // which of them is in backwards there, from 0
const [X, FLOOR, SIZE] = [262, 196, 1.12]; // where the robot stands, and how large
const FAST = 26; // radians a second that its wheels turn on 6 V, before they are slowed down for the eye

export class Stairs {
  turned = null; // the cell that is in backwards
  angle = 0;

  /** `press(n)` hears a cell. */
  constructor(words, press) {
    const walk = (options) => new Walk({ ends: words.ends, ...options });
    this.four = walk({ foot: 560, unit: 74, press });
    this.six = walk({ full: MANY * CELL, foot: 604, unit: 484 / (MANY * CELL) });
    this.robot = robot();
    this.marks = svg("path", { class: "marks", d: Array.from({ length: 13 }, (_, n) => `M${n * 26 - 156} 3v10`).join("") });
    this.drives = svg("g", { transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, svg("path", { class: "floor", d: "M-132 0H132" }), svg("clipPath", { id: "road" }, svg("rect", { x: -132, y: -4, width: 264, height: 30 })), svg("g", { "clip-path": "url(#road)" }, this.marks), this.robot.node);
    this.holder = holder();
    this.node = svg("svg", { class: "stairs", viewBox: "0 0 800 700", role: "group" }, this.four.node, this.drives, this.six.node, this.holder);
  }

  open(key, told) {
    this.many = key === "practice-1" ? MANY : CELLS;
    this.told = told;
    this.turned = this.many === MANY ? WRONG : null;
    const cells = Array.from({ length: this.many }, (_, n) => ({ kind: "cell", volts: n === this.turned ? -CELL : CELL }));
    this.walk.lay([...cells, { kind: "motor", volts: -this.volts }], { rolled: true });
  }

  get walk() {
    return this.many === MANY ? this.six : this.four;
  }
  get volts() {
    return lifted(this.many, Number(this.turned !== null));
  }

  /** Turns one round, and the one that was in backwards back again. */
  turn(n) {
    this.turned = this.turned === n ? null : n;
    for (let one = 0; one < this.many; one++) this.walk.lift(one, one === this.turned ? -CELL : CELL);
    this.walk.lift(this.many, -this.volts);
  }

  update(seconds) {
    const practice = this.many === MANY;
    this.four.node.classList.toggle("away", practice);
    this.drives.classList.toggle("away", practice);
    this.six.node.classList.toggle("away", !practice || !this.told);
    this.holder.classList.toggle("away", !practice || this.told);
    this.angle += speed((this.volts / this.many) * CELLS) * FAST * SLOW * seconds;
    this.robot.turn(this.angle);
    this.marks.setAttribute("transform", `translate(${-((this.angle * ROBOT_WHEEL) % 26).toFixed(1)} 0)`);
    this.walk.speed = 0.5 + 1.1 * speed(this.volts);
    this.walk.update(seconds);
  }
}

/** Six cells in a row in their holder, the way they lie there. One looks the other way. */
function holder() {
  const [wide, left, y] = [108, 76, 330];
  const cell = (_, n) => {
    const way = n === WRONG ? -1 : 1; // where its + looks
    const x = left + (n + 0.5) * wide;
    return svg("g", { class: "holder-cell" }, lined("holder-body", svg("rect", { x: x + way * 48 - 6, y: y - 12, width: 12, height: 24, rx: 3 }), svg("rect", { x: x - 48, y: y - 30, width: 94, height: 60, rx: 10 })), text(x + way * 28, y + 13, "+"), text(x - way * 28, y + 13, "−"));
  };
  return svg("g", { class: "six-cells" }, svg("rect", { class: "holder", x: left - 18, y: y - 54, width: 6 * wide + 36, height: 108, rx: 16 }), Array.from({ length: MANY }, cell));
}
