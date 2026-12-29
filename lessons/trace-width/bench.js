// The same with kitchen foil on a table: a strip of it between two pegs, three resistors on a breadboard, one cell, and the probes of a meter. What is ticked off in the
// text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { Flow, say, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, held, kitchenScale, meter, place, resistor } from "../drawing/parts.js";
import { CELL, loadOhms } from "../fuse-and-wire/wire.js";
import { MEASURE, NECK, PARTS, STEPS, THINGS, TOUCHES, WIRES, table } from "./table.js";
import { COUNT, FOIL, flows, foilSquare, millivolts, thickness } from "./trace.js";

const PLACES = { board: { 0: [404, 396, 0.72], more: [190, 262, 1.25] }, one: { 0: [420, 54, 1], more: [8, 246, 0.86] }, meter: { 0: [40, 330, 0.86], more: [4, 356, 0.86] } }; // x, y and size: while one gathers the parts, and later
const [LEFT, CM, Y] = [50, 14, 112]; // the strip of foil: its left end, a centimetre, its middle line
const x = (cm) => LEFT + cm * CM;
const SPOTS = { "strip left": [x(1.2), Y], "strip right": [x(48.8), Y], "mark left": [x(5), Y], "mark right": [x(45), Y], "wire left": [x(0.4), Y + 38], "wire right": [x(49.6), Y + 38], "neck left": [x(24), Y], "neck right": [x(26), Y], middle: [x(25), Y] };
const BENDS = { plus: [[230, 274, 20, 220, ...SPOTS["wire left"]], [58, 136, 60, 124]], over: [[752, 130, SPOTS["wire right"][0], 136, ...SPOTS["wire right"]], [742, 210, 720, 240]], minus: [[2, 330, 120, 350, 170, 344], [200, 338, 224, 330]] };
const LEANS = { inner: [168, 192], outer: [152, 208], neck: [160, 200] }; // degrees by which the red and the black probe lean

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names, board: breadboard({ named: true, press: () => {} }), one: cells({ count: 1 }), meter: meter("VΩmA"), flow: new Flow() });
    this.big = Object.fromEntries(["board", "one", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, [from, to]]) => {
      const bends = BENDS[name];
      const way = cable(this.at(from), ...bends.slice(0, -1), [...bends.at(-1), ...this.at(to)]);
      return [name, { ...way, node: svg("g", { class: `cable ${name}` }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    const between = ({ legs, ohms }) => {
      const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
      const far = Math.hypot(x2 - x1, y2 - y1);
      const long = Math.min(72, far * 0.6);
      return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
    };
    const mark = (cm) => svg("path", { class: "foil-mark", d: `M${x(cm)} ${Y - 26}V${Y + 26}` });
    const peg = (cm) => svg("path", { class: "peg", d: `M${x(cm) - 9} ${Y + 15}L${x(cm) - 7} ${Y - 60}H${x(cm) - 2}V${Y - 12}H${x(cm) + 2}V${Y - 60}H${x(cm) + 7}L${x(cm) + 9} ${Y + 15}Z` });
    this.parts = {
      ...Object.fromEntries(Object.entries(THINGS).map(([name, one]) => [name, between(one)])),
      strip: svg("g", {}, (this.whole = svg("rect", { class: "foil", x: LEFT, y: Y - CM / 2, width: 50 * CM, height: CM })),
        (this.cut = svg("path", { class: "foil", d: `M${LEFT} ${Y - 7}H${x(24)}V${Y - 1.6}H${x(26)}V${Y - 7}H${x(50)}V${Y + 7}H${x(26)}V${Y + 1.6}H${x(24)}V${Y + 7}H${LEFT}Z` }))),
      marks: svg("g", {}, mark(5), mark(45), [5, 45].map((cm) => text(x(cm), Y - 54, names.mark, { class: "beside-word" }))),
      place: svg("g", {}, svg("path", { class: "foil-mark", d: `M${x(24)} ${Y - 20}V${Y + 20}M${x(26)} ${Y - 20}V${Y + 20}` }), text(x(25), Y - 54, "2 cm", { class: "beside-word" })),
    };
    this.pegs = { plus: peg(1.2), over: peg(48.8) };
    this.under = svg("rect", { class: "cardboard", x: LEFT - 22, y: Y - 44, width: 50 * CM + 44, height: 88, rx: 6 });
    this.probes = Object.fromEntries(Object.entries(TOUCHES).map(([name, ends]) => [name, svg("g", {}, ["red", "black"].map((colour, n) => this.probe(colour, this.at(ends[n]), LEANS[name][n])))]));
    this.noted = { inner: text(230, 236, "", { class: "beside-word", "text-anchor": "start" }), outer: text(490, 236, "", { class: "beside-word", "text-anchor": "start" }) }; // what the reader has written down
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    const { strip, marks, place: here, ...onBoard } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.under, strip, marks, here, Object.values(this.big), Object.values(onBoard), Object.values(this.wires).map((one) => one.node), Object.values(this.pegs), Object.values(this.probes), this.flow.node, Object.values(this.noted), this.spots, gathered(kit));
  }

  /** A probe with its lead, its tip at this place. */
  probe(colour, tip, lean) {
    const pen = held(colour, tip, 180 - lean, 0.62);
    const [sx, sy] = this.at(`socket ${colour}`);
    const [tx, ty] = pen.tail;
    const red = colour === "red";
    const way = cable([sx, sy], [sx + 40, 700, red ? 690 : 740, 720, red ? 780 : 792, 560], [red ? 790 : 800, 330, tx + (red ? 40 : 30), ty + 90, tx, ty]);
    return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), pen.node];
  }

  on(thing, [px, py]) {
    const [left, top, size] = PLACES[thing].more;
    return [left + size * px, top + size * py];
  }
  /** The place of a hole, of a pole or on the strip while one builds. */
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
    this.under.classList.toggle("away", index === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [px, py, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${px}px, ${py}px) scale(${size})`;
    }
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { step, names } = this;
    const { lies, cell, dial, touch } = step === PARTS ? { lies: new Set(), cell: true, dial: "OFF", touch: null } : table(step, ticks);
    const has = (name) => lies.has(name);
    const micro = thickness(this.state.grams, this.state.roll);
    const amps = flows(micro);
    const loop = cell && ["strip", "plus", "over", "one", "minus"].every(has);

    this.one.fill(cell);
    const live = (volts) => (loop ? tint(volts / CELL.volts) : cell && step !== PARTS && volts ? tint(1) : "var(--loose)");
    const colours = { minus: 0, plus: amps * (loadOhms + 0.3), over: amps * loadOhms };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", has(name));
      node.style.setProperty("--own", live(colours[name]));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    for (const [name, one] of Object.entries(this.pegs)) one.classList.toggle("away", !has(name));
    this.whole.classList.toggle("away", has("neck"));
    this.cut.classList.toggle("away", !has("neck"));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name] ?? []).filter((one) => HOLES.includes(one)));
    for (const [name, one] of Object.entries(this.probes)) one.classList.toggle("away", name !== touch);

    this.meter.dial(dial);
    const reads = { inner: millivolts(micro, COUNT.strip), outer: millivolts(micro, 50) + 2000 * FOIL.clip * amps, neck: millivolts(micro, COUNT.neck) };
    for (const [name, one] of Object.entries(this.noted)) {
      const line = step === MEASURE ? STEPS[step].lines.findIndex((own) => own.touch === name) : -1;
      say(one, line >= 0 && ticks.has(line) ? names.noted[name].replace("{n}", reads[name].toFixed(1)) : "");
    }
    const value = loop && touch ? reads[touch] : 0;
    if (step === NECK && touch && !this.state.told) this.meter.show("? ", "mV"); // first the learner foretells it
    else if (dial === "V") this.meter.show(value.toFixed(1), "mV");
    else this.meter.show("");
    this.flow.along(loop && step !== PARTS ? this.way : null);
    this.flow.move(60 * seconds);
    this.point(ticks);
  }

  /** From the cell's + along the strip, through the first of the three resistors, and home. */
  get way() {
    const { plus, over, minus } = this.wires;
    const to = (...places) => places.map((one) => `L${this.at(one).join(" ")}`).join("");
    return `M${plus.start.join(" ")}${plus.forth}${to("strip right")}${over.forth}${to(...[...THINGS.three.legs], "-3")}${minus.back}`;
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = next ? places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [px, py] = this.at(spots[n]);
      spot.setAttribute("cx", px);
      spot.setAttribute("cy", py);
      spot.classList.toggle("on-dark", /^(cell|dial|socket)/.test(spots[n]));
    });
  }
}

/** Where a line of the list is done: at most four places. */
function places({ add = [], cell, dial, touch }) {
  if (dial) return ["socket red", "socket black", `dial ${dial}`];
  if (touch) return TOUCHES[touch];
  if (cell !== undefined) return ["cell"];
  if (add[0] === "strip" || add[0] === "neck") return ["middle"];
  if (add[0] === "marks") return TOUCHES.inner;
  if (add[0] === "one") return [...add.filter((name) => THINGS[name]).map((name) => THINGS[name].legs[0]), WIRES.minus[1]];
  return WIRES[add[0]];
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function gathered(words) {
  const at = { foil: [130, 178], scale: [330, 178], cell: [515, 178], ohms: [700, 178], pegs: [576, 324], meter: [120, 652], board: [576, 662] };
  const peg = (px) => svg("path", { class: "peg", d: `M${px - 11} 280L${px - 9} 214H${px - 2}V256H${px + 2}V214H${px + 9}L${px + 11} 280Z` });
  return svg("g", { class: "kit" }, svg("rect", { class: "foil", x: 60, y: 76, width: 140, height: 44, rx: 6 }), svg("path", { class: "foil", d: "M60 98V136H200V98Z" }), svg("circle", { class: "roll-core", cx: 200, cy: 98, r: 14 }),
    svg("g", { transform: "translate(322 70) scale(0.8)" }, kitchenScale().node), [[22, 58], [22, 92], [22, 126]].map(([ohms, y]) => place(resistor(ohms, 62, 30).node, 639, y)), peg(540), peg(612),
    Object.entries(at).map(([name, [px, py]]) => [text(px, py, words[name][0], { class: "kit-name" }), text(px, py + 28, words[name][1], { class: "kit-job" })]));
}
