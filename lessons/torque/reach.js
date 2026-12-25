// The robot's arm: how much its shoulder has to hold, near and stretched out, and which motor can do that.

import { CM, SHOULDER, arm, parcel } from "../drawing/arm.js";
import { follow, svg } from "../drawing/draw.js";
import { area, arrow, distance } from "../drawing/force.js";
import { gauge, motors } from "./gauge.js";
import { pair } from "./lever.js";
import { ARM, ARM_MASS, BOX, POSES, RESERVE, SERVOS, choose, plain, reach } from "./torque.js";

const HIGH = 400; // units for 1 kg in the areas
const SCENES = { // where the shoulder is, and what else the screen shows
  "learn-0": { at: [262, 286], near: true, gauge: true, way: true },
  "learn-3": { at: [230, 196], gauge: true, areas: true },
  "learn-5": { at: [150, 168], shop: true },
  "build-3": { at: [120, 158], own: true },
};
const FLOOR = 380; // y of the upper edge of the areas
const USUAL = SERVOS.usual.rated;

export class Reach {
  now = { pose: [...POSES.near], box: 1, size: 1 };

  constructor(words, state) {
    this.state = state;
    this.arm = arm(ARM.map(({ long }) => long));
    this.turns = pair();
    this.rig = svg("g", {}, this.arm.node, this.turns.node);
    this.table = svg("g", { class: "bench-table" }, svg("rect", { class: "table-top", x: -900, width: 2600, height: 18 }));
    this.left = svg("g", {}, parcel()); // the box when it is put down
    this.gauge = gauge({ x: 58, bottom: 640, high: 440, most: 16 });
    this.way = distance();
    this.lines = svg("path", { class: "plumb" });
    this.areas = [area("load"), area("load")];
    this.pulls = [arrow("load"), arrow("load")];
    this.middle = svg("g", { class: "middle" }, svg("circle", { r: 13 }), svg("path", { d: "M0 0V-13A13 13 0 0 1 13 0ZM0 0V13A13 13 0 0 1 -13 0Z" }));
    const { small, usual, strong, large } = SERVOS;
    this.shop = motors({ usual, strong, large }, { x: 60, y: 372, step: 78, scale: 20, words, stall: true, share: true });
    this.own = motors({ small, usual, strong, large, heavy: SERVOS.heavy }, { x: 60, y: 344, step: 60, scale: 20, words });
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "reach-picture", viewBox: "0 0 800 700", role: "group" },
      this.table, only("gauge", this.gauge.node), only("areas", this.areas.map((one) => one.node), this.pulls.map((one) => one.node)), this.lines, only("way", this.way.node),
      this.left, this.rig, only("areas", this.middle), only("shop", this.shop.node), only("own", this.own.node));
  }

  open(key) {
    this.scene = SCENES[key];
    for (const part of ["gauge", "areas", "way", "shop", "own"]) this.node.classList.toggle(`has-${part}`, part in this.scene);
    this.now.pose = [...(this.scene.near && !this.state.stretched ? POSES.near : POSES.far)];
    this.now.box = this.state.box ? 1 : 0;
  }

  update(seconds) {
    const { scene, state, now } = this;
    const pose = scene.near && !state.stretched ? POSES.near : POSES.far;
    now.pose = now.pose.map((one, n) => follow(one, pose[n], seconds * 3.2));
    now.box = follow(now.box, state.box ? 1 : 0, seconds * 6);
    now.size = follow(now.size, scene.own ? state.reach / 41 : 1, seconds * 7);
    const [x, y] = scene.at;
    const size = scene.own ? now.size * 0.76 : 1;

    this.rig.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    this.table.setAttribute("transform", `translate(0 ${y + SHOULDER * size})`);
    const [handX, handY] = this.arm.pose(now.pose);
    const asked = reach(pose, state.box ? BOX : 0);
    const moving = reach(now.pose, BOX * now.box);
    this.arm.holds(state.box);
    this.turns.set(scene.own ? 0 : moving.total);
    this.left.style.opacity = state.box ? 0 : 1;
    this.left.setAttribute("transform", `translate(${x + 41 * CM} ${y + SHOULDER - 17})`);

    if (scene.gauge) {
      const percent = `${Math.round((asked.total / USUAL) * 100)}%`;
      this.gauge.show(asked.total, USUAL, scene.near ? percent : plain(asked.total), scene.near ? "100%" : String(USUAL), seconds);
      this.arm.heat(Math.max(0, Math.min(1, (moving.total / USUAL - 1) * 4)));
    }
    if (scene.way) this.beside(x, y, handX, handY, asked.end);
    if (scene.areas) this.weigh(x, y, moving);
    if (scene.shop) {
      const { rated } = SERVOS[state.motor];
      this.arm.heat(asked.total > rated ? 1 : 0);
      this.shop.show(asked.total, (_, key) => key === state.motor, seconds);
    }
    if (scene.own) {
      const need = choose(state.lift / 1000, state.reach, state.arm / 1000).hold * RESERVE;
      this.arm.heat(0);
      this.own.show(need, ({ rated }) => rated >= need, seconds);
    }
    if (!scene.areas && !scene.way) this.lines.setAttribute("d", "");
  }

  /** How far to the side of the shoulder the box is. */
  beside(x, y, handX, handY, far) {
    const ground = y + SHOULDER + 18;
    this.lines.setAttribute("d", `M${x} ${ground}V${ground + 60}M${x + handX} ${y + handY + 20}V${ground + 60}`);
    this.way.set(x, x + handX, ground + 60, `${Math.round(far)} cm`);
  }

  /** The torque of the arm's own weight, and that of the box, as two areas. */
  weigh(x, y, { own, box, middle, end }) {
    const [mine, load] = [ARM_MASS * HIGH, BOX * HIGH * this.now.box];
    const [midX, endX] = [x + middle * CM, x + end * CM];
    this.lines.setAttribute("d", `M${x} ${y + SHOULDER + 18}V${FLOOR + mine + 8 + load}M${midX} ${y}V${FLOOR}${load > 4 ? `M${endX} ${y + 20}V${FLOOR + mine + 8}` : ""}`);
    this.middle.setAttribute("transform", `translate(${midX} ${y})`);
    this.areas[0].set(x, FLOOR, midX - x, mine, plain(own));
    this.areas[1].set(x, FLOOR + mine + 8, endX - x, load, load > 4 ? plain(box / this.now.box) : "");
    this.pulls[0].set(midX, FLOOR, 0, mine);
    this.pulls[1].set(endX, FLOOR + mine + 8, 0, load);
  }
}
