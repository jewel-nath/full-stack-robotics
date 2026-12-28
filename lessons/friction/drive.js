// Wheels that push the floor: a robot that has to pull a heavy crate, one whose motor asks for more than the floor can give, and which wheels carry the weight.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, flatbed, robot } from "../drawing/robot.js";
import { BASE, CLIMB, PAIRS, ROBOT, answers, carried, limit, show } from "./friction.js";

const TYRE = PAIRS.wet; // rubber on wet concrete
const SCENES = { "learn-0": { x: 560, y: 470, size: 1.25 }, "learn-8": { x: 400, y: 450, size: 1.7 }, "practice-1": { x: 400, y: 450, size: 1.7 }, "practice-3": { x: 400, y: 450, size: 1.6 } };
const [REAR, WIDE, FLAT] = [225, 350, 330]; // the flat robot: x of its rear wheels, units to the front ones, y of the floor
const [FX, FY] = [60, 610]; // the foot of the ramp
const CRATE = { x: 230, wide: 190, high: 150 };

export class Drive {
  now = { gone: 0, turned: 0, speed: 0, middle: 12 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.seams = svg("path", { class: "stone-lines" });
    this.slab = svg("rect", { class: "stone", x: -900, y: 0, width: 2600, height: 30 });
    this.floor = svg("g", {}, this.slab, this.seams);
    this.crate = svg("g", {}, svg("rect", { class: "crate-body", x: CRATE.x - CRATE.wide / 2, y: -CRATE.high, width: CRATE.wide, height: CRATE.high, rx: 7 }), svg("path", { class: "crate-boards", d: `M${CRATE.x - CRATE.wide / 2} ${-CRATE.high + 48}h${CRATE.wide}m0 50h${-CRATE.wide}` }));
    this.rope = svg("path", { class: "pull-rope" });
    this.robot = robot();
    this.load = svg("g", {}, svg("rect", { class: "steel", x: -72, y: -162, width: 80, height: 42, rx: 5 }), svg("path", { class: "steel-line", d: "M-72 -141h80" }));
    this.own = svg("g", {}, this.robot.node, this.load);
    this.flat = flatbed({ rear: REAR, wide: WIDE, floor: FLAT });
    this.marks = ["rear", "front"].map((name, n) => text(REAR + n * WIDE, FLAT - 122, this.words.motor, { class: "pull-name" }));
    this.ramp = svg("path", { class: "stone" });
    this.climber = robot();
    this.climbing = svg("g", {}, this.climber.node);
    this.arrows = ["push", "push", "load", "push"].map(force);
    this.says = text(400, 90, "", { class: "pull-name" });
    this.node = svg("svg", { class: "drive-picture", viewBox: "0 0 800 700", role: "group" }, this.ramp, this.floor, this.crate, this.rope, this.own, this.flat.node, this.climbing, this.marks, this.arrows.map((one) => one.node), this.says);
  }

  open(key) {
    const { state } = this;
    this.key = key;
    this.scene = SCENES[key];
    const [tows, flat, climbs] = [key === "learn-0", key === "learn-9", key === "practice-0"];
    for (const [node, on] of [[this.crate, tows], [this.rope, tows], [this.own, this.scene], [this.floor, !climbs], [this.flat.node, flat], [this.ramp, climbs], [this.climbing, climbs], ...this.marks.map((one) => [one, flat])]) node.style.display = on ? "" : "none";
    this.load.style.display = "none";
    for (const one of this.arrows) one.none();
    put(this.says, 400, 90, "");
    this.floor.setAttribute("transform", `translate(0 ${flat ? FLAT : this.scene?.y ?? 0})`);
    if (this.scene) this.own.setAttribute("transform", `translate(${this.scene.x} ${this.scene.y}) scale(${this.scene.size})`);
    this.crate.setAttribute("transform", `translate(0 ${this.scene?.y ?? 0})`);
    this.seam(0);
    Object.assign(this.now, { gone: 0, speed: key === "practice-3" ? 1 : 0, middle: state.middle, time: 0, along: 200, spins: [0, 0] });
  }

  seam(gone) {
    this.seams.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - (gone % 200) + n * 200).toFixed(1)} 0v30`).join(""));
  }

  update(seconds) {
    this.now.time += seconds;
    ({ "learn-0": this.tow, "learn-8": this.ask, "learn-9": this.share, "practice-0": this.climb, "practice-1": this.ask, "practice-3": this.brake })[this.key].call(this, seconds);
  }

  /** It pulls at a crate that is too heavy for its wheels. */
  tow(seconds) {
    const { now, state, scene: { x, y, size } } = this;
    const heavy = state.told;
    const fast = state.picked === 0 ? 2 : 1;
    this.load.style.display = heavy ? "" : "none";
    now.speed = follow(now.speed, heavy ? 1 : 0, seconds * 1.5);
    now.gone += now.speed * 110 * seconds;
    this.seam(now.gone);
    now.turned += (heavy ? now.speed * 110 / (ROBOT_WHEEL * size) : 9 * fast) * seconds;
    this.robot.turn(now.turned);
    this.rope.setAttribute("d", `M${CRATE.x + CRATE.wide / 2} ${y - 74}H${x - 84 * size}`);
    const shake = heavy ? 0 : Math.sin(now.time * 34) * 1.2;
    this.own.setAttribute("transform", `translate(${x + shake} ${y}) scale(${size})`);
  }

  /** The motor asks for a push. The floor gives it, up to its limit. */
  ask(seconds) {
    const { now, state, words, scene: { x, y, size } } = this;
    const asks = this.key !== "learn-8";
    const { friction, slides } = asks ? { friction: 0, slides: !state.told } : answers(state.motor, ROBOT, TYRE);
    const goal = asks ? (state.told ? 1 : 0) : friction / 8;
    now.speed = follow(now.speed, goal, seconds * 1.2);
    now.gone += now.speed * 120 * seconds;
    this.seam(now.gone);
    now.turned += (slides ? 13 : (now.speed * 120) / (ROBOT_WHEEL * size)) * seconds;
    this.robot.turn(now.turned);
    if (asks) return;
    const rear = x - 54 * size;
    this.arrows[0].set(rear - 24 - friction * 14, y - 15, friction * 14, 0, `${show(friction)} N`, [rear - 30, y + 84, "end"]);
    put(this.says, 400, 90, slides ? words.spins : friction ? words.rolls : "");
  }

  /** The battery is moved, and the motor drives one pair of wheels or both. */
  share(seconds) {
    const { now, state } = this;
    now.middle = follow(now.middle, state.middle, seconds * 7);
    this.flat.battery(REAR + (now.middle / BASE) * WIDE);
    const [loads, goals] = [carried(now.middle), carried(state.middle)];
    const drives = { rear: state.drives !== "front", front: state.drives !== "rear" };
    now.turned += 1.6 * seconds;
    now.gone += 64 * seconds;
    this.seam(now.gone);
    this.flat.turn([now.turned, now.turned]);
    ["rear", "front"].forEach((name, n) => {
      const x = REAR + n * WIDE;
      const load = loads[name];
      this.arrows[n].set(x, FLAT + 42 + load * 10, 0, -load * 10, `${show(goals[name])} N`, [x + (n ? 22 : -22), FLAT + 96, n ? "start" : "end"]);
      this.marks[n].style.opacity = drives[name] ? 1 : 0;
    });
    const most = (drives.rear ? goals.rear : 0) + (drives.front ? goals.front : 0);
    this.arrows[3].set(150, 610, limit(TYRE.holds, most) * 10, 0, `${show(limit(TYRE.holds, most))} N`, [150 + limit(TYRE.holds, most) * 10 + 20, 621, "start"]);
    put(this.says, 150, 572, this.words.pushes, "start");
  }

  /** Up a ramp, with the motor at the front wheels or at the rear ones. */
  climb(seconds) {
    const { now, state } = this;
    const { slope, middle, high } = CLIMB;
    const lean = (slope * Math.PI) / 180;
    const size = 1.35;
    const goes = state.told;
    now.along = goes ? now.along + 90 * seconds : 330 + Math.sin(now.time * 34) * 1.2;
    if (now.along > 940) now.along = -60;
    const at = (along, up) => [FX + along * Math.cos(lean) - up * Math.sin(lean), FY - along * Math.sin(lean) - up * Math.cos(lean)];
    const end = at(900, 0);
    this.ramp.setAttribute("d", `M-200 ${FY}H${FX}L${end.join(" ")}V${FY + 40}H-200Z`);
    this.climbing.setAttribute("transform", `translate(${at(now.along, 0).join(" ")}) rotate(${-slope}) scale(${size})`);
    const rolled = (90 * seconds) / (ROBOT_WHEEL * size);
    now.turned += goes ? rolled : 0;
    this.climber.turn(now.turned, goes ? now.turned : now.time * 12);
    if (!state.tried || goes) return this.arrows.forEach((one) => one.none());
    const loads = carried(middle, { slope, high });
    [[-54, loads.rear, 0], [50, loads.front, 1]].forEach(([x, load, n]) => {
      const [px, py] = at(now.along + x * size, -10);
      const [ox, oy] = [Math.sin(lean) * load * 9, Math.cos(lean) * load * 9];
      this.arrows[n].set(px + ox, py + oy, -ox, -oy, `${show(load)} N`, [px + ox + 16, py + oy + 18, "start"]);
    });
  }

  /** It brakes with its wheels locked, and slides. With the right answer they roll. */
  brake(seconds) {
    const { now, state, words } = this;
    const rolls = state.told;
    const { friction } = rolls ? { friction: limit(TYRE.holds, ROBOT) } : { friction: limit(TYRE.slides, ROBOT) };
    now.speed -= (friction / 14) * 0.42 * seconds;
    if (now.speed < 0) Object.assign(now, { speed: 0, rest: (now.rest ?? 0) + seconds });
    if (now.rest > 1.4) Object.assign(now, { speed: 1, rest: 0 });
    const way = now.speed * 420 * seconds;
    now.gone += way;
    this.seam(now.gone);
    if (rolls) this.robot.turn((now.turned += way / (ROBOT_WHEEL * this.scene.size)));
    const { x, y, size } = this.scene;
    const front = x + 50 * size;
    if (state.tried && now.speed > 0) this.arrows[0].set(front + 60 + friction * 9, y - 15, -friction * 9, 0, `${show(friction)} N`, [front + 60, y + 84, "start"]);
    else this.arrows[0].none();
    put(this.says, 400, 90, now.speed > 0 && !rolls ? words.slides : "");
  }
}
