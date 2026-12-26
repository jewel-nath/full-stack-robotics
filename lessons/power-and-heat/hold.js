// The robot's arm that holds a box, stretched out and still. First with a thermometer, then with the line that the temperature draws: one for each load,
// all of them from the same cool start, so that one can compare where they end.

import { CM, SHOULDER, arm } from "../drawing/arm.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { LIMIT, LONGS, ROOM, Servo, heat, holding } from "./heat.js";

const POSES = { near: [115, -5, -70], far: [0, 0, 0], down: [-30, -17, 0] }; // how each part leans, in degrees above the level
const SCENES = {
  "learn-0": { at: [300, 340], size: 1, pace: 1 }, // where the shoulder is, and how many minutes pass in a second
  "learn-10": { at: [176, 120], size: 0.6, pace: 3, chart: true },
};
const CHART = { left: 96, right: 760, foot: 624, top: 306, low: 20, high: 100, minutes: 15, every: 5 };
const STEP = 0.05; // min between two points of a line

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
    this.glass = thermometer({ x: 76, foot: 620, tall: 420, low: 20, high: 90, limit: LIMIT });
    this.chart = chart(words);
    this.clock = text(0, 0, "", { class: "clock" });
    this.grams = text(0, 0, "", { class: "side" });
    this.name = svg("g", { class: "in-glass" }, svg("path", { class: "points-at" }), text(0, 0, words.names.servo, { class: "servo-name", "text-anchor": "end" }));
    this.node = svg("svg", { class: "hold-picture", viewBox: "0 0 800 700", role: "group" }, this.table, this.rig, svg("g", { class: "in-glass" }, this.glass.node), svg("g", { class: "in-chart" }, this.chart.node), this.name, this.clock, this.grams);
  }

  open(key) {
    this.scene = SCENES[key];
    this.chart.clear();
    this.start();
    this.node.classList.toggle("has-chart", Boolean(this.scene.chart));
    this.now.pose = [...(this.scene.chart ? POSES.far : POSES.near)];
  }

  /** The servo is cool again, and the clock begins anew. */
  start() {
    this.servo.degrees = ROOM;
    this.gone = 0;
    if (this.scene.chart) this.chart.begin(this.words.grams.replace("{n}", this.state.grams), holding(this.state.grams).load);
  }

  update(seconds) {
    const { scene, state, now, servo } = this;
    const { at: [x, y], size, pace, chart: drawn } = scene;
    const minutes = seconds * pace;
    const { load, amps } = holding(state.grams);
    if (state.holding || drawn) this.gone += minutes;
    if (servo.hold(state.holding ? load : 0, minutes) && state.holding) this.letGo();

    const goal = state.holding ? POSES.far : state.fallen || drawn ? POSES.down : POSES.near;
    now.pose = now.pose.map((one, n) => follow(one, goal[n], seconds * (state.fallen ? 11 : 3.5)));
    this.rig.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    for (const [name, value] of Object.entries({ x: x - 126 * size, y: y + SHOULDER * size })) this.table.setAttribute(name, value);
    const [boxX, boxY] = this.arm.pose(now.pose);
    this.arm.heat(Math.max(0, Math.min(1, (servo.degrees - LIMIT + 8) / 8)));
    this.steam.move(state.holding ? heat(amps, 1) * 1.6 : 0, seconds);
    this.node.classList.toggle("hot", servo.degrees > LIMIT);
    put(this.grams, x + boxX * size + (drawn ? 74 : 0), y + boxY * size + (drawn ? 9 : 62), this.words.grams.replace("{n}", state.grams));

    if (drawn) this.chart.go(this.gone, servo.degrees);
    else this.glass.show(servo.degrees);
    const held = !drawn && (state.holding || state.fallen);
    put(this.clock, x + 20 * CM, y + SHOULDER + 74, held ? this.words.minutes.replace("{n}", this.gone.toFixed(1)) : "");
    this.name.firstChild.setAttribute("d", `M${x - 66} ${y}H${x - 24}`);
    for (const [name, value] of Object.entries({ x: x - 74, y: y + 9 })) this.name.lastChild.setAttribute(name, value);
  }
}

/** The temperature against the time, with the limit as a line. Each load draws a line of its own, and those before it stay, pale. */
function chart(words) {
  const { left, right, foot, top, low, high, minutes, every } = CHART;
  const at = (degrees) => foot - ((degrees - low) / (high - low)) * (foot - top);
  const over = (when) => left + (when / minutes) * (right - left);
  const path = (points) => `M${points.map(([when, warm]) => `${over(when).toFixed(1)} ${Math.max(top, at(warm)).toFixed(1)}`).join("L")}`;
  const [old, line, dot, value] = [svg("g", {}), svg("path", { class: "chart-line" }), svg("circle", { class: "chart-dot", r: 11 }), text(0, 0, "", { class: "degrees", "text-anchor": "end" })];
  let [points, name, load, lines] = [[], "", 0, new Map()];

  /** How the line of this load goes until the picture ends: up to its end, or to the limit. */
  const whole = () => {
    const servo = new Servo();
    const all = [[0, ROOM]];
    for (let when = STEP; when <= minutes; when += STEP) {
      const over = servo.hold(load, STEP);
      all.push([when, servo.degrees]);
      if (over) break;
    }
    return all;
  };
  const draw = () => old.replaceChildren(...[...lines].filter(([one]) => one !== name).map(([one, all]) => {
    const [when, warm] = all.at(-1);
    const ended = warm <= LIMIT; // it stays below the limit
    return svg("g", { class: "old-line" }, svg("path", { d: path(all) }), text(ended ? right - 6 : over(when) + 10, ended ? at(warm) + 34 : at(LIMIT) - 14, one, { class: "chart-word", "text-anchor": ended ? "end" : "start" }));
  }));
  return {
    node: svg("g", { class: "chart" }, svg("rect", { class: "too-hot", x: left, y: top, width: right - left, height: at(LIMIT) - top }), svg("path", { class: "chart-axes", d: `M${left} ${top}V${foot}H${right}` }),
      [ROOM, 50, 90].map((degrees) => text(left - 12, at(degrees) + 9, String(degrees), { class: "chart-word", "text-anchor": "end" })), svg("path", { class: "limit-line", d: `M${left} ${at(LIMIT)}H${right}` }),
      text(left - 12, at(LIMIT) + 9, String(LIMIT), { class: "chart-word limit-words", "text-anchor": "end" }), text(left - 12, top - 16, "°C", { class: "chart-word", "text-anchor": "end" }),
      Array.from({ length: minutes / every }, (_, n) => (n + 1) * every).map((when) => [svg("path", { class: "chart-tick", d: `M${over(when)} ${foot}v9` }), text(over(when), foot + 36, when === minutes ? `${when} ${words.time}` : String(when), { class: "chart-word", "text-anchor": when === minutes ? "end" : "middle" })]), old, line, dot, value),
    clear() {
      lines.clear();
      name = "";
    },
    /** A new line begins, and the one before it is drawn to its end. */
    begin(next, its) {
      if (name) lines.set(name, whole());
      [name, load, points] = [next, its, []];
      draw();
    },
    go(gone, degrees) {
      const when = Math.min(minutes, gone);
      if (gone <= minutes && (!points.length || gone - points.at(-1)[0] >= STEP)) points.push([gone, degrees]);
      line.setAttribute("d", path(points.length ? points : [[0, degrees]]));
      const [last, warm] = points.at(-1) ?? [0, degrees];
      dot.setAttribute("cx", over(Math.min(when, last)));
      dot.setAttribute("cy", Math.max(top, at(warm)));
      put(value, right - 4, top - 16, `${Math.round(warm)} °C`, "end");
    },
  };
}
