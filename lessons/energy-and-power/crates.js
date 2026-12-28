// Force times way as an area: a crate that is pulled over a floor, a robot that is stopped by its brake, and a crate that a winch lifts in more or less time.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { area, distance } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { clock } from "../drawing/lane.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { HOIST, LIFTED, MOVER, show, stopping } from "./energy.js";

const crate = (wide, high) => svg("g", {}, svg("rect", { class: "crate-body", x: -wide / 2, y: -high, width: wide, height: high, rx: 6 }), svg("path", { class: "crate-boards", d: `M${-wide / 2} ${-high * 0.68}h${wide}M${-wide / 2} ${-high * 0.35}h${wide}` }));

export class Work {
  now = { gone: 0, pull: 4, way: 3 };

  constructor(words, state) {
    this.state = state;
    this.crate = svg("g", {}, crate(96, 78));
    this.rope = svg("path", { class: "pull-rope" });
    this.hand = pushing();
    this.arrow = force("own");
    this.area = area("own-work");
    this.far = distance();
    this.up = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "work-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "wood", x: -900, y: 250, width: 2600, height: 24 }), this.crate, this.rope, this.hand, this.arrow.node, this.area.node, this.far.node, this.up);
  }

  open() {
    Object.assign(this.now, { gone: 0, pull: this.state.pull, way: this.state.way });
  }

  update(seconds) {
    const { now, state } = this;
    now.pull = follow(now.pull, state.pull, seconds * 7);
    now.way = follow(now.way, state.way, seconds * 7);
    now.gone += seconds * 1.4;
    if (now.gone > state.way + 1.4) now.gone = 0;
    const gone = Math.min(now.way, now.gone);
    const M = 84; // units for 1 m
    const x = 150 + gone * M;
    this.crate.setAttribute("transform", `translate(${x - 48} 250)`);
    const long = 20 + now.pull * 7;
    const end = x + Math.max(60, long + 20);
    this.rope.setAttribute("d", `M${x} 206H${end}`);
    this.hand.setAttribute("transform", `translate(${end} 206) rotate(-90)`);
    this.arrow.set(x, 206, long, 0, `${state.pull} N`, [x + long / 2 + 6, 172]);
    this.area.set(150, 340, gone * M, now.pull * 26, gone > now.way - 0.02 ? `${show(state.pull * state.way)} J` : "", 90, [M, 26]);
    put(this.up, 132, 340 + (now.pull * 26) / 2 + 10, `${state.pull} N`, "end");
    this.far.set(150, 150 + now.way * M, 340 + now.pull * 26 + 56, `${state.way} m`);
  }
}

/** The robot of 2 kg brakes with 4 N. The work of its brake grows under it as an area. */
export class Brake {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.robot = robot();
    this.own = svg("g", {}, this.robot.node);
    this.line = svg("path", { class: "brake-line", d: "M210 250v-150" });
    this.arrow = force("push");
    this.area = area("push");
    this.far = distance();
    this.speed = text(640, 90, "", { class: "speed-words" });
    this.up = text(192, 410, "4 N", { class: "pull-name", "text-anchor": "end" });
    this.node = svg("svg", { class: "brake-picture", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "wood", x: -900, y: 258, width: 2600, height: 24 }), this.line, this.own, this.arrow.node, this.area.node, this.far.node, this.speed, this.up);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state } = this;
    if (now.fast !== state.fast) Object.assign(now, { fast: state.fast, time: 0 });
    const { way, energy, time } = stopping(state.fast);
    now.time += seconds * 0.7;
    const lead = 0.8 / state.fast;
    if (now.time > lead + time + 1.2) now.time = 0;
    const t = now.time - lead;
    const M = 210; // units for 1 m
    const speed = t < 0 ? state.fast : Math.max(0, state.fast - (state.fast / time) * t);
    const gone = t < 0 ? t * state.fast : speed > 0 ? state.fast * t - ((state.fast / time) * t * t) / 2 : way;
    const nose = 210 + gone * M;
    const size = 0.62;
    this.own.setAttribute("transform", `translate(${nose - 92 * size} 258) scale(${size})`);
    this.robot.turn(nose / (ROBOT_WHEEL * size));
    const brakes = t > 0 && speed > 0;
    if (brakes) this.arrow.set(nose + 82, 243, -64, 0, `${MOVER.brake} N`, [nose + 52, 214]);
    else this.arrow.none();
    this.area.set(210, 340, Math.max(0, gone) * M, 120, speed === 0 ? `${show(energy)} J` : "", 90, [M, 30]);
    this.far.set(210, 210 + way * M, 520, `${show(way)} m`);
    put(this.speed, 640, 90, `${show(speed, 1)} m/s`);
  }
}

/** A winch lifts a crate by 1 m, in as many seconds as one likes. Or it lifts the box of the question. */
export class Winch {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.crate = svg("g", {}, crate(130, 96));
    this.weight = text(0, 0, "", { class: "weight-word" });
    this.rope = svg("path", { class: "pull-rope" });
    this.drum = svg("g", {}, svg("circle", { class: "drum", r: 40 }), svg("path", { class: "drum-spoke", d: "M0 -30V30M-30 0H30" }));
    this.high = distance();
    this.marks = svg("path", { class: "brake-line" });
    this.up = text(0, 0, "", { class: "pull-name", "text-anchor": "start" });
    this.clock = clock({ x: 700, y: 90 });
    this.watts = text(600, 420, "", { class: "speed-words" });
    this.box = svg("rect", { class: "power" });
    this.node = svg("svg", { class: "winch-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "floor", d: "M-900 620H1700" }), svg("rect", { class: "holder", x: 210, y: 60, width: 170, height: 34, rx: 6 }), this.marks, this.rope, svg("g", { transform: "translate(295 130)" }, this.drum), this.crate, this.weight, this.up, this.clock.node, this.box, this.watts);
  }

  open(key) {
    this.asks = key === "practice-0";
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state, asks } = this;
    const time = asks ? 2 : state.secs;
    if (now.of !== time) Object.assign(now, { of: time, time: 0 });
    now.time = !asks || state.told ? now.time + seconds : 0;
    if (now.time > time + 1.3) now.time = 0;
    const share = Math.min(1, now.time / time);
    const lift = 300; // units for the whole height
    const y = 620 - share * lift;
    this.crate.setAttribute("transform", `translate(295 ${y})`);
    put(this.weight, 295, y - 36, asks ? `${LIFTED.mass} kg` : `${HOIST.weight} N`);
    this.rope.setAttribute("d", `M295 170V${y - 96}`);
    this.drum.setAttribute("transform", `rotate(${(share * lift * 180) / Math.PI / 40})`);
    this.marks.setAttribute("d", `M130 ${620 - lift}H460`);
    put(this.up, 130, 620 - lift - 14, asks ? `${LIFTED.high} m` : `${HOIST.high} m`, "start");
    this.clock.node.style.display = asks ? "none" : "";
    this.clock.show(Math.min(time, now.time));
    const watts = 20 / time;
    const side = Math.sqrt(watts) * 42; // so that its area is the power
    for (const [name, value] of Object.entries({ x: 600 - side / 2, y: 500 - side / 2, width: side, height: side })) this.box.setAttribute(name, value);
    this.box.style.opacity = asks ? 0 : 1;
    put(this.watts, 600, 500 - side / 2 - 24, asks ? "" : `${show(watts, 1)} W`);
  }
}
