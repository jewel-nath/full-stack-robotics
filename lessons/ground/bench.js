// The same with real parts on a table: two batteries on one breadboard, a wire between their grounds, an LED as the signal, and in the end a motor whose
// current comes back through that wire. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What
// lies where stands in table.js.

import { Flow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, clip, gearMotor, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { BENCH, LEFT, RIGHT } from "./ground.js";
import { MEASURE, MOTOR, PARTS, STEPS, THINGS, WIRES, table } from "./table.js";

const FULL = LEFT.cells * LEFT.each; // V, orange
const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [404, 66, 0.79], more: [300, 40, 1.3] }, one: { 0: [40, 66, 0.8], more: [28, 34, 0.86] }, two: { 0: [222, 66, 0.8], more: [28, 246, 0.86] }, meter: { 0: [40, 330, 0.86], more: [36, 372, 0.94] }, motor: { 0: [574, 378, 0.54], more: [390, 496, 0.9] },
};
const SPOTS = { "pin red": [262, 186], "tip red": [262, 282], "tail red": [262, 359], "pin black": [292, 474], "tip black": [292, 568], "tail black": [292, 645] }; // where the free pins and the probes lie, clear of the board
const BENDS = { // how each wire bends on its way from its first end to its second one
  plus: [[250, 66, 318, 10]], minus: [[250, 190, 262, 126]], plusTwo: [[232, 270, 282, 372]], minusTwo: [[226, 334, 268, 432]],
  red: [[372, 18, 262, 24]], black: [[372, 452, 292, 420]], redLow: [[366, 470, 266, 330, 262, 262], [262, 230, 262, 210]], blackHigh: [[376, 128, 286, 110, 286, 250], [286, 350, 292, 420]],
  ground: [[790, 180, 790, 340]], signal: [[424, 46, 420, 84]], home: [[476, 372, 516, 392]],
};
const CLIPS = { // the two leads with clips, and the meter's own
  "clip red": { ends: ["pin red", "tip red"], bends: [[262, 222, 262, 250]], clips: true }, "clip black": { ends: ["pin black", "tip black"], bends: [[292, 510, 292, 532]], clips: true },
  "lead red": { ends: ["socket red", "tail red"], bends: [[176, 700, 236, 704, 250, 590], [262, 500, 262, 430]] }, "lead black": { ends: ["socket black", "tail black"], bends: [[126, 712, 292, 730]] },
};
const HUNG = [[[640, 180, 330, 470, 344, 560], [350, 575, 393, 575]], [[560, 470, 356, 520, 352, 590], [350, 607, 393, 607]]]; // how the motor's two wires go from the board to its ends
const PROBE = 0.6; // how large the probes are drawn
const LEGS = 6; // units of bare wire at each end of a resistor on the board
const PACE = 5200; // units a second that the beads run at 1 A. The motor's would be too fast to follow, so they are drawn slower

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), one: cells(), two: cells({ count: RIGHT.cells, full: LEFT.cells }), meter: meter("VΩmA"), gears: gearMotor(), flow: new Flow() });
    this.big = Object.fromEntries(["board", "one", "two", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.big.motor = svg("g", { class: "thing the-motor" }, this.gears.node);
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, this.wire(ends, BENDS[name])]));
    this.leads = Object.fromEntries(Object.entries(CLIPS).map(([name, { ends, bends, clips }]) => {
      const one = this.wire(ends, bends);
      one.node.classList.add("in", name.split(" ")[1]);
      if (clips) one.node.append(clip(SPOTS[ends[0]], 0), clip(SPOTS[ends[1]], 180));
      return [name, one];
    }));
    const [[x1, y1], [x2], [x, top], [, low]] = [...THINGS.front.legs, ...THINGS.led.legs].map((one) => this.at(one));
    const long = Math.min(84, x2 - x1 - 2 * LEGS);
    this.lamp = led();
    this.parts = { front: place(resistor(BENCH.front, long, (x2 - x1 - long) / 2).node, x1, y1), led: svg("g", { transform: `translate(${x} ${top}) scale(${(low - top) / 44})` }, this.lamp.node) };
    this.pins = ["red", "black"].map((colour) => svg("path", { class: "free-pin", d: `M${SPOTS[`pin ${colour}`].join(" ")}v13` }));
    this.pens = ["red", "black"].map((colour) => svg("g", { transform: `translate(${SPOTS[`tip ${colour}`].join(" ")}) scale(${PROBE})` }, probe(colour).node));
    this.hung = HUNG.map((points, n) => svg("g", { class: "cable", "data-volts": n ? "minus" : "plus" }, svg("path", { d: `M${this.at(THINGS.motor.legs[n]).join(" ")}C${points[0].join(" ")}S${points[1].join(" ")}`, pathLength: 1 })));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    const { motor, ...rest } = this.big;
    this.names = svg("g", { class: "holder-names" }, [["1", 142], ["2", 266]].map(([n, y]) => text(216, y, n, { class: "which-battery" })));
    this.measuring = svg("g", {}, ["lead red", "lead black", "clip red", "clip black"].map((name) => this.leads[name].node), this.pens, this.pins);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, svg("circle", { class: "kit-new", cx: 298, cy: 116, r: 100 }), Object.values(rest), motor, this.names, Object.values(this.parts), this.hung, Object.values(this.wires).map((one) => one.node), this.measuring, this.flow.node, this.spots, kit(words.kit));
  }

  /** The place of a hole or of a free end on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name in SPOTS) return SPOTS[name];
    if (/^(one|two) /.test(name)) return on(name.slice(0, 3), this[name.slice(0, 3)][name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("one", this.one.middles[0]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  wire(ends, bends) {
    const [a, b] = ends.map((one) => this.at(one));
    const way = cable(a, ...bends.slice(0, -1), [...bends.at(-1), ...b]);
    return { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
  }

  open(step) {
    this.step = step;
    this.stands = "";
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    this.big.motor.classList.toggle("away", ![PARTS, MOTOR, MEASURE].includes(step));
    this.names.classList.toggle("away", step === PARTS);
    this.measuring.classList.toggle("away", step === PARTS);
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const now = this.step === PARTS ? { lies: new Set(), cells: 4, dial: "OFF" } : table(this.step, ticks);
    const has = (name) => now.lies.has(name);
    const live = now.cells === 4;
    this.big.one.classList.toggle("one-out", !live);
    const joined = has("ground");
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", has(name));
      one.node.style.setProperty("--own", this.colour(name, live));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    const runs = has("motor") && joined && live;
    const shines = joined && live && ["front", "led", "home", "signal"].every(has);
    this.hung.forEach((one, n) => {
      one.classList.toggle("away", !has("motor"));
      one.classList.toggle("in", has("motor"));
      one.dataset.volts = live ? (n ? "minus" : "plus") : "loose";
    });
    this.lamp.shine(shines ? 0.8 : 0);
    this.turned = (this.turned ?? 0) + (runs ? seconds * 4 : 0);
    this.gears.turn(this.turned);
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    const clips = { red: has("red") || has("redLow"), black: has("black") || has("blackHigh") };
    ["red", "black"].forEach((colour, n) => {
      this.pins[n].classList.toggle("away", !clips[colour]);
      this.leads[`clip ${colour}`].node.classList.toggle("away", !clips[colour]);
    });
    this.read(now, has, runs);
    const stands = `${[...now.lies].join()} ${live}`;
    if (stands !== this.stands) {
      this.stands = stands;
      this.flow.along(runs ? this.motorsWay() : shines ? this.lightsWay() : null);
    }
    this.flow.move((runs ? 0.03 : (FULL - BENCH.light) / BENCH.front) * PACE * seconds);
    this.point(ticks);
  }

  /** The colour of a wire is its voltage above battery 1's −. Battery 2 has none as long as nothing joins the two. */
  colour(name, live) {
    if (["plus", "red", "signal"].includes(name)) return live ? tint(1) : "var(--loose)";
    if (name === "plusTwo") return tint((RIGHT.cells * RIGHT.each) / FULL);
    return tint(0);
  }

  read(now, has, runs) {
    this.meter.dial(now.dial);
    if (now.dial !== "V") return this.meter.show("", "V");
    if (has("redLow")) return this.meter.show(runs ? String(Math.round(BENCH.turns * BENCH.way * 1000)) : "0", "mV");
    const reads = has("red") && has("black") && has("ground") ? FULL : 0;
    return this.meter.show(reads.toFixed(2), "V");
  }

  line(...places) {
    return places.map((one) => `L${this.at(one).join(" ")}`).join("");
  }
  /** From battery 1's + through the LED, and back through the ground wire. */
  lightsWay() {
    const { plus, signal, home, ground, minus } = this.wires;
    return `M${plus.start.join(" ")}${plus.forth}${this.line(WIRES.signal[0])}${signal.forth}${this.line(...THINGS.front.legs, ...THINGS.led.legs, WIRES.home[0])}${home.forth}${this.line(WIRES.ground[1])}${ground.back}${this.line(WIRES.minus[1])}${minus.back}`;
  }
  /** The part of the motor's way that this is about: back from its − through the ground wire. */
  motorsWay() {
    const { ground, minus } = this.wires;
    return `M${this.at(THINGS.motor.legs[1]).join(" ")}${this.line(WIRES.ground[1])}${ground.back}${this.line(WIRES.minus[1])}${minus.back}`;
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = next ? places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", /^(cell|dial|socket)/.test(spots[n]));
    });
  }
}

/** Where a line of the list is done: at most four places. */
function places({ add = [], take = [], cells: count, dial }) {
  if (dial) return ["socket red", "socket black", "dial"];
  if (count) return ["cell"];
  return (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)).slice(0, 4);
}

// ---- what one needs ----

/** What one needs, by name and with what it is for. The holders, the board, the meter and the motor stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${240 + n * 8} ${506 + n * 11}C${276 + n * 7} ${488 + n * 11} ${308 + n * 5} ${524 + n * 8} ${354 + n * 6} ${502 + n * 11}` })));
  const lead = (colour, y) => svg("g", { class: `cable in ${colour}` }, svg("path", { d: `M474 ${y}C490 ${y - 14} 506 ${y + 16} 524 ${y + 2}`, pathLength: 1 }), clip([430, y], -90), clip([568, y + 2], 90));
  const lamp = svg("g", { transform: "translate(452 396) scale(0.62)" }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const at = { first: [116, 270], second: [298, 190], board: [594, 28], meter: [121, 642], parts: [380, 452], wires: [306, 572], clips: [499, 638], motor: [684, 556] };
  return svg("g", { class: "kit" }, wires, place(resistor(BENCH.front, 92, 26).node, 250, 378), lamp, lead("red", 560), lead("black", 588),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
