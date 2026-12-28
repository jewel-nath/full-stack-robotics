// Three smaller pictures: a balance on the earth and on the moon, the squares on the sides of a triangle, and a lamp on two ropes.

import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { place, springBalance } from "../drawing/parts.js";
import { CORNERS, GRAVITY, LAMP, MOON, eachRope, show } from "./force.js";

const radians = (degrees) => (degrees * Math.PI) / 180;

/** A bag of rice on a spring balance with one mark for each newton. The bag stays the same, the pull on it does not. */
export class Balance {
  now = { newtons: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.balance = springBalance(10, 230);
    this.bag = svg("g", { class: "bag" }, svg("path", { class: "bag-string", d: "M0 0V24" }), svg("path", { class: "bag-body", d: "M-14 24H14L22 40Q62 58 60 112Q58 150 40 150H-40Q-58 150 -60 112Q-62 58 -22 40Z" }), svg("path", { class: "bag-tie", d: "M-22 40H22" }), (this.mass = text(0, 112, "", { class: "bag-words" })));
    this.pull = arrow("load");
    [this.newtons, this.where] = [text(0, 0, "", { class: "pull-name main" }), text(250, 682, "", { class: "ground-name" })];
    this.grounds = [svg("rect", { class: "earth-ground", x: -900, y: 640, width: 2600, height: 400 }), svg("g", {}, svg("rect", { class: "moon-ground", x: -900, y: 640, width: 2600, height: 400 }), [[80, 656, 40], [420, 668, 54], [620, 652, 30], [740, 676, 44]].map(([cx, cy, rx]) => svg("ellipse", { class: "crater", cx, cy, rx, ry: rx * 0.24 })))];
    this.node = svg("svg", { class: "balance-picture", viewBox: "0 0 800 700", role: "group" }, this.grounds, svg("rect", { class: "beam", x: 150, y: 8, width: 200, height: 14, rx: 3 }), place(this.balance.node, 250, 22), this.pull.node, this.bag, this.newtons, this.where);
  }

  get goal() {
    return this.state.kg * (this.state.moon ? MOON : GRAVITY);
  }
  open() {
    this.now.newtons = this.goal;
  }
  update(seconds) {
    const { state, now, words } = this;
    now.newtons = follow(now.newtons, this.goal, seconds * 5);
    const hook = 22 + this.balance.pull(now.newtons / 5) - 40;
    const size = 0.62 + state.kg * 0.055;
    this.bag.setAttribute("transform", `translate(250 ${hook}) scale(${size})`);
    put(this.mass, 0, 112, `${state.kg} kg`);
    this.pull.set(420, 180, 0, now.newtons * 7.4);
    put(this.newtons, 452, 180 + now.newtons * 3.7 + 12, `${show(this.goal)} N`, "start");
    this.grounds.forEach((one, n) => (one.style.display = Boolean(n) === state.moon ? "" : "none"));
    put(this.where, 620, 620, state.moon ? words.moon : words.earth);
  }
}

/** The squares on the three sides of a triangle with a right angle, made of small ones that can be counted. */
export class Squares {
  constructor(words, state) {
    Object.assign(this, { words, state });
    this.node = svg("svg", { class: "squares-picture", viewBox: "0 0 800 700", role: "group" });
  }
  open() {
    this.drawn = null;
  }
  update() {
    const { state: { triangle } } = this;
    if (triangle === this.drawn) return;
    this.drawn = triangle;
    const [a, b] = CORNERS[triangle];
    const c = Math.hypot(a, b);
    const cell = 200 / a;
    const [x, y] = [300, 430]; // where the first pull begins
    const [px, py] = [x + a * cell, y]; // the right angle
    const field = (count, kind, move) => svg("g", { transform: move }, svg("rect", { class: `tiles ${kind}`, width: count * cell, height: count * cell }), svg("path", { class: `tile-lines ${kind}`, d: Array.from({ length: count - 1 }, (_, n) => `M${(n + 1) * cell} 0V${count * cell}M0 ${(n + 1) * cell}H${count * cell}`).join("") }));
    const says = (count) => `${count} × ${count} = ${count * count}`;
    const lean = (Math.atan2(b, a) * 180) / Math.PI;
    const sides = [arrow("hold"), arrow("hold"), arrow("sum")];
    sides[0].set(x, y, a * cell, 0);
    sides[1].set(px, py, 0, -b * cell);
    sides[2].set(x, y, a * cell, -b * cell);
    const middle = [x + (a * cell) / 2 - (b * cell) / 2, y - (b * cell) / 2 - (a * cell) / 2]; // of the largest square
    this.node.replaceChildren(field(a, "first", `translate(${x} ${y})`), field(b, "second", `translate(${px} ${py - b * cell})`), field(c, "long", `translate(${x} ${y}) rotate(${-lean}) translate(0 ${-c * cell})`),
      ...sides.map((one) => one.node), text(x + (a * cell) / 2, y + (a * cell) / 2 + 11, says(a), { class: "tile-words" }), text(px + (b * cell) / 2, py - (b * cell) / 2 + 11, says(b), { class: "tile-words" }), text(middle[0], middle[1] + 11, says(c), { class: "tile-words" }));
  }
}

/** A lamp that hangs on two ropes, and beside it the three pulls one after the other: they come back to where they began. */
export class Hang {
  now = { sag: 30 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.ropes = svg("path", { class: "pull-rope" });
    this.lamp = svg("g", { class: "lamp" }, svg("path", { class: "lamp-shade", d: "M-14 8H14L44 52H-44Z" }), svg("path", { class: "lamp-bulb", d: "M-20 52A20 20 0 0 0 20 52Z" }), svg("circle", { class: "crate-hook", r: 8 }));
    this.hooks = [0, 1].map(() => svg("circle", { class: "crate-hook", r: 9 }));
    this.pulls = [arrow("hold"), arrow("hold"), arrow("load")];
    this.chain = [arrow("load"), arrow("hold"), arrow("hold")];
    [this.each, this.weight, this.angle, this.around] = ["pull-name main", "pull-name", "angle-word", "ground-name"].map((name) => text(0, 0, "", { class: name }));
    this.level = svg("path", { class: "plumb" });
    this.node = svg("svg", { class: "hang-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "ceiling", x: 0, y: 70, width: 510, height: 18 }), this.level, this.ropes, this.lamp, this.hooks, this.pulls.map((one) => one.node), this.chain.map((one) => one.node), this.each, this.weight, this.angle, this.around);
  }
  open() {
    this.now.sag = this.state.sag;
  }
  update(seconds) {
    const { state, now, words } = this;
    now.sag = follow(now.sag, state.sag, seconds * 5);
    const [x, top, long, unit] = [250, 96, 226, 7];
    const lean = radians(now.sag);
    const [dx, dy] = [Math.cos(lean), Math.sin(lean)];
    const y = top + long * dy;
    const pull = eachRope(LAMP, now.sag);
    this.ropes.setAttribute("d", `M${x - long * dx} ${top}L${x} ${y}L${x + long * dx} ${top}`);
    this.hooks.forEach((one, n) => one.setAttribute("transform", `translate(${x + (n ? 1 : -1) * long * dx} ${top})`));
    this.lamp.setAttribute("transform", `translate(${x} ${y})`);
    const force = pull * unit;
    this.pulls[0].set(x, y, -force * dx, -force * dy);
    this.pulls[1].set(x, y, force * dx, -force * dy);
    this.pulls[2].set(x, y + 66, 0, LAMP * unit);
    const [bx, by] = [548, 400]; // where the chain begins
    this.chain[0].set(bx, by, 0, LAMP * unit);
    this.chain[1].set(bx, by + LAMP * unit, force * dx, -force * dy);
    this.chain[2].set(bx + force * dx, by + LAMP * unit - force * dy, -force * dx, -force * dy);
    this.level.setAttribute("d", `M${x + 20} ${y}H${x + 190}`);
    put(this.weight, x + 26, y + 66 + LAMP * unit, `${LAMP} N`, "start");
    put(this.each, 548, 330, words.each.replace("{n}", show(eachRope(LAMP, state.sag))), "start");
    put(this.angle, x + 216, y + 12, `${state.sag}°`, "start");
    put(this.around, 548, 556, words.around, "start");
  }
}
