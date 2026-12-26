// The first picture: a robot with its lid open, in its metal frame. Its things take less than the battery gives, for the + wire has rubbed through on the
// frame, and some of the current goes back that way. One sees it as soon as somebody has guessed.

import { lined, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { ladder } from "../drawing/ladder.js";
import { Net } from "../drawing/net.js";
import { place } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { headlight, shine } from "../series-and-parallel/robots.js";
import { CELLS, TAKES, short } from "./circuit.js";

const [TOP, BOTTOM, FOOT, STEP] = [94, 588, 552, 102]; // y of the + wire and of the wire back, and the battery
const [BATTERY, ONE, TWO, MOTOR, SIDE] = [126, 262, 424, 588, 714]; // x of the battery, of the two lights, of the motor, and of the piece of + wire that runs along the frame
const LEVEL = 322; // y of the middle of all things
const [LAMP, WHEEL] = [34, 58]; // their radius
const [LEFT, RIGHT, ROOF, FLOOR, ROUND] = [32, 768, 26, 674, 34]; // the middle line of the frame, and how round its corners are
const SCREW = 336; // x where the wire back is joined to the frame
const SPOT = [744, 208]; // where the + wire touches it
const RINGS = { supply: [196, TOP], light1: [ONE, 494], light2: [TWO, 494], motor: [MOTOR, 494], back: [196, BOTTOM], frame: [RIGHT, 428] };

const FRAME = `M${LEFT + ROUND} ${ROOF}H${RIGHT - ROUND}Q${RIGHT} ${ROOF} ${RIGHT} ${ROOF + ROUND}V${FLOOR - ROUND}Q${RIGHT} ${FLOOR} ${RIGHT - ROUND} ${FLOOR}H${LEFT + ROUND}Q${LEFT} ${FLOOR} ${LEFT} ${FLOOR - ROUND}V${ROOF + ROUND}Q${LEFT} ${ROOF} ${LEFT + ROUND} ${ROOF}Z`;
const bow = (from, to) => Array.from({ length: 9 }, (_, n) => from + (n / 8) * (to - from)).map((down) => [SIDE + ((SPOT[0] - SIDE) * (1 + Math.cos((Math.PI * down) / 66))) / 2, SPOT[1] + down]); // the wire bends towards the frame
const BENT = [[MOTOR, TOP], [SIDE, TOP], ...bow(-66, 0)]; // the + wire as far as the spot
const ON = [...bow(0, 66), [SIDE, LEVEL], [MOTOR + WHEEL, LEVEL]]; // and from there on to the motor
const PULLED = [[MOTOR, TOP], [SIDE, TOP], [SIDE, SPOT[1]]]; // the same two pieces when it has been pulled away from the frame
const TAPED = [[SIDE, SPOT[1]], [SIDE, LEVEL], [MOTOR + WHEEL, LEVEL]];
const BACK = [[MOTOR, LEVEL], [MOTOR, BOTTOM], [TWO, BOTTOM]]; // from the motor
const HOME = [[RIGHT, SPOT[1]], [RIGHT, FLOOR - 12], [RIGHT - 12, FLOOR], [SCREW, FLOOR], [SCREW, BOTTOM]]; // the way back through the frame

const WIRES = {
  supply: { from: "k1", to: "j1", way: [[ONE, BOTTOM], [BATTERY, BOTTOM], [BATTERY, TOP], [ONE, TOP]] },
  light1: { from: "j1", to: "k1", way: [[ONE, TOP], [ONE, BOTTOM]] }, light2: { from: "j2", to: "k2", way: [[TWO, TOP], [TWO, BOTTOM]] },
  top2: { from: "j1", to: "j2", way: [[ONE, TOP], [TWO, TOP]] }, top3: { from: "j2", to: "spot", way: [[TWO, TOP], ...BENT] },
  motor: { from: "spot", to: "k2", way: [...ON, ...BACK] }, frame: { from: "spot", to: "screw", way: [SPOT, ...HOME] },
  back2: { from: "k2", to: "screw", way: [[TWO, BOTTOM], [SCREW, BOTTOM]] }, back1: { from: "screw", to: "k1", way: [[SCREW, BOTTOM], [ONE, BOTTOM]] },
};
const line = (corners) => `M${corners.map((one) => one.join(" ")).join("L")}`;

export class Leak {
  told = false; // whether somebody has guessed, so that one may see it
  mended = false;
  pulled = false; // whether the wire and its beads are drawn away from the frame
  angle = 0;

  constructor(names) {
    this.battery = ladder({ x: BATTERY, foot: FOOT, step: STEP, count: CELLS });
    this.battery.show(CELLS, true);
    const wire = (corners, volts, name = "") => svg("path", { class: `wire ${name}`, d: line(corners), style: `stroke:${tint(volts)}` });
    this.lights = [ONE, TWO].map((x) => headlight(x, LEVEL, () => {}, LAMP));
    this.wheel = wheel(WHEEL);
    this.net = new Net(WIRES, { beads: 4 });
    this.steam = waves({ count: 3, gap: 26 });
    this.rings = Object.fromEntries(Object.entries(RINGS).map(([name, [x, y]]) => {
      const [dx, dy, anchor] = { supply: [10, 60, "middle"], back: [10, -34, "middle"], frame: [-32, 10, "end"] }[name] ?? [28, 10, "start"];
      const words = text(x + dx, y + dy, "", { class: "amps", "text-anchor": anchor });
      return [name, { words, node: svg("g", { class: "tag" }, svg("circle", { class: "tag-ring", cx: x, cy: y, r: 18 }), words) }];
    }));
    this.node = svg("svg", { class: "leak", viewBox: "0 0 800 700", role: "group" }, shine(), svg("path", { class: "frame-edge", d: FRAME }), svg("path", { class: "frame-metal", d: FRAME }), svg("path", { class: "frame-volts", d: FRAME }), this.lights.map((one) => one.glow),
      wire([[SCREW, BOTTOM], [SCREW, FLOOR]], 0), wire([[BATTERY, FOOT], [BATTERY, BOTTOM], [MOTOR, BOTTOM], [MOTOR, LEVEL]], 0), wire([[BATTERY, FOOT - CELLS * STEP], [BATTERY, TOP], [MOTOR, TOP]], 1),
      [ONE, TWO].map((x) => [wire([[x, TOP], [x, LEVEL]], 1), wire([[x, LEVEL], [x, BOTTOM]], 0)]), (this.touching = wire([...BENT, ...ON.slice(1)], 1)), (this.away = wire([...PULLED, ...TAPED.slice(1)], 1)),
      svg("g", { class: "screw" }, svg("circle", { cx: SCREW, cy: FLOOR, r: 15 }), svg("path", { d: `M${SCREW - 8} ${FLOOR + 8}L${SCREW + 8} ${FLOOR - 8}` })),
      this.battery.node, this.net.node, tape(), this.lights.map((one) => one.node), place(this.wheel.node, MOTOR, LEVEL),
      (this.spot = svg("g", { class: "rubbed hot" }, svg("path", { class: "bare", d: line(bow(-17, 17)) }), svg("circle", { class: "spot-edge", cx: SPOT[0], cy: SPOT[1], r: 29 }), svg("g", { transform: `translate(${SPOT[0] - 62} ${SPOT[1] + 14})` }, this.steam.node))),
      Object.values(this.rings).map((one) => one.node), text((ONE + TWO) / 2, TOP - 20, names.lights), text(MOTOR, TOP - 20, names.motor), text(SCREW + 28, FLOOR - 28, `${names.frame}, 0 V`, { "text-anchor": "start" }));
    this.pull(false);
  }

  open(told) {
    Object.assign(this, { told, mended: false });
  }

  /** Pulls the wire away from the frame, or lets it touch again, and its beads with it. */
  pull(aside) {
    this.pulled = aside;
    this.net.bend("top3", [[TWO, TOP], ...(aside ? PULLED : BENT)]);
    this.net.bend("motor", [...(aside ? TAPED : ON), ...BACK]);
    this.touching.classList.toggle("away", aside);
    this.away.classList.toggle("away", !aside);
    this.node.classList.toggle("mended", aside);
  }

  update(seconds) {
    const { told, mended, rings } = this;
    if (mended !== this.pulled) this.pull(mended);
    const { left, right, motor } = TAKES;
    const hidden = mended ? 0 : TAKES.hidden;
    const amps = { light1: left, light2: right, motor, frame: hidden, top3: motor + hidden, top2: right + motor + hidden, back2: right + motor, back1: right + motor + hidden, supply: left + right + motor + hidden };
    this.net.set(amps);
    this.net.hide(told && !mended ? [] : ["frame"]);
    this.net.move(seconds);
    for (const [name, value] of Object.entries({ supply: amps.supply, light1: left, light2: right, motor, back: amps.supply, frame: hidden })) rings[name].words.textContent = `${short(value)} A`;
    rings.back.node.classList.toggle("away", !told);
    rings.frame.node.classList.toggle("away", !told || mended);
    this.spot.classList.toggle("away", !told || mended);
    this.steam.move(told && !mended ? 2.6 : 0, seconds);
    for (const one of this.lights) one.show(true, 1, seconds);
    this.wheel.turn((this.angle += seconds * 2.4));
  }
}

/** Tape round the wire where it was rubbed through. The beads run below it. */
const tape = () => svg("g", { class: "tape" }, lined("tape-band", svg("rect", { x: SIDE - 13, y: SPOT[1] - 30, width: 26, height: 60, rx: 4 })), svg("path", { class: "tape-turn", d: `M${SIDE - 13} ${SPOT[1] - 6}l26 -9M${SIDE - 13} ${SPOT[1] + 14}l26 -9` }));
