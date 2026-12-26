// The same with real parts on a table: a resistor that a finger can feel, and a motor whose current is measured, first turning and then held.
// What is ticked off in the text is done in the picture too, and a ring shows where the next thing goes.
//
// WIRES and RESISTOR say what is joined, hole by hole, and from which tick to which. The picture is drawn from them, and heat.test.js checks them.

import { Flow, pace, plain, put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { breadboard, cable, cells, gearMotor, meter, place, probe, resistor } from "../drawing/parts.js";
import { SLOW } from "../drawing/robot.js";
import { BATTERY, Circuit, FREE_CURRENT, FREE_SPEED } from "../h-bridge/circuit.js";
import { power } from "./heat.js";

export const [PARTS, TOUCH, JOIN, FREE, HELD] = [0, 1, 2, 3, 4]; // the steps
export const OHMS = 330;
export const RESISTOR = ["C10", "C20"];
const [ALONE, GONE] = [[TOUCH, 2], [JOIN, 0]]; // the ticks that put the batteries in for the resistor, and take them out with it
const [ON, OFF] = [[FREE, 2], [HELD, 1]]; // and those for the motor
export const WIRES = [ // from which tick on it lies there, and until which: [step, line]. Which end of the battery it is joined to, from where to where, and how it bends on the way
  { since: [TOUCH, 1], until: GONE, volts: "plus", from: "P10", to: "A10", bends: [[474, 394, 474, 360]] }, // P and N are the + and − rail on the lower edge of the board
  { since: [TOUCH, 1], until: GONE, volts: "minus", from: "A20", to: "N20", bends: [[732, 362, 732, 414]] },
  { since: ALONE, until: [FREE, 0], volts: "plus", from: "battery +", to: "P2", bends: [[296, 116, 236, 396]] },
  { since: ALONE, volts: "minus", from: "battery −", to: "N2", bends: [[284, 262, 246, 428]] },
  { since: [JOIN, 1], volts: "plus", from: "P8", to: "motor 1", bends: [[466, 456, 324, 440, 322, 510], [320, 556, 332, 566]] },
  { since: [JOIN, 1], volts: "minus", from: "N9", to: "motor 2", bends: [[486, 476, 342, 458, 338, 524], [332, 590, 338, 602]] },
  { since: [JOIN, 2], until: OFF, lead: "red", from: "meter 10A", to: "red tail", bends: [[76, 706, 240, 706, 254, 610], [264, 540, 262, 470]] }, // the meter's own leads, each to the end of its probe
  { since: OFF, lead: "red", from: "meter VΩmA", to: "red tail", bends: [[184, 706, 240, 706, 254, 610], [264, 540, 262, 470]] },
  { since: [JOIN, 2], lead: "black", from: "meter COM", to: "black tail", bends: [[130, 716, 296, 728]] },
  { since: [FREE, 0], volts: "plus", from: "battery +", to: "+ lead", bends: [[260, 122, 262, 160]] },
  { since: [FREE, 0], lead: "red", clips: true, from: "+ lead", to: "red tip", bends: [[262, 250, 262, 290]] }, // the leads with a clip at each end
  { since: [FREE, 1], volts: "plus", from: "P3", to: "pin", bends: [[368, 446, 298, 400]] },
  { since: [FREE, 1], lead: "black", clips: true, from: "pin", to: "black tip", bends: [[296, 500, 296, 530]] },
];
const NEXT = { // where each line of a list is done
  [TOUCH]: [RESISTOR, ["A10", "A20"], ["P2", "N2"], ["resistor"]],
  [JOIN]: [["cell 1", "cell 4"], ["P8", "N9"], ["meter COM", "meter 10A"]],
  [FREE]: [["+ lead"], ["pin"], ["cell 1", "cell 4"]],
  [HELD]: [["wheel"], ["cell 1", "meter VΩmA"]],
};
const SPOTS = { "+ lead": [262, 214], "red tip": [262, 324], "red tail": [262, 401], pin: [296, 462], "black tip": [296, 566], "black tail": [296, 643] };
const PLACES = { // where a thing lies while one looks for the parts, and where when one builds: x, y and how large
  board: [[300, 78, 1], [300, 40, 1.3]], holder: [[32, 104, 1], [40, 84, 1]], meter: [[44, 404, 0.88], [36, 348, 1]], motor: [[448, 452, 0.84], [352, 478, 1]],
};
const PROBE = 0.6; // how large the probes are drawn
const PAIR = { x: 420, y: [540, 650], long: 156, lead: 60 }; // the two resistors, drawn larger
const SMALL = { long: 62, lead: 44 }; // one between its two holes, 10 × 15 units
const HOLD = 3; // s that one holds the wheel

export class Bench {
  motor = Object.assign(new Circuit(), { bridge: false });

  constructor(words, state) {
    Object.assign(this, { words, state, board: breadboard({ named: true }), holder: cells(), meter: meter("10A"), gears: gearMotor(), flow: new Flow() });
    this.things = Object.fromEntries(["board", "holder", "meter", "motor"].map((name) => [name, svg("g", { class: `bench-${name}` }, (name === "motor" ? this.gears : this[name]).node)]));
    this.steam = waves({ count: 2, gap: 34 });
    this.felt = waves({ count: 3, gap: 44 });
    this.burning = waves({ count: 3, gap: 34 });
    this.watts = text(0, 0, "", { class: "watts" });
    this.rings = [0, 1].map(() => svg("circle", { class: "next-spot" }));
    this.fingers = fingers();
    this.wires = svg("g", {});
    this.pens = Object.fromEntries(["red", "black"].map((colour) => [colour, svg("g", { transform: `translate(${SPOTS[`${colour} tip`]}) scale(${PROBE})` }, probe(colour).node)]));
    this.small = svg("g", {}, resistor(OHMS, SMALL.long, SMALL.lead).node);
    this.pair = this.compare();
    this.kit = kit(words.kit);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.things.board, this.things.holder, this.things.motor, this.things.meter, this.small, this.wires, Object.values(this.pens), this.flow.node,
      (this.fumes = svg("g", {}, this.burning.node)), (this.haze = svg("g", {}, this.steam.node)), this.fingers, this.pair, this.kit, this.watts, this.rings);
  }

  /** Both resistors, larger: the one on the board and the one that lies on the table. */
  compare() {
    const { x, y, long, lead } = PAIR;
    this.names = [0, 1].map((n) => text(x + lead + long / 2, y[n] - 42, this.words.felt[n], { class: "felt" }));
    return svg("g", {}, y.map((down) => place(resistor(OHMS, long, lead).node, x, down)), this.names, svg("g", { transform: `translate(${x - 74} ${y[0] + 24})` }, this.felt.node));
  }

  /** The place of a hole, or of the end of a part. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing][this.step === PARTS ? 0 : 1];
      return [left + size * x, top + size * y];
    };
    if (name in SPOTS) return SPOTS[name];
    if (name === "resistor") return this.at("C15");
    if (name === "wheel") return on("motor", [298 + 80, 106 - 80]);
    if (name.startsWith("motor")) return on("motor", this.gears.ends[name.at(-1) - 1]);
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("cell")) return on("holder", this.holder.middles[name.at(-1) - 1]);
    if (name.startsWith("meter")) return on("meter", this.meter.sockets[name.slice(6)]);
    return on("board", this.board.at(name));
  }

  open(step) {
    Object.assign(this, { step, held: 0, stands: "" });
    this.node.dataset.step = step;
    for (const [name, node] of Object.entries(this.things)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : 1];
      node.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    }
    this.motor.set(step === HELD ? { held: false, speed: FREE_SPEED, current: FREE_CURRENT } : { held: false, speed: 0, current: 0 }); // in the last step it has been running for a while
    this.small.setAttribute("transform", `translate(${this.at(RESISTOR[0])}) scale(${PLACES.board[1][2]})`);
    const [x, y] = this.at("resistor");
    this.haze.setAttribute("transform", `translate(${x} ${y - 24}) scale(0.7)`);
    this.fumes.setAttribute("transform", `translate(${this.at("motor 1")[0] + 92} ${this.at("motor 1")[1] - 38}) scale(0.7)`);
    const [wheelX, wheelY] = this.at("wheel");
    this.fingers.setAttribute("transform", `translate(${wheelX} ${wheelY}) rotate(45)`);
    this.cables = step === PARTS ? [] : WIRES.map((wire) => {
      const [from, to] = [wire.from, wire.to].map((name) => this.at(name));
      const own = cable(from, ...wire.bends.map((one) => (one.length === 4 ? [...one, ...to] : one)));
      const ends = wire.clips ? [clip(from, 0), clip(to, 180)] : [];
      return { ...wire, ...own, node: svg("g", { class: `cable ${wire.lead ?? ""}` }, svg("path", { d: own.d, pathLength: 1 }), ends) };
    });
    this.wires.replaceChildren(...this.cables.map((one) => one.node));
  }

  /** Whether a line is ticked off, in this step or in one before it. */
  has([step, line]) {
    return step < this.step || (step === this.step && this.ticks.has(line));
  }

  lies({ since, until }) {
    return this.has(since) && !(until && this.has(until));
  }

  /** Whether the batteries are in. */
  get full() {
    return this.lies({ since: ALONE, until: GONE }) || this.lies({ since: ON, until: OFF });
  }

  update(seconds, ticks) {
    this.ticks = ticks;
    const { step, motor, full, state: { mine } } = this;
    const [alone, runs] = [full && !this.has(GONE), full && this.has(GONE)];
    this.holder.fill(full || step === PARTS);
    for (const one of this.cables) {
      one.node.classList.toggle("in", this.lies(one));
      if (one.volts) one.node.dataset.volts = full ? one.volts : "loose";
    }
    const seen = { small: this.lies({ since: [TOUCH, 0], until: GONE }), pair: step === TOUCH, kit: step === PARTS };
    for (const [name, on] of Object.entries(seen)) this[name].classList.toggle("away", !on);
    this.things.motor.classList.toggle("away", step === TOUCH);
    this.things.meter.classList.toggle("away", step === TOUCH);
    for (const pen of Object.values(this.pens)) pen.classList.toggle("away", !this.has([JOIN, 2]));

    this.held = step === HELD && this.has([HELD, 0]) ? this.held + seconds : 0;
    motor.held = runs && this.held > 0 && this.held < HOLD;
    if (runs) motor.step(seconds);
    else motor.set({ speed: 0, current: 0 });
    this.fingers.classList.toggle("away", !motor.held);
    this.node.classList.toggle("hot", motor.held);
    this.burning.move(motor.held ? 3 : 0, seconds);
    this.gears.turn(motor.angle * SLOW);

    const warm = alone ? power(BATTERY, BATTERY / OHMS) * 12 : 0; // so that the small heat can be seen
    this.steam.move(step === PARTS ? 0 : warm, seconds);
    this.felt.move(step === TOUCH ? warm : 0, seconds);
    this.names[0].textContent = this.words.felt[0].replace("{n}", plain(alone ? power(BATTERY, BATTERY / OHMS) : 0));
    const measures = this.lies({ since: [JOIN, 2], until: OFF });
    this.meter.dial(measures ? "10A" : "OFF");
    this.meter.show(measures ? (runs ? motor.amps : 0).toFixed(2) : "", "A");
    const stands = `${alone} ${runs}`;
    if (stands !== this.stands) {
      this.stands = stands;
      this.flow.along(alone ? this.wayAlone() : runs ? this.wayThroughMotor() : null);
      this.flow.hole = alone ? this.body : null; // no bead is seen in the resistor
    }
    this.flow.move((alone ? 60 : pace(motor.amps)) * seconds);
    const amps = { [FREE]: mine.free, [HELD]: mine.held }[step];
    put(this.watts, 562, 28, amps ? `${BATTERY} V × ${amps} A = ${plain(power(BATTERY, amps))} W` : "");
    this.point();
  }

  /** Rings round the places of the first line that is not done yet. */
  point() {
    const next = (NEXT[this.step] ?? []).find((_, n) => !this.ticks.has(n)) ?? [];
    this.rings.forEach((ring, n) => {
      ring.classList.toggle("away", !next[n]);
      if (!next[n]) return;
      const [x, y] = this.at(next[n]);
      ring.classList.toggle("on-dark", /^(meter|cell)/.test(next[n]));
      ring.style.setProperty("--wide", /^(resistor|wheel)/.test(next[n]) ? 1.7 : 1);
      ring.setAttribute("cx", x);
      ring.setAttribute("cy", y);
    });
  }

  // ---- the ways of the current ----

  find = (from, to) => this.cables.find((one) => one.from === from && one.to === to);
  line = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");

  wayAlone() {
    const [supply, back] = [this.find("battery +", "P2"), this.find("battery −", "N2")];
    const before = `M${supply.start.join(" ")}${supply.forth}${this.line("P10")}${this.find("P10", "A10").forth}${this.line(RESISTOR[0])}`;
    const [x, y] = this.at(RESISTOR[0]);
    this.body = [SMALL.lead, SMALL.lead + SMALL.long].map((far) => svg("path", { d: `${before}L${x + PLACES.board[1][2] * far} ${y}` }).getTotalLength());
    return `${before}${this.line(RESISTOR[1], "A20")}${this.find("A20", "N20").forth}${this.line("N2")}${back.back}`;
  }

  /** From the battery through the red probe into the meter, out through the black one to the + rail, and through the motor back. */
  wayThroughMotor() {
    const [supply, red, black, pin, there, home, back] = [["battery +", "+ lead"], ["meter 10A", "red tail"], ["meter COM", "black tail"], ["P3", "pin"], ["P8", "motor 1"], ["N9", "motor 2"], ["battery −", "N2"]].map((ends) => this.find(...ends));
    return `M${supply.start.join(" ")}${supply.forth}${this.line("red tip", "red tail")}${red.back}M${black.start.join(" ")}${black.forth}${this.line("black tip", "pin")}${pin.back}${this.line("P8")}${there.forth}${this.line("motor 2")}${home.back}${this.line("N2")}${back.back}`;
  }
}

/** A crocodile clip that bites at (x, y), from below, or turned by so many degrees. */
function clip([x, y], turn) {
  return svg("g", { class: "clip", transform: `translate(${x} ${y}) rotate(${turn})` }, svg("path", { class: "clip-jaws", d: "M-8 26L-4 -3L-1 3L-2 9L-1 15L-2 26ZM8 26L4 -3L1 3L2 9L1 15L2 26Z" }), svg("rect", { class: "clip-sleeve", x: -8, y: 24, width: 16, height: 22, rx: 4 }));
}

/** Two fingertips that press on the wheel at (0, 0), from above. */
function fingers() {
  const one = (x, y) => svg("g", { transform: `translate(${x} ${y})` }, svg("path", { class: "finger-skin", d: "M-18 -104V-18A18 18 0 0 0 18 -18V-104" }), svg("path", { class: "finger-nail", d: "M-10 -34V-18A10 10 0 0 0 10 -18V-34Q0 -40 -10 -34Z" }));
  return svg("g", { class: "fingers away" }, one(-19, 4), one(19, 4));
}

/** The names of what one needs, and what each is for. The resistors and the leads lie between the rest. */
function kit(words) {
  const [x, y] = [262, 486];
  const small = (down) => place(resistor(OHMS, SMALL.long * 1.2, 26).node, x, y + down);
  const lead = (colour, down) => svg("g", { class: `cable in ${colour}` }, svg("path", { d: `M${x + 40} ${y + 124 + down}C${x + 76} ${y + 104 + down} ${x + 92} ${y + 146 + down} ${x + 128} ${y + 126 + down}`, pathLength: 1 }), clip([x - 2, y + 124 + down], -90), clip([x + 170, y + 126 + down], 90));
  const name = (at, down, [what, purpose], anchor = "middle") => [text(at, down, what, { "text-anchor": anchor }), text(at, down + 31, purpose, { class: "what-for", "text-anchor": anchor })];
  return svg("g", { class: "kit" }, small(0), small(30), lead("red", -20), lead("black", 12),
    name(127, 56, words.battery), name(540, 28, words.board), name(127, 354, words.meter), name(640, 662, words.motor), name(x, 432, words.resistors, "start"), name(x - 16, 662, words.clips, "start"));
}
