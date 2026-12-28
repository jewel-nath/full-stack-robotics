// Robots on ramps: two ways to one height, a ramp whose slope can be changed, and the power that a climb takes.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { ROBOT_WHEEL, robot } from "../drawing/robot.js";
import { DRAWN, RAMPS, pushing, ramp, show } from "./energy.js";

const radians = (angle) => (angle * Math.PI) / 180;
const wedge = (x, y, slope, long) => `M${x} ${y}L${x + long * Math.cos(radians(slope))} ${y - long * Math.sin(radians(slope))}V${y}Z`;

/** A robot on a slope: `to(x, y, slope, along)` puts it so many units up from the foot (x, y). */
function climber(size) {
  const own = robot();
  const node = svg("g", {}, own.node);
  return {
    node,
    to(x, y, slope, along) {
      const lean = radians(slope);
      node.setAttribute("transform", `translate(${x + along * Math.cos(lean)} ${y - along * Math.sin(lean)}) rotate(${-slope}) scale(${size})`);
      own.turn(along / (ROBOT_WHEEL * size));
    },
    spin: own.turn,
  };
}

/** Two ramps to the same height. After the answer the robots climb, and below each stands its push and its way as an area. */
export class Ways {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const M = 102; // units for 1 m
    this.roads = RAMPS.slopes.map((slope, n) => ({ slope, ...ramp(slope), x: 95, y: n ? 560 : 250, unit: M }));
    this.robots = this.roads.map(() => climber(0.42));
    this.highs = this.roads.map(({ x, y, long, slope }) => {
      const one = height();
      one.set(y - M, y, x + long * M * Math.cos(radians(slope)) + 26, "");
      return one;
    });
    this.boxes = this.roads.map(() => svg("rect", { class: "work-area" }));
    this.says = this.roads.map(() => [0, 1].map(() => text(0, 0, "", { class: "pull-name" })));
    this.node = svg("svg", { class: "ways-picture", viewBox: "0 0 800 700", role: "group" }, this.roads.map(({ x, y, slope, long }) => svg("path", { class: "wood", d: wedge(x, y, slope, long * M) })), this.highs.map((one) => one.node), this.boxes, this.robots.map((one) => one.node), this.says);
    this.roads.forEach(({ x, y, long, slope }) => this.node.append(text(x + long * M * Math.cos(radians(slope)) + 44, y - M / 2 + 10, words.names.up, { class: "pull-name", "text-anchor": "start" })));
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state, words } = this;
    now.time += seconds;
    const speed = 1.1; // m/s
    const last = this.roads[1].long / speed;
    if (now.time > last + 1.5) now.time = 0;
    this.roads.forEach(({ slope, long, back, x, y, unit }, n) => {
      const way = state.tried ? Math.min(long, now.time * speed) : 0;
      this.robots[n].to(x, y, slope, 34 + (way / long) * (long * unit - 60));
      const wide = way * 60;
      for (const [name, value] of Object.entries({ x, y: y + 26, width: wide, height: back * 7 })) this.boxes[n].setAttribute(name, value);
      this.boxes[n].style.opacity = way ? 1 : 0;
      put(this.says[n][0], x + long * 60 + 18, y + 26 + back * 3.5 + 10, state.tried ? `${show(back, 1)} N × ${show(way, 1)} m = ${show(back * way, 0)} J` : "", "start");
    });
    put(this.says[0][1], 0, 0, "");
    put(this.says[1][1], 400, 680, state.tried && now.time > last ? words.same : "");
  }
}

/** One ramp with 1 m of height. Beside it the push is an arrow, below it push and way make the area. Or push and speed make the power. */
export class Climb {
  now = { slope: 30, along: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.ramp = svg("path", { class: "wood" });
    this.robots = { small: climber(0.42), large: climber(0.6) };
    this.arrow = force("push");
    this.high = height();
    this.name = text(0, 0, words.names.up, { class: "pull-name", "text-anchor": "end" });
    this.box = svg("rect");
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "climb-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "floor", d: "M-900 330H1700" }), this.ramp, this.high.node, this.name, Object.values(this.robots).map((one) => one.node), this.arrow.node, this.box, this.says);
  }

  open(key) {
    this.key = key;
    const kind = key === "learn-2" ? "small" : "large";
    for (const [name, one] of Object.entries(this.robots)) one.node.style.display = name === kind ? "" : "none";
    this.robot = this.robots[kind];
    Object.assign(this.now, { slope: this.goal().slope, along: 0, wide: null });
  }

  /** What this screen asks for: work with a way, or power with a speed. */
  goal() {
    const { state, key } = this;
    if (key === "practice-1") return { slope: 30, back: DRAWN.pull, speed: DRAWN.speed, power: true, hidden: !state.told };
    if (key === "practice-2") return { slope: 25, back: 0, speed: state.tried ? 0.25 : 0, stuck: !state.tried || !state.told, bare: true };
    const { back, long } = ramp(state.slope);
    return key === "learn-2" ? { slope: state.slope, back, long, speed: 0.8 } : { slope: state.slope, back, speed: state.speed, power: true };
  }

  update(seconds) {
    const { now, words, key } = this;
    const { slope, back, long, speed, power, hidden, stuck, bare } = this.goal();
    now.slope = follow(now.slope, slope, seconds * 6);
    const FOOT = 330;
    const high = key === "learn-2" ? 98 : 0; // units: there the upper end always stays 1 m high
    const x = key === "learn-2" ? 130 : 90;
    const length = high ? high / Math.sin(radians(now.slope)) : Math.min(560, 260 / Math.sin(radians(now.slope)));
    this.ramp.setAttribute("d", wedge(x, FOOT, now.slope, length));
    const end = [x + length * Math.cos(radians(now.slope)), FOOT - length * Math.sin(radians(now.slope))];
    this.high.set(high ? end[1] : 0, high ? FOOT : 0, end[0] + 30, "");
    put(this.name, end[0] + 48, (end[1] + FOOT) / 2 + 10, high ? words.up : "", "start");
    const half = high ? 42 : 60; // units of the robot, to its rear end
    const first = half + 2;
    const last = Math.max(first + 30, length - half * 0.65);
    if (stuck) {
      now.shake = (now.shake ?? 0) + seconds;
      now.along = 120 + Math.sin(now.shake * 30) * 1.5;
    } else {
      now.along += speed * 110 * seconds;
      if (now.along > last + 70) now.along = first;
    }
    const along = stuck ? now.along : Math.max(first, Math.min(last, now.along));
    this.robot.to(x, FOOT, now.slope, along);
    if (bare) {
      this.robot.spin(stuck ? 0 : along / 18);
      this.arrow.none();
    } else {
      const [ux, uy] = [Math.cos(radians(now.slope)), -Math.sin(radians(now.slope))];
      const size = 14 + back * 7;
      const [px, py] = [x + ux * (along - half) + uy * 12, FOOT + uy * (along - half) - ux * 12];
      this.arrow.set(px - ux * size, py - uy * size, ux * size, uy * size);
    }
    // the area
    const unit = power ? { wide: 200, high: 14 } : { wide: 72, high: 14 };
    const across = power ? speed : long ?? 0;
    this.box.setAttribute("class", power ? "power" : "work-area");
    now.wide = now.wide === null ? across : follow(now.wide, across, seconds * 6);
    now.high = now.high === undefined ? back : follow(now.high, back, seconds * 6);
    const top = 408;
    for (const [name, value] of Object.entries({ x: 150, y: top, width: Math.max(0, now.wide * unit.wide), height: Math.max(0, now.high * unit.high) })) this.box.setAttribute(name, value);
    this.box.style.opacity = bare ? 0 : 1;
    const foot = top + now.high * unit.high;
    put(this.says[0], 132, top + (now.high * unit.high) / 2 + 10, bare ? "" : `${show(back, 1)} N`, "end");
    put(this.says[1], 150 + (now.wide * unit.wide) / 2, foot + 38, bare ? "" : power ? `${show(speed)} m/s` : `${show(across, 1)} m`);
    put(this.says[2], 150 + now.wide * unit.wide + 20, top + (now.high * unit.high) / 2 + 10, bare ? "" : hidden ? "? W" : power ? `${show(pushing(back, speed), 1)} W` : "20 J", "start");
    if (bare) put(this.says[1], 400, 470, stuck ? words.stuck : words.climbs);
  }
}
