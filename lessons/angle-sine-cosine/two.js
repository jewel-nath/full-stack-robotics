// An arm of two parts: the shadows of the second one begin where those of the first one end.

import { follow, svg, text } from "../drawing/draw.js";
import { plate } from "../drawing/sheet.js";
import { link, scale, spot } from "./arm.js";
import { PARTS, along, high, show } from "./turn.js";

const SCENE = { at: [150, 520], cm: 9, floor: 590, wall: 604 };
const [X, Y] = SCENE.at;

export class Two {
  now = { first: 60, second: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.links = [link("", false), link()];
    this.rays = svg("path", { class: "ray" });
    [this.one, this.other] = [svg("path", { class: "shadow-bar" }), svg("path", { class: "shadow-bar second" })];
    [this.onFloor, this.onWall] = [plate(), plate()];
    this.joints = [0, 1].map((n) => svg("g", {}, svg("circle", { class: "joint", r: n ? 17 : 22 }), svg("circle", { class: "hub", r: 6 })));
    this.node = svg("svg", { class: "two-picture", viewBox: "0 0 800 700", role: "group" }, scale(SCENE, false, 0, 40, 10), scale(SCENE, true, 0, 40, 10), text(SCENE.wall + 27, Y + 46, "cm", { class: "ruler-unit" }),
      svg("path", { class: "plumb", d: `M${X + 30} ${Y}H${SCENE.wall}` }), this.rays, this.one, this.other, svg("rect", { class: "arm-motor", x: X - 44, y: Y - 36, width: 74, height: 72, rx: 9 }), this.links.map((one) => one.node), this.joints, this.onFloor.node, this.onWall.node);
  }

  open() {
    Object.assign(this.now, { first: this.state.first, second: this.state.second });
  }

  update(seconds) {
    const { state, now } = this;
    for (const name of ["first", "second"]) now[name] = follow(now[name], state[name], seconds * 6);
    const { floor, wall, cm } = SCENE;
    const elbow = spot([X, Y], PARTS[0] * cm, now.first);
    const hand = spot(elbow, PARTS[1] * cm, now.second);
    this.links[0].set([X, Y], PARTS[0] * cm, now.first);
    this.links[1].set(elbow, PARTS[1] * cm, now.second);
    [[X, Y], elbow].forEach((one, n) => this.joints[n].setAttribute("transform", `translate(${one.join(" ")})`));
    this.rays.setAttribute("d", [elbow, hand].map(([x, y]) => `M${x} ${y}V${floor}M${x} ${y}H${wall}`).join(""));
    this.one.setAttribute("d", `M${X} ${floor - 8}H${elbow[0]}M${wall - 8} ${Y}V${elbow[1]}`);
    this.other.setAttribute("d", `M${elbow[0]} ${floor - 8}H${hand[0]}M${wall - 8} ${elbow[1]}V${hand[1]}`);
    this.onFloor.to(Math.max(X + 40, hand[0]), floor + 70, show(along(PARTS[0], state.first) + along(PARTS[1], state.second)));
    this.onWall.to(wall + 118, Math.max(24, hand[1]), show(high(PARTS[0], state.first) + high(PARTS[1], state.second)));
  }
}
