// The same with real parts on a table. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.
// The clock is far too fast for an eye, so its LED is simply on.

import { ceramic, electrolytic } from "../drawing/capacitor.js";
import { diode } from "../drawing/diode.js";
import { dip } from "../drawing/dip.js";
import { follow, svg, text, tint } from "../drawing/draw.js";
import { table as list } from "../drawing/notes.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { KIT as OHMS, SHOWS, clock } from "./decouple.js";
import { BESIDE, CHIP, KIT, LEGS, SHAPES, STEPS, THINGS, WIRES, WOUND, reading, runs, table } from "./table.js";

const PLACES = { board: [214, 12, 1.1], holder: [14, 40, 0.94], meter: [14, 366, 0.94] }; // x, y and size
const PITCH = 15 * PLACES.board[2]; // units from hole to hole
const LEAD = 5; // units of bare wire at each end of a part on the board
const PINS = [330, 640]; // where leg 1 of the large chip ends that says what its legs are
const UNDER = 398; // y below the board where the bodies of what hangs there begin
const BENDS = { // how each wire leaves its first end and comes to its second one
  plus: [20, 0, -20, -60], minus: [22, 6, -40, 60], ground: [24, 60, 24, -60], zero: [-8, 14, -8, -14], awake: [10, 10, 10, -10], feed: [-20, -40, -20, 40], supply: [8, -18, -8, -18], both: [-20, -40, -26, 24], turn: [-10, -18, 10, -18], back: [-12, 14, -12, -14],
};
const PEN = { from: 452, to: 772, y: 590, r: 20, turns: 26 }; // the pen, and how many of the 55 turns are drawn
const LOOKS = 0.4; // s between two numbers of a meter
const ROWS = { [WOUND]: ["short", "wound"], [SHAPES]: ["wound", "loose", "twisted"], [BESIDE]: ["far", "near", "both"] }; // what the small list tells, once the question is answered

/** The long wire from its hole at the battery's end [x1, y1] to that at the chip's end [x2, y2], in each of its shapes. */
function shapes([x1, y1], [x2, y2]) {
  const out = `M${x1} ${y1}C${x1 + 40} ${y1 - 26} 772 ${y1 + 20} 776 ${y1 + 110}`;
  const { from, to, y, r, turns } = PEN;
  const step = (to - from - 40) / turns;
  const round = Array.from({ length: turns }, (_, n) => `l${-step * 0.3} ${2 * r}l${-step * 0.7} ${-2 * r}`).join("");
  const [open, fold, crosses, wide] = [[744, 428], [470, 650], 12, 8]; // where the halves of the folded wire begin and turn back, how often they cross, and half of what they stand apart
  const far = Math.hypot(fold[0] - open[0], fold[1] - open[1]);
  const [along, aside] = [[(fold[0] - open[0]) / far, (fold[1] - open[1]) / far], [(open[1] - fold[1]) / far, (fold[0] - open[0]) / far]];
  const half = (way) => Array.from({ length: 145 }, (_, n) => [0, 1].map((k) => (open[k] + (along[k] * far * n) / 144 + aside[k] * wide * way * Math.cos((Math.PI * crosses * n) / 144)).toFixed(1)).join(" "));
  const [forth, home] = [half(1), half(-1).reverse()];
  return {
    short: `M${x1} ${y1}C${x1 + 70} ${y1 + 20} ${x2 + 70} ${y2 - 30} ${x2} ${y2}`,
    wound: `${out}C780 400 784 520 ${to - 20} ${y - r}${round}C${from - 14} 470 ${x2 - 60} 470 ${x2} ${y2}`,
    loose: `${out}C800 520 780 690 600 684C420 678 420 460 560 430C640 412 ${x2} 390 ${x2} ${y2}`,
    twisted: `${out}C778 300 778 390 ${forth[0]}L${forth.join("L")}Q${fold[0] - 26} ${fold[1] + 20} ${home[0]}L${home.join("L")}C${open[0] - 22} 390 ${x2 + 8} 360 ${x2} ${y2}`,
  };
}

export class Bench {
  now = { shown: 0, volts: 0, reads: "" };

  constructor({ names, kit: words, legs }) {
    Object.assign(this, { names, board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), lamp: led() });
    this.large = Object.entries(PLACES).map(([name, [x, y, size]]) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, this[name].node));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, one]) => [name, this.part(name, one)]));
    const long = shapes(...WIRES.wound.map((one) => this.at(one)));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, svg("g", { class: "cable" }, svg("path", { pathLength: 1, d: long[name] ?? this.bent(name, ends) }))]));
    this.pen = svg("g", { class: "round-pen" }, svg("rect", { x: PEN.from - 22, y: PEN.y - PEN.r + 3, width: PEN.to - PEN.from + 26, height: 2 * PEN.r - 6, rx: 6 }), svg("path", { d: `M${PEN.from - 22} ${PEN.y - 13}l-26 13l26 13z` }));
    this.hands = Object.fromEntries(["red", "black"].map((colour, n) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), wait: [226 + n * 26, 470 + n * 20], now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.legend = place(dip({ pitch: 122, apart: 112, name: "NE555", names: legs }).node, ...PINS);
    this.told = list({ x: 218, y: 510, wide: 216, columns: [[0, "start"], [216, "end"]], line: 46, most: 3 });
    this.card = svg("rect", { class: "told-card", x: 200, y: 546, width: 252, height: 152, rx: 12 });
    this.kit = gather(words);
    const { chip, near, ...lying } = this.parts;
    this.table = svg("g", {}, this.large, chip, this.pen, Object.values(lying), Object.values(this.wires), near, this.legend, this.pens, this.card, this.told.node, this.spots);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.table, this.kit);
  }

  /** The place of a hole or of another end on the table. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing];
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  bent(name, ends) {
    const [a, b] = ends.map((one) => this.at(one));
    const [x1, y1, x2, y2] = BENDS[name];
    return cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]).d;
  }

  part(name, { kind, ohms, legs }) {
    const [a, b] = legs.map((one) => this.at(one));
    if (kind === "ohms") return this.lay((long, before) => resistor(ohms, long, before), a, b, 52);
    if (kind === "diode") return svg("g", { class: "glass" }, this.lay(diode, a, b, 34));
    if (kind === "chip") return place(dip({ pitch: PITCH, apart: a[1] - this.at(LEGS[4])[1] }).node, ...a);
    if (kind === "led") return svg("g", {}, svg("path", { class: "led-leg", d: `M${a[0]} 388V${a[1]}M${b[0]} 388V${b[1]}` }), svg("g", { transform: `translate(${a[0]} 386) rotate(90) scale(${PITCH / 44} ${-PITCH / 44})` }, this.lamp.node));
    if (kind === "can") return place(electrolytic({ wide: 60, high: 78, leg: UNDER - a[1], apart: a[0] - b[0], shorter: b[1] - a[1] }).node, ...a, 180);
    if (name === "near" || name === "far") { // it stands on its two legs, so one sees its disc from above
      const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return svg("g", {}, svg("path", { class: "can-leg slim", d: `M${a.join(" ")}L${b.join(" ")}` }), svg("rect", { class: "ceramic-body", x: x - (name === "far" ? 24 : 9), y: y - (name === "far" ? 9 : 24), width: name === "far" ? 48 : 18, height: name === "far" ? 18 : 48, rx: 9 }));
    }
    const middle = (a[0] + b[0]) / 2;
    return svg("g", {}, svg("path", { class: "can-leg slim", d: `M${a.join(" ")}V${UNDER}M${b.join(" ")}V${UNDER}` }), svg("circle", { class: "ceramic-body", cx: middle, cy: UNDER + 16, r: 21 }), text(middle, UNDER + 22, "104", { class: "leg-word" }));
  }

  /** A part between its two holes, `most` units long at the most. */
  lay(draw, [x1, y1], [x2, y2], most) {
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  open(step) {
    this.step = step;
    Object.assign(this.now, { shown: 0, volts: 0, reads: "" });
    for (const hand of Object.values(this.hands)) hand.now = null;
    this.table.classList.toggle("away", step === KIT);
    this.kit.classList.toggle("away", step !== KIT);
  }

  /** `ticks` are the lines that are ticked off. While something is `asked`, the meter does not give the answer away. */
  update(ticks, seconds, asked) {
    if (this.step === KIT) return;
    const set = table(this.step, ticks);
    this.lies(set);
    this.lamp.shine(runs(set) ? clock().duty * 0.95 : 0);
    this.measure(set, seconds, asked);
    this.point(ticks);
    const rows = asked ? [] : ROWS[this.step] ?? [];
    for (const one of [this.card, this.told.node]) one.classList.toggle("away", !rows.length);
    this.card.setAttribute("height", 14 + 46 * rows.length);
    const now = reading(set);
    this.told.show(rows.map((name) => [this.names.shapes[name], `${SHOWS[name].toFixed(1)} V`]), rows.indexOf(now));
  }

  /** What is there and what is not, and the colour of each wire. */
  lies({ lies, cells: count }) {
    this.holder.fill(count > 0);
    this.node.classList.toggle("one-out", count === 3);
    const low = ["minus", "ground", "zero", "back"];
    for (const [name, node] of Object.entries(this.wires)) {
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", count === 4 && lies.has("plus") ? tint(low.includes(name) ? 0 : ["both", "turn"].includes(name) ? 0.5 : 1) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !lies.has(name));
    this.pen.classList.toggle("away", !lies.has("wound"));
    this.legend.classList.toggle("away", this.step !== CHIP);
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
  }

  /** The meter, and both probes with their cables. The keeper loses its charge only through the meter, so the number falls slowly. */
  measure(set, seconds, asked) {
    const { now, hands } = this;
    const { dial, probes } = set;
    now.shown -= seconds;
    const goal = SHOWS[reading(set)] ?? 0;
    now.volts = follow(now.volts, goal, seconds * (goal > now.volts ? 12 : 2));
    if (now.shown <= 0) Object.assign(now, { shown: LOOKS, reads: dial === "V" ? (asked && goal ? "?" : now.volts.toFixed(2)) : "" });
    this.meter.dial(dial);
    this.meter.show(now.reads, "V");
    this.pens.classList.toggle("away", dial !== "V");
    Object.entries(hands).forEach(([colour, hand], n) => {
      const to = probes ? this.at(probes[n]) : hand.wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, to[i], seconds * 7)) : [...to];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      const [from, tail] = [this.at(`socket ${colour}`), [hand.now[0], hand.now[1] + hand.pen.tail[1]]];
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + 40 + 14 * n, tail[0] - 20, tail[1] + 90 + 20 * n, ...tail]).d);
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
      spot.classList.toggle("on-dark", spots[n] === "cell");
    });
  }
}

/** Where a line of the list is done. */
function places({ add = [], take = [], cells: count, probes }) {
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes, ...(probes ?? [])])].slice(0, 8);
}

/** What one needs, by name and with what it is for, in three rows. */
function gather(words) {
  const at = (n) => 104 + (n % 4) * 197;
  const rows = [178, 414, 652]; // y of the names in each row
  const small = (node, n, y, size, wide, high) => svg("g", { transform: `translate(${at(n) - (wide * size) / 2} ${y - (high * size) / 2}) scale(${size})` }, node);
  const names = ["board", "battery", "meter", "chip", "diode", "disc", "can", "ohms", "load", "led", "long", "wires"];
  const lying = (n, all, y) => all.map((ohms, i) => place(resistor(ohms, 76, 18).node, at(n) - 56, y + i * 36));
  const discs = [-56, 0, 56].map((x) => svg("g", { transform: `translate(${at(5) + x} 366) scale(0.6)` }, ceramic()));
  const roll = svg("g", { class: "loose", "data-volts": "plus" }, svg("path", { d: `M${at(10) - 70} 604${Array.from({ length: 5 }, () => "c60 -14 74 -110 26 -112c-48 0 -44 100 0 112").join("")}l20 4` }));
  const jumpers = svg("g", { class: "loose", "data-volts": "loose" }, [0, 1, 2, 3].map((n) => svg("path", { d: `M${at(11) - 68 + n * 6} ${524 + n * 20}c38 -28 78 32 136 -8` })));
  return svg("g", { class: "kit" }, [4, 5, 8, 10].map((n) => svg("circle", { class: "kit-new", cx: at(n), cy: n < 8 ? 314 : 548, r: 78 })),
    small(breadboard().node, 0, 92, 0.38, 480, 318), small(cells().node, 1, 80, 0.7, 190, 220), small(meter("").node, 2, 74, 0.5, 188, 322), place(dip({ pitch: 22, apart: 66 }).node, at(3) - 33, 118),
    svg("g", { class: "glass" }, place(diode(60, 34).node, at(4) - 64, 318)), discs, place(electrolytic({ wide: 66, high: 96, leg: 30, apart: 24, shorter: 10 }).node, at(6) - 12, 376), lying(7, [OHMS.first, OHMS.second, OHMS.led], 280), lying(8, [OHMS.load, OHMS.load], 530),
    svg("g", { transform: `translate(${at(9) - 14} 572) scale(0.7)` }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node)), roll, jumpers,
    names.map((name, n) => [text(at(n), rows[Math.floor(n / 4)], words[name][0]), text(at(n), rows[Math.floor(n / 4)] + 27, words[name][1], { class: "what-for" })]));
}
