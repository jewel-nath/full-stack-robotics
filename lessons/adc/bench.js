// The same with real parts on a table: ten resistors are the ruler, an LM358 compares, an LED says higher or not, and the learner moves the trial wire from
// stair to stair. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { dip } from "../drawing/dip.js";
import { follow, say, svg, text, tint } from "../drawing/draw.js";
import { TURN, knob } from "../drawing/knob.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { KIT, questions } from "./adc.js";
import { CHIP, FOOT, FOURTH, GAME, KNOB, PARTS, STEPS, THINGS, VOLTS, WIRES, ends, table, volts } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [424, 66, 0.76], more: [208, 40, 1.3] }, holder: { 0: [32, 66, 0.96], more: [12, 84, 0.92] }, meter: { 0: [40, 346, 0.84], more: [12, 376, 0.96] },
};
const BENDS = { // how each wire bends: from its first end, and before its second one
  plus: [34, -30, 0, -40], minus: [40, 0, -30, 20], join: [-46, 30, -46, 10], ground: [-14, 16, -10, -20], low: [0, 22, 0, 22], high: [6, 60, 0, -120], feed: [-12, 20, -12, -14], zero: [-14, 16, -14, -16], idle: [4, 16, -4, 16],
  output: [-46, -10, -60, -70], signal: [-40, 34, 60, 44], follow: [66, 0, 34, 40],
};
const HANDS = { red: { wait: [236, 520], down: 40, bend: 60 }, black: { wait: [262, 548], down: 62, bend: 74 } }; // where a probe waits, and how its cable bends
const LOWEST = 704; // no cable hangs further down
const LEAD = 6; // units of bare wire at each end of a part on the board
const LAMP = { size: 0.62, down: 16 }; // of the LED, and units from its holes to its body
const LEGEND = [440, 652]; // where leg 1 of the large chip ends that says what its legs are
const BITS = [420, 520]; // the corner of the boxes for the bits

export class Bench {
  angle = TURN / 2;

  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), lamp: led(), turns: knob({ gap: 39, down: 76, r: 50 }) });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, { chip: () => this.sit(legs), led: () => this.lie(legs), knob: () => place(this.turns.node, ...this.at(legs[1]), 180), ohms: () => this.lay(ohms, legs) }[kind]()]));
    this.wires = Object.fromEntries(Object.keys(WIRES).map((name) => [name, svg("path", { pathLength: 1 })]));
    this.cables = Object.fromEntries(Object.entries(this.wires).map(([name, way]) => [name, svg("g", { class: "cable" }, way)]));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.legend = place(dip({ pitch: 84, apart: 118, name: "LM358", names: words.legs }).node, ...LEGEND);
    this.stairs = FOOT.map((column, n) => text(this.at(`A${column}`)[0], 482, String(n + 1), { class: "stair-word" }));
    this.name = text(302, 482, words.names.stair, { class: "stair-word", "text-anchor": "end" });
    this.board.node.append(...[68, 258].map((y) => text(this.board.at("A25")[0], y, "25", { class: "hole-name" }))); // a real board has it, and here it is needed
    this.bits = [0, 1, 2, 3].map((n) => ({ box: svg("rect", { class: "bit-box", x: BITS[0] + n * 82, y: BITS[1] + 24, width: 70, height: 78, rx: 8 }), bit: text(BITS[0] + 35 + n * 82, BITS[1] + 80, "", { class: "bit-word" }), counts: text(BITS[0] + 35 + n * 82, BITS[1] + 8, "", { class: "ruler-word" }) }));
    this.written = svg("g", {}, this.bits.map(({ box, bit, counts }) => [box, bit, counts]));
    const { led: lamp, chip, knob: turned, ...lying } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), chip, Object.values(lying), turned, Object.values(this.cables), lamp, this.stairs, this.name, this.legend, this.written, this.pens, this.spots, kit(words.kit));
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

  sit(legs) {
    const [first, next, fifth] = [0, 1, 4].map((n) => this.at(legs[n]));
    return place(dip({ pitch: next[0] - first[0], apart: first[1] - fifth[1] }).node, ...first);
  }

  lay(ohms, legs) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(50, far - 2 * LEAD);
    return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  /** The LED lies on the board, its legs spread to their two holes and its head away from the reader. */
  lie(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [a, b] = [-22, 22].map((aside) => (x1 + x2) / 2 + aside * LAMP.size);
    const top = y - LAMP.down;
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` }), svg("g", { transform: `translate(${a} ${top}) rotate(-90) scale(${LAMP.size})` }, this.lamp.node));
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

  /** `ticks` are the lines that are ticked off. `game` holds the learner's three answers, at which stair the trial wire is, the number, and what the LED did at the half stair: { answers, asked, number, last }. */
  update(ticks, seconds, game) {
    const gathering = this.step === PARTS;
    const now = gathering ? { lies: new Set(), cells: 4, dial: "OFF", probe: null, turned: 0.5 } : table(this.step, ticks);
    if (this.step === GAME || this.step === VOLTS) now.asked = game.asked;
    if (this.step === VOLTS) now.turned = (game.number + 0.5) / KIT.stairs;
    if (this.step === FOURTH && game.last === 1) now.turned = 0.78; // below the half stair
    const state = volts(now);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, cover] of Object.entries(this.cables)) {
      const [a, b] = ends(name, { ...now, asked: now.asked ?? 4 });
      const high = state.high[a] ?? state.high[b] ?? null;
      cover.classList.toggle("in", now.lies.has(name));
      cover.style.setProperty("--own", high === null ? "var(--loose)" : tint(high / KIT.cells));
      this.wires[name].setAttribute("d", this.way(name, this.at(a), this.at(b)));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? ends(name, now)).filter((one) => HOLES.includes(one)));
    this.angle = follow(this.angle, now.turned * TURN, seconds * 3);
    this.turns.turn(this.angle);
    const secret = this.step === GAME || (now.asked === 6.5 && game.last === null); // here the learner's own LED has the word
    this.lamp.shine(state.lit && !secret ? 0.55 : 0);
    for (const [n, one] of this.stairs.entries()) one.classList.toggle("lit", now.asked === n + 1);
    this.legend.classList.toggle("away", this.step !== CHIP && this.step !== KNOB);
    this.written.classList.toggle("away", this.step < GAME);
    const bits = this.step === FOURTH ? [1, 1, 0, game.last === null ? null : 1 - game.last] : this.step === VOLTS ? questions(game.number + 0.5, 8).map((one) => one.bit) : game.answers;
    this.bits.forEach(({ box, bit, counts }, n) => {
      const own = bits[n];
      box.style.display = n < bits.length ? "" : "none";
      box.dataset.bit = own ?? "none";
      say(bit, n < bits.length ? String(own ?? "?") : "");
      say(counts, n < bits.length ? `× ${2 ** (bits.length - 1 - n)}` : "");
    });
    this.measure(now, state, seconds);
    this.point(ticks);
  }

  way(name, a, b) {
    if (name === "trial") return cable(a, b[1] < 300 ? [a[0], 520, b[0] - 10, 560, ...b] : [a[0] + 4, a[1] + 100, b[0] - 14, b[1] + 100, ...b]).d;
    const [x1, y1, x2, y2] = BENDS[name];
    return cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]).d;
  }

  /** The meter, and both probes with their cables: they wait below the board until the list says where they touch. */
  measure({ dial, probe: red }, { high }, seconds) {
    this.meter.dial(dial);
    this.meter.show(dial === "V" ? (red ? (high[red] ?? 0) : 0).toFixed(2) : "", "V");
    this.pens.classList.toggle("away", this.step === PARTS || !red);
    if (!red) return;
    for (const [colour, hand] of Object.entries(this.hands)) {
      const goal = this.at(colour === "red" ? red : "N5");
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : HANDS[colour].wait;
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      const { down, bend } = HANDS[colour];
      const [from, tail] = [this.at(`socket ${colour}`), [hand.now[0], hand.now[1] + hand.pen.tail[1]]];
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + down, tail[0], Math.min(tail[1] + bend, LOWEST), ...tail]).d);
    }
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = next ? places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = spots[n] === "knob" ? this.at("H19").map((one, k) => one - k * 76) : this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", /^(cell|dial|socket|knob)/.test(spots[n]));
    });
  }
}

/** Where a line of the list is done. */
function places({ add = [], cells: count, dial, probe: red, asked, turned }) {
  if (dial) return ["socket red", "socket black", "dial"];
  if (red) return [red, "N5"];
  if (turned) return ["knob"];
  const holes = add.flatMap((name) => THINGS[name]?.legs ?? ends(name, { asked })).filter((one) => HOLES.includes(one));
  const trial = asked && !add.length ? ends("trial", { asked }).slice(1) : [];
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes, ...trial])].slice(0, 8);
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${490 + n * 8} ${570 + n * 10}C${526 + n * 7} ${550 + n * 11} ${558 + n * 5} ${590 + n * 8} ${604 + n * 6} ${564 + n * 11}` })));
  const lying = (ohms, x, y) => place(resistor(ohms, 74, 20).node, x, y);
  const lamp = svg("g", { transform: "translate(309 168) scale(0.5)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const round = knob({ gap: 15, down: 32, r: 26 });
  round.turn(TURN / 2);
  const at = { board: [606, 28], battery: [122, 28], meter: [119, 646], ones: [324, 480], tens: [704, 480], chip: [512, 480], knob: [324, 640], wires: [560, 640], led: [320, 232] };
  return svg("g", { class: "kit" }, svg("rect", { class: "kit-new", x: 246, y: 350, width: 156, height: 96, rx: 18 }), [0, 1, 2].map((n) => lying(KIT.each, 267, 372 + n * 26)), [0, 1].map((n) => lying(KIT.half, 647, 384 + n * 30)), place(dip({ pitch: 24, apart: 72 }).node, 476, 440), place(round.node, 324, 544), wires, lamp,
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
