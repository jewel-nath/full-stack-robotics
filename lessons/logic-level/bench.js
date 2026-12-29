// The same with real parts on a table: a MOSFET is the pin that listens, an LED shows what it reads, and buttons, a resistor and at last a knob say what it hears. What is ticked off in the
// text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { button } from "../drawing/button.js";
import { diodeSign } from "../drawing/diode.js";
import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { finger } from "../drawing/hand.js";
import { TURN, knob } from "../drawing/knob.js";
import { mosfetSign, to220 } from "../drawing/mosfet.js";
import { table as sheet } from "../drawing/notes.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { zigzag } from "../drawing/symbols.js";
import { FULL } from "./level.js";
import { PARTS, STEPS, THINGS, TWO, WIRES, table, volts } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [336, 72, 0.86], more: [300, 40, 1.3] }, holder: { 0: [32, 100, 1], more: [40, 84, 1] }, meter: { 0: [44, 398, 0.9], more: [36, 348, 1] },
};
const BENDS = {
  plus: [28, 0, -20, -70], minus: [30, 10, -28, 40], out: [-8, 16, 8, -12], feed: [10, -16, -8, 14], line: [16, 34, -24, 34], leftPlus: [-14, -14, -14, 14], leftMinus: [-10, -20, -10, 14], rightMinus: [10, -20, 12, 14], join: [6, 16, -6, 16], knobPlus: [-14, -14, -14, 14],
};
const HANDS = { red: { wait: [262, 402], down: 46, bend: 70 }, black: { wait: [288, 430], down: 74, bend: 96 } }; // where a probe waits, and how its cable bends
const LOWEST = 706; // no cable hangs further down
const LEAD = 6; // units of bare wire at each end of a part on the board
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body
const MM = 7.68; // units on the table for one millimetre
const PACE = 5200; // units a second for 1 A
const TAPS = 1.6; // s from one press to the next, where the text says to press and let go
const SIGNS = [520, 500]; // the corner of the diagram
const CASES_AT = [500, 462]; // and that of the table
const CASES = [[], ["left"], ["right"], ["left", "right"]]; // who presses, line by line
const FIRST = 2; // the line of the list that is the first of these cases

export class Bench {
  time = 0;
  angle = TURN * 0.6;

  constructor(words) {
    this.names = words.names;
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), flow: new Flow(), lamp: led(), keys: { left: button(MM), right: button(MM) }, turns: knob({ gap: 39, down: 88, r: 52 }) });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, { led: () => this.stand(legs), fet: () => this.lean(legs), key: () => this.across(name, legs), knob: () => this.sit(legs), ohms: () => this.lay((long, lead) => resistor(ohms, long, lead), legs, name === "saver" ? 78 : 50) }[kind]()]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.fingers = Object.fromEntries(["left", "right"].map((side) => [side, svg("g", {}, svg("g", { transform: "rotate(180) scale(0.62)" }, finger()))]));
    this.diagram = diagram();
    const { who, shines } = words.names;
    this.cases = sheet({ x: CASES_AT[0], y: CASES_AT[1], wide: 280, columns: [[0, "start"], [100, "start"], [200, "start"]], line: 40, most: 4, head: who });
    this.shines = shines;
    const { led: lamp, fet, ...lying } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(lying), Object.values(this.wires).map((one) => one.node), fet, lamp,
      svg("g", { class: "built" }, place(this.diagram.node, ...SIGNS), this.cases.node), this.flow.node, Object.values(this.fingers), this.pens, this.spots, kit(words.kit));
  }

  /** The place of a hole, or of a part's end, on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    return on("board", this.board.at(name));
  }
  middle(...holes) {
    const all = holes.map((one) => this.at(one));
    return [0, 1].map((n) => all.reduce((sum, one) => sum + one[n], 0) / all.length);
  }

  /** A part between its two holes, `most` units long at the most. */
  lay(draw, legs, most) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return x2 < x1 ? place(draw(long, (far - long) / 2).node, x2, y2) : place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  /** An LED that lies on the board, its legs spread to their two holes and its head towards the reader. The current goes in at the right one. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [a, b] = [22, -22].map((aside) => (x1 + x2) / 2 + aside * LAMP.size);
    const top = y + LAMP.down;
    this.lampWay = `L${a} ${top}v${52 * LAMP.size}H${b}V${top}L${x2} ${y}`;
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` }), svg("g", { transform: `translate(${a} ${top}) rotate(90) scale(${LAMP.size})` }, this.lamp.node));
  }

  /** The MOSFET, drawn as if it leant back, so that one sees its front. */
  lean(legs) {
    const [x, y] = this.at(legs[1]);
    const own = to220(MM, "", 6);
    return svg("g", {}, place(own.node, x, y), ["G", "D", "S"].map((name, n) => text(x + own.legs[n][0], y - 6 * MM - 12, name, { class: "leg-name" })));
  }

  across(name, legs) {
    return place(this.keys[name].node, ...this.middle(...legs));
  }

  /** The knob, its body over the board's upper half. */
  sit(legs) {
    return place(this.turns.node, ...this.at(legs[1]), 180);
  }

  open(step) {
    Object.assign(this, { step, time: 0 });
    this.node.classList.toggle("gathering", step === PARTS);
    this.cases.node.classList.toggle("away", step !== TWO);
    this.diagram.node.classList.toggle("away", step === TWO);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  /** `ticks` are the lines that are ticked off, and `begins` the V at which the learner's LED begins to glow. */
  update(ticks, seconds, begins) {
    this.time += seconds;
    const now = this.step === PARTS ? { lies: new Set(), cells: 4, dial: "OFF", probes: null, pressed: [], turned: "dark" } : table(this.step, ticks);
    const pressed = now.taps && this.time % TAPS < TAPS / 2 ? [now.taps] : now.pressed;
    const state = volts(now, pressed, begins);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, one] of Object.entries(this.wires)) {
      const high = state.high[WIRES[name][0]] ?? state.high[WIRES[name][1]] ?? null;
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", high === null ? "var(--loose)" : tint(high / FULL));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.lamp.shine(now.lies.has("led") && state.amps > 0.001 ? 0.15 + 0.6 * (state.amps / 0.0125) : 0);
    this.flow.along(state.amps > 0.001 ? this.way() : null);
    this.flow.move(state.amps * PACE * seconds);
    this.press(now, pressed);
    const goal = now.lies.has("knobPlus") && state.gate !== null ? (state.gate / FULL) * TURN : TURN * 0.6;
    this.angle = follow(this.angle, goal, seconds * 3);
    this.turns.turn(this.angle);
    this.diagram.show(now, pressed);
    if (this.step === TWO) this.cases.show(CASES.map((one, n) => [...["left", "right"].map((side) => (one.includes(side) ? this.names.press : "–")), ticks.has(FIRST + n) ? this.shines[one.length ? 0 : 1] : "?"]), CASES.findIndex((_, n) => ticks.has(FIRST + n) && !ticks.has(FIRST + n + 1)));
    this.measure(now, state, seconds);
    this.point(ticks);
  }

  /** A finger on each button that is pressed. */
  press({ lies }, pressed) {
    for (const [side, hand] of Object.entries(this.fingers)) {
      const on = pressed.includes(side) && lies.has(side);
      hand.classList.toggle("away", !on);
      const [x, y] = this.middle(...THINGS[side].legs);
      hand.setAttribute("transform", `translate(${x} ${y + 6})`);
      this.keys[side].press(on);
    }
  }

  /** From the battery's + through all that lies there, and back. */
  way() {
    const { plus, minus, feed, out } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const [x, y] = this.at("E12");
    return `M${plus.start.join(" ")}${plus.forth}${to("P22")}${feed.forth}${to("B22", "B17", "D17")}${this.lampWay}L${x} ${y}V${y - 6 * MM}H${this.at("E13")[0]}V${y}${to("A13")}${out.forth}${to("N2")}${minus.back}`;
  }

  /** The cable from the meter to a probe whose tip is at (x, y). */
  lead(colour, [x, y]) {
    const { down, bend } = HANDS[colour];
    const [from, tail] = [this.at(`socket ${colour}`), [x, y + this.hands[colour].pen.tail[1]]];
    return cable(from, [from[0], from[1] + down, tail[0], Math.min(tail[1] + bend, LOWEST), ...tail]).d;
  }

  /** The meter, and both probes with their cables: they wait beside the board until the list says where they touch. */
  measure({ dial, probes }, { high }, seconds) {
    this.meter.dial(dial);
    this.meter.show(dial === "V" ? (probes ? (high[probes[0]] ?? 0) - (high[probes[1]] ?? 0) : 0).toFixed(2) : "", "V");
    this.pens.classList.toggle("away", this.step === PARTS);
    if (this.step === PARTS) return;
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const goal = probes ? this.at(probes[n]) : HANDS[colour].wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      hand.lead.setAttribute("d", this.lead(colour, hand.now));
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = next ? this.places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = spots[n];
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", y > 348 && x < 230);
    });
  }

  /** Where a line of the list is done: at most four places. */
  places({ add = [], take = [], cells: count, probes, pressed, taps, turned }) {
    const keys = pressed?.length ? pressed : pressed ? ["left"] : taps ? [taps] : [];
    if (turned) return [this.at("E4").map((one, n) => one - n * 88)];
    if (keys.length) return keys.map((side) => this.middle(...THINGS[side].legs));
    const holes = [...(add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)), ...(probes ?? []), ...(count !== undefined ? ["cell"] : [])];
    return holes.slice(0, 4).map((one) => this.at(one));
  }
}

/** The circuit in signs: LED and resistor above the MOSFET, and at its gate what is joined there now. */
function diagram() {
  const [GATE, COL, NODE, LOW] = [56, 200, 118, 186];
  const own = svg("path", { class: "sign-wire" });
  const ohm = (x, from, to) => `M${x} ${from}V${(from + to) / 2 - 22}${zigzag(44, 9, { down: true, teeth: 4 })}V${to}`;
  const key = (x, from, to, on) => `M${x} ${from}V${(from + to) / 2 - 15}M${x} ${to}V${(from + to) / 2 + 15}${on ? "V" : `L${x + 17} `}${(from + to) / 2 - (on ? 15 : 12)}`;
  const node = svg("g", { class: "diagram" }, svg("path", { class: "sign-wire", d: `M0 0H${COL}M0 ${LOW}H${COL}M${COL} 84V60M${COL} ${NODE + 18}V${LOW}${ohm(COL, 0, 40)}` }),
    svg("g", { transform: `translate(${COL} 56) rotate(90)` }, diodeSign(10, { light: true })), svg("g", { transform: `translate(${COL} 105)` }, mosfetSign(26)), own, text(-22, 10, "+", { class: "rail-sign" }), text(-22, LOW + 8, "−", { class: "rail-sign" }));
  return {
    node,
    show({ lies }, pressed) {
      const [left, up, down] = [lies.has("left"), lies.has("pullUp"), lies.has("pullDown")];
      const parts = [`M${lies.has("knob") ? GATE + 14 : GATE} ${NODE}H${COL - 26}`];
      const above = lies.has("leftPlus") || !lies.has("leftMinus");
      if (left) parts.push(above ? key(GATE, 0, NODE, pressed.includes("left")) : key(GATE, NODE, LOW, pressed.includes("left")));
      if (up) parts.push(ohm(GATE + (above && left ? 46 : 0), 0, NODE));
      if (down) parts.push(ohm(GATE + (above ? 0 : 46), NODE, LOW));
      if (lies.has("knob")) parts.push(`${ohm(GATE, 0, LOW)}M${GATE + 14} ${NODE}V93M${GATE + 24} 84L${GATE + 10} 93L${GATE + 24} 102`);
      own.setAttribute("d", parts.join(""));
    },
  };
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${490 + n * 8} ${602 + n * 11}C${522 + n * 8} ${582 + n * 11} ${556 + n * 6} ${620 + n * 9} ${592 + n * 8} ${596 + n * 10}` })));
  const lamp = svg("g", { transform: "translate(701 402) scale(0.46)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const lead = (kind, d) => svg("g", { class: "loose", "data-volts": kind }, svg("path", { d }));
  const at = { board: [542, 28], battery: [128, 52], meter: [130, 352], keys: [344, 506], fet: [536, 530], led: [712, 448], knob: [330, 658], wires: [548, 656], ohms: [704, 549], pull: [704, 648] };
  const round = knob({ gap: 15, down: 32, r: 26 });
  round.turn(TURN / 2);
  return svg("g", { class: "kit" }, svg("rect", { class: "kit-new", x: 262, y: 396, width: 164, height: 78, rx: 20 }), lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamp, place(button(6.4).node, 306, 435), place(button(6.4).node, 382, 435), place(to220(4.4, "", 12).node, 536, 494),
    place(round.node, 330, 562), place(resistor(330, 86, 22).node, 639, 512), place(resistor(10000, 86, 22).node, 639, 612),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 29, words[name][1], { class: "what-for" })]));
}
