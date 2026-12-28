// Where energy goes: from height to motion and back, from the battery through motor and gears to the wheels, and into heat while an arm only holds.

import { arm } from "../drawing/arm.js";
import { put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { wheel } from "../drawing/robot.js";
import { HILL, chain, moving, reached, show } from "./energy.js";

const WHOLE = moving(HILL.mass, reached(HILL.high)); // J

/** A cart in a valley, and three bars: in height, in motion, in heat. */
export class Valley {
  now = { time: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    const [W, H] = [300, 150]; // units from the middle to a slope's upper end, and up there
    this.at = (part) => [400 + part * W, 290 - part * part * H];
    const line = Array.from({ length: 49 }, (_, n) => this.at(-1.2 + n * 0.05));
    const wheels = [-24, 24].map((x) => ({ x, own: wheel(12) }));
    this.wheels = wheels;
    this.cart = svg("g", {}, svg("rect", { class: "crate-body", x: -40, y: -44, width: 80, height: 26, rx: 6 }), wheels.map(({ x, own }) => svg("g", { transform: `translate(${x} -12)` }, own.node)));
    const bars = [["height", "bar-height"], ["motion", "bar-motion"], ["heat", "bar-heat"]];
    this.bars = bars.map(([name, kind], n) => ({ x: 170 + n * 230, box: svg("rect", { class: kind, x: 170 + n * 230 - 55, width: 110 }), value: text(170 + n * 230, 0, "", { class: "pull-name" }), name: text(170 + n * 230, 676, names[name], { class: "bar-name" }) }));
    this.waves = waves({ count: 3 });
    this.warm = svg("g", {}, this.waves.node);
    this.node = svg("svg", { class: "valley-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "wood", d: `M${line.map((one) => one.join(" ")).join("L")}L${line.at(-1)[0]} 330H${line[0][0]}Z` }), this.cart, svg("path", { class: "floor", d: "M60 640H740" }), this.bars.map(({ box, value, name }) => [box, value, name]), this.warm);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state } = this;
    if (now.rubs !== state.rubs) Object.assign(now, { rubs: state.rubs, time: 0 });
    now.time += seconds;
    if (state.rubs && now.time > 17) now.time = 0;
    const left = state.rubs ? Math.exp(-now.time / 3.4) : 1; // of its energy
    const swing = Math.cos(now.time * 1.7);
    const part = -Math.sqrt(left) * swing;
    const [x, y] = this.at(part);
    const lean = (Math.atan2(-2 * part * 150, 300) * 180) / Math.PI;
    this.cart.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})`);
    this.wheels.forEach(({ own }) => own.turn((part * 330) / 12));
    const high = WHOLE * part * part;
    const all = [high, WHOLE * left - high, WHOLE * (1 - left)];
    const [up, warm] = [all[0], all[2]].map((one) => Number(one.toFixed(1)));
    const says = [up, WHOLE - up - warm, warm].map((one) => show(one, 1)); // so that what is written adds up too
    this.bars.forEach(({ box, value, x: bx }, n) => {
      const tall = all[n] * 22;
      box.setAttribute("y", 640 - tall);
      box.setAttribute("height", Math.max(0, tall));
      box.style.opacity = tall < 1 ? 0 : 1;
      put(value, bx, 640 - tall - 14, `${says[n]} J`);
    });
    this.warm.setAttribute("transform", `translate(${this.bars[2].x} ${640 - all[2] * 11 + 30})`);
    this.waves.move(state.rubs ? (1 - left) * 3 : 0, seconds);
  }
}

/** Power as a pale yellow band that gets narrower: what motor and gears turn into heat leaves it upwards. */
export class Chain {
  now = { time: 0, watts: 2 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.places = [66, 290, 490, 722]; // x: battery, motor, gears, wheels
    this.bands = [0, 1, 2].map(() => svg("path", { class: "power" }));
    this.values = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    const box = (x, name) => [svg("rect", { class: "stage-box", x: x - 50, y: 250, width: 100, height: 260, rx: 12 }), text(x, 556, name, { class: "bar-name" })];
    const gear = (x, y, r) => svg("g", { transform: `translate(${x} ${y})` }, svg("circle", { class: "gear-teeth", r }), svg("circle", { class: "gear-face", r: r - 3 }), svg("circle", { class: "gear-pin", r: 5 }));
    const [mx, gx] = [this.places[1], this.places[2]];
    const signs = [svg("circle", { class: "gear-face", cx: mx, cy: 300, r: 28 }), text(mx, 311, "M", { class: "motor-sign" }), gear(gx, 282, 15), gear(gx, 334, 28)];
    this.waves = [0, 1].map(() => waves({ count: 5, gap: 22 }));
    this.lost = [0, 1].map(() => text(0, 0, "", { class: "bar-name" }));
    this.wheel = wheel(60);
    this.node = svg("svg", { class: "chain-picture", viewBox: "0 0 800 700", role: "group" }, this.bands, box(this.places[1], names.motor), box(this.places[2], names.gears), signs, svg("rect", { class: "holder", x: 24, y: 300, width: 76, height: 160, rx: 10 }), svg("rect", { class: "copper", x: 48, y: 290, width: 28, height: 10, rx: 2 }), text(66, 556, names.battery, { class: "bar-name" }), svg("g", { transform: "translate(724 380)" }, this.wheel.node), text(724, 556, names.wheels, { class: "bar-name" }), this.waves.map((one, n) => svg("g", { transform: `translate(${this.places[n + 1]} 236)` }, one.node)), this.lost, this.values);
  }

  open() {
    Object.assign(this.now, { watts: this.state.wheels });
  }

  update(seconds) {
    const { now, state, words } = this;
    now.watts += (state.wheels - now.watts) * Math.min(1, seconds * 6);
    const { shaft, battery } = chain(now.watts);
    const goal = chain(state.wheels);
    const flows = [battery, shaft, now.watts];
    const unit = 17; // units of width for 1 W
    const ends = [[100, 240], [340, 440], [540, 664]];
    this.bands.forEach((band, n) => {
      const [half, [from, to]] = [(flows[n] * unit) / 2, ends[n]];
      band.setAttribute("d", `M${from} ${380 - half}H${to}V${380 + half}H${from}Z`);
    });
    [goal.battery, goal.shaft, state.wheels].forEach((watts, n) => put(this.values[n], (ends[n][0] + ends[n][1]) / 2, 390, `${show(watts, 1)} W`));
    [goal.battery - goal.shaft, goal.shaft - state.wheels].forEach((watts, n) => {
      put(this.lost[n], this.places[n + 1], 130, words.lost.replace("{n}", show(watts, 1)));
      this.waves[n].move(Math.min(5, watts * 1.1), seconds);
    });
    this.wheel.turn((now.time += seconds * 2));
  }
}

/** An arm that holds a box still, and gets hot. */
export class Hold {
  constructor(words, state) {
    this.state = state;
    this.arm = arm([14, 13, 11]);
    this.arm.pose([0, 0, 0]);
    this.waves = waves({ count: 4 });
    this.node = svg("svg", { class: "hold-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "floor", d: "M-900 548H1700" }), svg("g", { transform: "translate(170 420)" }, this.arm.node, svg("g", { transform: "translate(0 -42)" }, this.waves.node)), text(400, 170, words.names.holds, { class: "pull-name" }));
  }

  open() {}

  update(seconds) {
    this.waves.move(this.state.tried ? 4 : 0, seconds);
  }
}
