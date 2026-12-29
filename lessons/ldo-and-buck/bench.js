// The same with real parts on a table. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { ceramic } from "../drawing/capacitor.js";
import { diode } from "../drawing/diode.js";
import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, gearMotor, meter, place, probe, resistor } from "../drawing/parts.js";
import { zigzag } from "../drawing/symbols.js";
import { CELLS, KIT as OHMS, speed } from "./regulator.js";
import { FIRST, KIT, STEPS, THINGS, TWICE, WIRES, reads, state, table } from "./table.js";

const PLACES = { board: [236, 14, 1.15], holder: [30, 44, 0.94], meter: [30, 366, 0.94], motor: [452, 498, 0.72] }; // x, y and size
const PITCH = 15 * PLACES.board[2]; // units from hole to hole
const MM = PITCH / 2.54;
const LEAD = 5; // units of bare wire at each end of a part on the board
const LARGE = [640, 564, 8]; // where the middle leg of the large chip ends that says what its legs are, and its units for a mm
const BENDS = { // how each wire leaves its first end and comes to its second one
  plus: [22, 0, -20, -70], minus: [22, 6, -26, 40], adj: [6, 26, -6, 26], short: [-10, 14, -8, -12], out: [10, -26, -10, -26], zero: [8, 12, 8, -10], feed: [-8, -12, 10, 12], in: [16, 104, -10, 96], in1: [16, 116, -10, 108], in2: [16, 124, -10, 118], in3: [16, 130, -10, 126],
  motorHigh: [-24, 160, -60, -30], motorLow: [-20, 150, -80, 40], motorCut: [-20, 160, -60, -30], feedCut: [6, -12, 10, 16],
};
const LOOKS = 0.4; // s between two numbers of a meter
const HOT = 3; // waves above the chip for each W

export class Bench {
  now = { angle: 0, rpm: 0, shown: 0, reads: "" };

  constructor({ kit: words, legs }) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), motor: gearMotor(), flow: new Flow(), steam: waves({ count: 3, gap: 22 }) });
    this.large = Object.fromEntries(Object.entries(PLACES).map(([name, [x, y, size]]) => [name, svg("g", { class: `the-${name}`, transform: `translate(${x} ${y}) scale(${size})` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, one]) => [name, this.part(one)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, this.wire(...ends.map((one) => this.at(one)), BENDS[name])]));
    this.hands = Object.fromEntries(["red", "black"].map((colour, n) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), wait: [246 + n * 26, 500 + n * 20], now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.legend = legend(legs);
    this.kit = gather(words);
    const { chip, ...lying } = this.parts;
    const [x, y] = this.at("E7");
    this.table = svg("g", {}, Object.values(this.large), Object.values(lying), Object.values(this.wires).map((one) => one.node), chip, svg("g", { transform: `translate(${x} ${y - 176})` }, this.steam.node), this.legend.node, this.flow.node, this.pens, this.spots);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.table, this.kit);
  }

  /** The place of a hole, or of an end of something, on the table. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing];
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("motor")) return on("motor", this.motor.ends[name.slice(6) - 1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.slice(7)]);
    return on("board", this.board.at(name));
  }

  wire(a, b, [x1, y1, x2, y2]) {
    const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
    return { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
  }

  part({ kind, legs }) {
    const [a, b] = legs.map((one) => this.at(one));
    if (kind === "ohms") return this.lay((long, before) => resistor(OHMS.ohms, long, before), a, b, 54);
    if (kind === "diode") return this.lay(diode, a, b, 40);
    if (kind === "disc") return svg("g", {}, svg("path", { class: "can-leg", d: `M${a[0]} ${a[1]}V404M${b[0]} ${b[1]}V404` }), svg("circle", { class: "ceramic-body", cx: (a[0] + b[0]) / 2, cy: 418, r: 21 }), text((a[0] + b[0]) / 2, 425, "104", { class: "leg-word" }));
    return place(to220(MM, "LM317", 6).node, ...b); // drawn as if it leant back, so that one sees its front
  }

  /** A part between its two holes, `most` units long at the most. */
  lay(draw, [x1, y1], [x2, y2], most) {
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  open(step) {
    this.step = step;
    Object.assign(this.now, { rpm: 0, shown: 0 });
    for (const hand of Object.values(this.hands)) hand.now = null;
    this.table.classList.toggle("away", step === KIT);
    this.kit.classList.toggle("away", step !== KIT);
  }

  /** `ticks` are the lines that are ticked off, and `battery` its V. */
  update(ticks, battery, seconds) {
    if (this.step === KIT) return;
    const { now } = this;
    const set = table(this.step, ticks);
    const does = state(set, battery);
    now.rpm = follow(now.rpm, does.motor ? speed(does.out) : 0, seconds * 3);
    this.motor.turn((now.angle += (now.rpm / 60) * 2 * Math.PI * 0.2 * seconds)); // drawn five times slower
    this.flow.along(does.motor && set.dial !== "10A" ? this.way(does.front) : null);
    this.flow.move(90 * seconds);
    this.steam.move(does.motor ? does.watts * HOT : 0, seconds);
    this.lies(set, does);
    this.measure(set, battery, seconds);
    this.point(ticks);
  }

  /** From the battery's + through the diodes, the chip and the motor, and back. */
  way(front) {
    const { plus, feed, out, motorHigh, motorLow, zero, minus } = this.wires;
    const line = (...all) => all.map((name) => `L${this.at(name).join(" ")}`).join("");
    const [y, up] = [this.at("E7")[1], this.at("E7")[1] - 6 * MM];
    const chain = ["one", "two", "three"].slice(0, front).flatMap((name) => THINGS[name].legs);
    return `M${plus.start.join(" ")}${plus.forth}${line("P18")}${feed.forth}${line(...chain, WIRES[front ? `in${front}` : "in"][1])}${this.wires[front ? `in${front}` : "in"].back}${line("E8")}V${up}H${this.at("E7")[0]}V${y}${line("B7")}${out.forth}${line("C12")}${motorHigh.forth}${line("motor 2")}${motorLow.back}${line("A17")}${zero.forth}${line("N4")}${minus.back}`;
  }

  /** What is there and what is not, and the colour of each wire. */
  lies({ lies, cells: count }, { at }) {
    this.holder.fill(count > 0);
    this.node.classList.toggle("one-out", count === 3);
    for (const [name, { node }] of Object.entries(this.wires)) {
      const volts = at(WIRES[name][0]) ?? at(WIRES[name][1]);
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", volts === null ? "var(--loose)" : tint(volts / CELLS));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !lies.has(name));
    this.legend.node.classList.toggle("away", this.step !== FIRST && this.step !== TWICE);
    this.legend.show(lies);
    this.large.motor.classList.toggle("away", !lies.has("motorLow"));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
  }

  /** The meter, and both probes with their cables. */
  measure(set, battery, seconds) {
    const { now, hands } = this;
    now.shown -= seconds;
    if (now.shown <= 0) Object.assign(now, { shown: LOOKS, reads: reads(set, battery) });
    this.meter.dial(set.dial);
    this.meter.show(now.reads, set.dial === "10A" ? "A" : "V");
    this.pens.classList.toggle("away", set.dial === "OFF");
    Object.entries(hands).forEach(([colour, hand], n) => {
      const goal = set.probes ? this.at(set.probes[n]) : hand.wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      const from = this.at(`socket ${n ? "COM" : set.dial === "10A" ? "10A" : "VΩmA"}`);
      const tail = [hand.now[0], hand.now[1] + hand.pen.tail[1]];
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + 50 + 20 * n, tail[0], Math.min(tail[1] + 110 + 26 * n, 700), ...tail]).d);
    });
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
      spot.classList.toggle("on-dark", /^(cell|socket)/.test(spots[n]));
    });
  }
}

/** Where a line of the list is done. */
function places({ add = [], take = [], cells: count, probes, dial }) {
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one) || one.startsWith("motor"));
  const sockets = dial === "10A" ? ["socket 10A"] : dial === "V" ? ["socket VΩmA"] : [];
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes, ...(probes ?? []), ...sockets])].slice(0, 8);
}

/** The chip, large, with the names of its legs, and below them the same circuit in signs. What lies on the board is ink, the rest is grey. */
function legend(names) {
  const [x, foot, mm] = LARGE;
  const own = to220(mm, "LM317", 4);
  const [adj, out, enters] = [x - 84, x, x + 84]; // where the three wires go down
  const [node, zero] = [foot + 52, foot + 118]; // y of the two resistors' joint, and of 0 V
  const word = (px, py, words, anchor = "middle") => text(px, py, words, { class: "leg-word", "text-anchor": anchor });
  const part = (d) => svg("path", { class: "plan-line", d });
  const [first, second, short, load] = [part(`M${out} ${node}h-12${zigzag(-60, 9)}h-12`), part(`M${adj} ${node}v12${zigzag(42, 9, { down: true })}V${zero}`), part(`M${adj} ${node}V${zero}`), part(`M${out} ${node}v12${zigzag(42, 9, { down: true })}V${zero}`)];
  const wires = part(`M${x + own.legs[0][0]} ${foot}V${foot + 12}H${adj}V${node}M${out} ${foot}V${node}M${x + own.legs[2][0]} ${foot}V${foot + 12}H${enters}V${node}M${adj - 26} ${zero}H${enters}`);
  const joint = word(adj - 16, node + 40, names.second, "end");
  return {
    node: svg("g", { class: "legend" }, place(own.node, x, foot), wires, first, second, short, load, word(adj - 10, foot + 35, names.legs[0], "end"), word(out + 10, foot + 35, names.legs[1], "start"), word(enters + 10, foot + 35, names.legs[2], "start"), word(enters, node + 24, "+"), word(adj - 34, zero + 7, "0 V", "end"),
      word((adj + out) / 2, node - 16, names.first), joint, word(out + 18, node + 40, names.load, "start"), word(x + 46, foot - 122, names.back, "start")),
    show(lies) {
      for (const [one, name] of [[first, "hold"], [load, "load"]]) one.classList.toggle("laid", lies.has(name));
      second.classList.toggle("laid", lies.has("lift"));
      for (const one of [second, joint]) one.classList.toggle("away", lies.has("short") || !lies.has("lift"));
      short.classList.toggle("away", lies.has("lift"));
      short.classList.toggle("laid", lies.has("short"));
      wires.classList.toggle("laid", lies.has("chip"));
    },
  };
}

/** What one needs, by name and with what it is for, in three rows. */
function gather(words) {
  const at = (n) => 134 + (n % 3) * 266;
  const rows = [186, 414, 652]; // y of the names in each row
  const small = (node, n, y, size, wide, high) => svg("g", { transform: `translate(${at(n) - (wide * size) / 2} ${y - (high * size) / 2}) scale(${size})` }, node);
  const loose = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${at(8) - 72 + n * 6} ${540 + n * 20}C${at(8) - 34 + n * 6} ${512 + n * 20} ${at(8) + 6 + n * 4} ${572 + n * 14} ${at(8) + 68 + n * 4} ${532 + n * 20}` })));
  const names = ["board", "battery", "meter", "motor", "chip", "ohms", "diode", "disc", "wires"];
  return svg("g", { class: "kit" }, svg("circle", { class: "kit-new", cx: at(4), cy: 310, r: 76 }),
    small(breadboard().node, 0, 96, 0.4, 480, 318), small(cells().node, 1, 84, 0.7, 190, 220), small(meter("").node, 2, 78, 0.5, 188, 322), small(gearMotor().node, 3, 310, 0.5, 402, 212),
    place(to220(4.8, "", 11).node, at(4), 372), [272, 312, 352].map((y) => place(resistor(OHMS.ohms, 78, 26).node, at(5) - 65, y)), [500, 534, 568, 602].map((y) => place(diode(54, 30).node, at(6) - 57, y)),
    svg("g", { transform: `translate(${at(7)} 612) scale(0.86)` }, ceramic()), loose,
    names.map((name, n) => [text(at(n), rows[Math.floor(n / 3)], words[name][0]), text(at(n), rows[Math.floor(n / 3)] + 28, words[name][1], { class: "what-for" })]));
}

