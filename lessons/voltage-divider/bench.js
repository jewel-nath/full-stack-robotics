// The same with real parts on a table: a divider, its middle wire on the meter all the time, a load, and in the end the knob. What is ticked off in the text
// is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { Flow, svg, text, tint } from "../drawing/draw.js";
import { knob } from "../drawing/knob.js";
import { HOLES, breadboard, cable, cells, clip, gearMotor, meter, place, probe, resistor } from "../drawing/parts.js";
import { BENCH, CELLS, MOTOR, TURN, middle } from "./circuit.js";
import { LOAD, PARTS, STEPS, THINGS, TWIST, WIRES, table } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [404, 66, 0.79], more: [300, 40, 1.3] }, holder: { 0: [28, 66, 0.86], more: [40, 84, 1] }, meter: { 0: [40, 330, 0.86], more: [36, 348, 1] }, motor: { 0: [574, 378, 0.54], more: [352, 474, 1] },
};
const SPOTS = { "pin red": [262, 206], "tip red": [262, 316], "tail red": [262, 393], "pin black": [292, 462], "tip black": [292, 566], "tail black": [292, 643] }; // where the free pins and the probes lie, clear of the board
const BENDS = { // how each wire bends on its way from its first end to its second one
  plus: [[270, 116, 334, -8]], minus: [[284, 262, 262, 150]], in: [[424, 46, 420, 84]], out: [[684, 96, 676, 58]],
  low: [[366, 128, 276, 90], [262, 236, 292, 330]], high: [[352, 6, 262, 40]], reads: [[470, 20, 280, 34]], readsKnob: [[504, 0, 276, 22]], knobIn: [[448, 30, 486, 70]], knobOut: [[620, 80, 668, 60]],
};
const LEADS = { // the two with clips, and the meter's own
  "clip red": { ends: ["pin red", "tip red"], bends: [[262, 246, 262, 280]], clips: true }, "clip black": { ends: ["pin black", "tip black"], bends: [[292, 500, 292, 528]], clips: true },
  "lead red": { ends: ["socket red", "tail red"], bends: [[184, 706, 240, 706, 254, 606], [264, 536, 262, 466]] }, "lead black": { ends: ["socket black", "tail black"], bends: [[130, 716, 292, 728]] },
};
const HUNG = [[[470, 300, 330, 400, 322, 506], [320, 562, 354, 562]], [[690, 330, 352, 404, 338, 540], [334, 598, 354, 598]]]; // how the motor's two wires go from the board to its ends
const PROBE = 0.6; // how large the probes are drawn
const LEGS = 6; // units of bare wire at each end of a resistor on the board
const PACE = 5200; // units a second that the beads run at 1 A
const SWEEP = 9; // s that the knob takes there and back

export class Bench {
  mine = CELLS; // V of the learner's own battery
  rests = false; // whether the knob stands in the middle
  time = 0;

  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), gears: gearMotor(), flow: new Flow() });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.big.motor = svg("g", { class: "thing the-motor" }, this.gears.node);
    this.knob = knob({ gap: 39, down: 88, r: 52 });
    const [x, y] = this.at("F12");
    this.parts = { front: this.lay("front"), lower: this.lay("lower"), other: this.lay("other"), knob: svg("g", { transform: `translate(${x} ${y})` }, this.knob.node) };
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, { ends, volts }]) => [name, { volts, ...this.wire(ends, BENDS[name]) }]));
    this.leads = Object.fromEntries(Object.entries(LEADS).map(([name, { ends, bends, clips }]) => {
      const one = this.wire(ends, bends);
      one.node.classList.add("in", name.split(" ")[1]);
      if (clips) one.node.append(clip(SPOTS[ends[0]], 0), clip(SPOTS[ends[1]], 180));
      return [name, one];
    }));
    this.pins = ["red", "black"].map((colour) => svg("path", { class: "free-pin", d: `M${SPOTS[`pin ${colour}`].join(" ")}v13` }));
    this.pens = ["red", "black"].map((colour) => svg("g", { transform: `translate(${SPOTS[`tip ${colour}`].join(" ")}) scale(${PROBE})` }, probe(colour).node));
    this.hung = HUNG.map((points, n) => svg("g", { class: "cable", "data-volts": n ? "minus" : "loose" }, svg("path", { d: curve([this.at(THINGS.motor.legs[n]), ...points]), pathLength: 1 })));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    const { motor, ...rest } = this.big;
    this.measuring = svg("g", {}, this.leads["lead red"].node, this.leads["lead black"].node, this.leads["clip red"].node, this.leads["clip black"].node, this.pens, this.pins);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(rest), motor, Object.values(this.parts), this.hung, Object.values(this.wires).map((one) => one.node), this.measuring, this.flow.node, this.spots, kit(words.kit));
  }

  /** The place of a hole or of a free end on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name in SPOTS) return SPOTS[name];
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("cell")) return on("holder", this.holder.middles[name.slice(5) - 1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  wire(ends, bends) {
    const [a, b] = ends.map((one) => this.at(one));
    const middles = bends.slice(0, -1).map((one, n) => (one.length === 6 ? one : [...one, ...[(one[2] + bends[n + 1][0]) / 2, (one[3] + bends[n + 1][1]) / 2]]));
    const way = cable(a, ...middles, [...bends.at(-1), ...b]);
    return { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
  }

  /** A resistor that lies between its two holes. */
  lay(name) {
    const { ohms, legs } = THINGS[name];
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const long = Math.min(84, x2 - x1 - 2 * LEGS);
    return place(resistor(ohms, long, (x2 - x1 - long) / 2).node, x1, y);
  }

  open(step) {
    this.step = step;
    this.stands = "";
    this.time = 0;
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    this.big.motor.classList.toggle("away", ![PARTS, LOAD, TWIST].includes(step));
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { step } = this;
    this.time += seconds;
    const gathering = step === PARTS;
    const now = gathering ? { lies: new Set(), cells: 4, dial: "OFF" } : table(step, ticks);
    const has = (name) => now.lies.has(name);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    const live = now.cells === 4;
    const angle = has("knob") && live && !this.rests ? (TURN / 2) * (1 - Math.cos((2 * Math.PI * this.time) / SWEEP)) : TURN / 2;
    this.knob.turn(angle);
    const volts = this.middle(has, angle);
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", has(name));
      one.node.dataset.volts = live && one.volts !== "middle" ? one.volts : "loose";
      if (one.volts === "middle") one.node.style.setProperty("--own", live ? tint(volts / this.mine) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.hung.forEach((one, n) => {
      one.classList.toggle("away", !has("motor"));
      one.classList.toggle("in", has("motor"));
      if (!n) one.style.setProperty("--own", tint(volts / this.mine));
    });
    this.board.use(Object.entries({ ...THINGS, ...WIRES }).filter(([name]) => has(name)).flatMap(([, one]) => one.legs ?? one.ends).filter((one) => HOLES.includes(one)));
    const clips = { black: has("low"), red: ["high", "reads", "readsKnob"].some(has) };
    this.measuring.classList.toggle("away", gathering);
    for (const [n, colour] of ["red", "black"].entries()) {
      this.pins[n].classList.toggle("away", !clips[colour]);
      this.leads[`clip ${colour}`].node.classList.toggle("away", !clips[colour]);
    }
    const reads = live && clips.black && clips.red ? (has("high") ? this.mine : volts) : 0;
    this.meter.dial(now.dial);
    this.meter.show(now.dial === "V" ? Math.max(0, reads).toFixed(2) : "", "V");
    const stands = `${[...now.lies].join()} ${now.cells}`;
    if (stands !== this.stands) {
      this.stands = stands;
      this.flow.along(live ? this.way(has) : null);
    }
    this.flow.move(this.amps(has, angle) * PACE * seconds);
    this.point(ticks);
  }

  /** The V of the middle wire. */
  middle(has, angle) {
    if (has("knob")) return (this.mine * angle) / TURN;
    return middle(this.mine, BENCH.front, BENCH.lower, has("motor") ? MOTOR : has("other") ? BENCH.other : Infinity);
  }
  amps(has, angle) {
    if (has("knob")) return this.mine / 1000; // ten times what really flows, so that one sees it
    return (this.mine - this.middle(has, angle)) / BENCH.front;
  }

  /** The way that the current takes, from the battery's + round to its −. The load has a way of its own beside it: that is not drawn. */
  way(has) {
    const line = (...places) => places.map((one) => `L${this.at(one).join(" ")}`).join("");
    const along = (name) => `${line(WIRES[name].ends[0])}${this.wires[name].forth}`;
    const start = `M${this.wires.plus.start.join(" ")}${this.wires.plus.forth}`;
    const home = `${line("-2")}${this.wires.minus.back}`;
    if (!has("plus")) return null;
    if (has("knob") && has("knobOut")) return `${start}${along("knobIn")}${line("F10", "F14")}${along("knobOut")}${home}`;
    if (has("front") && has("lower") && has("out")) return `${start}${along("in")}${line(...THINGS.front.legs, ...THINGS.lower.legs)}${along("out")}${home}`;
    return null;
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = next ? this.places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", /^(cell|dial|socket)/.test(spots[n]));
    });
  }

  /** Where a line of the list is done: at most four places. */
  places({ add = [], take = [], cells: count, dial }) {
    if (dial) return ["socket red", "socket black", "dial"];
    if (this.step === TWIST && take.includes("front")) return ["cell 1"];
    const holes = (names) => names.flatMap((name) => (THINGS[name]?.legs ?? WIRES[name].ends).filter((one) => !one.startsWith("battery") && !(take.length && one.startsWith("pin"))));
    return [...new Set([...holes(add.length ? add : take), ...(count === undefined ? [] : ["cell 1"])])].slice(0, 4);
  }
}

const curve = ([start, ...rest]) => `M${start.join(" ")}${rest.map((one) => (one.length === 6 ? `C${one.join(" ")}` : one.length === 4 ? `S${one.join(" ")}` : `T${one.join(" ")}`)).join("")}`;

// ---- what one needs ----

/** What one needs, by name and with what it is for. The holder, the board, the meter and the motor stand there already. */
function kit(words) {
  const wires = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${240 + n * 8} ${324 + n * 11}C${276 + n * 7} ${304 + n * 11} ${308 + n * 5} ${344 + n * 8} ${354 + n * 6} ${318 + n * 11}` })));
  const lying = (ohms, x, y) => place(resistor(ohms, 92, 26).node, x, y);
  const lead = (colour, y) => svg("g", { class: `cable in ${colour}` }, svg("path", { d: `M284 ${y}C306 ${y - 18} 322 ${y + 20} 346 ${y + 2}`, pathLength: 1 }), clip([240, y], 90 - 180), clip([390, y + 2], 90));
  const turning = knob({ gap: 26, down: 58, r: 38 });
  turning.turn(TURN / 2);
  const places = { board: [594, 28], battery: [110, 28], meter: [121, 642], pair: [310, 142], large: [310, 254], wires: [310, 400], clips: [308, 524], motor: [684, 556], knob: [494, 556] };
  return svg("g", { class: "kit" }, wires, lying(BENCH.front, 240, 62), lying(BENCH.front, 240, 98), lying(BENCH.lower, 240, 210), lead("red", 456), lead("black", 482), svg("circle", { class: "kit-new", cx: 494, cy: 440, r: 70 }), svg("g", { transform: "translate(494 388)" }, turning.node),
    Object.entries(places).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
