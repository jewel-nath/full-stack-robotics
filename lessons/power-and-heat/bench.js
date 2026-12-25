// The same with real parts on a table: a resistor that a finger can feel, and a motor that is measured, first turning and then held.
//
// WIRES, RESISTOR and MOTOR say what is joined in each step, hole by hole. The picture is drawn from them, and heat.test.js checks them.

import { Flow, pace, plain, put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { breadboard, cable, cells, gearMotor, meter, place, resistor } from "../drawing/parts.js";
import { SLOW, shoe } from "../drawing/robot.js";
import { BATTERY, Circuit } from "../h-bridge/circuit.js";
import { power } from "./heat.js";

export const [PARTS, TOUCH, FREE, HELD] = [0, 1, 2, 3]; // the steps
export const OHMS = 330;
export const RESISTOR = ["P9", "N17"]; // P and N are the + and − rail on the lower edge of the breadboard
export const WIRES = [ // the steps, the colour, from where to where, and how it bends on the way
  { steps: [TOUCH], colour: "red", from: "battery +", to: "P2", bends: [[274, 118, 258, 348]] },
  { steps: [TOUCH, FREE, HELD], colour: "black", from: "battery −", to: "N2", bends: [[262, 262, 246, 364]] },
  { steps: [FREE, HELD], colour: "red", from: "battery +", to: "meter 10A", bends: [[250, 118, 246, 160, 246, 210], [246, 330, 246, 480, 244, 590], [238, 694, 76, 704]] },
  { steps: [FREE, HELD], colour: "black", from: "meter COM", to: "P2", bends: [[130, 690, 262, 690, 266, 560], [270, 440, 262, 348]] },
  { steps: [FREE, HELD], colour: "green", from: "P5", to: "motor 1", bends: [[384, 420, 298, 420, 294, 490], [291, 540, 300, 548]] },
  { steps: [FREE, HELD], colour: "violet", from: "N6", to: "motor 2", bends: [[400, 440, 282, 430, 276, 506], [271, 574, 290, 584]] },
];
const [BOARD, CELLS, MOTOR, METER] = [[300, 70], [40, 80], [324, 460], [36, 342]];
const PAIR = { x: 396, y: [500, 620], long: 190, lead: 66 }; // the two resistors, drawn larger
const SMALL = { long: 62, lead: 29 }; // one between its two holes, 8 × 15 units

export class Bench {
  motor = Object.assign(new Circuit(), { bridge: false });

  constructor(words, state) {
    Object.assign(this, { words, state });
    const [board, holder, gears, dmm] = [breadboard(), cells(), gearMotor(), meter()];
    Object.assign(this, { gears, meter: dmm });
    const spot = ([x, y], [dx, dy]) => [x + dx, y + dy];
    this.spots = { "motor 1": spot(MOTOR, gears.ends[0]), "motor 2": spot(MOTOR, gears.ends[1]), "battery +": spot(CELLS, holder.plus), "battery −": spot(CELLS, holder.minus), "meter 10A": spot(METER, dmm.sockets["10A"]), "meter COM": spot(METER, dmm.sockets.COM) };
    this.at = (name) => this.spots[name] ?? spot(BOARD, board.at(name));
    this.wires = WIRES.map((wire) => ({ ...wire, ...cable(this.at(wire.from), ...wire.bends.map((one) => (one.length === 4 ? [...one, ...this.at(wire.to)] : one))) }));
    this.flow = new Flow();
    this.steam = waves({ count: 2, gap: 34 });
    this.felt = waves({ count: 3, gap: 44 });
    this.burning = waves({ count: 3, gap: 34 });
    this.watts = text(0, 0, "", { class: "watts" });
    const [from, to] = RESISTOR.map(this.at);
    const lean = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
    const [wheelX, wheelY] = [MOTOR[0] + 298, MOTOR[1] + 106];
    const only = (steps, ...nodes) => svg("g", { "data-steps": steps.join(" ") }, nodes);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" },
      place(board.node, ...BOARD), place(holder.node, ...CELLS), only([PARTS, FREE, HELD], place(gears.node, ...MOTOR)), svg("g", { class: "bench-meter" }, place(dmm.node, ...METER)),
      only([TOUCH], place(resistor(OHMS, SMALL.long, SMALL.lead).node, ...from, lean), svg("g", { transform: `translate(${(from[0] + to[0]) / 2} ${from[1] - 14}) scale(0.7)` }, this.steam.node)),
      this.wires.map(({ steps, colour, d }) => svg("g", { class: `cable in ${colour}`, "data-steps": steps.join(" ") }, svg("path", { d, pathLength: 1 }))),
      this.flow.node, only([HELD], svg("g", { transform: `translate(${wheelX} ${wheelY}) rotate(60)` }, shoe(113)), svg("g", { transform: `translate(${MOTOR[0] + 92} ${MOTOR[1] + 50}) scale(0.7)` }, this.burning.node)),
      only([TOUCH], this.compare()), only([PARTS], kit(words.kit)), this.watts);
  }

  /** Both resistors, larger: the one with a battery and the one without. */
  compare() {
    const { x, y, long, lead } = PAIR;
    const one = (n, words) => svg("g", {}, place(resistor(OHMS, long, lead).node, x, y[n]), text(x - 20, y[n] + 10, words, { class: "felt", "text-anchor": "end" }));
    return [one(0, `${plain(power(BATTERY, BATTERY / OHMS))} W`), one(1, "0 W"), svg("g", { transform: `translate(${x + lead + long / 2} ${y[0] - 44})` }, this.felt.node)];
  }

  open(step) {
    this.step = step;
    this.node.dataset.step = step;
    for (const one of this.node.querySelectorAll("[data-steps]")) one.classList.toggle("away", !one.dataset.steps.split(" ").includes(String(step)));
    this.motor.set({ held: false, speed: 0, current: 0 });
    this.meter.dial(step >= FREE ? "10A" : "OFF");
    this.flow.along(step === PARTS ? null : this.way(step));
    const [x, y] = this.at(RESISTOR[0]);
    this.flow.hole = null;
    if (step === TOUCH) { // no bead is seen in the resistor
      const before = svg("path", { d: `${this.start(step)}L${x} ${y}` }).getTotalLength();
      this.flow.hole = [before + SMALL.lead, before + SMALL.lead + SMALL.long];
    }
  }

  find = (from, to) => this.wires.find((one) => one.from === from && one.to === to);

  /** The way of the current up to the + rail. */
  start(step) {
    const begin = ({ start, forth }) => `M${start.join(" ")}${forth}`;
    return step === TOUCH ? begin(this.find("battery +", "P2")) : begin(this.find("battery +", "meter 10A")) + begin(this.find("meter COM", "P2"));
  }

  way(step) {
    const line = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const load = step === TOUCH ? line(...RESISTOR) : `${line("P5")}${this.find("P5", "motor 1").forth}${line("motor 2")}${this.find("N6", "motor 2").back}`;
    return `${this.start(step)}${load}${line("N2")}${this.find("battery −", "N2").back}`;
  }

  update(seconds) {
    const { step, motor, state: { blocked, mine } } = this;
    const warm = power(BATTERY, BATTERY / OHMS) * 12; // so that the small heat can be seen
    motor.held = step === HELD && blocked;
    if (step >= FREE) motor.step(seconds);
    for (const name of ["held", "hot"]) this.node.classList.toggle(name, motor.held);
    this.burning.move(motor.held ? 3 : 0, seconds);
    this.gears.turn(motor.angle * SLOW);
    this.steam.move(step === TOUCH ? warm : 0, seconds);
    this.felt.move(step === TOUCH ? warm : 0, seconds);
    this.flow.move((step === TOUCH ? 60 : pace(motor.amps)) * seconds);
    this.meter.show(step >= FREE ? motor.amps.toFixed(2) : "", "A");
    const amps = { [FREE]: mine.free, [HELD]: mine.held }[step];
    put(this.watts, MOTOR[0] + 278, MOTOR[1] - 24, amps ? `${BATTERY} V × ${amps} A = ${plain(power(BATTERY, amps))} W` : "");
  }
}

/** The names of what one needs, and the two resistors beside them. */
function kit(words) {
  const [x, y] = [306, 424];
  const small = (down) => place(resistor(OHMS, SMALL.long, SMALL.lead).node, x, y + down);
  const names = [[540, 54, words.board], [135, 64, words.battery], [414, 640, words.motor], [130, 328, words.meter]];
  return svg("g", { class: "kit" }, small(0), small(24), text(x + 134, y + 20, words.resistors, { "text-anchor": "start" }), names.map((one) => text(...one)));
}
