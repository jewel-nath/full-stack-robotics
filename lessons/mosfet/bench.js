// The same with real parts on a table: an LED that a wire switches on and off, a gate that nobody holds, and a larger current, fully on and half on. What is ticked off in the text is
// done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { finger } from "../drawing/hand.js";
import { waves } from "../drawing/heat.js";
import { mosfetSign, to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { diodeSign } from "../drawing/diode.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { FULL, LOAD, PARTS as KINDS, SAVER } from "./mosfet.js";
import { PARTS, STEPS, THINGS, WIRES, loop, table, volts } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [336, 72, 0.86], more: [300, 40, 1.3] }, holder: { 0: [32, 100, 1], more: [40, 84, 1] }, meter: { 0: [44, 398, 0.9], more: [36, 348, 1] },
};
const ENDS = { gate: [520, 150], plus: [604, 224], minus: [690, 224] }; // where a wire's free end lies
const BENDS = {
  plus: [28, 0, -20, -70], minus: [30, 10, -28, 40], feed: [16, -12, 12, 14], out: [-12, 14, -8, -10], gateMinus: [-40, 10, -14, -34], gatePlus: [-34, 0, -10, -28], gateDrain: [-6, -34, 6, -34],
  gateOpen: [-150, -90, -120, -110], touchPlus: [10, -60, 60, 60], touchMinus: [10, -60, 30, 60],
};
const HANDS = { red: { wait: [262, 402], down: 46, bend: 70 }, black: { wait: [288, 430], down: 74, bend: 96 } }; // where a probe waits, clear of the board, and how its cable bends
const LOWEST = 706; // no cable hangs further down
const LEAD = 6; // units of bare wire at each end of a part on the board
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body: so far its legs are spread
const MM = 7.68; // units on the table for one millimetre of the MOSFET: its legs stand as far apart as the holes
const PACES = { led: 5200, load: 640 }; // units a second for 1 A
const SIGNS = [452, 500]; // the corner of the diagram

/** The large resistor, white and square, `long` units long, with a wire at each end. */
function block(long, lead, words) {
  const high = long * 0.42;
  return svg("g", {}, svg("path", { class: "resistor-lead", d: `M0 0H${2 * lead + long}`, "stroke-width": 5 }), svg("rect", { class: "block-body", x: lead, y: -high / 2, width: long, height: high, rx: 3 }), text(lead + long / 2, high / 2 - 6, words, { class: "block-name" }));
}

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), flow: new Flow(), lamp: led(), steam: waves({ count: 4, gap: 24 }), finger: finger() });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, { led: () => this.stand(legs), fet: () => this.lean(legs), block: () => this.lay((long, lead) => ({ node: block(long, lead, `5W ${ohms}Ω`) }), legs, 150), ohms: () => this.lay((long, lead) => resistor(ohms, long, lead), legs, name === "leak" ? 50 : 78) }[kind]()]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      const bare = ends[1].startsWith("end") ? svg("circle", { class: "bare-end", cx: b[0], cy: b[1], r: 5 }) : [];
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 }), bare) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.diagram = diagram();
    const { led: lamp, fet, ...lying } = this.parts;
    const [bx, by] = this.back;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(lying), Object.values(this.wires).map((one) => one.node), fet, lamp, svg("g", { class: "built" }, place(this.diagram.node, ...SIGNS)), this.flow.node, place(this.steam.node, bx, by - 66),
      (this.hand = svg("g", {}, svg("g", { transform: "rotate(180) scale(0.62)" }, this.finger))), this.pens, this.spots, kit(words.kit));
  }

  /** The place of a hole, or of a part's end, on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("end ")) return ENDS[name.slice(4)];
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  /** A part between its two holes, `most` units long at the most, with the first leg where the current goes in. */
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
    this.back = [x, y + own.top + 24];
    return svg("g", {}, place(own.node, x, y), ["G", "D", "S"].map((name, n) => text(x + own.legs[n][0], y - 6 * MM - 12, name, { class: "leg-name" })));
  }

  open(step) {
    this.step = step;
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  /** `ticks` are the lines that are ticked off, and `part` the MOSFET that the learner has. */
  update(ticks, seconds, part = KINDS.logic) {
    const now = this.step === PARTS ? { lies: new Set(), cells: 4, dial: "OFF", probes: null } : table(this.step, ticks);
    const state = volts(now, part);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, one] of Object.entries(this.wires)) {
      const high = state.high[WIRES[name][0]] ?? state.high[WIRES[name][1]] ?? null;
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", high === null ? "var(--loose)" : tint(high / FULL));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    const glows = now.lies.has("led") && state.amps > 0.001;
    this.lamp.shine(glows ? 0.75 : 0);
    this.flow.along(state.amps > 0.001 ? this.way(now) : null);
    this.flow.move(state.amps * PACES[now.lies.has("load") ? "load" : "led"] * seconds);
    this.steam.move(state.watts / 0.1, seconds);
    this.diagram.show(now);
    this.touch(now);
    this.measure(now, state, seconds);
    this.point(ticks);
  }

  /** From the battery's + through all that lies there, and back. */
  way(now) {
    const { plus, minus, feed, out } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const middle = loop(now)[0] === "load" ? to("D17", "D7") : `${to("B17", "B12", "D12")}${this.lampWay}`;
    const [x, y] = this.at("E7");
    const inside = `L${x} ${y}V${y - 6 * MM}H${this.at("E8")[0]}V${y}`;
    return `M${plus.start.join(" ")}${plus.forth}${to("P17")}${feed.forth}${middle}${inside}${to("A8")}${out.forth}${to("N2")}${minus.back}`;
  }

  /** A finger that joins the gate's free end to that of a spare wire, which is brought there, or that feels the MOSFET's back. */
  touch({ touch, feel }) {
    for (const [kind, name] of [["plus", "touchPlus"], ["minus", "touchMinus"]]) {
      const [line, tip] = this.wires[name].node.children;
      const [a, [x, y]] = [this.at(WIRES[name][0]), touch === kind ? [ENDS.gate[0] + 14, ENDS.gate[1] + 4] : ENDS[kind]];
      const [x1, y1, x2, y2] = BENDS[name];
      line.setAttribute("d", cable(a, [a[0] + x1, a[1] + y1, x + x2, y + y2, x, y]).d);
      tip.setAttribute("cx", x);
      tip.setAttribute("cy", y);
    }
    this.hand.classList.toggle("away", !touch && !feel);
    if (!touch && !feel) return;
    const [x, y] = feel ? this.back : ENDS.gate;
    this.hand.setAttribute("transform", `translate(${x + (feel ? 0 : 8)} ${y})`);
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
  places({ add = [], take = [], cells: count, dial, probes, touch, feel }) {
    if (feel) return [this.back];
    if (touch) return [ENDS.gate, ENDS[touch]];
    if (dial === "OFF") return [this.at("dial")];
    const holes = [...(add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)), ...(probes ?? []), ...(count !== undefined ? ["cell"] : [])];
    return holes.slice(0, 4).map((one) => this.at(one));
  }
}

/** The circuit in signs: an LED with its resistor, or the large resistor, above the MOSFET, and where the gate's wire ends. */
function diagram() {
  const [COL, LOW] = [240, 170];
  const wire = svg("path", { class: "sign-wire", d: `M0 71V0H${COL}V6M${COL} 108V${LOW}H0V99` });
  const ohms = text(COL + 24, 32, "", { class: "sign-ohms", "text-anchor": "start" });
  const lamp = svg("g", { transform: `translate(${COL} 62) rotate(90)` }, diodeSign(12, { light: true }));
  const [bare, gate] = [svg("path", { class: "sign-wire", d: `M${COL} 38V94` }), svg("path", { class: "sign-wire" })];
  const ends = { gateMinus: `M${COL - 28} 126H150V${LOW}`, gatePlus: `M${COL - 28} 126H110V0`, gateOpen: `M${COL - 28} 126H150`, gateDrain: `M${COL - 28} 126H170V82H${COL}` };
  return {
    node: svg("g", { class: "diagram" }, wire, svg("path", { class: "sign-zigzag", d: `M${COL} 6${zigzag(34, 10, { down: true, teeth: 4 })}` }), bare, lamp, svg("g", { transform: `translate(${COL} 112)` }, mosfetSign(28)), gate, svg("g", { class: "small-battery", transform: "translate(0 85)" }, batterySign({ many: false })), ohms),
    show({ lies }) {
      lamp.classList.toggle("away", !lies.has("led"));
      ohms.textContent = `${lies.has("load") ? LOAD.ohms : SAVER} Ω`;
      gate.setAttribute("d", ends[Object.keys(ends).find((one) => lies.has(one))] ?? "");
    },
  };
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${270 + n * 8} ${592 + n * 14}C${312 + n * 8} ${570 + n * 14} ${356 + n * 6} ${612 + n * 10} ${402 + n * 8} ${586 + n * 13}` })));
  const lamp = svg("g", { transform: "translate(318 424) scale(0.6)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const lead = (kind, d) => svg("g", { class: "loose", "data-volts": kind }, svg("path", { d }));
  const at = { board: [542, 28], battery: [128, 52], meter: [130, 352], led: [326, 486], fet: [488, 532], wires: [334, 660], load: [692, 440], leak: [692, 541], ohms: [692, 641] };
  return svg("g", { class: "kit" }, svg("circle", { class: "kit-new", cx: 488, cy: 430, r: 72 }), lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamp, place(to220(4.6, "", 13).node, 488, 494),
    place(block(108, 12, "5W 22Ω"), 626, 384), place(resistor(10000, 86, 22).node, 627, 498), place(resistor(SAVER, 86, 22).node, 627, 598),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 29, words[name][1], { class: "what-for" })]));
}
