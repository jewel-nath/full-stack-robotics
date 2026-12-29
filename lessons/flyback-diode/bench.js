// The same with real parts on a table: first the small coil whose flash the diode takes away, then the motor on its MOSFET. What is ticked off in the text is done in the picture too, and
// a yellow spot shows where the next thing goes. What lies where stands in table.js. A flash is drawn a thousand times longer than it is.

import { diode } from "../drawing/diode.js";
import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { drum } from "../drawing/inductor.js";
import { to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, gearMotor, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { FLASHER, FULL, TEST as OHMS } from "./spike.js";
import { OWN, STEPS, THINGS, WIRES, table, volts } from "./table.js";

const MM = 7.68; // units for a millimetre of the MOSFET: its legs stand as far apart as the holes
const LEAD = 6; // units of bare wire at each end of a part on the board
const [TOUCHES, ROUND, LIT] = [0.8, 1.9, 0.5]; // s that the wire touches while one brushes along, until it does so again, and that a flash is drawn
const ROLLS = 2.9; // s until a wheel that nobody holds stands still, as in the lesson on the H-bridge
const LOOKS = 0.4; // s between two numbers of a meter
const HANDS = { red: { down: 46, bend: 70 }, black: { down: 74, bend: 96 } }; // how the cable of each probe bends

/**
 * A table with a board, a battery and what goes on it. `places` holds x, y and size of the large things, `ends` the free ends,
 * and `bends` how each wire runs.
 */
class Table {
  now = { time: 0, joined: false, lit: 0, own: 0, angle: 0, shown: 0, reads: "" };

  constructor(names, { bends, parts, wires, ...things }) {
    Object.assign(this, { names, ends: {}, lamps: {}, board: breadboard({ named: true, press: () => {} }), flow: new Flow(), ...things });
    this.parts = Object.fromEntries(parts.map((name) => [name, this.part(name, THINGS[name])]));
    this.wires = Object.fromEntries(wires.map((name) => {
      const [a, b] = WIRES[name].map((one) => this.at(one));
      const [x1, y1, x2, y2] = bends[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.spots = [0, 1, 2, 3, 4].map(() => svg("circle", { class: "next-spot" }));
  }

  /** One of the large things, in its place. */
  large(name) {
    const [x, y, size] = this.places[name];
    return svg("g", { class: `the-${name}`, transform: `translate(${x} ${y}) scale(${size})` }, this[name].node);
  }

  part(name, { kind, ohms, legs }) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    if (kind === "ohms") return this.lay((long, lead) => resistor(ohms, long, lead), legs, name === "leak" ? 50 : name === "trial" ? 46 : 72);
    if (kind === "diode") return y1 === y2 ? this.lay(diode, legs, 58) : this.arch(legs);
    if (kind === "coil") return place(drum({ apart: x2 - x1, shorter: y2 - y1, wide: 92, high: 80, leg: 50 }), x1, y1);
    if (kind === "led") return this.stand(name, legs);
    const own = to220(MM, "", 6); // the MOSFET, drawn as if it leant back, so that one sees its front
    const [x, y] = this.at(legs[1]);
    return svg("g", {}, place(own.node, x, y), ["G", "D", "S"].map((one, n) => text(x + own.legs[n][0], y - 6 * MM - 12, one, { class: "leg-name" })));
  }

  /** A part between its two holes, `most` units long at the most, with the first leg where the current goes in. */
  lay(draw, legs, most) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  /** A diode whose legs stand in two rails: its body lies above them. */
  arch(legs) {
    const ends = legs.map((one) => this.at(one));
    const [[x1], [x2]] = ends;
    const y = Math.min(...ends.map((one) => one[1])) - 34;
    const long = 58;
    const far = Math.abs(x2 - x1);
    return svg("g", {}, svg("path", { class: "resistor-lead", d: ends.map(([x, foot]) => `M${x} ${foot}V${y}`).join(""), "stroke-width": 4 }), place(diode(long, (far - long) / 2).node, x1, y, x2 < x1 ? 180 : 0));
  }

  /** An LED that stands upright, each leg in its hole. The long one has a word. */
  stand(name, legs) {
    this.lamps[name] = led();
    const [long, short] = legs.map((one) => this.at(one));
    const [left, right] = [long, short].sort((a, b) => a[0] - b[0]);
    const [size, top] = [(right[0] - left[0]) / 44, Math.min(left[1], right[1])];
    const deep = left[1] > right[1] ? left : right;
    const low = name === "with" ? 398 : 440; // y of its word
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${deep[0]} ${top}V${deep[1]}` }), svg("path", { class: "level-with", d: `M${long[0]} ${long[1] + 10}V${low - 24}` }), svg("g", { transform: `translate(${left[0]} ${top}) rotate(-90) scale(${size})` }, this.lamps[name].node),
      text(long[0], low, this.names.long, { class: "leg-word" }));
  }

  /** The place of a hole or of a free end on the table. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = this.places[thing];
      return [left + size * x, top + size * y];
    };
    if (name in this.ends) return this.ends[name];
    if (name === "leg") return [this.at("J3")[0] + 9, this.at("J3")[1] - 8];
    if (/^(one|battery) /.test(name)) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("motor ")) return on("motor", this.motor.ends[name.slice(6) - 1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  open(step) {
    this.step = step;
    Object.assign(this.now, { time: 0, joined: false, lit: 0, own: 0, shown: 0, reads: "" });
  }

  /** What is there and what is not, and the colour of each wire, which is `part` of the full voltage, or null. */
  lies(now, part) {
    this.holder.fill(now.cells > 0);
    this.node.classList.toggle("one-out", now.cells === 3);
    for (const [name, { node }] of Object.entries(this.wires)) {
      const high = part(name);
      node.classList.toggle("in", now.lies.has(name));
      node.style.setProperty("--own", high === null ? "var(--loose)" : tint(high));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = STEPS[this.step].lines.find((_, n) => !ticks.has(n));
    const spots = next ? places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", spots[n] === "cell" || spots[n] === "dial");
    });
  }

  /** Straight from hole to hole. */
  line = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
}

/** Where a line of the list is done: at most five places. */
function places({ add = [], take = [], cells: count, probes }) {
  if (add.includes("brush")) return ["leg"];
  const some = add.filter((name) => name !== "loose");
  const holes = (some.length ? some : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one) || one.startsWith("motor"));
  return [...holes, ...(probes ?? []), ...(count === undefined ? [] : ["cell"])].slice(0, 5);
}

/** One cell, a coil, two LEDs that look opposite ways, and a wire that is brushed along a leg. */
export class Flash extends Table {
  constructor({ names }) {
    super(names, {
      places: { board: [172, 250, 1.3], holder: [28, 110, 0.82] }, ends: { free: [204, 222] }, holder: cells({ count: 1 }), parts: ["front", "with", "against", "coil", "catches", "backwards"], wires: ["black", "loose", "brush"],
      bends: { black: [-50, 60, -60, 40], loose: [16, 6, 4, -30], brush: [30, 20, -14, -60] },
    });
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.large("board"), this.large("holder"), Object.values(this.parts), Object.values(this.wires).map((one) => one.node), this.flow.node, this.spots);
  }

  update(ticks, seconds) {
    const { now, wires, lamps } = this;
    const set = table(this.step, ticks);
    const has = (name) => set.lies.has(name);
    now.time = has("brush") ? (now.time + seconds) % ROUND : 0;
    const flows = has("brush") && now.time < TOUCHES;
    if (now.joined && !flows && has("brush")) now.lit = LIT;
    now.joined = flows;
    now.lit = Math.max(0, now.lit - seconds);
    lamps.against.shine(now.lit > 0 && !has("catches") ? 0.95 : 0); // the diode takes the current that would light it
    lamps.with.shine(0);
    this.lies(set, (name) => (set.cells ? (name === "black" ? 0 : 1) : null));
    wires.brush.node.setAttribute("transform", has("brush") && !flows ? "translate(-9 -13)" : "");
    this.flow.along(flows ? this.through() : now.lit > 0 && has("catches") ? this.round() : null);
    this.flow.move((flows ? 70 : 70 * (now.lit / LIT)) * seconds);
    this.point(ticks);
  }

  /** From the cell's + through 22 Ω and the coil, and back. */
  through() {
    const { brush, black } = this.wires;
    return `M${brush.start.join(" ")}${brush.forth}${this.line(...THINGS.front.legs, "+20")}${this.wound()}${this.line("-2")}${black.back}`;
  }
  wound() {
    const [[x, y], [far, deep]] = THINGS.coil.legs.map((one) => this.at(one));
    return `V${y - 84}H${far}V${deep}`;
  }
  /** The coil pushes its current on, out into the − rail, and it comes back through the diode. */
  round() {
    const [[x1, y1], [x2, y2]] = THINGS.catches.legs.map((one) => this.at(one));
    const [x, y] = this.at("+20");
    return `M${x} ${y}${this.wound()}L${x1} ${y1}V${y2 - 34}H${x2}V${y2}L${x} ${y}`;
  }
}

/** Four cells, the MOSFET with its diode, a meter and the motor. */
export class Motor extends Table {
  constructor({ names }) {
    super(names, {
      motor: gearMotor(), meter: meter("VΩmA"),
      places: { board: [300, 40, 1.3], holder: [40, 84, 1], motor: [330, 474, 0.98], meter: [36, 348, 1] }, holder: cells(), parts: ["fet", "leak", "guard", "trial"], wires: ["minus", "tried", "plus", "feed", "out", "gatePlus", "gateMinus", "motorHigh", "motorLow"],
      bends: { minus: [30, 10, -28, 40], tried: [40, 30, -40, 10], plus: [28, 0, -20, -70], feed: [6, -18, 8, 14], out: [-12, 14, -8, -10], gatePlus: [-34, 0, -10, -28], gateMinus: [-40, 10, -14, -34], motorHigh: [0, 90, 40, -80], motorLow: [-30, 80, -70, -60] },
    });
    this.hands = Object.fromEntries(["red", "black"].map((colour, n) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), wait: [262 + n * 26, 402 + n * 28], now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    const { fet, ...lying } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, ["board", "holder", "meter", "motor"].map((name) => this.large(name)), Object.values(lying), Object.values(this.wires).map((one) => one.node), fet, this.flow.node, this.pens, this.spots);
  }

  open(step) {
    super.open(step);
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  update(ticks, seconds) {
    const { now } = this;
    const set = table(this.step, ticks);
    const joined = set.lies.has("motorLow");
    const { turns } = volts(set);
    now.own = turns ? follow(now.own, OWN, seconds * 6) : Math.max(0, now.own - (OWN / ROLLS) * seconds);
    const { high } = volts(set, joined ? now.own : 0);
    const part = (name) => (/^(minus|out|gateMinus)$/.test(name) ? (set.cells === 4 ? 0 : null) : high[WIRES[name][0]] ?? high[WIRES[name][1]] ?? null);
    this.lies(set, (name) => (part(name) === null ? null : part(name) / FULL));
    this.motor.turn((now.angle += now.own * seconds * 0.9));
    this.flow.along(turns ? this.way() : null);
    this.flow.move(90 * seconds);
    this.measure(set, high, seconds);
    this.point(ticks);
  }

  /** From the battery's + through the motor and the MOSFET, and back. */
  way() {
    const { plus, feed, motorHigh, motorLow, out, minus } = this.wires;
    const [x, y] = this.at("E7");
    return `M${plus.start.join(" ")}${plus.forth}${this.line("P14")}${feed.forth}${this.line("C12")}${motorHigh.forth}${this.line("motor 2")}${motorLow.back}${this.line("E7")}V${y - 6 * MM}H${this.at("E8")[0]}V${y}${this.line("A8")}${out.forth}${this.line("N2")}${minus.back}`;
  }

  /** The meter, and both probes with their cables: they wait beside the board until the list says where they touch. */
  measure({ dial, probes }, high, seconds) {
    const { now } = this;
    now.shown -= seconds;
    if (now.shown <= 0) Object.assign(now, { shown: LOOKS, reads: dial === "V" ? (probes ? (high[probes[0]] ?? 0) - (high[probes[1]] ?? 0) : 0).toFixed(2) : "" });
    this.meter.dial(dial);
    this.meter.show(now.reads, "V");
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const goal = probes ? this.at(probes[n]) : hand.wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      const { down, bend } = HANDS[colour];
      const [from, tail] = [this.at(`socket ${colour}`), [hand.now[0], hand.now[1] + hand.pen.tail[1]]];
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + down, tail[0], Math.min(tail[1] + bend, 706), ...tail]).d);
    });
  }
}

/** What one needs, by name and with what it is for, in three rows. */
export class Kit {
  constructor({ kit: words }) {
    const at = (n) => 104 + (n % 4) * 197;
    const rows = [178, 418, 656]; // y of the names in each row
    const small = (node, n, y, size, wide, high) => svg("g", { transform: `translate(${at(n) - (wide * size) / 2} ${y - (high * size) / 2}) scale(${size})` }, node);
    const lamp = (x) => svg("g", { transform: `translate(${x} 118) scale(0.66)` }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node));
    const loose = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${622 + n * 6} ${548 + n * 22}C${660 + n * 6} ${520 + n * 22} ${700 + n * 4} ${580 + n * 14} ${762 + n * 4} ${540 + n * 22}` })));
    const flat = (node, long, n, y) => place(node, at(n) - long / 2, y);
    const names = ["cell", "coil", "front", "lamps", "battery", "fet", "ohms", "diode", "motor", "meter", "board", "wires"];
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, svg("circle", { class: "kit-new", cx: at(3), cy: 330, r: 66 }), svg("circle", { class: "kit-new", cx: at(0), cy: 550, r: 74 }),
      small(cells({ count: 1 }).node, 0, 98, 0.86, 190, 67), place(drum({ leg: 34, wide: 84, high: 66 }), at(1) - 29, 146), flat(resistor(FLASHER.ohms, 92, 22).node, 136, 2, 104), lamp(at(3) - 50), lamp(at(3) + 26),
      small(cells().node, 4, 312, 0.78, 190, 220), place(to220(4.8, "", 12).node, at(5), 392), flat(resistor(10000, 88, 20).node, 128, 6, 290), flat(resistor(OHMS, 88, 20).node, 128, 6, 350), flat(diode(66, 32).node, 130, 7, 330),
      small(gearMotor().node, 8, 550, 0.44, 402, 212), small(meter("").node, 9, 542, 0.51, 188, 322), small(breadboard().node, 10, 550, 0.38, 480, 318), loose,
      names.map((name, n) => [text(at(n), rows[Math.floor(n / 4)], words[name][0]), text(at(n), rows[Math.floor(n / 4)] + 27, words[name][1], { class: "what-for" })]));
    this.node.classList.add("kit");
  }
  open() {}
  update() {}
}
