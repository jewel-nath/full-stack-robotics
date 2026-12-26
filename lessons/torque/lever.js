// A plain lever on a motor, with a weight that hangs from it. Below it stands the torque as an area: as wide as the distance to the side, as high as
// the weight, and made of cells that one can count. What else a screen shows is in SCENES.

import { CM } from "../drawing/arm.js";
import { follow, plain, put, say, svg, text } from "../drawing/draw.js";
import { area, arrow, distance, height, turning } from "../drawing/force.js";
import { table } from "../drawing/notes.js";
import { gauge } from "./gauge.js";
import { CELL, GRAVITY, PER_NEWTON_METRE, SERVOS, torque } from "./torque.js";

const X = 214; // of the joint
const LONG = 53 * CM; // of the lever
const MARKS = [10, 20, 30, 40, 50]; // cm on it
const HIGHEST = 690; // y down to which an area may reach
const SCENES = { // y of the joint, y of the upper edge of the area, and units for 1 kg in it
  "learn-2": { y: 176, floor: 372, scale: 640, sides: true, count: true },
  "learn-3": { y: 292, floor: 462, scale: 420, sides: true, sizes: true },
  "learn-4": { y: 480, floor: 588, scale: 104, long: 42 * CM, steep: true },
  "learn-8": { y: 170, floor: 372, scale: 260, sides: true, both: true },
  "practice-0": { y: 190, floor: 384, scale: 600, sides: true },
  "practice-1": { y: 216, floor: 394, scale: 300, gauge: true },
};

/** A weight on a string. `set` hangs it at a place, as large as it is heavy, with its words beside it. */
export function weight() {
  const [block, words] = [svg("path", { class: "weight", d: "M-31 52L-23 9Q-21 2 -14 2H14Q21 2 23 9L31 52Q32 58 25 58H-25Q-32 58 -31 52Z" }), text(0, 0, "", { class: "weight-words" })];
  const [string, body] = [svg("path", { class: "string", d: "M0 0V34" }), svg("g", {}, svg("circle", { class: "eye", r: 7 }), block)];
  const node = svg("g", {}, string, body, words);
  const sized = (mass) => Math.max(0.55, Math.min(1.35, Math.cbrt(mass / 0.4)));
  return {
    node,
    /** How far below its place its lower edge is. */
    foot: (mass) => 40 + 60 * sized(mass),
    set(x, y, mass, what, side = x > 610 ? -1 : 1) {
      const size = sized(mass);
      node.setAttribute("transform", `translate(${x} ${y})`);
      body.setAttribute("transform", `translate(0 40) scale(${size})`);
      words.setAttribute("x", side * (31 * size + 14));
      words.setAttribute("y", 40 + 42 * size);
      words.setAttribute("text-anchor", side > 0 ? "start" : "end");
      say(words, what);
    },
  };
}

/** Two arrows round a joint that press on the arm from both sides: the load turns it one way, the motor holds it the other way, both equally hard. */
export function pair() {
  const [load, hold] = [turning("load", 80), turning("hold", 80)];
  return {
    node: svg("g", {}, hold.node, load.node),
    set(asked, middle = 0) {
      const long = asked < 0.2 ? 0 : 12 + Math.min(asked, 26) * 2.9;
      const beside = 14; // degrees from the middle of the arm to where a head touches it
      load.set(middle + beside + long, middle + beside);
      hold.set(middle - beside - long, middle - beside);
    },
  };
}

export class Lever {
  now = { mass: 0.2, far: 10, angle: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.marks = svg("g", { class: "marks-on-lever" }, MARKS.map((cm, n) => text(cm * CM, -20, n ? String(cm) : `${cm} cm`)));
    this.beam = svg("rect", { class: "arm-part", x: -14, y: -10, height: 20, rx: 10 });
    this.ticks = svg("path", { class: "ticks-on-lever" });
    this.lever = svg("g", {}, this.beam, this.ticks, this.marks);
    this.fixed = svg("g", {}, svg("rect", { class: "wall", x: -122, y: -92, width: 20, height: 184, rx: 3 }), svg("rect", { class: "arm-motor", x: -102, y: -36, width: 134, height: 72, rx: 9 }), text(-63, 9, words.motor, { class: "on-motor small" }));
    this.joint = svg("g", {}, svg("circle", { class: "joint", r: 25 }), svg("circle", { class: "hub", r: 7 }));
    this.weight = weight();
    this.lines = svg("path", { class: "plumb" });
    this.level = svg("rect", { class: "level-arm", x: X, height: 20, rx: 10 }); // the level arm that is as hard to hold as the raised one
    this.area = area("load");
    this.also = text(0, 0, "", { class: "area-words", "text-anchor": "start" }); // the same torque in the other unit
    this.pull = arrow("load");
    [this.way, this.tall] = [distance(), height()];
    [this.newtons, this.metres] = [text(0, 0, ""), text(0, 0, words.metres, { class: "distance-words" })];
    this.gauge = gauge({ x: 46, bottom: 640, high: 440, most: 16, left: 8 });
    const { head, rows } = words.sizes.torque;
    this.sizes = table({ x: 190, y: 2, wide: 526, columns: [[0, "start"], [526, "end"]], line: 44, most: rows.length, head: [head] });
    this.sizes.show(rows);
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.node = svg("svg", { class: "lever-picture", viewBox: "0 0 800 700", role: "group" }, only("sizes", this.sizes.node), only("gauge", this.gauge.node), this.lines, only("steep", this.level), (this.result = svg("g", {}, this.area.node, this.way.node, only("sides", this.tall.node), only("both", this.also, this.newtons, this.metres))),
      this.pull.node, this.fixed, this.lever, this.weight.node, this.joint);
  }

  open(key) {
    this.scene = SCENES[key];
    const { y, long = LONG } = this.scene;
    for (const one of [this.fixed, this.joint]) one.setAttribute("transform", `translate(${X} ${y})`);
    this.beam.setAttribute("width", long + 14);
    this.ticks.setAttribute("d", MARKS.filter((cm) => cm * CM < long).map((cm) => `M${cm * CM} -10v20`).join(""));
    for (const part of ["steep", "gauge", "sides", "sizes", "both"]) this.node.classList.toggle(`has-${part}`, Boolean(this.scene[part]));
    Object.assign(this.now, { mass: this.state.mass, far: this.state.far, angle: this.state.angle });
  }

  /** Lets the weight go from one place to where it is now. Resolves when it is there. */
  move() {
    return new Promise((done) => (this.arrived = done));
  }

  update(seconds) {
    const { scene: { y, floor, scale, steep, count, both, gauge: tube }, state, now, words } = this;
    const heavy = Math.min(state.mass, (HIGHEST - floor) / scale); // more has no room in the picture
    for (const [name, goal] of Object.entries({ mass: heavy, far: state.far, angle: state.fallen ? -74 : state.angle })) now[name] = follow(now[name], goal, seconds * 7);
    const lean = (now.angle * Math.PI) / 180;
    const [x, high] = [X + now.far * CM * Math.cos(lean), y - now.far * CM * Math.sin(lean)];
    const asked = torque(state.mass, state.far, state.angle);
    const [unknown, tall] = [state.hidden, now.mass * scale];
    const what = (value) => (unknown ? "?" : value);

    this.lever.setAttribute("transform", `translate(${X} ${y}) rotate(${-now.angle})`);
    this.weight.set(x, high, now.mass, `${what(plain(state.mass))} kg`, steep ? 1 : undefined); // to its left stands the level arm
    this.node.classList.toggle("fallen", Boolean(state.fallen));
    this.result.classList.toggle("away", Boolean(state.fallen)); // what falls is not held, so there is no torque to be drawn
    const foot = high + this.weight.foot(now.mass);
    this.lines.setAttribute("d", state.fallen ? "" : `M${X} ${y + 40}V${floor + tall}M${x} ${foot + 6}V${floor}`);
    this.area.set(X, floor, x - X, tall, count ? words.cells.replace("{n}", plain(asked)) : `${what(plain(asked))} kg·cm`, count ? 999 : 168, steep || tube ? null : [CELL.far * CM, CELL.mass * scale]);
    this.pull.set(x, foot + 8, 0, steep ? 44 : 0);
    if (steep) for (const [name, value] of Object.entries({ y: y - 10, width: Math.max(0, x - X), opacity: y - high < 24 || x - X < 30 ? 0 : 1 })) this.level.setAttribute(name, value);
    this.way.set(X, x, steep ? floor + tall + 42 : floor - 18, both ? "" : `${plain(torque(1, state.far, state.angle))} cm`);
    this.tall.set(floor, floor + tall, X - 34, `${what(plain(state.mass))} kg`);
    if (both) {
      put(this.also, x + 34, floor + tall / 2 + 68, `= ${plain(asked / PER_NEWTON_METRE)} N·m`, "start");
      put(this.newtons, X - 52, floor + tall / 2 + 58, `${plain(state.mass * GRAVITY)} N`, "end");
      put(this.metres, x + 24, floor - 9, words.metres, "start");
    }
    if (tube) this.gauge.show(unknown ? 0 : asked, SERVOS.usual.rated, [what(plain(asked)), "kg·cm"], [String(SERVOS.usual.rated), words.allDay], seconds);
    if (Math.abs(now.far - state.far) < 0.3) this.arrived?.();
  }
}
