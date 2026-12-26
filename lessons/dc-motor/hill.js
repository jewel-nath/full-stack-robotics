// A small robot on a floor that can be tilted, and what goes on in each of its motors, as bars: first only its speed and its current, which go opposite
// ways, and later, with numbers, the back-EMF between them, which explains it.

import { Fade, Flow, follow, pace, put, svg, text } from "../drawing/draw.js";
import { ROBOT_WHEEL, SLOW, robot } from "../drawing/robot.js";
import { BATTERY, FREE_SPEED } from "../h-bridge/circuit.js";
import { STALL_CURRENT, climb, inAmps, inRpm, inVolts, own, runs } from "./motor.js";

const [X, Y, SIZE] = [390, 560, 1.7]; // where the robot stands, and how large it is
const BAR = { left: 204, long: 350 };
const ROWS = { false: { speed: 74, current: 146 }, true: { speed: 52, own: 120, current: 188 } }; // y of the bars, without and with the back-EMF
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
    this.fade = new Fade([BAR.left, 0], [BAR.left + BAR.long, 0]);
    this.fade.set(0, 1);
    this.bars = { speed: bar("speed", words.speed), own: bar("own-volts", words.own), current: bar("current", words.current) };
    this.bars.own.full.style.stroke = this.fade.paint;
    this.flow = new Flow();
    this.node = svg("svg", { class: "hill-picture", viewBox: "0 0 800 700", role: "group" }, this.fade.node, this.ground, this.level, this.degrees, Object.values(this.bars).map((one) => one.node), this.flow.node);
  }

  /** `explained` adds the back-EMF, and the numbers. */
  open(key) {
    this.explained = key !== "learn-0";
    const rows = ROWS[this.explained];
    for (const [name, one] of Object.entries(this.bars)) {
      one.node.style.display = name in rows ? "" : "none";
      if (name in rows) one.put(rows[name]);
    }
    this.flow.along(`M${BAR.left} ${rows.current}H${BAR.left + BAR.long}`);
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

    const says = (words) => (this.explained ? words : "");
    bars.speed.show(now.rpm / FREE_SPEED, says(`${inRpm(now.rpm)} rpm`));
    bars.own.show(own(now.rpm) / BATTERY, says(`${inVolts(own(now.rpm))} V`));
    bars.current.show(now.amps / STALL_CURRENT, says(`${inAmps(now.amps)} A`));
    this.flow.hole = [(BAR.long * now.amps) / STALL_CURRENT - 4, Infinity]; // no bead outside the bar
    this.flow.move(pace(now.amps) * seconds);
  }
}

/** A bar with its name before it and its value behind the place where it is full. */
function bar(kind, name) {
  const [back, full] = [svg("path", { class: "bar-back" }), svg("path", { class: `bar ${kind}` })];
  const [title, value] = [text(BAR.left - 26, 0, name, { "text-anchor": "end" }), text(0, 0, "", { class: "volts" })];
  let y = 0;
  return {
    full,
    node: svg("g", {}, back, full, title, value),
    put(at) {
      y = at;
      back.setAttribute("d", `M${BAR.left} ${y}h${BAR.long}`);
      title.setAttribute("y", y + 10);
    },
    show(part, words) {
      full.setAttribute("d", part > 0.004 ? `M${BAR.left} ${y}h${(BAR.long * Math.min(1, part)).toFixed(1)}` : "");
      put(value, BAR.left + BAR.long + 26, y + 11, words, "start");
    },
  };
}
