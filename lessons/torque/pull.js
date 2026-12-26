// How hard the earth pulls: an apple on a spring balance, on the earth and on the moon. The apple stays the same, the pull does not.

import { follow, plain, put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { table } from "../drawing/notes.js";
import { apple, place, springBalance } from "../drawing/parts.js";
import { GRAVITY, MOON } from "./torque.js";

const [X, TOP] = [196, 22]; // where the balance hangs
const APPLE = 0.1; // kg
const [MOST, LONG] = [2, 176]; // N on its scale, and how many units they take
const PULL = 78; // units of the arrow for 1 N
const GROUND = 650; // y of the ground under the apple
const [EARTH, SMALL] = [2600, 620]; // units: the radius of the earth and of the moon in the picture, so that one sees which is larger

export class Pull {
  now = { newtons: APPLE * GRAVITY };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.balance = springBalance(MOST, LONG);
    this.apple = apple();
    this.arrow = arrow("load");
    [this.newtons, this.mass, this.where] = ["pull-words", "weight-words", "ground-words"].map((name) => text(0, 0, "", { class: name }));
    const ball = (name, r, ...more) => svg("g", { class: name }, svg("circle", { class: "ground", cx: X, cy: GROUND + r, r }), more);
    const craters = [[-120, 40, 26], [60, 52, 18], [150, 78, 30], [300, 128, 22]].map(([x, y, r]) => svg("ellipse", { class: "crater", cx: X + x, cy: GROUND + y, rx: r, ry: r * 0.4 }));
    this.grounds = [ball("earth", EARTH), ball("moon", SMALL, craters)];
    const { head, rows } = words.sizes.newton;
    this.sizes = table({ x: 372, y: 96, wide: 398, columns: [[0, "start"], [398, "end"]], line: 50, most: rows.length, head: [head] });
    this.sizes.show(rows);
    this.node = svg("svg", { class: "pull-picture", viewBox: "0 0 800 700", role: "group" }, this.grounds, svg("rect", { class: "beam", x: X - 92, y: TOP - 14, width: 184, height: 14, rx: 3 }), place(this.balance.node, X, TOP), this.arrow.node, this.apple, this.newtons, this.mass, this.where, this.sizes.node);
  }

  open() {
    this.now.newtons = APPLE * GRAVITY;
  }

  update(seconds) {
    const { state: { moon }, now, words } = this;
    const goal = APPLE * (moon ? MOON : GRAVITY);
    now.newtons = follow(now.newtons, goal, seconds * 4);
    const hook = TOP + this.balance.pull(now.newtons);
    this.apple.setAttribute("transform", `translate(${X} ${hook})`);
    this.arrow.set(X, hook + 112, 0, now.newtons * PULL);
    this.grounds.forEach((one, n) => one.classList.toggle("away", Boolean(n) !== Boolean(moon)));
    put(this.newtons, X + 50, TOP + this.balance.zero + (now.newtons / MOST) * LONG + 11, `${goal < 0.5 ? plain(goal) : Math.round(goal)} N`, "start");
    put(this.mass, X + 62, hook + 78, "100 g", "start");
    put(this.where, X, GROUND + 40, moon ? words.moon : words.earth);
  }
}
