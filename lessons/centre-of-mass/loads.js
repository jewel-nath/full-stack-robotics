// What moves the robot's weight while it works: an arm that holds something far out, and the brake.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { centre } from "../drawing/force.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { BRAKE, HALF, HIGH, LOW, braked, centreOf, reached } from "./mass.js";
import { CM, LYING, plumb, tower } from "./tower.js";

const FLOOR = 560;
const ARM = { x: 190, size: 1.92, high: 292 }; // the robot with the arm: its middle, its size, and how high its arm is
const PIVOT = ARM.x + HALF * CM; // x of its front wheels
const DROP = 11; // degrees that it tips until the load lies on the floor
const [X, SIZE] = [360, 0.98]; // the robot that brakes
const ROUND = 5.2; // seconds until it brakes again
const CRUISE = 1; // s that it drives evenly before that

export class Loads {
  now = { reach: 20, load: 1, drop: 0, up: 24, brake: 0, lean: 0, speed: 1, gone: 0, time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.boards = svg("path", { class: "wood-lines" });
    this.floor = svg("g", { transform: `translate(0 ${FLOOR})` }, svg("rect", { class: "wood", x: -900, y: 0, width: 2600, height: 26 }), this.boards);
    this.robot = robot();
    this.beam = svg("rect", { class: "arm-part", y: -ARM.high - 11, height: 22, rx: 10 });
    this.box = svg("g", {}, svg("rect", { class: "crate-body", rx: 6 }), text(0, 0, "", { class: "block-word" }));
    this.mark = svg("g", {}, centre());
    this.reacher = svg("g", {}, svg("g", { transform: `scale(${ARM.size})` }, this.robot.node), svg("rect", { class: "arm-motor", x: -30, y: -ARM.high - 20, width: 60, height: 70, rx: 9 }), this.beam, this.box, this.mark);
    this.string = plumb();
    this.edge = svg("circle", { class: "hinge", cx: PIVOT, cy: FLOOR, r: 12 });
    this.arm = svg("g", {}, this.reacher, this.string.node, this.edge);
    this.tower = tower();
    this.plate = svg("rect", { class: "steel", x: -110, y: -436, width: 220, height: 24, rx: 4 });
    this.tower.node.append(this.plate);
    this.stopper = svg("g", {}, this.tower.node);
    this.back = force("push");
    this.wheel = svg("circle", { class: "hinge", cx: X + HALF * CM * SIZE, cy: FLOOR, r: 12 });
    this.nut = plumb();
    this.hanging = svg("g", {}, this.nut.node);
    this.says = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "loads-picture", viewBox: "0 0 800 700", role: "group" }, this.floor, this.arm, this.stopper, this.wheel, this.hanging, this.back.node, this.says);
  }

  open(key) {
    const { state } = this;
    this.key = key;
    this.reaches = key === "learn-9";
    this.asks = key === "practice-0";
    this.arm.style.display = this.reaches ? "" : "none";
    this.stopper.style.display = this.reaches ? "none" : "";
    this.plate.style.display = "none";
    this.back.none();
    this.hanging.style.display = this.wheel.style.display = this.reaches || this.asks ? "none" : "";
    put(this.says, 0, 0, "");
    this.planks(0);
    Object.assign(this.now, { reach: state.reach, load: state.load, drop: 0, up: this.asks ? HIGH : state.up, brake: state.brake, lean: 0, fall: 0, speed: 1, gone: 0, time: 0 });
  }

  planks(gone) {
    this.boards.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - (gone % 200) + n * 200).toFixed(1)} 0v26`).join(""));
  }

  update(seconds) {
    const { now, state } = this;
    now.time += seconds;
    for (const name of ["reach", "load", "brake"]) now[name] = follow(now[name], state[name], seconds * 7);
    if (this.reaches) this.hold(seconds);
    else if (this.asks) this.stop(seconds);
    else this.slow(seconds);
  }

  hold(seconds) {
    const { now, state, words } = this;
    const falls = reached(state.load, state.reach) > HALF + 0.01;
    now.drop = follow(now.drop, falls ? DROP : 0, seconds * 5);
    const out = now.reach * CM;
    this.beam.setAttribute("x", -20);
    this.beam.setAttribute("width", out + 20);
    const side = 58 + now.load * 16;
    const [box, name] = this.box.children;
    for (const [key, value] of Object.entries({ x: out - side / 2, y: -ARM.high + 8, width: side, height: side })) box.setAttribute(key, value);
    put(name, out, -ARM.high + side / 2 + 18, `${state.load} kg`);
    const x = reached(now.load, now.reach) * CM;
    const high = 150;
    this.mark.setAttribute("transform", `translate(${x.toFixed(1)} ${-high}) scale(1.7)`);
    this.reacher.setAttribute("transform", `rotate(${now.drop.toFixed(2)} ${PIVOT} ${FLOOR}) translate(${ARM.x} ${FLOOR})`);
    const lean = (now.drop * Math.PI) / 180;
    const [dx, dy] = [ARM.x + x - PIVOT, -high];
    this.string.set(PIVOT + dx * Math.cos(lean) - dy * Math.sin(lean), FLOOR + dx * Math.sin(lean) + dy * Math.cos(lean), FLOOR - 2);
    put(this.says, 400, 64, falls ? words.over : "");
  }

  /** It drives and brakes again and again. While it slows down, its string swings forwards. */
  slow(seconds) {
    const { now, state, words } = this;
    now.up = follow(now.up, state.up, seconds * 7);
    this.tower.set({ up: now.up });
    const { high } = this.tower.own;
    const { falls, swing } = braked(state.brake, centreOf(0, state.up).high);
    const brakes = now.time > CRUISE && now.speed > 0;
    if (brakes) now.speed = Math.max(0, now.speed - (0.1 + state.brake * 0.03) * seconds);
    if (now.speed === 0) now.rest = (now.rest ?? 0) + seconds;
    if (now.rest > 1.4) Object.assign(now, { speed: 1, rest: 0, time: 0 });
    now.swing = follow(now.swing ?? 0, brakes ? swing : 0, seconds * 6);
    now.lean = follow(now.lean, brakes && falls ? 13 : 0, seconds * (falls ? 1.8 : 6));
    const way = 260 * now.speed * seconds;
    now.gone += way;
    this.planks(now.gone);
    this.tower.turn(now.gone * 0.006);
    this.tower.lean(now.lean);
    this.stopper.setAttribute("transform", `translate(${X} ${FLOOR}) scale(${SIZE})`);
    const [cx, cy] = this.tower.at(0, high, now.lean).map((one) => one * SIZE);
    this.hanging.setAttribute("transform", `translate(${(X + cx).toFixed(1)} ${(FLOOR + cy).toFixed(1)}) rotate(${(-now.swing).toFixed(1)})`);
    this.nut.set(0, 0, -cy / Math.cos((now.swing * Math.PI) / 180) - 2);
    const front = X + HALF * CM * SIZE;
    if (brakes) this.back.set(front + 40 + state.brake * 14, FLOOR - 14, -state.brake * 14, 0, `${state.brake} N`, [front + 56 + state.brake * 14, FLOOR - 4, "start"]);
    else this.back.none();
    put(this.says, 400, 64, brakes ? (falls ? words.lifts : words.brakes) : "");
  }

  /** Practice: a robot with a high mast stops, and what was chosen is built into it. */
  stop(seconds) {
    const { now, state } = this;
    const low = state.told;
    this.plate.style.display = state.picked === 1 ? "" : "none";
    this.tower.set({ up: low ? LOW : HIGH });
    const { falls } = braked(BRAKE, centreOf(0, low ? LOW : HIGH).high);
    const t = now.time % ROUND;
    if (t < (now.last ?? 0)) Object.assign(now, { fall: 0, lean: 0 });
    now.last = t;
    const part = Math.min(1, t / 1.8);
    const x = -190 + 440 * (part * (2 - part));
    if (falls && t > 1) {
      now.fall += (26 + now.lean * 3) * seconds;
      now.lean = Math.min(LYING, now.lean + now.fall * seconds);
    }
    this.tower.turn((x / ROBOT_WHEEL) * 0.6);
    this.tower.lean(now.lean);
    this.stopper.setAttribute("transform", `translate(${x.toFixed(1)} ${FLOOR}) scale(${SIZE})`);
  }
}
