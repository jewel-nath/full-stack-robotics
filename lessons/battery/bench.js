// The same with real parts on a table: one AA cell at a time, three resistors side by side as its load, and a meter whose probes touch the cell itself. What is
// ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { Flow, put, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, held, meter, place, resistor } from "../drawing/parts.js";
import { EXPECT, HOUR, LOAD, loadOhms, loaded } from "./cell.js";
import { LASTS, PARTS, STEPS, THINGS, WIRES, table } from "./table.js";

const PLACES = { board: { 0: [330, 332, 0.92], more: [172, 250, 1.3] }, one: { 0: [30, 70, 1], more: [84, 96, 1] }, meter: { 0: [70, 300, 0.92], more: [2, 356, 0.86] } }; // x, y and size: while one gathers the parts, and later
const SPOTS = { free: [340, 206], "tip +": [250, 122], "tip −": [108, 122] };
const LEADS = { minus: [[40, 180, 40, 316, 130, 326], [180, 332, 226, 336]], plus: [[320, 140, 312, 220]], loose: [[306, 128, 336, 160]] };
const FULL = 1.6; // V that are orange here

export class Bench {
  constructor({ names, kit: words }) {
    this.names = names;
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), one: cells({ count: 1 }), meter: meter("VΩmA"), flow: new Flow() });
    this.big = Object.fromEntries(["board", "one", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const bends = LEADS[name];
      const way = cable(a, ...bends.slice(0, -1), [...bends.at(-1), ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { legs }]) => {
      const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
      const far = Math.hypot(x2 - x1, y2 - y1);
      const long = far * 0.56;
      return [name, place(resistor(LOAD.each, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI)];
    }));
    const pens = [["red", "+", 38], ["black", "−", -30]].map(([colour, end, lean]) => ({ colour, ...held(colour, SPOTS[`tip ${end}`], 180 + lean, 0.72) }));
    this.probes = svg("g", {}, pens.map(({ colour, node, tail }) => {
      const [x, y] = this.on("meter", this.meter.sockets[colour === "red" ? "VΩmA" : "COM"]);
      const way = colour === "red" ? cable([x, y], [x + 40, 700, 720, 744, 752, 420], [776, 150, tail[0] + 100, -10, ...tail]) : cable([x, y], [x + 30, 726, 770, 776, 786, 420], [806, 60, tail[0] + 60, -70, ...tail]);
      return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), node];
    }));
    this.which = text(0, 0, "", { class: "beside-word" });
    this.clock = text(560, 180, "", { class: "sum-word on-stage" });
    this.spots = [0, 1, 2].map(() => svg("circle", { class: "next-spot" }));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(this.parts), Object.values(this.wires).map((one) => one.node), this.which, this.clock, this.probes, this.flow.node, this.spots, gathered(words));
  }

  on(thing, [x, y]) {
    const [left, top, size] = PLACES[thing].more;
    return [left + size * x, top + size * y];
  }
  /** The place of a hole or of a free end on the table while one builds. */
  at(name) {
    if (name in SPOTS) return SPOTS[name];
    if (name.startsWith("one ")) return this.on("one", this.one[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return this.on("one", this.one.middles[0]);
    if (name.startsWith("socket")) return this.on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name.startsWith("dial ")) return this.on("meter", this.meter.marks[name.slice(5)]);
    return this.on("board", this.board.at(name));
  }

  open(index) {
    this.step = index;
    this.node.classList.toggle("gathering", index === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { names, step } = this;
    const gathers = step === PARTS;
    const { lies, cell, dial, touch, gone } = gathers ? { lies: new Set(), cell: null, dial: "OFF", touch: false, gone: 0 } : table(step, ticks);
    const flows = Boolean(cell) && lies.has("plus");
    const own = cell && EXPECT[cell];
    const volts = !own ? 0 : !flows ? own.open : step === LASTS ? HOUR.sinks[gone] : loaded(own, loadOhms);

    this.one.fill(Boolean(cell) || gathers);
    put(this.which, ...this.on("one", [95, -14]), cell === "fresh" && !touch ? names.fresh : "");
    put(this.clock, 560, 180, step === LASTS && cell ? `${gone} min` : "");
    const colour = { minus: cell ? 0 : null, plus: cell ? volts / FULL : null, loose: cell ? volts / FULL : null };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", colour[name] === null ? "var(--loose)" : tint(colour[name]));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !lies.has(name));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.probes.classList.toggle("away", !touch);
    this.meter.dial(dial);
    this.meter.show(dial === "V" ? (touch ? volts : 0).toFixed(step === LASTS ? 2 : 3) : "", "V");

    this.flow.along(flows ? this.way : null);
    this.flow.move(60 * seconds);
    this.point(ticks);
  }

  /** From the cell's + through the first of the three resistors, and back. */
  get way() {
    const { minus, plus } = this.wires;
    const line = (...places) => places.map((one) => `L${this.at(one).join(" ")}`).join("");
    return `M${plus.start.join(" ")}${plus.forth}${line(...THINGS.one.legs, "-3")}${minus.back}`;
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

/** Where a line of the list is done: at most three places. */
function places({ add, cell, dial, touch }) {
  if (dial) return ["socket red", "socket black", `dial ${dial}`];
  if (add) return add.length > 1 ? add.map((name) => THINGS[name].legs[0]) : [WIRES[add[0]][1]];
  if (cell !== undefined) return ["cell"];
  return touch ? ["tip +", "tip −"] : [];
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function gathered(words) {
  const at = { cell: [125, 178], used: [382, 178], parts: [640, 178], meter: [156, 632], board: [550, 658] };
  const other = cells({ count: 1 });
  return svg("g", { class: "kit" }, place(svg("g", { class: "bare" }, other.node), 286, 70), [70, 104, 138].map((y) => place(resistor(LOAD.each, 92, 26).node, 568, y)),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
