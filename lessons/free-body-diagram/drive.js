// The robot that drives, or cannot: on a floor and on books, at a wall, on a plank that rolls, at an even speed, with a cart, and stuck on a door sill.

import { ROUND_ROBOT, cutting, force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { books, place } from "../drawing/parts.js";
import { ROBOT_WHEEL, SLOW, robot, wheel } from "../drawing/robot.js";
import { DRIVE, ROBOT, SHAPE, SHOVE, TRAIN, show } from "./free.js";

const SCENES = { // y of the floor, and how large the robot is
  "learn-0": { y: 500, size: 1.4 }, "learn-3": { y: 500, size: 1.4 }, "learn-5": { y: 440, size: 1.3 }, "learn-6": { y: 470, size: 1.5 }, "learn-8": { y: 420, size: 1.1 }, "practice-3": { y: 500, size: 1.5 },
};
const SPEED = 150; // units a second for 1 m/s
const RAISED = 24; // units that the wheels are above the floor on the books
const WALL = 640;
const ROD = 70; // units from the front of the robot to the end of its rod
const [PLANK, PENCIL] = [22, 15]; // units: how thick the plank is, and the radius of the pencils under it
const SILL = { x: 400, high: 90, wide: 84 };
const BIG = 48; // the radius of the larger wheels, in the units of the robot
const CART = { x: 226, wide: 180, high: 116 };
const smooth = (part) => { const t = Math.max(0, Math.min(1, part)); return t * t * (3 - 2 * t); };

export class Drive {
  now = { x: 200, lift: 0, speed: 0, gone: 0, turned: 0, cut: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.boards = svg("path", { class: "wood-lines" });
    this.floor = svg("g", {}, svg("rect", { class: "wood", x: -900, y: 0, width: 2600, height: 34 }), this.boards);
    this.books = books(3);
    this.wall = svg("g", {}, svg("rect", { class: "wood", x: WALL, y: 60, width: 300, height: 440 }), svg("path", { class: "wood-lines", d: `M${WALL} 170h300M${WALL} 280h300M${WALL} 390h300` }));
    this.plank = svg("g", {}, svg("rect", { class: "wood", x: -330, y: 0, width: 760, height: PLANK, rx: 4 }), svg("path", { class: "wood-lines", d: "M-300 11H-120M-60 14H160M210 9H390" }));
    this.pencils = [0, 1, 2, 3].map(() => svg("g", {}, svg("path", { class: "pencil-body", d: `M${Array.from({ length: 6 }, (_, n) => `${(PENCIL * Math.cos((n * Math.PI) / 3)).toFixed(1)} ${(PENCIL * Math.sin((n * Math.PI) / 3)).toFixed(1)}`).join("L")}Z` }), svg("circle", { class: "robot-pupil", r: 4 })));
    this.sill = svg("path", { class: "wood", d: `M${SILL.x - SILL.wide / 2 - 12} 500L${SILL.x - SILL.wide / 2} ${500 - SILL.high}H${SILL.x + SILL.wide / 2}L${SILL.x + SILL.wide / 2 + 12} 500Z` });
    this.cart = this.makeCart();
    this.link = svg("path", { class: "hook-rod" });
    this.rod = svg("rect", { class: "steel", height: 13, rx: 5 });
    this.robot = robot();
    this.big = [SHAPE.rear, SHAPE.front].map((x) => {
      const one = wheel(BIG);
      one.node.setAttribute("transform", `translate(${x} ${-ROBOT_WHEEL})`);
      return one;
    });
    this.bigWheels = svg("g", {}, this.big.map((one) => one.node));
    this.line = cutting(ROUND_ROBOT);
    this.own = svg("g", {}, this.robot.node, this.bigWheels, this.line.node);
    this.round = { all: cutting(`M104 432H640Q668 430 672 372V300Q664 262 600 262H440L420 288H128Q104 288 104 312Z`), cart: cutting(`M104 432H342V282H104Z`) };
    this.arrows = ["push", "push", "push", "hold", "load", "load", "load"].map(force);
    [this.ahead, this.up, this.rearUp, this.act, this.back, this.second, this.weight] = this.arrows;
    this.speed = text(400, 120, "", { class: "speed-words" });
    this.node = svg("svg", { class: "drive-picture", viewBox: "0 0 800 700", role: "group" }, this.pencils, this.floor, this.wall, this.plank, this.sill, this.books, this.cart.node, this.link, this.rod, this.own, Object.values(this.round).map((one) => one.node), this.arrows.map((one) => one.node), this.speed);
  }

  makeCart() {
    const wheels = [-54, 54].map((x) => {
      const one = wheel(28);
      one.node.setAttribute("transform", `translate(${x} -28)`);
      return one;
    });
    const { wide, high } = CART;
    const node = svg("g", {}, svg("rect", { class: "crate-body", x: -wide / 2, y: -high, width: wide, height: high - 34, rx: 7 }), svg("path", { class: "crate-boards", d: `M${-wide / 2} ${-high + 28}h${wide}M${-wide / 2} ${-high + 55}h${wide}` }), wheels.map((one) => one.node));
    return { node: svg("g", { transform: `translate(${CART.x} 0)` }, node), turn: (angle) => wheels.forEach((one) => one.turn(angle)) };
  }

  open(key) {
    const { now, state } = this;
    this.key = key;
    this.scene = SCENES[key];
    const { y } = this.scene;
    const on = { "learn-0": [this.floor, this.books], "learn-3": [this.floor, this.wall, this.rod], "learn-5": [this.floor, this.plank], "learn-6": [this.floor, this.speed], "learn-8": [this.floor, this.cart.node, this.link], "practice-3": [this.floor, this.sill] }[key];
    for (const one of [this.floor, this.books, this.wall, this.rod, this.plank, this.speed, this.cart.node, this.link, this.sill, ...this.pencils]) one.style.display = on.includes(one) ? "" : "none";
    this.floor.setAttribute("transform", `translate(0 ${y})`);
    this.cart.node.setAttribute("transform", `translate(${CART.x} ${y})`);
    for (const one of this.arrows) one.none();
    for (const one of [this.line, ...Object.values(this.round)]) one.set(0);
    for (const one of [this.own, this.cart.node, this.floor]) one.style.opacity = 1;
    this.bigWheels.style.display = "none";
    this.robot.node.classList.remove("on-large-wheels");
    this.robot.node.style.opacity = 1;
    this.planks(0);
    Object.assign(now, { x: 230, lift: 0, speed: 1, gone: 0, turned: 0, time: 0, pushed: state.push, under: state.under, fixed: state.fixed, drives: state.drives });
  }

  /** The seams of the floor, moved so far to the left. */
  planks(gone) {
    const from = -900 - (gone % 200);
    this.boards.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(from + n * 200).toFixed(1)} 0v34`).join(""));
  }

  put(x, y, lean = 0) {
    this.own.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(2)}) scale(${this.scene.size})`);
  }
  roll(units, radius = ROBOT_WHEEL) {
    this.now.turned += units / (radius * this.scene.size);
    this.robot.turn(this.now.turned);
    for (const one of this.big) one.turn(this.now.turned);
  }

  update(seconds) {
    this.now.time += seconds;
    ({ "learn-0": this.free, "learn-3": this.shove, "learn-5": this.loose, "learn-6": this.even, "learn-8": this.train, "practice-3": this.stuck })[this.key].call(this, seconds);
  }

  /** On the floor it drives, on books its wheels turn in the air. */
  free(seconds) {
    const { now, state, words, scene: { y, size } } = this;
    const onBooks = state.place === "books";
    const way = SPEED * seconds;
    this.roll(way);
    now.lift = follow(now.lift, onBooks ? RAISED : 0, seconds * 6);
    if (onBooks || state.told) now.x = follow(now.x, 400, seconds * 6);
    else now.x = now.x > 960 ? -170 : now.x + (now.lift < 4 ? way : 0);
    if (state.told && !onBooks) this.planks((now.gone += way)); // then the floor runs past it, so that its arrow stays in sight
    this.books.setAttribute("transform", `translate(400 ${y}) scale(${(44 * size + RAISED) / 84})`);
    this.books.style.opacity = onBooks ? 1 : 0;
    this.put(now.x, y - now.lift);
    const tip = now.x + SHAPE.rear * size - 4; // where the wheel touches the floor
    if (state.told && !onBooks) this.ahead.set(tip - 134, y - 18, 120, 0, words.floor, [tip - 50, y - 44, "end"]);
    else this.ahead.none();
  }

  /** It pushes a wall with a rod, and rolls away from it. */
  shove(seconds) {
    const { now, state, words, scene: { y, size } } = this;
    if (state.push !== now.pushed) Object.assign(now, { pushed: state.push, time: 0 });
    const start = WALL - 92 * size - ROD;
    const t = state.push ? now.time % 6 : 0;
    const [longer, rolls, home] = [90 * smooth(t / 2.6), 150 * (1 - Math.exp(-1.1 * Math.max(0, t - 1.9))), smooth((t - 5.3) / 0.7)];
    const touches = state.push && t < 2.5;
    const x = start - (longer + rolls) * (1 - home);
    const before = now.last ?? x;
    now.last = x;
    this.roll((x - before) * SLOW * 3);
    this.put(x, y);
    const rodY = y - 62 * size;
    this.rod.setAttribute("y", rodY - 6);
    this.rod.setAttribute("x", x + 90 * size);
    this.rod.setAttribute("width", ROD + 2 + longer * (1 - home));
    const long = SHOVE * 20;
    if (touches) {
      this.act.set(WALL - long - 4, rodY - 34, long, 0, `${words.robot} → ${words.wall}: ${SHOVE} N`, [WALL - 16, rodY - 128, "end"]);
      this.ahead.set(WALL - 10, rodY + 38, -long, 0, `${words.wall} → ${words.robot}: ${SHOVE} N`, [WALL - 16, y + 84, "end"]);
    } else for (const one of [this.act, this.ahead]) one.none();
  }

  /** On a plank that can roll, it goes one way and the plank the other. */
  loose() {
    const { now, state, words, scene: { y, size } } = this;
    const { drives } = state;
    if (drives !== now.drives) Object.assign(now, { drives, time: 0 });
    const rolls = drives !== "fixed";
    const t = drives ? now.time % 5 : 0;
    const part = Math.min(1, t / 2.8) ** 2 * (1 - smooth((t - 4.2) / 0.8));
    const [ahead, behind] = [(rolls ? 130 : 250) * part, rolls ? 150 * part : 0];
    const x = 330 + ahead;
    const floor = y + (rolls ? PLANK + 2 * PENCIL : 0);
    this.floor.setAttribute("transform", `translate(0 ${floor})`);
    this.floor.style.opacity = 1;
    this.plank.setAttribute("transform", `translate(${350 - behind} ${y})`);
    this.plank.style.display = rolls ? "" : "none";
    this.pencils.forEach((one, n) => {
      one.style.display = rolls ? "" : "none";
      const [px, turn] = [130 + n * 150 - behind / 2, -(behind / 2 / PENCIL) * (180 / Math.PI)];
      one.setAttribute("transform", `translate(${px.toFixed(1)} ${y + PLANK + PENCIL}) rotate(${rolls ? turn.toFixed(1) : 0})`);
    });
    now.turned = ((ahead + behind) / (ROBOT_WHEEL * size)) * 0.6;
    this.robot.turn(now.turned);
    this.put(x, y);
    const at = x + SHAPE.rear * size;
    if (drives && t < 4.2) {
      const under = rolls ? words.plank : words.floor;
      this.ahead.set(at - 18 - 124, y - 18, 124, 0, `${under} → ${words.robot}`, [at - 50, y - 50, "end"]);
      this.act.set(at - 4, y + PLANK / 2 + 2, -124, 0, `${words.robot} → ${under}`, [at - 50, floor + 76, "end"]);
    } else for (const one of [this.ahead, this.act]) one.none();
  }

  /** The floor runs past it. More push makes it faster, until as much holds it back. */
  even(seconds) {
    const { now, state, words, scene: { y, size } } = this;
    const push = { steady: DRIVE.steady, more: DRIVE.more, off: 0 }[state.push2];
    const back = DRIVE.drag * now.speed;
    now.speed = Math.max(0, now.speed + ((push - back) / DRIVE.mass) * seconds);
    const way = now.speed * SPEED * seconds;
    now.gone += way;
    this.roll(way * SLOW * 3);
    this.planks(now.gone);
    this.put(400, y);
    this.line.set(state.told ? 1 : 0);
    const [rear, front] = [400 + SHAPE.rear * size, 400 + 106 * size];
    const unit = 46;
    if (state.told) {
      this.ahead.set(rear - 18 - push * unit, y - 18, push * unit, 0, `${words.floor} ${show(push)} N`, [rear - 30, y + 78, "end"]);
      this.back.set(front + 10 + back * unit, y - 66 * size, -back * unit, 0, `${words.back} ${show(back)} N`, [front + 20, y - 66 * size - 30, "start"]);
    } else for (const one of [this.ahead, this.back]) one.none();
    put(this.speed, 400, 150, `${show(now.speed)} m/s`);
  }

  /** The robot pulls a cart: what the hook does is seen only when the line goes through it. */
  train(seconds) {
    const { now, state: { train }, words, scene: { y, size } } = this;
    const x = 540;
    const way = 90 * seconds;
    now.gone += way;
    this.planks(now.gone);
    this.roll(way * SLOW * 3);
    this.cart.turn((now.gone * SLOW * 3) / 28);
    this.put(x, y);
    const [tail, edge] = [x - 84 * size, CART.x + CART.wide / 2];
    const hookY = y - 58;
    this.link.setAttribute("d", `M${edge} ${hookY}H${tail}`);
    const [front, cart, all] = [train === "front", train === "cart", train === "all"];
    this.line.set(front ? 1 : 0);
    this.round.all.set(all ? 1 : 0);
    this.round.cart.set(cart ? 1 : 0);
    this.own.style.opacity = cart ? 0.25 : 1;
    this.cart.node.style.opacity = front ? 0.25 : 1;
    this.link.style.opacity = all || !train ? 1 : 0.3;
    this.floor.style.opacity = train ? 0.35 : 1;
    const unit = 24;
    const [push, hook] = [TRAIN.robot + TRAIN.cart, TRAIN.cart];
    const rear = x + SHAPE.rear * size;
    if (train && !cart) {
      this.ahead.set(rear - 18 - push * unit, y - 18, push * unit, 0, `${words.floor} ${push} N`, [rear - 52, y + 62, "middle"]);
      this.back.set(684 + TRAIN.robot * unit + 14, y - 72, -TRAIN.robot * unit - 14, 0, `${TRAIN.robot} N`, [712, y - 100, "middle"]);
    } else for (const one of [this.ahead, this.back]) one.none();
    const behind = CART.x - CART.wide / 2;
    if (train && !front) this.second.set(behind - 4, y - 70, -hook * unit - 10, 0, `${hook} N`, [58, y - 98]);
    else this.second.none();
    if (front) this.weight.set(x - 100 * size, hookY - 24, -hook * unit, 0, `${words.hook} ${hook} N`, [x - 118 * size, hookY - 124, "end"]);
    else this.weight.none();
    if (cart) this.act.set(edge + 30, hookY - 8, hook * unit, 0, `${words.hook} ${hook} N`, [edge + 34, hookY - 44, "start"]);
    else this.act.none();
  }

  /** Its belly lies on a sill. With larger wheels it rolls over it. */
  stuck(seconds) {
    const { now, state, words, scene: { y, size } } = this;
    const free = state.told;
    this.roll(SPEED * seconds * (free ? 0.7 : 1.6), free ? BIG : ROBOT_WHEEL);
    this.bigWheels.style.display = free ? "" : "none";
    this.robot.node.classList.toggle("on-large-wheels", free);
    if (free) {
      this.robot.node.style.opacity = this.sill.style.opacity = 1;
      now.over = (now.over ?? 0) + seconds * SPEED * 0.8;
      const x = -200 + ((now.over + 380) % 1200);
      const bump = (at) => SILL.high * smooth((SILL.wide / 2 + 74 - Math.abs(at - SILL.x)) / 80);
      const [back, front] = [SHAPE.rear, SHAPE.front].map((one) => bump(x + one * size));
      const lean = -(Math.atan2(front - back, (SHAPE.front - SHAPE.rear) * size) * 180) / Math.PI;
      this.put(x, y - (back + front) / 2 - (BIG - ROBOT_WHEEL) * size, lean);
      for (const one of [this.up, this.rearUp, this.weight, this.ahead]) one.none();
      return;
    }
    now.over = 0;
    const shake = Math.sin(now.time * 31) * 1.2;
    const top = y - SILL.high;
    this.put(SILL.x + shake, top + 44 * size);
    this.robot.node.style.opacity = state.tried ? 0.5 : 1;
    this.sill.style.opacity = state.tried ? 0.4 : 1;
    if (!state.tried) return;
    this.weight.set(SILL.x, top - 48, 0, ROBOT * 7.5, `${words.weight} ${ROBOT} N`, [SILL.x - 60, y + 88, "end"]);
    [this.rearUp, this.up].forEach((one, n) => one.set(SILL.x + (n ? 28 : -28), top + 8 + ROBOT * 3.75, 0, -ROBOT * 3.75, n ? words.all.replace("{what}", words.sill).replace("{n}", ROBOT) : "", [SILL.x + 34, y + 88, "start"]));
  }
}
