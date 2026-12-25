// The robot's arm that holds a box, stretched out and still. First with a thermometer, then with the line that the temperature draws.

import { CM, SHOULDER, arm } from "../drawing/arm.js";
import { follow, put, say, svg, text } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { LIMIT, LONGS, ROOM, Servo, heat } from "./heat.js";

const POSES = { near: [115, -5, -70], far: [0, 0, 0], down: [-30, -17, 0] }; // how each part leans, in degrees above the level
const SCENES = {
  "learn-0": { at: [286, 340], size: 1, pace: 1.2 }, // where the shoulder is, and how many minutes pass in a second
  "learn-5": { at: [176, 120], size: 0.6, pace: 2, chart: true },
};
const CHART = { left: 96, right: 770, foot: 636, top: 306, low: 20, high: 110, minutes: 20 };
const EVERY = 0.05; // min between two points of the line

export class Hold {
  servo = new Servo();
  now = { pose: [...POSES.near], drop: 0 };

  /** `letGo()` hears that the servo has become too hot. */
  constructor(words, state, letGo) {
    Object.assign(this, { words, state, letGo });
    this.arm = arm(LONGS);
    this.steam = waves({ count: 3, gap: 24 });
    this.rig = svg("g", {}, this.arm.node, svg("g", { transform: "translate(0 -46)" }, this.steam.node));
    this.table = svg("rect", { class: "table-top", width: 1500, height: 18, rx: 4 });
    this.glass = thermometer({ x: 70, foot: 620, tall: 420, low: 20, high: 90, limit: LIMIT });
    this.chart = chart(words);
    this.clock = text(0, 0, "", { class: "clock" });
    this.node = svg("svg", { class: "hold-picture", viewBox: "0 0 800 700", role: "group" }, this.table, this.rig, svg("g", { class: "in-glass" }, this.glass.node), svg("g", { class: "in-chart" }, this.chart.node), this.clock);
  }

  open(key) {
    this.scene = SCENES[key];
    this.servo.degrees = ROOM;
    this.gone = 0;
    this.chart.clear();
    this.node.classList.toggle("has-chart", Boolean(this.scene.chart));
    this.now.pose = [...(this.scene.chart ? POSES.far : POSES.near)];
  }

  update(seconds) {
    const { scene, state, now, servo } = this;
    const { at: [x, y], size, pace, chart: drawn } = scene;
    const minutes = seconds * pace;
    if (state.holding || drawn) this.gone += minutes;
    if (servo.hold(state.holding ? state.load : 0, minutes) && state.holding) this.letGo();

    const goal = state.holding ? POSES.far : state.fallen || drawn ? POSES.down : POSES.near;
    now.pose = now.pose.map((one, n) => follow(one, goal[n], seconds * (state.fallen ? 11 : 3.5)));
    this.rig.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    for (const [name, value] of Object.entries({ x: x - 126 * size, y: y + SHOULDER * size })) this.table.setAttribute(name, value);
    this.arm.pose(now.pose);
    this.arm.heat(Math.max(0, Math.min(1, (servo.degrees - LIMIT + 8) / 8)));
    this.steam.move(state.holding ? heat(state.load, 1) * 1.2 : 0, seconds);
    this.node.classList.toggle("hot", servo.degrees > LIMIT);

    if (drawn) this.chart.go(this.gone, servo.degrees);
    else this.glass.show(servo.degrees);
    const held = !drawn && (state.holding || state.fallen);
    put(this.clock, x + 20 * CM, y + SHOULDER + 74, held ? this.words.minutes.replace("{n}", this.gone.toFixed(1)) : "");
  }
}

/** The temperature against the time, with the limit as a line. It moves on when it has filled the picture. */
function chart(words) {
  const { left, right, foot, top, low, high, minutes } = CHART;
  const at = (degrees) => foot - ((degrees - low) / (high - low)) * (foot - top);
  const [line, dot, value] = [svg("path", { class: "chart-line" }), svg("circle", { class: "chart-dot", r: 11 }), text(0, 0, "", { class: "degrees", "text-anchor": "end" })];
  let points = [];
  return {
    node: svg("g", { class: "chart" }, svg("rect", { class: "too-hot", x: left, y: top, width: right - left, height: at(LIMIT) - top }), svg("path", { class: "chart-axes", d: `M${left} ${top}V${foot}H${right}` }),
      [ROOM, 50, 90].map((degrees) => text(left - 12, at(degrees) + 9, String(degrees), { class: "chart-word", "text-anchor": "end" })), svg("path", { class: "limit-line", d: `M${left} ${at(LIMIT)}H${right}` }),
      text(left - 12, at(LIMIT) + 9, String(LIMIT), { class: "chart-word limit-words", "text-anchor": "end" }), text(left - 12, top - 16, "°C", { class: "chart-word", "text-anchor": "end" }), text(right, foot + 38, words.time, { class: "chart-word", "text-anchor": "end" }), line, dot, value),
    clear: () => (points = []),
    go(gone, degrees) {
      if (!points.length || gone - points.at(-1)[0] >= EVERY) points.push([gone, degrees]);
      const from = Math.max(0, gone - minutes * 0.86);
      points = points.filter(([when]) => when >= from - EVERY);
      const place = ([when, warm]) => [left + ((when - from) / minutes) * (right - left), at(warm)];
      const [x, y] = place([gone, degrees]);
      line.setAttribute("d", `M${[...points.map(place), [x, y]].map((one) => one.map((n) => n.toFixed(1)).join(" ")).join("L")}`);
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      value.setAttribute("x", right - 4);
      value.setAttribute("y", top - 16);
      say(value, `${Math.round(degrees)} °C`);
    },
  };
}
