// Practice: a drone with a parcel on a string, and one that pulls in vain at a heavy crate.

import { cutting, force } from "../drawing/cut.js";
import { put, svg, text } from "../drawing/draw.js";
import { drone } from "../drawing/robot.js";
import { CRATE, show } from "./free.js";

const FLOOR = 480;
const UNIT = 5.4; // units for 1 N

const crate = (wide, high) => svg("g", {}, svg("rect", { class: "crate-body", x: -wide / 2, y: -high, width: wide, height: high, rx: 7 }), svg("path", { class: "crate-boards", d: `M${-wide / 2} ${-high * 0.68}h${wide}M${-wide / 2} ${-high * 0.32}h${wide}` }), svg("circle", { class: "crate-hook", cy: -high, r: 8 }));

export class Hover {
  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.floor = svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 24 });
    this.string = svg("path", { class: "pull-rope" });
    this.drone = drone();
    this.parcel = crate(96, 84);
    this.crate = crate(200, 130);
    this.rounds = [cutting("M340 350H460Q470 350 470 360V456Q470 466 460 466H340Q330 466 330 456V360Q330 350 340 350Z"), cutting(`M296 334H504Q516 334 516 346V${FLOOR + 8}H284V346Q284 334 296 334Z`)];
    [this.weight, this.pull, this.left, this.right] = ["load", "hold", "push", "push"].map(force);
    this.asked = text(400, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "hover-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.string, this.drone, this.parcel, this.crate, this.rounds.map((one) => one.node), [this.weight, this.pull, this.left, this.right].map((one) => one.node), this.asked);
  }

  open(key) {
    this.hangs = key === "practice-0";
    this.time = 0;
    for (const [node, on] of [[this.parcel, this.hangs], [this.crate, !this.hangs], [this.floor, !this.hangs]]) node.style.display = on ? "" : "none";
    for (const one of [this.weight, this.pull, this.left, this.right]) one.none();
    for (const one of this.rounds) one.set(0);
  }

  update(seconds) {
    const { hangs, state: { told, tried }, words } = this;
    this.time += seconds;
    const shown = hangs ? tried : told;
    const top = hangs ? 366 : FLOOR - 130; // y where the string is tied to its load
    const y = 150 + Math.sin(this.time * 1.8) * (hangs ? 0 : 1.5);
    this.drone.setAttribute("transform", `translate(400 ${y}) scale(1.6)`);
    this.string.setAttribute("d", `M400 ${y - 10}V${top}`);
    this.parcel.setAttribute("transform", `translate(400 ${top + 84})`);
    this.crate.setAttribute("transform", `translate(400 ${FLOOR})`);
    this.rounds[hangs ? 0 : 1].set(shown ? 1 : 0);
    for (const one of [this.parcel, this.crate]) one.style.opacity = shown || !hangs ? 0.55 : 1; // so that the arrows in it can be seen
    for (const one of [this.drone, this.string, this.floor]) one.style.opacity = shown ? 0.35 : 1;
    if (hangs) {
      put(this.asked, 400, 0, "");
      if (!shown) return;
      this.weight.set(400, top + 42, 0, 130, words.weight, [424, top + 172, "start"]);
      this.pull.set(400, top - 4, 0, -130, words.cable, [424, top - 60, "start"]);
      return;
    }
    const { weight, lift } = CRATE;
    this.weight.set(400, FLOOR - 65, 0, weight * UNIT, `${words.weight} ${weight} N`, [400, FLOOR - 65 + weight * UNIT + 40]);
    this.pull.set(400, top - 4, 0, -lift * UNIT, `${words.drone} ${lift} N`, [424, top - 38, "start"]);
    const half = (weight - lift) / 2;
    if (told) for (const [one, x] of [[this.left, 318], [this.right, 482]]) one.set(x, FLOOR + 10 + half * UNIT, 0, -half * UNIT, x > 400 ? `${words.floor} 2 × ${show(half)} N` : "", [510, FLOOR + 76, "start"]);
    put(this.asked, 510, FLOOR + 76, told ? "" : `${words.floor} ? N`, "start");
  }
}
