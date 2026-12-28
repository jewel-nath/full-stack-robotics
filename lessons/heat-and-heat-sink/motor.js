// A motor from the side, whole or cut open so that one sees its winding, and two of them on a metal plate and in a closed box.

import { follow, svg, text } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { MOTOR, MOUNTS, ROOM, warm } from "./heat.js";

/** It lies on y = 0, 210 units long from x = 0, its shaft to the right. */
export function motorSide({ open = false } = {}) {
  const winding = [0, 1, 2, 3, 4].map((n) => svg("ellipse", { class: "winding", cx: 52 + n * 20, cy: -52, rx: 11, ry: 29 }));
  return svg("g", { class: "side-motor" }, svg("rect", { class: "motor-shaft", x: 168, y: -60, width: 46, height: 16, rx: 3 }), svg("rect", { class: "motor-can", x: 14, y: -104, width: 158, height: 104, rx: 12 }),
    svg("rect", { class: "motor-cap", x: 0, y: -92, width: 24, height: 80, rx: 6 }), open ? [svg("rect", { class: "motor-window", x: 34, y: -90, width: 116, height: 76, rx: 8 }), winding] : []);
}

const PLACES = [{ x: 60, way: MOUNTS.plate }, { x: 440, way: MOUNTS.box }];

export class Mounts {
  now = { warm: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.meters = PLACES.map(({ x }) => thermometer({ x: x + 100, foot: 652, tall: 160, low: 0, high: 160, limit: MOTOR.most }));
    this.steam = PLACES.map(() => waves({ count: 5, gap: 34 }));
    const plate = svg("g", {}, svg("rect", { class: "steel", x: 10, y: 250, width: 330, height: 26, rx: 4 }), svg("g", { transform: "translate(70 250)" }, motorSide({ open: true })));
    const box = svg("g", {}, svg("rect", { class: "print-box", x: 420, y: 118, width: 300, height: 160, rx: 14 }), svg("g", { transform: "translate(462 252)" }, motorSide({ open: true })));
    this.node = svg("svg", { class: "mounts-picture", viewBox: "0 0 800 700", role: "group" }, plate, box, this.steam.map((one, n) => svg("g", { transform: `translate(${[175, 570][n]} ${[132, 104][n]})` }, one.node)),
      names.mounts.map((words, n) => text([175, 570][n], 318, words, { class: "mount-name" })), this.meters.map((one) => one.node));
  }

  open() {
    this.now.warm = this.state.tried ? 1 : 0;
  }

  update(seconds) {
    const { now, state } = this;
    now.warm = state.tried ? follow(now.warm, 1, seconds * 0.8) : 0;
    PLACES.forEach(({ way }, n) => {
      this.meters[n].show(ROOM + (warm(5, MOTOR.inside, way) - ROOM) * now.warm);
      this.steam[n].move((n ? 1.4 : 4.5) * now.warm, seconds);
    });
  }
}
