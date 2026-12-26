// The robot's arm: how much its shoulder has to hold, near and stretched out, what becomes of a motor that holds too much, and which motor can do it.

import { CM, SHOULDER, arm, parcel } from "../drawing/arm.js";
import { follow, plain, put, svg, text } from "../drawing/draw.js";
import { area, arrow, distance } from "../drawing/force.js";
import { thermometer, waves } from "../drawing/heat.js";
import { LIMIT, ROOM, Servo } from "../power-and-heat/heat.js";
import { gauge, motors } from "./gauge.js";
import { centre } from "./finger.js";
import { pair } from "./lever.js";
import { ARM, ARM_MASS, BOX, POSES, RESERVE, SERVOS, choose, reach } from "./torque.js";

const HIGH = 400; // units for 1 kg in the areas
const SCENES = { // where the shoulder is, and what else the screen shows
  "learn-1": { at: [282, 286], near: true, gauge: true, way: true, turns: true },
  "learn-6": { at: [230, 178], gauge: true, areas: true },
  "learn-9": { at: [292, 286], glass: true },
  "learn-10": { at: [150, 144], shop: true },
  "build-4": { at: [120, 142], own: true },
};
const PARTS = ["gauge", "areas", "way", "turns", "glass", "shop", "own"];
const FLOOR = 372; // y of the upper edge of the areas
const USUAL = SERVOS.usual.rated;
const PACE = 1.7; // minutes of the servo in a second of the picture

export class Reach {
  now = { pose: [...POSES.near], box: 1, size: 1 };
  servo = new Servo();

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.arm = arm(ARM.map(({ long }) => long));
    this.turns = pair();
    this.steam = waves({ count: 3, gap: 24 });
    this.rig = svg("g", {}, this.arm.node, svg("g", { transform: "translate(0 -46)" }, this.steam.node), svg("g", { class: "in-turns" }, this.turns.node));
    this.table = svg("g", { class: "bench-table" }, svg("rect", { class: "table-top", x: -900, width: 2600, height: 18 }));
    this.left = svg("g", {}, parcel()); // the box when it is put down
    this.gauge = gauge({ x: 58, bottom: 640, high: 440, most: 16 });
    this.way = distance();
    this.lines = svg("path", { class: "plumb" });
    this.areas = [area("load"), area("load")];
    this.pulls = [arrow("load"), arrow("load")];
    this.middle = centre();
    this.glass = thermometer({ x: 70, foot: 620, tall: 420, low: 20, high: 90, limit: LIMIT });
    [this.shoulder, this.boxName, this.who, this.whom, this.fast] = ["", "", "load", "hold", ""].map((name) => text(0, 0, "", { class: name && `says ${name}` }));
    const { usual, strong, large, heavy } = SERVOS;
    this.shop = motors({ usual, strong, large }, { x: 60, y: 396, step: 72, scale: 24, words, stall: true });
    this.own = motors({ usual, strong, large, heavy }, { x: 60, y: 372, step: 62, scale: 24, words });
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "reach-picture", viewBox: "0 0 800 700", role: "group" },
      this.table, only("gauge", this.gauge.node), only("glass", this.glass.node, text(70, 74, words.motor), this.fast), only("areas", this.areas.map((one) => one.node), this.pulls.map((one) => one.node)), this.lines, only("way", this.way.node, this.shoulder, this.boxName),
      this.left, this.rig, only("areas", this.middle), only("turns", this.who, this.whom), only("shop", this.shop.node), only("own", this.own.node));
  }

  open(key) {
    this.scene = SCENES[key];
    for (const part of PARTS) this.node.classList.toggle(`has-${part}`, part in this.scene);
    this.now.pose = [...(this.scene.near && !this.state.stretched ? POSES.near : POSES.far)];
    this.now.box = this.state.box ? 1 : 0;
    this.rest();
  }

  // ---- the servo that holds too much ----

  rest() {
    this.servo.degrees = ROOM;
    this.holding = this.fallen = false;
    this.done = null;
  }

  /** Lets time run until the servo is too hot and lets go. Resolves when the arm has fallen. */
  hold() {
    this.rest();
    this.now.pose = [...POSES.far];
    this.holding = true;
    return new Promise((done) => (this.done = done));
  }

  warm(seconds) {
    const { servo, scene: { at: [x, y] } } = this;
    const load = reach(POSES.far, BOX).total / USUAL;
    if (this.holding && servo.hold(load, seconds * PACE)) Object.assign(this, { holding: false, fallen: true });
    this.glass.show(servo.degrees);
    this.steam.move(this.holding ? 2.6 : 0, seconds);
    this.node.classList.toggle("hot", servo.degrees > LIMIT);
    this.arm.heat(Math.max(0, Math.min(1, (servo.degrees - LIMIT + 8) / 8)));
    put(this.fast, x + 250, y + SHOULDER + 70, this.holding || this.fallen ? this.words.fast : "");
    if (this.fallen && Math.abs(this.now.pose[0] - POSES.down[0]) < 1) this.done?.();
  }

  // ---- the clock ----

  update(seconds) {
    const { scene, state, now, words } = this;
    const pose = this.fallen ? POSES.down : scene.near && !state.stretched ? POSES.near : POSES.far;
    now.pose = now.pose.map((one, n) => follow(one, pose[n], seconds * (this.fallen ? 9 : 3.2)));
    now.box = follow(now.box, state.box ? 1 : 0, seconds * 6);
    now.size = follow(now.size, scene.own ? state.reach / 41 : 1, seconds * 7);
    const [x, y] = scene.at;
    const size = scene.own ? now.size * 0.66 : 1;

    this.rig.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    this.table.setAttribute("transform", `translate(0 ${y + SHOULDER * size})`);
    const [handX, handY] = this.arm.pose(now.pose);
    const asked = reach(pose, state.box ? BOX : 0);
    const moving = reach(now.pose, BOX * now.box);
    this.arm.holds(state.box);
    this.left.style.opacity = state.box ? 0 : 1;
    this.left.setAttribute("transform", `translate(${x + 41 * CM} ${y + SHOULDER - 17})`);

    if (scene.turns) this.turn(x, y, moving, now.pose[0]);
    if (scene.gauge) {
      const percent = `${Math.round((asked.total / USUAL) * 100)}%`;
      this.gauge.show(asked.total, USUAL, [percent, scene.near ? "" : `${plain(asked.total)} kg·cm`], ["100%", scene.near ? words.allDay : `${USUAL} kg·cm`], seconds);
      this.arm.heat(Math.max(0, Math.min(1, (moving.total / USUAL - 1) * 4)));
    }
    if (scene.way) this.beside(x, y, handX, handY, asked.end);
    if (scene.areas) this.weigh(x, y, moving);
    if (scene.glass) this.warm(seconds);
    else this.steam.move(0, seconds);
    if (scene.shop) {
      this.arm.heat(asked.total > SERVOS[state.motor].rated ? 1 : 0);
      this.shop.show(asked.total, asked.total * RESERVE, (_, key) => key === state.motor, seconds);
    }
    if (scene.own) {
      const { hold, rated: need } = choose(state.lift / 1000, state.reach, state.arm / 1000);
      this.arm.heat(0);
      this.own.show(hold, need, ({ rated }) => rated >= need, seconds);
    }
    if (!scene.areas && !scene.way) this.lines.setAttribute("d", "");
  }

  /** Stretched out, two arrows with their names: the load turns the arm down, and the motor holds it just as hard. */
  turn(x, y, moving, lean) {
    const level = Math.abs(lean) < 4;
    this.turns.set(level ? moving.total : 0, lean);
    put(this.who, x + 104, y - 52, level ? this.words.turns.load : "", "start");
    put(this.whom, x + 104, y + 76, level ? this.words.turns.hold : "", "start");
  }

  /** How far to the side of the shoulder the box is. */
  beside(x, y, handX, handY, far) {
    const ground = y + SHOULDER + 18;
    this.lines.setAttribute("d", `M${x} ${ground}V${ground + 60}M${x + handX} ${y + handY + 20}V${ground + 60}`);
    this.way.set(x, x + handX, ground + 60, `${Math.round(far)} cm`);
    const level = (this.now.pose[2] + 70) / 70; // 0 with the hand down, 1 stretched out
    put(this.boxName, x + handX + 44 * (1 - level) - 8 * level, y + handY + 10 - 46 * level, "100 g", level > 0.5 ? "middle" : "start");
    put(this.shoulder, x - 44, y + 14, this.words.shoulder, "end");
  }

  /** The torque of the arm's own weight, and that of the box, as two areas. */
  weigh(x, y, { own, box, middle, end }) {
    const { words, now } = this;
    const [mine, load] = [ARM_MASS * HIGH, BOX * HIGH * now.box];
    const [midX, endX] = [x + middle * CM, x + end * CM];
    this.lines.setAttribute("d", `M${x} ${y + SHOULDER + 18}V${FLOOR + mine + 14 + load}M${midX} ${y}V${FLOOR}${load > 4 ? `M${endX} ${y + 20}V${FLOOR + mine + 14}` : ""}`);
    this.middle.setAttribute("transform", `translate(${midX} ${y})`);
    this.areas[0].set(x, FLOOR, midX - x, mine, `${words.arm} ${plain(own)} kg·cm`);
    this.areas[1].set(x, FLOOR + mine + 14, endX - x, load, load > 4 ? `${words.box} ${plain(box / now.box)} kg·cm` : "");
    this.pulls[0].set(midX, FLOOR, 0, mine);
    this.pulls[1].set(endX, FLOOR + mine + 14, 0, load);
  }
}
