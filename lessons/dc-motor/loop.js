// The loop of battery and motor, with voltage as height. Two things stand on each other in the motor: the voltage that it makes itself, and
// above it the wire, which gets only what the battery has more. Beside the motor turns its wheel, or a spool that lifts a load.

import { coil } from "../drawing/coil.js";
import { Fade, Flow, follow, pace, put, say, short, svg, text, tint } from "../drawing/draw.js";
import { arrow, turning } from "../drawing/force.js";
import { ladder, tower } from "../drawing/ladder.js";
import { place } from "../drawing/parts.js";
import { SLOW, shoe, wheel } from "../drawing/robot.js";
import { zigzag } from "../drawing/symbols.js";
import { BATTERY, Circuit, FREE_CURRENT, FREE_SPEED, MOTOR_OHMS } from "../h-bridge/circuit.js";
import { BIGGER, SPOOL, WEAK, hanging, inAmps, inRpm, inVolts, needs, own, through } from "./motor.js";

const [CELLS, COLUMN] = [118, 424]; // x of the battery and of the motor
const [TOP, CEILING, FOOT, BOTTOM] = [130, 252, 612, 660]; // y of the upper wire, of the full voltage, of 0 V and of the lower wire
const HIGH = FOOT - CEILING;
const HUB = [658, 300];
const RADIUS = 106; // of the wheel, which has 3.25 cm
export const DRUM = (RADIUS * SPOOL) / 3.25; // of the spool
const STRING = HUB[0] + DRUM; // x of the string
const HOOK = 462; // y where the load hangs
const TEETH = 5; // of the zigzag
const WIDE = 27; // and how far it goes to each side
const GRAM = 0.3; // units for a gram, as an arrow
const CALM = 0.8; // a motor that loses a cell finds its new speed a little slower than in reality, so that one can see it
const GEARED = 3; // the coil is drawn to turn so many times as fast as the wheel. In the real motor it is 48 times, too fast to be seen
const SCENES = {
  "learn-1": { shows: "meter" }, // turned by hand, a meter in place of the battery
  "learn-2": { shows: "wheel", small: true, slower: true }, // its own voltage has no name yet, so it is called the small battery
  "practice-1": { shows: "spool" }, // with a load on it, on four cells and then on three
  "practice-2": { shows: "wheel", full: BIGGER.volts }, // a larger motor, and a question about its current
};
const units = (value) => `${short(value).replace("-", "−")} V`;

export class Loop {
  now = { volts: BATTERY, back: 0, amps: 0, rpm: 0 };
  motor = Object.assign(new Circuit(), { bridge: false });
  angle = 0; // of the wheel, in rad
  lifted = 0; // units of string that are wound up
  weight = 0; // g on the string, as the arrow shows them

  /** `grab()` hears that the learner has taken hold of the wheel. */
  constructor(words, state, grab) {
    Object.assign(this, { words, state, grab });
    this.batteries = { 6: ladder({ x: CELLS, foot: FOOT, step: HIGH / 4, count: 4, each: 1.5 }), 12: ladder({ x: CELLS, foot: FOOT, step: HIGH / 4, count: 4, each: 3 }) };
    this.towers = Object.fromEntries([6, 12].map((full) => [full, tower({ x: COLUMN, foot: FOOT, volt: HIGH / full, full })]));
    this.wires = [0, 1].map(() => svg("path", { class: "wire" }));
    this.fade = new Fade([0, CEILING], [0, FOOT]);
    this.rest = svg("path", { class: "inner", stroke: this.fade.paint });
    this.flow = new Flow();
    this.flow.along(`M${CELLS} ${FOOT}V${TOP}H${COLUMN}V${BOTTOM}H${CELLS}Z`);
    this.flow.bend = (x, y) => [x + (x === COLUMN && y > this.high && y < this.low ? sway((y - this.high) / (this.low - this.high)) : 0), y];
    this.dial = text(CELLS, 413, "", { class: "dial-value" });
    this.coil = coil();
    this.wheel = wheel(RADIUS);
    this.spool = spool();
    this.hint = turning("ink", RADIUS + 30);
    this.load = load();
    this.labels = Object.fromEntries(["amps", "rpm", "own", "back", "falls", "left"].map((name) => [name, text(0, 0, "", { class: { amps: "amps", own: "small-word", falls: "small-word" }[name] ?? "volts" })]));
    this.ohms = text(COLUMN + 18, 190, "", { class: "volts", "text-anchor": "start" });
    this.pulls = [arrow("load"), arrow("hold")];
    this.names = [words.load, words.pull].map((name) => text(0, 0, name, { class: "small-word", "text-anchor": "end" }));

    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    const hub = `translate(${HUB.join(" ")})`;
    this.grip = svg("circle", { class: "grip", cx: HUB[0], cy: HUB[1], r: RADIUS + 14 });
    this.hand(this.grip);
    this.node = svg("svg", { class: "loop-picture", viewBox: "0 0 800 700", role: "group" }, this.fade.node,
      only("spool", this.load.back), svg("rect", { class: "gearbox", x: COLUMN + 60, y: HUB[1] - 42, width: HUB[0] - COLUMN - 16, height: 84, rx: 14 }),
      svg("rect", { class: "motor-case", x: COLUMN - 82, y: 214, width: 164, height: 434, rx: 20 }), svg("rect", { class: "motor-inside", x: COLUMN - 64, y: 234, width: 128, height: 394, rx: 9 }),
      only("meter", svg("g", { class: "far-coil", transform: `translate(${COLUMN} 318) scale(0.235)` }, this.coil.node)),
      this.wires, only("meter", svg("circle", { class: "dial-face", cx: CELLS, cy: 400, r: 88 }), this.dial),
      Object.entries(this.batteries).map(([full, one]) => only(`full-${full}`, one.node)), Object.entries(this.towers).map(([full, one]) => only(`full-${full}`, one.node)), this.rest, this.flow.node,
      only("rolling", svg("g", { transform: hub }, this.wheel.node)), only("spool", this.load.node, svg("g", { transform: hub }, this.spool.node), this.pulls.map((one) => one.node), this.names),
      svg("g", { transform: `${hub} rotate(52)` }, shoe(RADIUS + 7)), only("meter", svg("g", { transform: hub }, this.hint.node), text(HUB[0], HUB[1] + RADIUS + 54, words.drag, { class: "small-word" }), this.grip),
      (this.slower = svg("g", {}, words.slower.map((one, n) => text(HUB[0], HUB[1] + RADIUS + 50 + n * 32, one, { class: "aside-word" })))), this.ohms, Object.values(this.labels));
  }

  open(key) {
    this.scene = SCENES[key];
    this.key = key;
    this.full = this.scene.full ?? BATTERY;
    this.motor.set({ volts: BATTERY, held: false, speed: FREE_SPEED, current: FREE_CURRENT, load: 0 });
    if (this.scene.shows === "spool") this.settle();
    this.weight = this.state.grams;
    Object.assign(this.now, this.goal);
    for (const one of ["meter", "wheel", "spool"]) this.node.classList.toggle(`has-${one}`, this.scene.shows === one);
    for (const full of [6, 12]) this.node.classList.toggle(`has-${full}`, full === this.full);
    say(this.ohms, this.scene.shows === "meter" ? "" : `${this.key === "practice-2" ? BIGGER.ohms : MOTOR_OHMS} Ω`);
    this.slower.style.display = this.scene.slower ? "" : "none";
  }

  /** The motor under the load that hangs on it now, as if it had run like that for a while. */
  settle() {
    this.motor.load = this.asked;
    for (let n = 0; n < 300; n++) this.motor.step(0.02);
  }

  /** Resolves when the motor has found its new speed after a change. */
  settled() {
    return new Promise((done) => (this.done = done));
  }

  /** The current that the load needs on top of the motor's own friction. */
  get asked() {
    return needs(hanging(this.state.grams)) - FREE_CURRENT;
  }

  get goal() {
    const { key, state, motor } = this;
    if (key === "learn-1") return { volts: BATTERY, back: own(this.now.rpm), amps: 0, rpm: state.hand };
    if (key === "learn-2") return { volts: BATTERY, back: own(state.rpm), amps: through(BATTERY, own(state.rpm)), rpm: state.rpm };
    if (key === "practice-2") return { ...BIGGER, amps: through(BIGGER.volts, BIGGER.back, BIGGER.ohms), rpm: 100 };
    return { volts: motor.volts, back: motor.own, amps: motor.amps, rpm: motor.speed };
  }

  // ---- the learner's hand on the wheel ----

  hand(node) {
    let last = null;
    const angle = ({ clientX, clientY }) => {
      const { left, top, width, height } = node.getBoundingClientRect();
      return Math.atan2(clientY - top - height / 2, clientX - left - width / 2);
    };
    node.addEventListener("pointerdown", (event) => {
      node.setPointerCapture(event.pointerId);
      last = angle(event);
      this.dragged = 0;
      this.grab();
    });
    node.addEventListener("pointermove", (event) => {
      if (last === null) return;
      const next = angle(event);
      this.dragged += Math.atan2(Math.sin(next - last), Math.cos(next - last)); // the short way round
      last = next;
    });
    for (const end of ["pointerup", "pointercancel"]) node.addEventListener(end, () => (last = this.dragged = null));
  }

  /** Turns the wheel for a moment: by the hand on it, or by one that keeps a steady speed. */
  turnByHand(seconds) {
    const { now, state } = this;
    if (this.dragged == null) {
      now.rpm = follow(now.rpm, state.hand, seconds * 4);
      this.angle += (now.rpm / 30) * Math.PI * seconds;
    } else {
      const rpm = (this.dragged / Math.max(seconds, 0.004)) * (30 / Math.PI);
      now.rpm = follow(now.rpm, Math.max(-220, Math.min(220, rpm)), seconds * 9);
      this.angle += this.dragged;
      this.dragged = 0;
    }
    if (Math.abs(now.rpm) < 0.5 && !state.hand) now.rpm = 0;
  }

  // ---- drawing ----

  level = (volts) => FOOT - (volts / this.full) * HIGH;

  update(seconds) {
    const { scene: { shows }, now, state, motor } = this;
    if (shows === "spool") {
      Object.assign(motor, { load: this.asked, volts: state.answered ? WEAK : BATTERY });
      motor.step(seconds * CALM);
      Object.assign(now, this.goal);
      if (this.done && Math.abs(now.amps - needs(hanging(state.grams))) < 0.004) this.done = this.done();
      this.lifted += (now.rpm / 30) * Math.PI * SLOW * DRUM * seconds;
    } else if (shows === "meter") {
      this.turnByHand(seconds);
      now.back = own(now.rpm);
    } else {
      for (const [name, value] of Object.entries(this.goal)) now[name] = follow(now[name], value, seconds * 8);
      this.angle += (now.rpm / 30) * Math.PI * SLOW * seconds;
    }
    this.wheel.turn(this.angle);
    this.coil.show((this.angle * GEARED * 180) / Math.PI, 0, 0);
    this.node.classList.toggle("held", this.key === "learn-2" && state.rpm < FREE_SPEED);
    this.electric(seconds);
    if (shows === "spool") this.lift(seconds);
    if (shows === "meter") {
      say(this.dial, `${now.back < -0.05 ? "−" : ""}${inVolts(now.back)} V`);
      const way = now.rpm < -1 ? -1 : 1;
      this.hint.set(38 * way, -38 * way);
    }
    this.write();
  }

  /** Battery, wires, the motor's own voltage and what is left for its wire. */
  electric(seconds) {
    const { now, full, scene: { shows } } = this;
    const metered = shows === "meter";
    const back = this.level(Math.abs(now.back));
    [this.high, this.low] = metered ? [back, back] : [this.level(now.volts), back];
    const [source, sink] = metered ? [314, 486] : [this.level(now.volts), FOOT];
    this.wires[0].setAttribute("d", `M${CELLS} ${source}V${TOP}H${COLUMN}V${this.high}`);
    this.wires[1].setAttribute("d", `M${COLUMN} ${FOOT}V${BOTTOM}H${CELLS}V${sink}`);
    const [above, below] = metered ? [Math.max(0, now.back), Math.max(0, -now.back)] : [now.volts, 0];
    this.wires[0].style.stroke = tint(above / full);
    this.wires[1].style.stroke = tint(below / full);
    const long = this.low - this.high;
    this.rest.setAttribute("d", metered ? "" : `M${COLUMN} ${this.high}${zigzag(long, WIDE, { down: true, teeth: TEETH })}`);
    this.rest.style.strokeWidth = Math.max(4.5, Math.min(11, (long / TEETH) * 0.6)); // pressed together it is thin, like a spring
    for (const [name, value] of [["y1", this.high], ["y2", this.low]]) this.fade.node.setAttribute(name, value);
    this.fade.set(now.volts / full, now.back / full);
    this.batteries[full].show(Math.round((now.volts / full) * 4), false);
    this.towers[full].show(now.back);
    this.flow.move((metered ? 0 : pace(now.amps)) * seconds);
    this.flow.node.style.opacity = metered ? 0 : 1;
  }

  /** The load on its string, and what pulls down and up. */
  lift(seconds) {
    const { now, state: { grams } } = this;
    this.spool.turn(-this.lifted / DRUM);
    this.load.show(grams, this.lifted);
    const pull = Math.max(0, now.amps - FREE_CURRENT) / (needs(hanging(1)) - FREE_CURRENT); // g that its current holds
    this.weight = follow(this.weight, grams, seconds * 14);
    const [x, y] = [606, 556];
    [this.weight, -pull].forEach((many, n) => {
      this.pulls[n].set(x, y, 0, many * GRAM);
      this.names[n].setAttribute("x", x - 20);
      this.names[n].setAttribute("y", y + (n ? -14 : 34));
      this.names[n].style.opacity = Math.min(1, Math.abs(many) / 40);
    });
  }

  write() {
    const { key, labels, now, words, scene: { shows }, state } = this;
    const asking = key === "practice-2" && !state.right;
    const electric = shows !== "meter";
    const [middle, gap] = [(FOOT + this.low) / 2, (this.low + this.high) / 2];
    put(labels.amps, 262, TOP - 22, !electric ? "" : asking ? "? A" : `${inAmps(now.amps)} A`);
    put(labels.rpm, HUB[0], HUB[1] - RADIUS - 24, key === "practice-2" ? "" : `${inRpm(now.rpm)} rpm`);
    const seen = Math.abs(now.back) / this.full > 0.06;
    put(labels.own, COLUMN - 96, middle + (electric ? -18 : 9), seen ? words[electric && !this.scene.small ? "own" : "small"] : "", "end"); // by hand its volts stand on the meter
    put(labels.back, COLUMN - 96, middle + 24, seen && electric ? units(now.back) : "", "end");
    const falls = electric && !asking && now.volts - now.back > 0.02;
    put(labels.falls, COLUMN - 96, gap - 8, falls ? words.falls : "", "end");
    put(labels.left, COLUMN - 96, gap + 32, falls ? units(now.volts - now.back) : "", "end");
  }
}

/** How far to the side the zigzag is, at a part of its way down. */
const sway = (part) => ((WIDE * 2) / Math.PI) * Math.asin(Math.sin(part * TEETH * Math.PI));

/** The spool, seen from the side: what winds up the string. */
export function spool() {
  const turning = svg("g", {}, svg("circle", { class: "spool-side", r: DRUM + 17 }), svg("circle", { class: "spool-line", r: DRUM }), Array.from({ length: 5 }, (_, n) => svg("circle", { class: "spool-hole", cy: -DRUM * 0.62, r: 11, transform: `rotate(${n * 72})` })),
    svg("circle", { class: "spool-mark", cy: -DRUM - 8.5, r: 5 }), svg("circle", { class: "hub", r: 15 }));
  return { node: turning, turn: (angle) => turning.setAttribute("transform", `rotate(${((angle * 180) / Math.PI) % 360})`) };
}

/** Blocks of 100 g on a string, and marks on the wall behind them that sink as the load rises. */
function load() {
  const [wide, high, gap] = [124, 40, 4];
  const string = svg("path", { class: "string", d: `M${STRING} ${HUB[1]}V${HOOK}` });
  const twist = svg("path", { class: "string-twist", d: `M${STRING} ${HUB[1]}V${HOOK}` });
  const blocks = [0, 1, 2, 3].map((n) => svg("g", { class: "block" }, svg("rect", { x: STRING - wide / 2, y: HOOK + 8 + n * (high + gap), width: wide, height: high, rx: 7 }), text(STRING, HOOK + 8 + n * (high + gap) + 29, "100 g", { class: "block-word" })));
  const wall = svg("path", { class: "marks", d: Array.from({ length: 12 }, (_, n) => `M${STRING - 84} ${n * 50 + 290}h14M${STRING + 70} ${n * 50 + 290}h14`).join("") });
  const id = "load-wall";
  return {
    back: svg("g", {}, svg("clipPath", { id }, svg("rect", { x: STRING - 90, y: 330, width: 180, height: 380 })), svg("g", { "clip-path": `url(#${id})` }, wall)),
    node: svg("g", {}, string, twist, svg("circle", { class: "eye", cx: STRING, cy: HOOK + 4, r: 6 }), blocks),
    show(grams, lifted) {
      blocks.forEach((one, n) => one.classList.toggle("away", n * 100 >= grams));
      wall.setAttribute("transform", `translate(0 ${(lifted % 50).toFixed(1)})`);
      twist.setAttribute("stroke-dashoffset", (lifted % 18).toFixed(1));
    },
  };
}
