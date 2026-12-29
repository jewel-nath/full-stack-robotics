// The same with real parts on a table: one cell, a coil, and two LEDs that look opposite ways. What is ticked off in the text is done in the picture too, and
// a yellow spot shows where the next thing goes. What lies where stands in table.js. A flash is drawn a thousand times longer than it is.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { drum } from "../drawing/inductor.js";
import { HOLES, breadboard, cable, cells, held, led, meter, place, resistor } from "../drawing/parts.js";
import { BENCH, bench } from "./jump.js";
import { FLASH, OHMS, PARTS, STEPS, THINGS, WIRES, table } from "./table.js";

const PLACES = { board: { 0: [330, 332, 0.92], more: [172, 250, 1.3] }, one: { 0: [36, 62, 1], more: [28, 110, 0.82] }, meter: { 0: [70, 300, 0.92], more: [2, 356, 0.86] } }; // x, y and size: while one gathers the parts, and later
const SPOTS = { free: [204, 222], "tip red": [622, 268], "tip black": [700, 288] };
const LEADS = { minus: [[2, 172, 60, 326, 130, 318], [160, 312, 214, 330]], plus: [[212, 160, 176, 440]], loose: [[204, 146, 206, 180]], brush: [[218, 150, 200, 330]] };
const CLOSED = 0.8; // s that the wire touches while one brushes along, and then a flash
const LIT = 0.5; // s that a flash is drawn
const ROUND = 1.9;

export class Bench {
  now = { time: 0, lit: 0, joined: false };

  constructor({ names, kit: words }, state) {
    this.state = state;
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), one: cells({ count: 1 }), meter: meter("VΩmA"), flow: new Flow() });
    this.big = Object.fromEntries(["board", "one", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const bends = LEADS[name];
      const way = cable(a, ...bends.slice(0, -1), [...bends.at(-1), ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    const between = (name) => { // a resistor between its two holes
      const [[x1, y1], [x2, y2]] = THINGS[name].legs.map((one) => this.at(one));
      const far = Math.hypot(x2 - x1, y2 - y1);
      const long = Math.min(72, far - 16);
      return place(resistor(BENCH.ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
    };
    this.lamps = { with: led(), against: led() };
    const lamp = (name) => { // it stands upright, each leg in its hole, and the long one has a word
      const [long, short] = THINGS[name].legs.map((one) => this.at(one));
      const [left, right] = [long, short].sort((a, b) => a[0] - b[0]);
      const [size, top] = [(right[0] - left[0]) / 44, Math.min(left[1], right[1])];
      const deep = left[1] > right[1] ? left : right;
      return svg("g", {}, svg("path", { class: "led-leg", d: `M${deep[0]} ${top}V${deep[1]}` }), svg("path", { class: "level-with", d: `M${long[0]} ${long[1] + 10}V374` }), svg("g", { transform: `translate(${left[0]} ${top}) rotate(-90) scale(${size})` }, this.lamps[name].node), text(long[0], 396, names.long, { class: "leg-word" }));
    };
    const [[x1, y1], [x2, y2]] = THINGS.coil.legs.map((one) => this.at(one));
    this.parts = { front: between("front"), with: lamp("with"), against: lamp("against"), coil: place(drum({ apart: x2 - x1, shorter: y2 - y1 }), x1, y1), spare: between("spare") };
    const pens = [["red", 38], ["black", -30]].map(([colour, lean]) => ({ colour, ...held(colour, SPOTS[`tip ${colour}`], 180 + lean, 0.72) }));
    this.probes = svg("g", {}, pens.map(({ colour, node, tail }) => {
      const [x, y] = this.on("meter", this.meter.sockets[colour === "red" ? "VΩmA" : "COM"]);
      const way = cable([x, y], [x + 40, 706, 760, 760, 786, 420], [800, 250, tail[0], 60, ...tail]);
      return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), node];
    }));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(this.parts), Object.values(this.wires).map((one) => one.node), this.probes, this.flow.node, this.spots, gathered(words));
  }

  on(thing, [x, y]) {
    const [left, top, size] = PLACES[thing].more;
    return [left + size * x, top + size * y];
  }
  /** The place of a hole or of a free end on the table while one builds. */
  at(name) {
    if (name in SPOTS) return SPOTS[name];
    if (name === "leg") return [this.at("J3")[0] + 9, this.at("J3")[1] - 8];
    if (name.startsWith("one ")) return this.on("one", this.one[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return this.on("one", this.one.middles[0]);
    if (name.startsWith("socket")) return this.on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name.startsWith("dial ")) return this.on("meter", this.meter.marks[name.slice(5)]);
    return this.on("board", this.board.at(name));
  }

  open(index) {
    this.step = index;
    Object.assign(this.now, { time: 0, lit: 0, joined: false });
    this.node.classList.toggle("gathering", index === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { now, step } = this;
    const set = step === PARTS ? { lies: new Set(), cell: true, dial: "OFF", touch: false, gone: false } : table(step, ticks);
    const has = (name) => set.lies.has(name);
    const own = bench(step === PARTS ? BENCH.coil : this.state.own);

    // the wire that is brushed along touches and lets go, and each time it lets go the coil pushes its current through an LED
    now.time = has("brush") ? (now.time + seconds) % ROUND : 0;
    const touches = has("plus") || (has("brush") && now.time < CLOSED);
    const flows = set.cell && has("minus") && has("front") && touches && (has("coil") || has("spare"));
    if (now.joined && !flows && has("coil") && set.cell) now.lit = LIT;
    now.joined = flows;
    now.lit = Math.max(0, now.lit - seconds);
    this.lamps.against.shine(now.lit > 0 ? 0.95 : 0);
    this.lamps.with.shine(0);

    this.one.fill(set.cell);
    const live = set.cell ? 1 : null;
    const rail = flows ? own.rests / BENCH.volts : 0;
    const colour = { minus: set.cell ? 0 : null, plus: live, loose: live, brush: live };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", has(name));
      node.style.setProperty("--own", colour[name] === null ? "var(--loose)" : tint(colour[name]));
    }
    this.wires.brush.node.setAttribute("transform", has("brush") && !touches ? "translate(-9 -13)" : "");
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.board.use([...set.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.probes.classList.toggle("away", !set.touch);
    this.big.meter.classList.toggle("laid-away", set.gone);
    this.meter.dial(set.dial);
    const reads = { OFF: "", Ω: set.touch ? String(this.state.own) : "1", V: (set.touch ? rail * BENCH.volts : 0).toFixed(2) };
    this.meter.show(reads[set.dial], set.dial);

    this.flow.along(flows ? this.way(has("brush") ? "brush" : "plus", has("coil")) : null);
    this.flow.move(70 * seconds);
    this.point(ticks);
  }

  /** From the cell's + through 22 Ω and the coil, and back. */
  way(red, wound) {
    const { minus } = this.wires;
    const line = (...places) => places.map((one) => `L${this.at(one).join(" ")}`).join("");
    const [[x1, y1], [x2]] = THINGS.coil.legs.map((one) => this.at(one));
    const through = wound ? `L${x1} ${y1}V${y1 - 90}H${x2}` : "";
    return `M${this.wires[red].start.join(" ")}${this.wires[red].forth}${line(...THINGS.front.legs, "+23")}${through}${line("-26", "-2")}${minus.back}`;
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const lines = STEPS[this.step]?.lines ?? [];
    const next = lines.find((_, n) => !ticks.has(n));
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
function places({ add = [], take = [], cell, dial, touch, gone }) {
  if (gone) return ["dial OFF"];
  if (dial) return ["socket red", "socket black", `dial ${dial}`];
  if (cell !== undefined) return ["cell"];
  if (touch) return THINGS.coil.legs;
  if (add.includes("brush")) return ["leg"];
  return (add.some((name) => name !== "loose") ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)).slice(0, 4);
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function gathered(words) {
  const lamp = (x) => svg("g", { transform: `translate(${x} 128) scale(0.7)` }, svg("path", { class: "led-leg", d: "M0 0V40M44 0V24" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const at = { cell: [131, 166], coil: [580, 262], parts: [382, 164], lamp: [646, 190], meter: [156, 632], board: [550, 658] };
  return svg("g", { class: "kit" }, place(drum({ leg: 34, wide: 96, high: 74 }), 382, 316), [80, 116].map((y) => place(resistor(BENCH.ohms, 92, 26).node, 310, y)), lamp(588), lamp(676),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
