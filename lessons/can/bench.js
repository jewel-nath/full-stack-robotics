// The first steps of Build on a table: three resistors at a meter, and then a pair of wires that a knob lifts. What is ticked off in the text is done in the picture too, and yellow spots show
// where the next thing goes. What lies where stands in table.js.

import { button } from "../drawing/button.js";
import { follow, svg, text, tint } from "../drawing/draw.js";
import { TURN, knob } from "../drawing/knob.js";
import { to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, clip, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { FULL, PARTS, STEPS, THINGS, WIRES, reads, table } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [232, 42, 0.66], more: [300, 88, 1.3] }, holder: { 0: [28, 42, 0.86], more: [40, 64, 1] }, meter: { 0: [600, 42, 0.86], more: [30, 338, 1] }, loose: { 0: [330, 614, 0.86], more: [520, 588, 1] },
};
const TIPS = { red: [276, 546], black: [330, 572] }; // where the probes lie on the table
const [PROBE, LONG, SLEEVE] = [0.6, 77, 46]; // how large they are drawn there, how long they are then, and the length of a clip
const BENDS = {
  plus: [28, 0, -20, -90], minus: [30, 10, -28, 40], low: [-16, -60, -20, 60], high: [16, -60, 20, 60], cellMinus: [-60, -60, -30, 130], cellPlus: [50, -80, 40, 130],
  redLow: [-60, 130, 0, -120], redHigh: [-90, 150, 0, -110], blackRail: [-20, 40, 0, -40], blackLow: [-20, 150, 0, -110],
};
const LEAD = 6; // units of bare wire at each end of a resistor
const RAILS = { P: FULL, N: 0 };

export class Bench {
  time = 0;
  angle = TURN / 2;

  constructor({ kit: words }) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), loose: cells({ count: 1 }), meter: meter("VΩmA"), turns: knob({ gap: 39, down: 88, r: 50 }) });
    this.big = Object.fromEntries(["board", "holder", "meter", "loose"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, kind === "knob" ? place(this.turns.node, ...this.at(legs[1]), 180) : this.lay(ohms, legs)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      return [name, svg("g", { class: "cable" }, svg("path", { d: cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]).d, pathLength: 1 }))];
    }));
    this.pens = Object.fromEntries(["red", "black"].map((name) => [name, { pen: probe(name).node, lead: svg("path", { class: `lead ${name}` }), clip: svg("g", { class: name }, clip(TIPS[name], 180)), now: null }]));
    this.spots = Array.from({ length: 6 }, () => svg("circle", { class: "next-spot" }));
    this.measuring = svg("g", {}, Object.values(this.pens).map(({ lead, pen, clip: jaws }) => [lead, pen, jaws]));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, svg("rect", { class: "kit kit-new", x: 28, y: 554, width: 500, height: 140, rx: 20 }), Object.values(this.big), Object.values(this.parts), Object.values(this.wires), this.measuring, this.spots, kit(words));
  }

  /** The place of a hole, or of a part's end, on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name in TIPS) return [TIPS[name][0], TIPS[name][1] - SLEEVE];
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("cell")) return on("loose", this.loose[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name in this.meter.marks) return on("meter", this.meter.marks[name]);
    return on("board", this.board.at(name));
  }

  lay(ohms, legs) {
    const [[x1, y1], [x2]] = legs.map((one) => this.at(one));
    const long = Math.min(64, x2 - x1 - 2 * LEAD);
    return place(resistor(ohms, long, (x2 - x1 - long) / 2).node, x1, y1);
  }

  open(step) {
    this.step = step;
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    for (const one of Object.values(this.pens)) one.now = null;
  }

  update(ticks, seconds) {
    this.time += seconds;
    const gathering = this.step === PARTS;
    const now = gathering ? { lies: new Set(), cells: 4, dial: "OFF", turned: FULL / 2 } : table(this.step, ticks);
    const goal = now.sways ? (0.5 - 0.42 * Math.cos(this.time * 1.8)) * TURN : (now.turned / FULL) * TURN;
    this.angle = follow(this.angle, goal, seconds * 5);
    this.turns.turn(this.angle);
    const state = reads({ ...now, turned: (this.angle / TURN) * FULL });
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    this.big.loose.classList.toggle("away", !gathering && !now.lies.has("cellPlus"));
    for (const [name, one] of Object.entries(this.wires)) {
      one.classList.toggle("in", now.lies.has(name));
      one.style.setProperty("--own", this.colour(name, state, now));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.measuring.classList.toggle("away", gathering);
    if (!gathering) this.measure(now, state, seconds);
    this.point(ticks);
  }

  colour(name, { canl, canh }, { lies, cells: count }) {
    const [a] = WIRES[name];
    const rail = RAILS[a[0]] ?? (name === "plus" ? FULL : name === "minus" ? 0 : null);
    const own = rail !== null ? (count === 4 && lies.has("plus") ? rail : null) : ["redLow", "blackLow", "cellMinus"].includes(name) ? canl : canh;
    return own === null ? "var(--loose)" : tint(own / FULL);
  }

  measure({ dial, touch, lies }, { shows }, seconds) {
    this.meter.dial(dial);
    this.meter.show(dial === "OFF" ? "" : dial === "Ω" ? (shows === null ? "1" : shows.toFixed(0)) : shows.toFixed(2), dial === "Ω" && shows === null ? "" : dial);
    Object.entries(this.pens).forEach(([name, one], n) => {
      const goal = touch ? [...this.at(touch[n]), 1] : [...TIPS[name], PROBE];
      one.now = one.now ? one.now.map((value, k) => follow(value, goal[k], seconds * 7)) : goal;
      const [x, y, size] = one.now;
      const [from, tail] = [this.at(`socket ${name}`), [x, y + (LONG / PROBE) * size]];
      one.pen.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
      one.lead.setAttribute("d", cable(from, [from[0], from[1] + 70, tail[0], Math.min(712, tail[1] + 90), ...tail]).d);
      one.clip.classList.toggle("away", touch || ![`${name}Low`, `${name}High`, `${name}Rail`].some((wire) => lies.has(wire)));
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
      spot.classList.toggle("on-dark", y > 338 && x < 225);
    });
  }

  places({ add = [], dial, touch, turned, sways, cells: count }) {
    if (turned || sways) return [[this.at("J12")[0], this.at("J12")[1] - 88]];
    const holes = [...add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]), ...(touch ?? [])].filter((one) => HOLES.includes(one)).map((one) => this.at(one));
    const [left, top] = PLACES.holder.more;
    return [...holes, ...(dial ? [this.at(dial)] : []), ...(count !== undefined && !add.length ? [[left + 95, top + 33]] : [])];
  }
}

/** What one needs, by name and with what it is for. The holders, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${472 + n * 8} ${442 + n * 11}C${502 + n * 8} ${422 + n * 11} ${532 + n * 6} ${460 + n * 9} ${566 + n * 8} ${436 + n * 10}` })));
  const lamp = svg("g", { transform: "translate(228 304) scale(0.42)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const clips = ["red", "black"].map((colour, n) => svg("g", { class: colour }, svg("path", { class: "lead", d: `M${678 + n * 10} ${444 + n * 24}H${722 + n * 10}` }), clip([632 + n * 10, 444 + n * 24], -90), clip([768 + n * 10, 444 + n * 24], 90)));
  const paper = svg("g", {}, svg("rect", { class: "paper-sheet", x: 610, y: 618, width: 140, height: 54 }), svg("path", { class: "list-lines", d: "M638 618V672M666 618V672M694 618V672M722 618V672M610 645H750" }));
  const round = knob({ gap: 15, down: 32, r: 26 });
  round.turn(TURN / 2);
  const three = [0, 1, 2].map((n) => place(resistor(120, 78, 20).node, 82, 614 + n * 26));
  const at = { battery: [110, 28], board: [390, 28], meter: [680, 28], fet: [96, 366], led: [239, 366], keys: [420, 366], knob: [96, 512], pull: [246, 512], ohms: [396, 512], wires: [546, 512], clips: [706, 512], ends: [142, 590], cell: [410, 590], paper: [680, 590] };
  const below = new Set(["fet", "led", "keys", "knob", "pull", "ohms", "wires", "clips"]); // the others have their words above
  return svg("g", { class: "kit" }, wires, lamp, clips, paper, three, place(to220(3, "", 9).node, 96, 324), place(button(6.4).node, 384, 302), place(button(6.4).node, 456, 302), place(round.node, 96, 414),
    place(resistor(10000, 86, 20).node, 183, 454), place(resistor(330, 86, 20).node, 333, 440), place(resistor(330, 86, 20).node, 333, 470),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), below.has(name) ? text(x, y + 27, words[name][1], { class: "what-for" }) : []]));
}
