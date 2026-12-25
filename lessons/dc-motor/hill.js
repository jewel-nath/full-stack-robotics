// A small robot on a floor that can be tilted, and two bars that go opposite ways: its speed, and the current of each of its motors.

import { Flow, follow, pace, put, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, SLOW, robot } from "../drawing/robot.js";
import { FREE_SPEED } from "../h-bridge/circuit.js";
import { STALL_CURRENT, climb, inAmps, inRpm, runs } from "./motor.js";

const [X, Y, SIZE] = [390, 560, 1.7]; // where the robot stands, and how large it is
const BAR = { left: 190, long: 350 };
const LEVEL = 290; // units: how far the dashed level line goes

export class Hill {
  now = { slope: 0, rpm: 0, amps: 0 };
  gone = 0;
  angle = 0; // of the wheels, in rad

  constructor(words, state) {
    this.state = state;
    this.robot = robot();
    this.marks = svg("path", { class: "marks", d: Array.from({ length: 60 }, (_, n) => `M${n * 40 - 1200} 3v11`).join("") });
    this.ground = svg("g", {}, svg("rect", { class: "earth", x: -1600, y: 0, width: 3200, height: 1500 }), svg("path", { class: "floor", d: "M-1600 0H1600" }), svg("g", { transform: `scale(${SIZE})` }, this.marks, this.robot.node));
    this.level = svg("path", { class: "level" });
    this.degrees = text(0, 0, "", { class: "volts", "text-anchor": "start" });
    this.bars = { speed: bar(words.speed, 74), current: bar(words.current, 146) };
    this.flow = new Flow();
    this.flow.along(`M${BAR.left} 146H${BAR.left + BAR.long}`);
    this.node = svg("svg", { class: "hill-picture", viewBox: "0 0 800 700", role: "group" }, this.ground, this.level, this.degrees, this.bars.speed.node, this.bars.current.node, this.flow.node);
  }

  open() {
    this.now.slope = this.state.slope;
    Object.assign(this.now, runs(climb(this.state.slope)));
  }

  update(seconds) {
    const { now, state, bars } = this;
    now.slope = follow(now.slope, state.slope, seconds * 7);
    const goal = runs(climb(now.slope));
    for (const name of ["rpm", "amps"]) now[name] = follow(now[name], goal[name], seconds * 5);
    this.angle += (now.rpm / 30) * Math.PI * SLOW * seconds;
    this.robot.turn(this.angle);
    this.marks.setAttribute("transform", `translate(${(-(this.angle * ROBOT_WHEEL) % 40).toFixed(2)} 0)`);
    this.ground.setAttribute("transform", `translate(${X} ${Y}) rotate(${(-now.slope).toFixed(2)})`);

    const lean = (now.slope * Math.PI) / 180;
    const steep = now.slope > 1;
    this.level.setAttribute("d", steep ? `M${X} ${Y}H${X + LEVEL + 60}M${X + LEVEL} ${Y}A${LEVEL} ${LEVEL} 0 0 0 ${(X + LEVEL * Math.cos(lean)).toFixed(1)} ${(Y - LEVEL * Math.sin(lean)).toFixed(1)}` : "");
    put(this.degrees, X + LEVEL + 14, Y + 40, steep ? `${Math.round(now.slope)}°` : "", "start");

    bars.speed.show(now.rpm / FREE_SPEED, `${inRpm(now.rpm)} rpm`);
    bars.current.show(now.amps / STALL_CURRENT, `${inAmps(now.amps)} A`);
    this.flow.hole = [(BAR.long * now.amps) / STALL_CURRENT - 4, Infinity]; // no bead outside the bar
    this.flow.move(pace(now.amps) * seconds);
  }
}

/** A bar with its name before it and its value behind the place where it is full. */
function bar(name, y) {
  const [full, value] = [svg("path", { class: "bar" }), text(BAR.left + BAR.long + 26, y + 11, "", { class: "volts", "text-anchor": "start" })];
  return {
    node: svg("g", {}, svg("path", { class: "bar-back", d: `M${BAR.left} ${y}h${BAR.long}` }), full, text(BAR.left - 30, y + 10, name, { "text-anchor": "end" }), value),
    show(part, words) {
      full.setAttribute("d", part > 0.004 ? `M${BAR.left} ${y}h${(BAR.long * Math.min(1, part)).toFixed(1)}` : "");
      put(value, BAR.left + BAR.long + 26, y + 11, words, "start");
    },
  };
}
