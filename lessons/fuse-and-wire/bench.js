// The same with real parts on a table: ten metres of thin wire in which volts get lost, a capacitor that is filled softly, and a car fuse under the probes. What is
// ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { blade } from "../drawing/blade.js";
import { electrolytic } from "../drawing/capacitor.js";
import { Flow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, held, meter, place, resistor } from "../drawing/parts.js";
import { CELL, SOFT, built } from "./wire.js";
import { BEEP, PARTS, SOFTLY, STEPS, THINGS, TOUCHES, WIRES, table } from "./table.js";

const PLACES = { board: { 0: [414, 330, 0.74], more: [172, 250, 1.3] }, one: { 0: [30, 70, 1], more: [40, 60, 1] }, meter: { 0: [40, 300, 0.86], more: [2, 356, 0.86] } }; // x, y and size: while one gathers the parts, and later
const FUSE = { x: 380, y: 430, size: 2 };
const ROLL = [500, 128]; // the middle of the rolled cable
const SPOTS = { "cable one": [356, 196], "cable two": [382, 206], far: [640, 72], "spot one": [FUSE.x - 34 * FUSE.size, FUSE.y - 131 * FUSE.size], "spot two": [FUSE.x + 34 * FUSE.size, FUSE.y - 131 * FUSE.size] };
const BENDS = {
  minus: [[0, 150, 30, 330, 120, 336], [170, 340, 220, 336]], minusAgain: [[0, 150, 30, 330, 120, 336], [170, 340, 210, 336]], plus: [[290, 110, 236, 250]], plusAgain: [[330, 110, 390, 240]],
  there: [[330, 230, 262, 330]], back: [[370, 236, 300, 236]], closes: [[270, 368, 330, 368]],
};
const LEANS = { cable: [150, 118], load: [160, 166], gap: [150, 210], fuse: [205, 155] }; // degrees by which the red and the black probe lean
const FULL = 1.6; // V that are orange here
const BUILT = built();

export class Bench {
  now = { volts: 0 }; // of the capacitor

  constructor({ names, kit: words }) {
    this.names = names;
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), one: cells({ count: 1 }), meter: meter("VΩmA"), flow: new Flow() });
    this.big = Object.fromEntries(["board", "one", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const bends = BENDS[name];
      const way = cable(a, ...bends.slice(0, -1), [...bends.at(-1), ...b]);
      return [name, { ...way, node: svg("g", { class: `cable ${name}` }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    const between = ({ legs, ohms }) => {
      const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
      const far = Math.hypot(x2 - x1, y2 - y1);
      const long = Math.min(72, far * 0.6);
      return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
    };
    const [[cx, cy], [mx, my]] = THINGS.can.legs.map((one) => this.at(one));
    const whole = blade("7.5");
    this.parts = {
      ...Object.fromEntries(Object.entries(THINGS).filter(([, one]) => one.ohms).map(([name, one]) => [name, between(one)])),
      can: place(electrolytic({ wide: 62, high: 96, leg: 84, apart: mx - cx, shorter: cy - my }).node, cx, cy),
      ...rolled(names),
      fuse: svg("g", { transform: `translate(${FUSE.x} ${FUSE.y}) scale(${FUSE.size})` }, whole.node),
    };
    const gone = blade("7.5");
    gone.blow(true);
    this.other = svg("g", {}, svg("g", { transform: "translate(600 420) scale(1.2)" }, gone.node), text(600, 462, names.blown, { class: "beside-word" }), text(600, 496, names.broken_strip, { class: "beside-word" }), text(FUSE.x, FUSE.y + 42, names.whole_one, { class: "beside-word" }));
    this.probes = Object.fromEntries(Object.entries(TOUCHES).map(([name, ends]) => [name, svg("g", {}, ["red", "black"].map((colour, n) => this.probe(colour, this.at(ends[n]), LEANS[name][n])))]));
    this.spots = [0, 1, 2].map(() => svg("circle", { class: "next-spot" }));
    const { cable: roll, twist, fuse, ...onBoard } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(onBoard), roll, twist, Object.values(this.wires).map((one) => one.node), fuse, this.other, Object.values(this.probes), this.flow.node, this.spots, gathered(words));
  }

  /** A probe with its lead, its tip at this place. */
  probe(colour, tip, lean) {
    const pen = held(colour, tip, lean, 0.62);
    const [x, y] = this.at(`socket ${colour}`);
    const [tx, ty] = pen.tail;
    const red = colour === "red";
    const way = cable([x, y], [x + (red ? 40 : 30), 700, red ? 760 : 790, 752, red ? 770 : 794, 420], [red ? 780 : 800, 150, tx + (red ? 90 : 130), ty - (red ? 60 : 90), tx, ty]);
    return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), pen.node];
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
    this.now.volts = 0;
    this.node.classList.toggle("gathering", index === PARTS);
    this.node.classList.toggle("only-fuse", index === BEEP);
    this.other.classList.toggle("away", index !== BEEP);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { now, step } = this;
    const { lies, cell, dial, touch } = step === PARTS ? { lies: new Set(), cell: true, dial: "OFF", touch: null } : table(step, ticks);
    const has = (name) => lies.has(name);
    const fills = step === SOFTLY && cell && (has("front") || has("closes"));
    if (fills) now.volts += (CELL.volts - now.volts) * Math.min(1, seconds / (SOFT.ohms * SOFT.farads));
    if (step === SOFTLY && !fills && cell) now.volts = 0; // ticked back
    const loop = cell && ["there", "back", "one"].every(has);
    const top = loop ? BUILT.held + BUILT.lost : CELL.volts;

    this.one.fill(cell);
    const live = (volts) => (cell && step !== PARTS ? tint(volts / FULL) : "var(--loose)");
    const colours = { minus: live(0), minusAgain: live(0), plus: live(top), plusAgain: live(top), there: live(top), back: live(BUILT.held), closes: live(top) };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", has(name));
      node.style.setProperty("--own", colours[name]);
    }
    this.parts.cable.style.setProperty("--own", live((top + BUILT.held) / 2));
    this.parts.twist.style.setProperty("--own", live((top + BUILT.held) / 2));
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name] ?? []).filter((one) => HOLES.includes(one)));
    for (const [name, one] of Object.entries(this.probes)) one.classList.toggle("away", name !== touch);

    this.meter.dial(dial);
    const reads = { cable: loop ? BUILT.lost : 0, load: loop ? BUILT.held : 0, gap: CELL.volts - now.volts };
    if (dial === "V") this.meter.show((reads[touch] ?? 0).toFixed(3), "V");
    else this.meter.show(dial === "Ω" ? (touch ? "0.0" : "1") : "", dial === "Ω" && touch ? "Ω" : "");
    this.flow.along(loop && step !== PARTS ? this.way : null);
    this.flow.move(60 * seconds);
    this.point(ticks);
  }

  /** From the cell's + out to the roll, back from it, through the first of the three resistors, and home. */
  get way() {
    const { minus, plus, there, back } = this.wires;
    const line = (...places) => places.map((one) => `L${this.at(one).join(" ")}`).join("");
    return `M${plus.start.join(" ")}${plus.forth}${line("G3")}${there.back}${line("cable two")}${back.forth}${line(...THINGS.one.legs, "-3")}${minus.back}`;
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
function places({ add = [], cell, dial, touch }) {
  if (dial) return ["socket red", "socket black", `dial ${dial}`];
  if (add[0] === "cable") return ["cable one", "cable two"];
  if (add[0] === "twist") return ["far"];
  if (touch) return TOUCHES[touch];
  if (cell !== undefined) return add.length ? [...add.map((name) => WIRES[name][1]), "cell"] : ["cell"];
  if (add.length > 1) return add.map((name) => (THINGS[name] ? THINGS[name].legs[0] : WIRES[name][1]));
  return add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name]);
}

/** The cable as a loose roll. At one end its two cores go to the board, at the other they are twisted together. */
function rolled(names) {
  const [x, y] = ROLL;
  const rounds = [0, 9, 18].map((more) => `M${x - 62 - more} ${y}a${62 + more} ${40 + more * 0.8} 0 1 1 ${2 * (62 + more)} 0a${62 + more} ${40 + more * 0.8} 0 1 1 ${-2 * (62 + more)} 0`).join("");
  const [near, far] = [SPOTS["cable one"], SPOTS.far];
  return {
    cable: svg("g", { class: "roll" }, svg("path", { class: "roll-coat", d: `${rounds}M${x - 40} ${y + 38}Q${x - 90} ${y + 60} ${near[0] + 22} ${near[1] - 14}M${x + 60} ${y - 26}Q${x + 90} ${y - 52} ${far[0] - 22} ${far[1]}` }),
      svg("path", { class: "roll-core", d: `M${near[0] + 20} ${near[1] - 14}L${near[0]} ${near[1]}M${near[0] + 24} ${near[1] - 12}L${SPOTS["cable two"].join(" ")}M${far[0] - 22} ${far[1] - 3}l18 -12M${far[0] - 22} ${far[1] + 3}l18 12` }), text(x, y + 9, names.five_metres, { class: "beside-word" }), text(near[0] - 10, near[1] - 12, names.core_one, { class: "beside-word core-name", "text-anchor": "end" }), text(near[0] + 44, near[1] + 40, names.core_two, { class: "beside-word core-name", "text-anchor": "start" })),
    twist: svg("g", { class: "roll" }, svg("path", { class: "roll-core", d: `M${far[0] - 4} ${far[1] - 15}q14 4 8 15t10 14M${far[0] - 4} ${far[1] + 15}q14 -4 8 -15t10 -14` }), text(far[0] + 18, far[1] - 30, names.far_end, { class: "beside-word" })),
  };
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function gathered(words) {
  const at = { cell: [125, 178], cable: [382, 178], parts: [640, 178], meter: [120, 632], can: [310, 412], fuse: [310, 604], board: [586, 604] };
  return svg("g", { class: "kit" }, svg("path", { class: "roll-coat", d: [0, 8, 16].map((more) => `M${326 - more} 100a${56 + more} ${32 + more * 0.7} 0 1 1 ${2 * (56 + more)} 0a${56 + more} ${32 + more * 0.7} 0 1 1 ${-2 * (56 + more)} 0`).join("") }),
    [[22, 54], [22, 82], [22, 110], [330, 138]].map(([ohms, y]) => place(resistor(ohms, 62, 30).node, 579, y)),
    svg("g", { transform: "translate(298 368)" }, electrolytic({ wide: 50, high: 74, leg: 36, apart: 24, shorter: 10 }).node), svg("g", { transform: "translate(310 560) scale(0.8)" }, blade().node),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
