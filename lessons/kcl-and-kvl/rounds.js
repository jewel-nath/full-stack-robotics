// Once round a robot with a meter on V. What it shows across each thing goes into a list: what the battery lifts, and what falls on the way. A wire is grey
// until somebody has measured there. In Learn a loose plug takes volts that the motor misses. In Practice it is the wire back, and nobody has measured it.

import { Flow, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { ladder } from "../drawing/ladder.js";
import { fuse, multimeter, plug } from "../drawing/multimeter.js";
import { table } from "../drawing/notes.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { switchSign } from "../drawing/symbols.js";
import { Hands } from "../multimeter/hands.js";
import { headlight, shine } from "../series-and-parallel/robots.js";
import { CELLS, CRAWLS, DIM, MENDED, speed, sum } from "./circuit.js";

export const SCENES = {
  "learn-7": { ...CRAWLS, things: ["switch", "fuse", "plug", "motor", "wire"], bad: "plug" },
  "practice-3": { ...DIM, things: ["switch", "plug", "light", "wire"], bad: "wire" },
};

const [LEFT, RIGHT, TOP, BOTTOM] = [92, 696, 88, 304]; // the loop
const [FOOT, STEP] = [294, 49]; // of the battery
const LAST = [RIGHT, 190, 56]; // the motor, or the light: its middle and its radius
const SPOTS = [[150, BOTTOM], [150, TOP], [296, TOP], [466, TOP], [646, TOP], [500, BOTTOM]]; // where the metal is bare: before and behind each thing
const BETWEEN = { battery: [1, 0], switch: [1, 2], fuse: [2, 3], plug: [3, 4], motor: [4, 5], light: [4, 5], wire: [5, 0] }; // the red probe, and the black one
const PIECES = [`M206 ${BOTTOM}H${LEFT}V${FOOT}`, `M${LEFT} ${FOOT - CELLS * STEP}V${TOP}H190`, `M262 ${TOP}H336`, `M430 ${TOP}H512`, `M604 ${TOP}H${RIGHT}V${LAST[1]}`, `M${RIGHT} ${LAST[1]}V${BOTTOM}H448`]; // the wire at each spot
const NAMES = { battery: [LEFT - 2, 346], switch: [226, 144], fuse: [382, 144], plug: [558, 144], motor: [712, 284, "start"], light: [712, 284, "start"], wire: [326, 284] };
const JOINT = 206; // x where the wire back is joined to the battery's −: in Practice it is loose there
const METER = [262, 344];
const REST = { red: [500, 366, 0], black: [212, 366, 0] }; // where a probe waits beside the meter
const LIST = [546, 332];
const LOOP = `M${SPOTS[0][0]} ${BOTTOM}H${LEFT}V${TOP}H${RIGHT}V${BOTTOM}Z`;

export class Rounds {
  scene = SCENES["learn-7"];
  at = null; // the thing that the probes are across
  known = new Set(); // the things that were measured
  mended = false;
  angle = 0;

  constructor(words) {
    this.words = words;
    const { names } = words;
    this.wires = PIECES.map((d) => svg("path", { class: "wire", d }));
    this.back = svg("path", { class: "wire", d: `M448 ${BOTTOM}H${JOINT}` });
    this.bridge = svg("path", { class: "wire", d: `M336 ${TOP}H430` }); // where there is no fuse
    this.battery = ladder({ x: LEFT, foot: FOOT, step: STEP, count: CELLS });
    this.battery.show(CELLS, true);
    this.wheel = wheel(LAST[2]);
    this.light = headlight(LAST[0], LAST[1], () => {}, 42);
    this.meter = multimeter();
    this.hands = new Hands({ size: 0.72, hole: (colour) => this.hole(colour), route });
    this.flow = new Flow();
    this.flow.along(LOOP);
    this.steam = waves({ count: 3, gap: 30 });
    this.warm = svg("g", { class: "hot" }, this.steam.node);
    this.clamp = svg("g", { class: "round-clamp" }, svg("rect", { x: -17, y: -16, width: 34, height: 32, rx: 6 }), svg("circle", { r: 8 }));
    const poles = [["+", TOP + 30], ["−", FOOT - 4]].map(([sign, y]) => text(LEFT - 46, y, sign, { class: "round-pole" }));
    this.names = Object.entries(NAMES).map(([thing, [x, y, anchor = "middle"]]) => ({ thing, node: text(x, y, names[thing], { class: "round-name", "text-anchor": anchor }) }));
    this.list = table({ x: LIST[0], y: LIST[1], wide: 232, columns: [[0, "start"], [232, "end"]], line: 45, most: 7, head: ["", ""] });
    this.sensing = svg("g", {}, SPOTS.map(([x, y]) => svg("circle", { class: "spot-face", cx: x, cy: y, r: 11 })));
    const part = (name, ...nodes) => (this[`the_${name}`] = svg("g", {}, nodes));
    this.lever = switchSign(72, names.switch);
    this.node = svg("svg", { class: "rounds", viewBox: "0 0 800 700", role: "group" }, shine(), this.light.glow, this.back, this.bridge, this.wires, svg("g", { class: "round-cells" }, this.battery.node), poles, this.clamp, part("switch", place(this.lever, 190, TOP)), part("fuse", place(fuse(94, 34), 336, TOP)), part("plug", place(plug(), 558, TOP)),
      this.names.map((one) => one.node), place(this.meter.node, ...METER), this.list.node, this.sensing, this.hands.node, this.flow.node, part("motor", place(this.wheel.node, LAST[0], LAST[1])), part("light", this.light.node), this.warm);
  }

  hole(colour) {
    const [x, y] = this.meter.holes[colour === "black" ? "COM" : "VΩmA"];
    return [METER[0] + x, METER[1] + y];
  }

  /** `told` is whether somebody has found it already. */
  open(key, told = false) {
    this.scene = SCENES[key];
    const { things, falls } = this.scene;
    this.practice = key.startsWith("practice");
    Object.assign(this, { at: null, mended: false, angle: 0, known: new Set(this.practice ? ["battery", ...Object.keys(falls).filter((one) => one !== "wire" || told)] : []) });
    for (const name of ["fuse", "motor", "light"]) this[`the_${name}`].classList.toggle("away", !things.includes(name));
    this.bridge.classList.toggle("away", things.includes("fuse"));
    this.light.glow.classList.toggle("away", !things.includes("light"));
    for (const { thing, node } of this.names) node.classList.toggle("away", thing !== "battery" && !things.includes(thing));
    this.node.classList.toggle("bad-plug", this.scene.bad === "plug");
    this.aim(true);
  }

  /** Puts the probes across a thing. */
  touch(thing) {
    this.at = thing;
    this.arrived = false;
    this.aim(false);
  }
  aim(atOnce) {
    const spots = this.at ? BETWEEN[this.at] : null;
    ["red", "black"].forEach((colour, n) => this.hands.aim(colour, spots ? [SPOTS[spots[n]][0], SPOTS[spots[n]][1] + 8, spots[n] === 4 ? 16 : 0] : REST[colour], atOnce));
  }

  get falls() {
    return this.mended ? MENDED.falls : this.scene.falls;
  }
  mend() {
    this.mended = !this.mended;
    this.node.classList.toggle("bad-plug", !this.mended);
  }
  /** Whether the volts that were missing have been found, and whether everything was measured. */
  get found() {
    return this.known.has(this.scene.bad);
  }
  get all() {
    return this.row.every((one) => this.known.has(one));
  }
  /** The lines of the list. */
  get row() {
    return ["battery", ...this.scene.things];
  }

  update(seconds) {
    const { scene, falls, words, at } = this;
    if (this.hands.update(seconds) && at && !this.arrived) {
      this.arrived = true;
      this.known.add(at);
    }
    const reads = (thing) => (thing === "battery" ? scene.lifts : falls[thing]);
    this.meter.show({ dial: "V", hole: "VΩmA", reading: { text: at && this.arrived ? reads(at).toFixed(2) : "0.00" } });
    const { row, all } = this;
    const line = (one) => [words.names[one], this.known.has(one) ? `${one === "battery" ? "↑" : "↓"} ${reads(one).toFixed(1)} V` : "?"];
    const total = [words.readings.all, all ? `↓ ${sum(Object.values(falls)).toFixed(1)} V` : ""];
    this.list.show([...row.map(line), ...(this.practice ? [] : [total])], at && this.arrived ? row.indexOf(at) : -1);
    this.paint();
    const volts = falls[scene.things.at(-2)]; // of the motor or the light
    this.angle += speed(volts) * 5.2 * seconds;
    this.wheel.turn(this.angle);
    this.light.show(true, 0.34, seconds);
    this.flow.move(74 * seconds);
    const hot = this.found && !this.mended;
    this.warm.setAttribute("transform", scene.bad === "plug" ? `translate(558 ${TOP - 24}) scale(0.72)` : `translate(${JOINT} ${BOTTOM - 20})`);
    this.clamp.classList.toggle("away", scene.bad !== "wire" || !this.known.has("wire")); // nobody is to see before the answer that there is a joint
    this.clamp.setAttribute("transform", `translate(${JOINT} ${BOTTOM}) rotate(${hot ? 16 : 0})`);
    this.steam.move(hot ? 1.8 : 0, seconds);
  }

  /** Each wire in the colour of its height, as soon as the meter has been there. */
  paint() {
    const { scene, falls, known } = this;
    const heights = [0, scene.lifts];
    for (const thing of ["switch", "fuse", "plug", scene.things.at(-2)]) heights.push(heights.at(-1) - (falls[thing] ?? 0));
    const seen = new Set([...known].flatMap((thing) => BETWEEN[thing]));
    this.wires.forEach((wire, n) => (wire.style.stroke = seen.has(n) ? tint(heights[n] / scene.lifts) : ""));
    this.bridge.style.stroke = seen.has(2) || seen.has(3) ? tint(heights[2] / scene.lifts) : "";
    this.back.style.stroke = known.has("wire") ? tint(heights[5] / scene.lifts) : "";
  }
}

/** A lead leaves the meter downwards and goes up on the side of its pen, so that it never lies over the screen. */
function route([fromX, fromY], [x, y]) {
  const right = x > METER[0] + 100;
  if (y > 330) return [[fromX + (right ? 14 : -14), fromY + 60, x, y + 250, x, y]]; // a pen on the lower wire hangs beside the meter
  const [side, out] = right ? [504, 34] : [226, -34];
  return [[fromX + out, fromY + 46, side, fromY + 36, side, fromY - 110], [side, 420, x + (x < side ? 30 : -20), y + 120, x, y]];
}
