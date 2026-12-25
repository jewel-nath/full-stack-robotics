// A plain lever on a motor, with a weight that hangs from it. Below it stands the torque as an area: as wide as the distance to the side,
// as high as the weight.

import { CM } from "../drawing/arm.js";
import { follow, say, svg, text } from "../drawing/draw.js";
import { area, arrow, distance, turning } from "../drawing/force.js";
import { place } from "../drawing/parts.js";
import { gauge } from "./gauge.js";
import { SERVOS, plain, torque } from "./torque.js";

const X = 214; // of the joint
const LONG = 53 * CM; // of the lever
const MARKS = [10, 20, 30, 40, 50]; // cm on it
const FLAT = { y: 216, floor: 394, scale: 300 }; // y of the joint, y of the upper edge of the area, and units for 1 kg in it
const SCENES = {
  "learn-1": FLAT,
  "learn-2": { y: 474, floor: 516, scale: 240, long: 42 * CM, steep: true },
  "learn-4": FLAT,
  "practice-0": FLAT,
  "practice-2": { ...FLAT, gauge: true },
};

/** A weight on a string. `set` hangs it at a place, as large as it is heavy, with its words beside it. */
export function weight(kind) {
  const [block, words] = [svg("path", { class: `weight ${kind}`, d: "M-31 52L-23 9Q-21 2 -14 2H14Q21 2 23 9L31 52Q32 58 25 58H-25Q-32 58 -31 52Z" }), text(0, 0, "", { class: "weight-words" })];
  const [string, body] = [svg("path", { class: "string", d: "M0 0V34" }), svg("g", {}, svg("circle", { class: "eye", r: 7 }), block)];
  const node = svg("g", {}, string, body, words);
  return {
    node,
    set(x, y, mass, what, side = x > 610 ? -1 : 1) {
      const size = Math.max(0.55, Math.min(1.35, Math.cbrt(mass / 0.4)));
      node.setAttribute("transform", `translate(${x} ${y})`);
      body.setAttribute("transform", `translate(0 40) scale(${size})`);
      words.setAttribute("x", side * (31 * size + 14));
      words.setAttribute("y", 40 + 42 * size);
      words.setAttribute("text-anchor", side > 0 ? "start" : "end");
      say(words, what);
    },
  };
}

/** Two arrows round a joint: the load turns it one way, the motor holds it the other way, both equally hard. */
export function pair() {
  const [load, hold] = [turning("load", 54), turning("hold", 82)];
  return {
    node: svg("g", {}, hold.node, load.node),
    set(asked, middle = 0) {
      const wide = asked < 0.2 ? 0 : 16 + Math.min(asked, 26) * 3.4;
      load.set(middle + wide, middle - (wide ? 18 : 0));
      hold.set(middle - wide, middle + (wide ? 18 : 0));
    },
  };
}

export class Lever {
  now = { mass: 0.5, far: 20, angle: 0 };

  constructor(state) {
    this.state = state;
    this.marks = svg("g", { class: "marks-on-lever" }, MARKS.map((cm) => text(cm * CM, -20, String(cm))));
    this.beam = svg("rect", { class: "arm-part", x: -14, y: -10, height: 20, rx: 10 });
    this.ticks = svg("path", { class: "ticks-on-lever" });
    this.lever = svg("g", {}, this.beam, this.ticks, this.marks);
    this.fixed = svg("g", {}, svg("rect", { class: "wall", x: -122, y: -112, width: 20, height: 224, rx: 3 }), svg("rect", { class: "arm-motor", x: -102, y: -36, width: 134, height: 72, rx: 9 }));
    this.joint = svg("g", {}, svg("circle", { class: "joint", r: 25 }), svg("circle", { class: "hub", r: 7 }));
    this.weight = weight("load");
    this.turns = pair();
    this.lines = svg("path", { class: "plumb" });
    this.area = area("load");
    this.pull = arrow("load");
    this.way = distance();
    this.gauge = gauge({ x: 46, bottom: 640, high: 440, most: 16 });
    this.node = svg("svg", { class: "lever-picture", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "in-gauge" }, this.gauge.node), this.lines, this.area.node, this.pull.node, this.way.node, this.fixed, this.lever, this.weight.node, this.turns.node, this.joint);
  }

  open(key) {
    this.scene = SCENES[key];
    const { y, long = LONG, steep } = this.scene;
    for (const one of [this.fixed, this.joint, this.turns.node]) one.setAttribute("transform", `translate(${X} ${y})`);
    this.beam.setAttribute("width", long + 14);
    this.ticks.setAttribute("d", MARKS.filter((cm) => cm * CM < long).map((cm) => `M${cm * CM} -10v20`).join(""));
    this.node.classList.toggle("steep", Boolean(steep));
    this.node.classList.toggle("has-gauge", Boolean(this.scene.gauge));
    Object.assign(this.now, { mass: this.state.mass, far: this.state.far, angle: this.state.angle });
  }

  /** Lets the weight go from one place to where it is now. Resolves when it is there. */
  move(from) {
    this.now.far = from;
    return new Promise((done) => (this.arrived = done));
  }

  update(seconds) {
    const { scene: { y, floor, scale, steep, gauge: tube }, state, now } = this;
    const heavy = Math.min(state.mass, 0.98); // more has no room in the picture
    for (const [name, goal] of Object.entries({ mass: heavy, far: state.far, angle: state.angle })) now[name] = follow(now[name], goal, seconds * 7);
    const lean = (now.angle * Math.PI) / 180;
    const [x, high] = [X + now.far * CM * Math.cos(lean), y - now.far * CM * Math.sin(lean)];
    const asked = torque(state.mass, state.far, state.angle);
    const [unknown, tall] = [state.hidden, now.mass * scale];

    this.lever.setAttribute("transform", `translate(${X} ${y}) rotate(${-now.angle})`);
    this.weight.set(x, high, now.mass, unknown ? "? kg" : `${plain(state.mass)} kg`);
    this.turns.set(unknown ? 0 : torque(now.mass, now.far, now.angle), now.angle);
    this.lines.setAttribute("d", `M${X} ${y + 40}V${floor + tall}M${x} ${high + 60}V${floor}`);
    this.area.set(X, floor, x - X, tall, unknown ? "?" : `${plain(asked)} kg·cm`);
    this.pull.set(x, floor, 0, tall);
    this.way.set(X, x, steep ? floor + tall + 42 : floor - 20, `${plain(torque(1, state.far, state.angle))} cm`);
    if (tube) this.gauge.show(unknown ? 0 : asked, SERVOS.usual.rated, unknown ? "?" : plain(asked), String(SERVOS.usual.rated), seconds);
    if (Math.abs(now.far - state.far) < 0.3) this.arrived?.();
  }
}
