// A robot starts, drives and rolls to a stop, and above it the current of its motor is drawn against the time.

import { put, short, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, SLOW, robot } from "../drawing/robot.js";
import { Circuit, FREE_CURRENT, PAIRS } from "../h-bridge/circuit.js";
import { STALL_CURRENT, climb, inAmps, needs } from "./motor.js";

const CHART = { left: 110, right: 760, foot: 372, top: 92, seconds: 4 };
const [FLOOR, FROM, SIZE] = [628, 150, 1.25]; // y of the floor, x where the robot starts, and its size
const [OFF, LAST, PAUSE] = [2, 4, 1.4]; // s: when it is switched off, when the run is over, and how long it then waits
const x = (seconds) => CHART.left + (seconds / CHART.seconds) * (CHART.right - CHART.left);
const y = (amps) => CHART.foot - (amps / STALL_CURRENT) * (CHART.foot - CHART.top);

export class Start {
  constructor(words, state) {
    this.state = state;
    this.robot = robot();
    this.lamp = svg("circle", { class: "robot-lamp", cx: -36, cy: -126, r: 10 });
    this.rider = svg("g", {}, this.lamp, this.robot.node);
    this.line = svg("path", { class: "chart-line" });
    this.peak = text(0, 0, "", { class: "volts" });
    this.steady = text(0, 0, "", { class: "volts" });
    this.question = text((CHART.left + CHART.right) / 2, 262, "?", { class: "ask-mark" });
    this.node = svg("svg", { class: "start-picture", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "chart" }, svg("path", { class: "chart-axes", d: `M${CHART.left} ${CHART.top - 26}V${CHART.foot}H${CHART.right}` }), this.line), this.question,
      text(CHART.left, CHART.top - 44, words.current, { class: "chart-name" }), text(CHART.right, CHART.foot + 40, words.time, { class: "chart-name", "text-anchor": "end" }), this.peak, this.steady,
      svg("path", { class: "floor", d: `M-900 ${FLOOR}H1700` }), this.rider);
  }

  open() {
    this.done = null;
    this.begin();
    if (this.state.answered) while (this.time < LAST) this.pass(0.02); // answered before: the line stands there at once
  }

  begin() {
    this.motor = Object.assign(new Circuit(), { on: PAIRS.forward, load: needs(climb(0)) - FREE_CURRENT });
    Object.assign(this, { time: 0, points: [[0, 0], [0, STALL_CURRENT]] });
  }

  /** Runs once more and draws. Resolves when the robot has stopped. */
  run() {
    this.begin();
    return new Promise((done) => (this.done = done));
  }

  pass(seconds) {
    if (this.time < LAST) {
      if (this.time < OFF && this.time + seconds >= OFF) {
        this.motor.set({ on: PAIRS.coast });
        this.points.push([OFF, this.motor.amps], [OFF, 0]);
      }
      this.motor.step(seconds);
      this.points.push([Math.min(LAST, this.time + seconds), this.motor.amps]);
    }
    this.time += seconds;
  }

  update(seconds) {
    this.pass(seconds);
    const { time, motor, points, state: { answered } } = this;
    if (time >= LAST && this.done) {
      this.done();
      this.done = null;
    }
    if (time > LAST + PAUSE) this.begin();
    const angle = motor.angle * SLOW;
    this.robot.turn(angle);
    this.rider.setAttribute("transform", `translate(${(FROM + angle * ROBOT_WHEEL * SIZE).toFixed(1)} ${FLOOR}) scale(${SIZE})`);
    this.lamp.classList.toggle("on", time < OFF);
    this.question.style.opacity = answered ? 0 : 1;
    this.line.setAttribute("d", answered ? `M${points.map(([when, amps]) => `${x(when).toFixed(1)} ${y(amps).toFixed(1)}`).join("L")}` : "");
    put(this.peak, x(0) + 26, y(STALL_CURRENT) + 4, answered ? `${short(STALL_CURRENT)} A` : "", "start");
    const level = points.findLast(([when]) => when > OFF - 0.3 && when < OFF)?.[1];
    put(this.steady, x(OFF) - 8, y(level ?? 0) - 22, answered && level ? `${inAmps(needs(climb(0)))} A` : "", "end"); // what it settles at, a hair below what it is after two seconds
  }
}
