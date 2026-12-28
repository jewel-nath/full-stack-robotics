// How far the centre of mass is from the wheels and how high it is, and the angle that comes of it: from one wheel, from both, and with numbers to work out.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { HALF, LEANS, centreOf, show, tips } from "./mass.js";
import { CM, tower } from "./tower.js";

const ARC = 150; // units: the radius of an angle at a wheel
const upFor = (high) => 2 * high - 8; // cm: where the battery has to sit for a centre of mass so high

/** The angle at a wheel between the upright and the line to the centre of mass. */
function corner() {
  const [sector, upright, line] = [svg("path", { class: "tilt-sector" }), svg("path", { class: "plumb" }), svg("path", { class: "to-centre" })];
  return {
    node: svg("g", {}, sector, upright, line),
    set([wx, wy], [cx, cy], arc) {
      const long = Math.hypot(cx - wx, cy - wy) || 1;
      const end = [wx + ((cx - wx) / long) * arc, wy + ((cy - wy) / long) * arc];
      sector.setAttribute("d", `M${wx} ${wy}V${wy - arc}A${arc} ${arc} 0 0 ${cx < wx ? 0 : 1} ${end.map((one) => one.toFixed(1)).join(" ")}Z`);
      upright.setAttribute("d", `M${wx} ${wy}V${Math.min(cy, wy - arc) - 46}`);
      line.setAttribute("d", `M${wx} ${wy}L${cx.toFixed(1)} ${cy.toFixed(1)}`);
    },
  };
}

export class Angles {
  now = {};

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.towers = [tower(), tower()];
    this.places = this.towers.map((one) => svg("g", { class: "faint-tower" }, one.node));
    this.corners = [corner(), corner()];
    this.far = distance();
    this.high = height();
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.floor = svg("rect", { class: "wood", x: -900, width: 2600, height: 22 });
    this.marks = this.towers.map(() => svg("g", {}, svg("circle", { class: "hinge", r: 11 })));
    this.node = svg("svg", { class: "angles-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.places, this.corners.map((one) => one.node), this.marks, this.far.node, this.high.node, this.says);
  }

  open(key) {
    this.key = key;
    this.both = key === "learn-7";
    this.asks = key === "practice-2";
    this.size = this.both ? 1.12 : this.asks ? 1.15 : 0.8;
    this.y = this.both ? 610 : 560;
    this.xs = this.both ? [400] : this.asks ? [440] : [262, 560];
    this.floor.setAttribute("y", this.y);
    const { far, high, along, up } = this.state;
    Object.assign(this.now, this.asks ? LEANS : { far, high }, { along, up });
    this.places.forEach((node, n) => (node.style.display = n < this.xs.length ? "" : "none"));
    for (const one of [...this.says]) put(one, 0, 0, "");
    this.far.set(0, 0, 0, "");
    this.high.set(0, 0, 0, "");
  }

  /** Puts the first robot there, and gives back where its centre of mass and one of its wheels are in the picture. */
  spots(n, tilt = 0) {
    const { size, y, xs, towers } = this;
    const { x, high, half } = towers[n].own;
    this.places[n].setAttribute("transform", `translate(${xs[n]} ${y}) scale(${size})`);
    towers[n].lean(tilt);
    const [cx, cy] = towers[n].at(x, high, tilt);
    return { centre: [xs[n] + cx * size, y + cy * size], front: [xs[n] + half * CM * size, y], rear: [xs[n] - half * CM * size, y] };
  }

  update(seconds) {
    const { now, state } = this;
    for (const name of ["far", "high", "along", "up"]) now[name] = follow(now[name], this.asks && LEANS[name] ? LEANS[name] : state[name], seconds * 7);
    if (this.both) this.sides();
    else this.one();
  }

  /** The battery is anywhere, and there are two wheels over which it can fall. */
  sides() {
    const { now, state, words, y, size } = this;
    this.towers[0].set({ along: now.along, up: now.up });
    const { centre, front, rear } = this.spots(0);
    [front, rear].forEach((wheel, n) => {
      this.corners[n].set(wheel, centre, ARC);
      this.marks[n].setAttribute("transform", `translate(${wheel.join(" ")})`);
      this.marks[n].style.display = "";
    });
    const { x, high } = centreOf(state.along, state.up);
    const [ahead, back] = [tips(HALF - x, high), tips(HALF + x, high)];
    put(this.says[0], front[0] + 40, y - 190 * size, `${words.ahead} ${show(ahead, 0)}°`, "start");
    put(this.says[1], rear[0] - 40, y - 190 * size, `${words.behind} ${show(back, 0)}°`, "end");
  }

  one() {
    const { now, state, words, asks, y } = this;
    const [far, high] = asks ? [LEANS.far, LEANS.high] : [state.far, state.high];
    this.towers.forEach((one) => one.set({ up: upFor(now.high), half: now.far }));
    const { centre, front } = this.spots(0);
    this.far.set(centre[0], front[0], y + 66, "");
    put(this.says[0], (centre[0] + front[0]) / 2, y + 114, `${far} cm`);
    this.high.set(centre[1], y, this.xs[0] - 172 * this.size, "");
    put(this.says[1], this.xs[0] - 172 * this.size - 14, (centre[1] + y) / 2 + 10, `${high} cm`, "end");
    const known = !asks || state.told;
    this.corners[0].node.style.display = known ? "" : "none";
    this.corners[0].set(front, centre, ARC * this.size);
    this.marks[0].setAttribute("transform", `translate(${front.join(" ")})`);
    const angle = tips(now.far, now.high);
    put(this.says[2], front[0] + 14, y - ARC * this.size - 14, known ? `${show(tips(far, high), 0)}°` : "", "start");
    for (const node of [this.corners[1].node, this.marks[1]]) node.style.display = asks ? "none" : "";
    if (asks) return;
    const second = this.spots(1, angle);
    this.corners[1].set(second.front, second.centre, 0.01);
    this.marks[1].setAttribute("transform", `translate(${second.front.join(" ")})`);
  }
}
