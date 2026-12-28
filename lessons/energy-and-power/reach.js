// 5 W at the wheels as an area that keeps its size: high and narrow is strong and slow, flat and wide is weak and fast. And how high the energy of one cell lifts the robot.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { HALF, MOTOR, lifts, show } from "./energy.js";

const [FLOOR, SIZE, X] = [210, 0.85, 430];
const [LEFT, FOOT, WIDE, HIGH] = [150, 610, 270, 15]; // where the area stands, and its units for 1 m/s and for 1 N

export class Trade {
  now = { pace: 0.5, gone: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.seams = svg("path", { class: "wood-lines" });
    this.robot = robot();
    this.arrow = force("push");
    this.box = svg("rect", { class: "power", x: LEFT });
    this.curve = svg("path", { class: "same-area", d: `M${Array.from({ length: 60 }, (_, n) => 0.24 + n * 0.0325).map((v) => `${LEFT + v * WIDE} ${FOOT - (MOTOR.watts / v) * HIGH}`).join("L")}` });
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "trade-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 22 }), svg("g", { transform: `translate(0 ${FLOOR})` }, this.seams), svg("g", { transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, this.robot.node), this.arrow.node, this.box, this.curve, svg("path", { class: "chart-axes", d: `M${LEFT} 280V${FOOT}H740` }), text(LEFT - 24, 266, `${names.push}, N`, { class: "bar-name", "text-anchor": "start" }), text(740, FOOT + 76, `${names.speed}, m/s`, { class: "bar-name", "text-anchor": "end" }), this.says);
  }

  open() {
    this.now.pace = this.state.pace;
  }

  update(seconds) {
    const { now, state } = this;
    now.pace = follow(now.pace, state.pace, seconds * 6);
    now.gone += now.pace * 150 * seconds;
    this.seams.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - (now.gone % 200) + n * 200).toFixed(1)} 0v22`).join(""));
    this.robot.turn(now.gone / (ROBOT_WHEEL * SIZE));
    const push = MOTOR.watts / now.pace;
    const long = push * 10;
    this.arrow.set(X - 88 - long, FLOOR - 14, long, 0, `${show(MOTOR.watts / state.pace)} N`, [X - 88 - Math.max(46, long / 2), FLOOR - 44]);
    this.box.setAttribute("y", FOOT - push * HIGH);
    this.box.setAttribute("width", now.pace * WIDE);
    this.box.setAttribute("height", push * HIGH);
    put(this.says[0], LEFT - 16, FOOT - (push * HIGH) / 2 + 10, show(MOTOR.watts / state.pace), "end");
    put(this.says[1], LEFT + (now.pace * WIDE) / 2, FOOT + 38, show(state.pace));
    const inside = now.pace * WIDE > 100 && push * HIGH > 44;
    put(this.says[2], inside ? LEFT + (now.pace * WIDE) / 2 : LEFT + now.pace * WIDE + 16, inside ? FOOT - (push * HIGH) / 2 + 10 : FOOT - push * HIGH - 14, `${MOTOR.watts} W`, inside ? "middle" : "start");
  }
}

const M = 0.4; // units for 1 m of the mountain
const GROUND = 640;

export class Mountain {
  now = { high: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    const top = GROUND - 1400 * M;
    const mountain = svg("path", { class: "mountain", d: `M250 ${GROUND}L330 ${GROUND - 150}L380 ${GROUND - 210}L470 ${GROUND - 400}L520 ${GROUND - 450}L590 ${top}L650 ${GROUND - 430}L700 ${GROUND - 330}L800 ${GROUND - 120}L900 ${GROUND}Z` });
    const tower = svg("path", { class: "tower", d: `M96 ${GROUND}V${GROUND - 150}H106V${GROUND - 235}H114V${GROUND - 290}H120L123 ${GROUND - 828 * M}L126 ${GROUND - 290}H132V${GROUND - 235}H140V${GROUND - 150}H150V${GROUND}Z` });
    this.robot = robot();
    this.own = svg("g", {}, this.robot.node);
    this.level = svg("path", { class: "level-with" });
    this.says = text(0, 0, "", { class: "speed-words" });
    this.node = svg("svg", { class: "mountain-picture", viewBox: "0 0 800 700", role: "group" }, mountain, tower, svg("path", { class: "floor", d: `M-900 ${GROUND}H1700` }), text(24, GROUND + 42, names.tower, { class: "bar-name", "text-anchor": "start" }), this.level, this.own, this.says, svg("g", { transform: "translate(700 60)" }, svg("rect", { class: "holder", x: -44, y: -26, width: 88, height: 52, rx: 8 }), svg("rect", { class: "copper", x: 44, y: -10, width: 8, height: 20, rx: 2 })), text(700, 122, "34 g", { class: "bar-name" }));
    this.way = [[250, 0], [330, 150], [380, 210], [470, 400], [520, 450], [590, 560]]; // the left side of the mountain
  }

  open() {
    this.now.high = 0;
  }

  update(seconds) {
    const { now, state } = this;
    const goal = lifts(state.used === "all" ? 1 : HALF);
    const step = 420 * seconds; // m
    now.high += Math.max(-step, Math.min(step, goal - now.high));
    const up = now.high * M;
    const n = Math.max(1, this.way.findIndex(([, high]) => high >= up));
    const [[x0, y0], [x1, y1]] = [this.way[n - 1], this.way[n]];
    const x = x0 + ((up - y0) / (y1 - y0)) * (x1 - x0);
    const lean = Math.min(58, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI);
    this.own.setAttribute("transform", `translate(${x - 4} ${GROUND - up - 4}) rotate(${-lean}) scale(0.34)`);
    if (now.high !== goal) this.robot.turn(now.high / 14);
    this.level.setAttribute("d", `M40 ${GROUND - up}H${x - 44}`);
    put(this.says, 180, GROUND - up - 18, `${Math.round(now.high)} m`, "start");
  }
}
