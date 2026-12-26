// The robot with its lid off: six things one after the other, from the battery round to the battery again. Below it the meter that looks into it, and
// beside that the inside of the meter, or the robot itself. A wire is grey until the meter has touched it on V: then it has the colour of its voltage.
// What a screen shows of all this stands in SCENES.

import { VOLTS_PER_RPM } from "../h-bridge/circuit.js";
import { Flow, pace, pressable, say, svg, text, tint } from "../drawing/draw.js";
import { ladder } from "../drawing/ladder.js";
import { fuse, inside, multimeter, plug } from "../drawing/multimeter.js";
import { led, place, resistor } from "../drawing/parts.js";
import { ROBOT_WHEEL, SLOW, robot, wheel } from "../drawing/robot.js";
import { switchSign } from "../drawing/symbols.js";
import { BATTERY, PARTS, PLACES } from "./circuit.js";
import { Hands } from "./hands.js";

export const SCENES = {
  "learn-0": { robot: "middle" },
  "learn-2": { meter: true, inside: true },
  "learn-3": { meter: true, robot: "side", known: true },
  "learn-4": { meter: true, inside: true, out: true },
  "learn-5": { meter: true, inside: true, out: true },
  "learn-6": { meter: true, inside: true, known: true },
  "learn-7": { meter: true, inside: true, known: true },
  "learn-10": { meter: true, robot: "side", fades: true },
  "practice-0": { meter: true, robot: "side", boxed: true },
  "practice-2": { meter: true, robot: "side", numbered: true },
  "practice-3": { meter: true, led: true, known: true },
};

const [LEFT, RIGHT, TOP, BOTTOM] = [84, 706, 60, 304]; // the loop
const [FOOT, STEP] = [294, 56]; // of the battery
const WHEEL = [RIGHT, 182, 70];
const LAMP = [150, 0.78]; // y of the LED's upper leg, and its size
const SPOTS = [[138, BOTTOM], [138, TOP], [312, TOP], [500, TOP], [664, TOP], [492, BOTTOM]]; // the six places where the metal is bare
const LEANS = [0, 0, 0, 0, 34, 0]; // how far a probe leans there
const PIECES = [`H${LEFT}V${TOP}H138`, "H312", "H500", "H664", `H${RIGHT}V${BOTTOM}H492`, "H138"]; // the way from each place to the next, through the part between them
const WIRES = [ // the wire at each place
  `M200 ${BOTTOM}H${LEFT}V${FOOT}`, `M${LEFT} 70V${TOP}H190`, `M262 ${TOP}H358`, `M456 ${TOP}H542`, `M626 ${TOP}H${RIGHT}V${WHEEL[1] - 40}`, `M${RIGHT} ${WHEEL[1] + 40}V${BOTTOM}H440`,
];
const LED_WIRES = [WIRES[0], WIRES[1], WIRES[2], `M456 ${TOP}H${RIGHT}V${LAMP[0]}`, "", `M${RIGHT} ${LAMP[0] + 44 * LAMP[1]}V${BOTTOM}H440`];
const NAMES = { battery: [72, 338], switch: [226, 118], fuse: [406, 118], plug: [584, 118], motor: [690, 288, "end"], wire: [376, 288] };
const METER = [262, 334];
const INSIDE = [552, 350];
const REST = { red: [508, 356, 0], black: [204, 356, 0] }; // where a probe waits beside the meter
const ROBOTS = { middle: [400, 656, 1.7], side: [640, 660, 1.15] }; // x, the floor, and how large
const OWN = 30; // units a second: the beads of the meter's own small current
const OPEN = [70, FOOT]; // y of the two ends of the wire when the battery is out

export class Loop {
  goal = { red: null, black: null }; // the places that the probes are on their way to
  arrived = true;
  touched = new Set(); // places that the red probe has been at, on V
  angle = 0; // of the wheel
  lit = null; // the part whose name was pressed
  found = false; // whether the broken part can be seen
  melting = 0; // from 0 to 1 while the meter's fuse gets too much

  /** `hears.touch(n)` a place, `hears.press()` the switch, `hears.arrive()` that the probes have got there, and `turn` and `plug` the meter. */
  constructor(words, model, hears) {
    Object.assign(this, { words, model, hears });
    this.wires = WIRES.map(() => svg("path", { class: "wire" }));
    this.back = svg("path", { class: "wire" });
    this.lever = pressable(switchSign(72, "Switch"), hears.press);
    this.wheel = wheel(WHEEL[2]);
    this.lamp = led();
    this.meter = multimeter({ turn: hears.turn, plug: hears.plug });
    this.inside = inside(words.inside);
    this.robot = robot();
    this.flow = new Flow();
    this.hands = new Hands({ size: 0.76, hole: (colour) => this.hole(colour), route });
    this.amps = text(400, 214, "", { class: "amps over" });
    this.poles = [98, 288].map((y) => text(LEFT - 48, y, "", { class: "pole" }));
    this.ends = svg("g", { class: "open-ends" }, OPEN.map((y) => svg("circle", { cx: LEFT, cy: y, r: 8 })));
    this.spots = SPOTS.map(([x, y], n) => pressable(svg("g", { class: `spot spot-${n}`, role: "button", "aria-label": String(n) }, svg("circle", { class: "hit", cx: x, cy: y, r: 30 }), svg("circle", { class: "spot-face", cx: x, cy: y, r: 13 }), text(x, y + 8, n || "", { class: "spot-number" })), () => hears.touch(n)));
    this.names = Object.fromEntries(Object.entries(NAMES).map(([part, [x, y, anchor = "middle"]]) => [part, text(x, y, words.names[part], { class: `part-name name-${part}`, "text-anchor": anchor })]));
    this.marks = svg("path", { class: "marks", d: Array.from({ length: 70 }, (_, n) => `M${n * 44 - 900} 2v11`).join("") });
    this.rider = svg("g", {}, svg("path", { class: "floor", d: "M-900 0H2300" }), this.marks);
    const body = (part, ...nodes) => (this[`the_${part}`] = svg("g", { class: `part the-${part}` }, nodes));
    const [x, y] = METER;
    this.node = svg("svg", { class: "circuit fault-finder", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "with-robot" }, this.rider, (this.stand = svg("g", {}, this.robot.node))),
      this.wires, body("wire", this.back), this.ends,
      body("battery", svg("g", { class: "tower" }, ladder({ x: LEFT, foot: FOOT, step: STEP, count: 4 }).node), this.poles, svg("g", { class: "battery-box" }, svg("rect", { x: LEFT - 66, y: 66, width: 110, height: 232, rx: 12 }), text(LEFT - 11, 136, words.names.new, { class: "box-name" }), text(LEFT - 11, 214, "?"))),
      body("switch", place(this.lever, 190, TOP)), body("fuse", svg("g", { class: "not-led" }, place(fuse(104, 36), 354, TOP)), svg("g", { class: "only-led" }, place(resistor(330, 84, 10).node, 354, TOP))),
      body("plug", place(plug(), 584, TOP)), Object.values(this.names),
      svg("g", { class: "with-inside" }, svg("path", { class: "inside-stem", d: `M${x + 200} ${y + 300}L${INSIDE[0]} ${INSIDE[1] + 110}V${INSIDE[1] + 230}Z` }), place(this.inside.node, ...INSIDE)),
      svg("g", { class: "with-meter" }, place(this.meter.node, x, y), svg("g", { class: "sound" }, [0, 1, 2].map((n) => svg("path", { d: `M${x - 14 - n * 15} ${y + 24 - n * 9}a${34 + n * 12} ${34 + n * 12} 0 0 0 0 ${44 + n * 18}` })))),
      svg("g", { class: "only-led" }, svg("g", { transform: `translate(${RIGHT} ${LAMP[0]}) scale(${LAMP[1]})` }, this.lamp.node)),
      this.spots, this.hands.node, this.flow.node, body("motor", place(this.wheel.node, WHEEL[0], WHEEL[1])), this.amps);
  }

  hole(colour) {
    const [x, y] = this.meter.holes[colour === "black" ? "COM" : this.model.hole];
    return [METER[0] + x, METER[1] + y];
  }

  open(key) {
    this.scene = SCENES[key];
    this.touched.clear();
    Object.assign(this, { lit: null, found: false, melting: 0, angle: 0, way: null });
    const { robot: stands, led: lamp } = this.scene;
    for (const [name, on] of Object.entries({ meter: this.scene.meter, inside: this.scene.inside, robot: stands, led: lamp, numbered: this.scene.numbered })) this.node.classList.toggle(`has-${name}`, Boolean(on));
    if (stands) {
      const [x, floor, size] = ROBOTS[stands];
      this.stand.setAttribute("transform", `translate(${x} ${floor}) scale(${size})`);
      this.rider.setAttribute("transform", `translate(0 ${floor})`);
      this.size = size;
    }
    (lamp ? LED_WIRES : WIRES).forEach((d, n) => this.wires[n].setAttribute("d", d));
    const { names } = this.words;
    say(this.names.switch, lamp ? names.gap : names.switch);
    say(this.names.fuse, lamp ? "330 Ω" : names.fuse);
    say(this.names.motor, lamp ? names.led : names.motor);
    this.goal = { red: this.model.red, black: this.model.black };
    this.send(true);
  }

  /** The probes go to these places. Null: beside the meter. */
  aim(goal) {
    Object.assign(this.goal, goal);
    this.model.set({ red: null, black: null }); // on their way they touch nothing
    this.arrived = false;
    this.send(false);
  }

  send(atOnce) {
    for (const colour of ["red", "black"]) {
      const at = this.goal[colour];
      this.hands.aim(colour, at === null ? REST[colour] : [SPOTS[at][0], SPOTS[at][1] + 9, LEANS[at]], atOnce);
    }
  }

  // ---- every moment ----

  update(seconds) {
    const { model, scene } = this;
    if (this.hands.update(seconds) && !this.arrived) {
      this.arrived = true;
      model.set(this.goal);
      this.hears.arrive();
    }
    const { reading, state: { volts, amps, through } } = model;
    if (model.dial === "V" && model.red !== null && scene.meter) this.touched.add(model.red).add(model.black);
    this.paint(volts);
    this.lever.setAttribute("aria-checked", model.on);
    this.node.classList.toggle("blown", this.found && model.fault === "fuse");
    this.node.classList.toggle("loose-plug", this.found && model.fault === "plug");
    this.node.classList.toggle("boxed", Boolean(scene.boxed));
    this.node.classList.toggle("beeping", reading.beeps);
    this.node.classList.toggle("turned", model.battery < 0);
    this.node.classList.toggle("battery-out", Boolean(scene.out) && model.fault === "battery");
    this.poles.forEach((one, n) => say(one, (model.battery < 0) === (n === 0) ? "−" : "+"));
    this.spots.forEach((one, n) => one.classList.toggle("on", n === this.goal.red || n === this.goal.black));
    this.point();
    this.meter.show({ dial: model.dial, range: model.range, hole: model.hole, reading: this.melting ? { ...reading, over: false, text: "0.0" } : reading }); // a hundredth of a second is too short for the screen
    this.inside.show(model.hole === "10A" ? "10A" : model.dial, { melting: this.melting, blown: !model.fuse });
    say(this.amps, this.melting ? `${Number(Math.abs(through).toPrecision(1))} A` : "");
    this.lamp.shine(scene.led ? amps / 0.02 : 0);
    this.roll(seconds);
    this.run(seconds, amps, through);
  }

  /** Each wire has the colour of its voltage, as far as one knows it. */
  paint(volts) {
    const { model, scene } = this;
    const base = Math.min(0, model.battery); // the lowest place of all is 0 V in the colours
    const known = (n) => volts[n] !== null && (scene.known || this.touched.has(n));
    const colour = (n) => (known(n) ? tint((volts[n] - base) / BATTERY) : "");
    this.wires.forEach((wire, n) => (wire.style.stroke = colour(n)));
    const cut = this.found && model.fault === "wire";
    this.back.setAttribute("d", cut ? `M440 ${BOTTOM}H346M294 ${BOTTOM}H200` : `M440 ${BOTTOM}H200`);
    this.back.style.stroke = cut ? "" : colour(5) || colour(0);
  }

  /** What was pressed in the text is lit, and what a touch has ruled out turns pale. */
  point() {
    const { model, scene } = this;
    const seen = scene.fades ? [...this.touched].filter((n) => n > 0) : [];
    const at = PARTS.indexOf(model.fault);
    const [last, first] = [Math.max(0, ...seen.filter((n) => n <= at)), Math.min(PLACES, ...seen.filter((n) => n > at))]; // the last place with 6 V, and the first one with 0
    PARTS.forEach((part, n) => {
      const out = Boolean(model.fault) && seen.length > 0 && (n < last || n >= first);
      for (const one of [this[`the_${part}`], this.names[part]]) {
        one.classList.toggle("lit", this.lit === part);
        one.classList.toggle("ruled-out", out);
      }
    });
  }

  /** The motor's wheel and the robot. Both turn at a fifth of their speed, as in every lesson. */
  roll(seconds) {
    const rpm = this.model.led ? 0 : this.model.own / VOLTS_PER_RPM;
    this.angle += (rpm / 60) * 2 * Math.PI * SLOW * seconds;
    this.wheel.turn(this.angle);
    this.robot.turn(this.angle);
    if (this.scene.robot) this.marks.setAttribute("transform", `translate(${-((this.angle * ROBOT_WHEEL * this.size) % 44)} 0)`);
  }

  /** The beads: round the loop, through the meter, or the few that the meter sends itself. */
  run(seconds, amps, through) {
    const { model, scene, flow } = this;
    const own = this.arrived && model.touching && model.dial !== "V" && model.hole !== "10A" && ["Ω", "beep"].includes(model.dial) && !model.reading.over && !model.reading.lost;
    const measured = this.arrived && model.between < Infinity && Math.abs(through) > 0.001;
    const way = measured ? "through" : own ? "own" : Math.abs(amps) > 0.001 && (model.on || scene.known) ? "round" : "";
    const now = `${way} ${this.goal.red} ${this.goal.black} ${model.hole}`;
    if (now !== this.way) {
      this.way = now;
      this.lay(way);
    }
    flow.move((way === "own" ? OWN : Math.sign(measured ? 1 : amps) * pace(measured ? through : amps)) * seconds);
  }

  lay(way) {
    const { flow } = this;
    const at = (n) => SPOTS[n].join(" ");
    const between = (from, to) => {
      let pieces = "";
      for (let n = from; n !== to; n = (n + 1) % PLACES) pieces += PIECES[n];
      return pieces;
    };
    const round = this.scene.led ? `M${at(0)}${PIECES[0]}H${RIGHT}V${LAMP[0]}h${52 * LAMP[1]}v${44 * LAMP[1]}h${-52 * LAMP[1]}V${BOTTOM}H138` : `M${at(0)}${PIECES.join("")}`;
    if (way === "" || way === "round") {
      flow.along(way && round);
      flow.hole = null;
      return;
    }
    const { red: { tip, tail, from, forth, back }, black } = this.hands.all;
    const [a, b] = [this.goal.red, this.goal.black];
    const line = (...places) => places.map((one) => `L${one.join(" ")}`).join("");
    const before = way === "own" // it comes back at the black probe, and leaves the meter at the red one
      ? `M${at(a)}${between(a, b)}${line(black.tip, black.tail)}${black.back}`
      : `M${at(b)}${between(b, a)}${line(tip, tail)}${back}`;
    const after = way === "own" ? `${line(from)}${forth}${line(tip)}L${at(a)}` : `${line(black.from)}${black.forth}${line(black.tip)}L${at(b)}`;
    const start = svg("path", { d: before }).getTotalLength();
    flow.along(before + after);
    flow.hole = [start, start + Math.hypot(from[0] - black.from[0], from[1] - black.from[1])]; // inside the meter nobody sees them
  }
}

/** A lead leaves the meter downwards and goes up on the side of its pen, so that it never lies over the screen. */
function route([fromX, fromY], [x, y]) {
  const right = x > METER[0] + 100;
  if (y > 330) return [[fromX + (right ? 14 : -14), fromY + 78, x, y + 270, x, y]]; // a pen on the lower wire hangs beside the meter, and its lead passes below the holes
  const [side, out] = right ? [506, 34] : [226, -34];
  return [[fromX + out, fromY + 56, side, fromY + 40, side, fromY - 110], [side, 420, x + (x < side ? 30 : -20), y + 120, x, y]];
}
