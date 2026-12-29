// The same with real parts on a table: a diode the right way and the wrong way, an LED with two resistors, and a guard before it. What is ticked off in
// the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { diode, diodeSign } from "../drawing/diode.js";
import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { FULL, SAVER, SMALL } from "./diode.js";
import { PARTS, STEPS, THINGS, WIRES, loop, table, volts } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [336, 72, 0.86], more: [300, 40, 1.3] }, holder: { 0: [32, 100, 1], more: [40, 84, 1] }, meter: { 0: [44, 398, 0.9], more: [36, 348, 1] },
};
const BENDS = { plus: [32, -12, -26, -105], minus: [54, -6, 14, 62], plusWrong: [40, 30, -20, -40], minusWrong: [36, -40, -30, -60], feed: [-10, 22, -14, -24], out: [16, -18, 14, 12] };
const HANDS = { red: { wait: [262, 402], down: 46, bend: 70 }, black: { wait: [288, 430], down: 74, bend: 96 } }; // where a probe waits, clear of the board, and how its cable bends
const LOWEST = 706; // no cable hangs further down
const LEAD = 6; // units of bare wire at each end of a part on the board
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body: so far its legs are spread
const BEADS = 5200; // units a second for 1 A
const SIGNS = [452, 500]; // the corner of the diagram

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), flow: new Flow(), lamp: led() });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, kind === "led" ? this.stand(legs) : this.lay(kind === "diode" ? diode : (long, lead) => resistor(ohms, long, lead), legs, kind === "diode" ? 46 : 78)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.diagram = diagram();
    const { led: lamp, ...lying } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(lying), Object.values(this.wires).map((one) => one.node), lamp, svg("g", { class: "built" }, place(this.diagram.node, ...SIGNS)), this.flow.node, this.pens, this.spots, kit(words.kit));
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
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  /** A part between its two holes, `most` units long at the most, with the first leg where the current goes in. */
  lay(draw, legs, most) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  /** An LED that lies on the board, its legs spread to their two holes and its head towards the reader. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [a, b] = [-22, 22].map((aside) => (x1 + x2) / 2 + aside * LAMP.size);
    const top = y + LAMP.down;
    this.lampWay = `L${a} ${top}v${52 * LAMP.size}H${b}V${top}L${x2} ${y}`;
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` }), svg("g", { transform: `translate(${b} ${top}) rotate(90) scale(${LAMP.size})` }, this.lamp.node));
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

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const now = this.step === PARTS ? { lies: new Set(), cells: 4, dial: "OFF", probes: null } : table(this.step, ticks);
    const state = volts(now);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, one] of Object.entries(this.wires)) {
      const high = state.high[WIRES[name][1]] ?? state.high[WIRES[name][0]] ?? null;
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", high === null ? "var(--loose)" : tint(high / FULL));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.lamp.shine(now.lies.has("led") && state.milli ? 0.35 + state.milli / 30 : 0);
    this.flow.along(state.milli ? this.way(now) : null);
    this.flow.move((state.milli / 1000) * BEADS * seconds);
    this.diagram.show(now);
    this.measure(now, state, seconds);
    this.point(ticks);
  }

  /** From the battery's + through all that lies there, and back. */
  way(now) {
    const { plus, minus, feed, out } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const [enters, first] = loop(now);
    return `M${plus.start.join(" ")}${plus.forth}${enters === "feed" ? `${to("+4")}${feed.forth}` : to("+5", "J5")}${to("H5")}${first === "led" ? this.lampWay : to("H10")}${to("F10", "F15", "J15")}${out.forth}${to("-2")}${minus.back}`;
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
function places({ add = [], take = [], cells: count, dial, probes }) {
  if (dial) return ["socket red", "socket black", "dial"];
  if (probes) return probes;
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
  return [...holes, ...(count !== undefined ? ["cell"] : [])].slice(0, 4);
}

/** The circuit in signs. What enters first is a wire or the guard, then comes the diode or the LED, then the resistor. */
function diagram() {
  const [RIGHT, LOW] = [290, 130];
  const wire = svg("path", { class: "sign-wire", d: `M0 51V0H${RIGHT}V${LOW}H230M150 ${LOW}H0V79` });
  const [guard, own, lamp] = [svg("g", { transform: "translate(80 0)" }, diodeSign(17)), svg("g", {}, diodeSign(17)), svg("g", { transform: "translate(200 0)" }, diodeSign(17, { light: true }))];
  const ohms = text(190, LOW + 42, "", { class: "sign-ohms" });
  const battery = svg("g", { class: "small-battery" }, batterySign({ many: false }));
  return {
    node: svg("g", { class: "diagram" }, wire, guard, own, lamp, svg("path", { class: "sign-zigzag", d: `M150 ${LOW}${zigzag(80, 12)}` }), battery, ohms),
    show({ lies }) {
      const seen = (node, on) => node.classList.toggle("away", !on);
      seen(guard, lies.has("guard"));
      seen(own, lies.has("diode") || lies.has("turned"));
      own.setAttribute("transform", `translate(200 0)${lies.has("turned") ? " scale(-1 1)" : ""}`);
      seen(lamp, lies.has("led"));
      battery.setAttribute("transform", `translate(0 65)${lies.has("plusWrong") ? " rotate(180)" : ""}`); // its + and − look the same upside down
      ohms.textContent = `${lies.has("large") ? SMALL : SAVER} Ω`;
    },
  };
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${296 + n * 10} ${590 + n * 16}C${340 + n * 8} ${566 + n * 16} ${400 + n * 6} ${614 + n * 10} ${456 + n * 8} ${584 + n * 14}` })));
  const lamp = svg("g", { transform: "translate(366 440) scale(0.68)" }, svg("path", { class: "led-leg", d: "M0 0V50M44 0V32" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const lead = (kind, d) => svg("g", { class: "loose", "data-volts": kind }, svg("path", { d }));
  const at = { board: [542, 28], battery: [128, 52], meter: [130, 352], led: [380, 504], diode: [648, 444], wires: [388, 656], ohms: [648, 640] };
  return svg("g", { class: "kit" }, svg("circle", { class: "kit-new", cx: 648, cy: 398, r: 62 }), lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamp, place(diode(92, 34).node, 568, 392), place(resistor(SAVER, 116, 36).node, 554, 540), place(resistor(SMALL, 116, 36).node, 554, 592),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
