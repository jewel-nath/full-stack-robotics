// The same with real parts on a table: what one needs, the meter, a first measurement, which holes of the breadboard are joined, the circuit, its
// voltage and its current, and in the end the LED. What is ticked off in the text is done in the picture too, and a ring shows where the next thing goes.
//
// WIRES, RESISTOR, LEGS and PROBES say what is joined in each step, hole by hole. The picture is drawn from them, and circuit.test.js checks them.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { LED, PACE } from "./circuit.js";
import { night } from "./scenery.js";

const STEPS = ["parts", "meter", "ohms", "joined", "wiring", "volts", "gap", "amps", "lamp"]; // as the style sheet calls them
export const [PARTS, METER, OHMS, JOINED, WIRING, VOLTS, GAP, AMPS, LAMP] = STEPS.keys(); // METER is there to try its dial, and in GAP all is made ready for AMPS
const BUILT = [WIRING, VOLTS, GAP, AMPS, LAMP]; // in these the circuit stands on the board
export const RESISTOR = ["H10", "H20"];
export const LEGS = ["G8", "G10"]; // of the LED, the long one first
export const WIRES = [ // the steps, with which tick of WIRING it comes, which end of the battery it is joined to, from where to where, and how it bends on the way
  { steps: [WIRING, VOLTS], tick: 1, volts: "plus", from: "+10", to: "J10", bend: [-36, 12, -36, -12] }, // this one moves: in the next step it lies so
  { steps: [GAP, AMPS], tick: 1, volts: "plus", from: "+10", to: "J8", bare: 17, bend: [-4, 24, 2, -20] }, // until its pin goes into an empty strip, only halfway: a probe can touch the bare half
  { steps: [LAMP], tick: 1, volts: "plus", from: "+10", to: "J8", bend: [-4, 26, 2, -26] }, // and in the end all of it
  { steps: BUILT, tick: 2, volts: "minus", from: "J20", to: "-20", bend: [36, -12, 30, 8] }, // both go round the number of their column
  { steps: BUILT, tick: 3, volts: "plus", from: "battery +", to: "+2", bend: [32, -12, -26, -105] }, // round the signs of the rails
  { steps: BUILT, tick: 3, volts: "minus", from: "battery −", to: "-2", bend: [54, -6, 14, 62] },
];
export const PROBES = { // where the two probes touch
  [OHMS]: { red: "end 1", black: "end 2" },
  [VOLTS]: { red: "H10", black: "H20" },
  [AMPS]: { red: "J8", black: "H10" },
};
/** Numbers round the dial of many meters, as on a Velleman DVM830. The middle one is right each time: the next above what is measured here. */
export const RANGES = { Ω: ["200", "2k", "20k"], V: ["2", "20", "200"], mA: ["2m", "20m", "200m"] };
/** Which strip of the board a framed word lights. */
export const STRIPS = { upper: "F10", lower: "A10", plus: "+", minus: "-" };

const NEXT = { // where each line of a list is done
  [OHMS]: [["meter black", "meter red"], ["dial Ω"], ["end 1", "end 2"]],
  [WIRING]: [RESISTOR, ["+10", "J10"], ["J20", "-20"], ["+2", "-2"], ["cell 1", "cell 4"]],
  [VOLTS]: [["meter red"], ["dial V"], RESISTOR],
  [GAP]: [["meter red"], ["dial mA"], ["J10", "J8"]],
  [AMPS]: [["J8"], ["H10"]],
  [LAMP]: [["dial OFF"], ["J8"], LEGS],
};
const TURNS = { [OHMS]: [1, "Ω"], [VOLTS]: [1, "V"], [GAP]: [1, "mA"], [AMPS]: [null, "mA"] }; // with which line the dial is turned, and to what. Null: it stands there already
const FILLS = 4; // the line of WIRING that puts the cells into the holder: before it nothing has a voltage
const MOVES = { [GAP]: 2, [LAMP]: 1 }; // the line that moves the wire
const BEFORE = { [METER]: OHMS, [GAP]: AMPS }; // in these the probes only wait, as at the start of the step after them
const ASIDE = [300, 40, 1.3];
const during = (steps, place) => Object.fromEntries(steps.map((one) => [one, place]));
const PLACES = { // where a thing lies in each step, and how large it is drawn. In the other steps it is not needed
  board: { [PARTS]: [300, 72, 1], [JOINED]: [16, 96, 1.6], ...during(BUILT, ASIDE) },
  holder: { [PARTS]: [32, 100, 1], ...during(BUILT, [40, 84, 1]) },
  meter: { [PARTS]: [44, 398, 0.9], ...during([METER, OHMS], [56, 84, 1.5]), ...during([VOLTS, GAP, AMPS, LAMP], [36, 348, 1]) },
  loose: { [PARTS]: [318, 572, 1], [OHMS]: [464, 430, 0.9] },
};
const BESIDE = { ...during([METER, OHMS], [478, 274, 1.4]), ...during([VOLTS, GAP], [36, 309, 1]) }; // where the numbers of the dial stand
const LOOSE = { long: 200, lead: 68, grip: 30 }; // the resistor that lies beside the board, and how far from its ends one holds it
const SMALL = { long: 62, lead: 44 }; // the same between its two holes, 10 × 15 units
const DIAGRAM = [446, 486];
const HOLDING = { red: { aside: 0, wait: [-163, 330], down: 50, bend: 60 }, black: { aside: 15, wait: [-150, 288], down: 80, bend: 260 } }; // the black lead hangs below the red one
const HANDS = { // how each probe is held: how far beside its spot, where it waits before that, clear of the board, and where its cable bends
  ...during([METER, OHMS], { red: { aside: 0, wait: [-8, 34], down: 90, bend: 70 }, black: { aside: 0, wait: [8, 34], down: 130, bend: 96 } }),
  [VOLTS]: { red: { aside: 24, wait: [-226, 288], down: 36, bend: 130 }, black: { aside: -24, wait: [-306, 288], down: 58, bend: 120 } },
  ...during([GAP, AMPS], HOLDING),
};
const NO_CONTACT = "1\u2007\u2007\u2007"; // a 1 alone on the left: what many meters show on Ω while the probes touch nothing
const LOWEST = 712; // no cable bends further down than this, so that all of it is in the picture
const APART = { "10A": 28, mA: 72, COM: 116, VΩ: 160 }; // the holes of a meter that has one for mA alone
const PLUGS = { red: [396, 560], black: [364, 590] }; // where the leads end before they are plugged into the meter

export class Bench {
  lit = null; // the strip of the board that was pressed
  shows = false; // whether one sees all the strips
  asks = null; // in METER, what the meter is set to: a mark of its dial
  apart = false; // in METER, whether the other kind of meter lies there: mA has a hole of its own, and there are no numbers on its dial

  /** `press(strip)` hears which strip of the board was pressed. */
  constructor(words, press) {
    Object.assign(this, { board: breadboard({ named: true, press }), holder: cells(), meter: meter("VΩmA"), other: meter("", APART), flow: new Flow(), diagram: diagram(words.names), lamp: led(), robot: night() });
    const [loose, small, folded] = [resistor(1000, LOOSE.long, LOOSE.lead), resistor(1000, SMALL.long, SMALL.lead), resistor(1000, SMALL.long, 22)];
    this.things = {
      board: svg("g", {}, this.board.node, svg("g", { class: "folded" }, place(svg("g", {}, folded.node, svg("path", { class: "resistor-lead", d: "M104 0C122 0 122 15 104 15H0", "stroke-width": 3 })), ...this.board.at("H10")))),
      holder: this.holder.node, meter: svg("g", {}, this.meter.node, this.other.node), loose: svg("g", {}, loose.node, rings(loose.spots)),
    };
    for (const [name, node] of Object.entries(this.things)) node.classList.add("thing", `the-${name}`);
    this.wires = svg("g", {});
    this.resistor = svg("g", { class: "on-board" }, small.node);
    this.lampPlace = svg("g", {}, this.lamp.node);
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), plug: svg("circle", { class: `plug ${colour}`, r: 9 }), now: null }]));
    this.rings = Array.from({ length: 2 }, () => svg("circle", { class: "next-spot" }));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, plug, pen }) => [lead, plug, pen.node]));
    this.ranges = ranges(words.meter.numbers);
    this.legs = svg("g", { class: "leg-names" }, text(432, 232, words.legs[0], { "text-anchor": "end" }), text(538, 232, words.legs[1], { "text-anchor": "start" }));
    this.night = svg("g", { class: "with-night", transform: "translate(-117 262) scale(0.78)" }, this.robot.node);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.things.board, this.things.holder, this.resistor, this.wires, this.lampPlace, this.legs, this.night, this.things.loose, this.things.meter, this.ranges.node, this.pens, this.flow.node,
      svg("g", { class: "with-diagram" }, place(this.diagram.node, ...DIAGRAM)), this.rings, kit(words.kit), callouts(words.meter));
  }

  /** The place of a hole, or of a part's end, on the table in this step or in another. */
  at(name, step = this.step) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing][step];
      return [left + size * x, top + size * y];
    };
    const { long, lead, grip } = LOOSE;
    if (name === "end 1") return on("loose", [grip, 0]);
    if (name === "end 2") return on("loose", [long + 2 * lead - grip, 0]);
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("cell")) return on("holder", this.holder.middles[name.slice(5) - 1]);
    if (name.startsWith("meter")) return on("meter", this.hole(name.endsWith("black")));
    if (name.startsWith("dial")) return on("meter", this.meter.marks[name.slice(5)]);
    return on("board", this.board.at(name));
  }

  /** The hole of the meter for a lead: the black one is always in COM, the red one where it says what is measured. */
  hole(black) {
    const { sockets } = this.apart ? this.other : this.meter;
    return sockets[black ? "COM" : !this.apart ? "VΩmA" : this.asks === "mA" ? "mA" : "VΩ"];
  }

  /** A step opens: everything goes to its place. */
  open(step) {
    Object.assign(this, { step, stands: "", folded: false, asks: null, apart: false });
    this.node.dataset.step = STEPS[step];
    for (const [name, node] of Object.entries(this.things)) {
      const where = PLACES[name][step];
      node.classList.toggle("away", !where);
      if (where) node.style.transform = `translate(${where[0]}px, ${where[1]}px) scale(${where[2]})`;
    }
    this.light(null);
    this.show(false);
    this.cables = WIRES.filter((one) => one.steps.includes(step) || (one.tick === 1 && step in MOVES && one.steps.includes(step - 1))).map((wire) => {
      const [a, [x, y]] = [this.at(wire.from), this.at(wire.to)];
      const { bare = 0, bend: [x1, y1, x2, y2] } = wire;
      const own = cable(a, [a[0] + x1, a[1] + y1, x + x2, y - bare + y2, x, y - bare]);
      const pin = bare ? svg("path", { class: "pin", d: `M${x} ${y - bare}V${y}`, pathLength: 1 }) : [];
      return { ...wire, ...own, node: svg("g", { class: "cable" }, pin, svg("path", { d: own.d, pathLength: 1 })) };
    });
    this.wires.replaceChildren(...this.cables.map((one) => one.node));
    if (step >= WIRING) {
      this.resistor.setAttribute("transform", `translate(${this.at(RESISTOR[0])}) scale(${ASIDE[2]})`);
      this.lampPlace.setAttribute("transform", `translate(${this.at(LEGS[1])}) rotate(90) scale(${this.lampSize})`); // it lies on the board, its two legs at G8 and G10
    }
    for (const hand of Object.values(this.hands)) hand.now = null;
    this.diagram.show(step);
    this.ranges.show(BESIDE[step], TURNS[step]?.[1]);
  }

  /** Sets the meter for what is to be measured, by the mark on its dial, or puts it back to OFF. */
  ask(mark) {
    this.asks = mark === this.asks ? null : mark;
    this.ranges.show(this.apart ? null : BESIDE[METER], this.asks);
  }

  /** Lays the other kind of meter there, set to mA, where it differs. Or the first one again. */
  swap() {
    this.apart = !this.apart;
    this.asks = null;
    this.ask("mA");
  }

  /** How large the LED is, so that its legs reach their holes. */
  get lampSize() {
    return (this.at(LEGS[1])[0] - this.at(LEGS[0])[0]) / 44;
  }

  /** Lights a strip of the board, or puts it out when it is lit already. */
  light(strip) {
    this.lit = strip === this.lit ? null : strip;
    this.board.light(this.lit);
  }

  /** Shows all the strips under the holes at once, or hides them again. */
  show(on) {
    this.shows = on;
    this.board.open(on);
  }

  /** Puts both legs of a resistor into one strip, as one should not. */
  fold() {
    this.folded = true;
    if (this.lit !== "F10") this.light("F10");
  }

  // ---- what is done so far ----

  /** Whether a line of the list of this step is done, or of an earlier step. */
  has(line, step = this.step) {
    return step < this.step || (step === this.step && this.ticks.has(line));
  }

  /** Whether the meter is ready and both probes touch. */
  get measures() {
    return this.step in PROBES && NEXT[this.step].every((_, n) => this.has(n));
  }

  /** Whether the LED is in, and its way is closed. */
  get shines() {
    return this.step === LAMP && this.has(MOVES[LAMP]) && this.has(2);
  }

  /** Whether a current can flow on the table. */
  get closed() {
    if (this.step === LAMP) return this.shines;
    if (this.step === AMPS) return this.measures;
    if (this.step === GAP) return !this.has(MOVES[GAP]);
    return this.step >= WIRING && NEXT[WIRING].every((_, n) => this.has(n, WIRING));
  }

  /** Whether this wire lies there now. The one that moves lies as in the step before until its line is done. */
  lies({ steps, tick }) {
    return tick === 1 && this.step in MOVES ? steps.includes(this.step) === this.has(MOVES[this.step]) : this.has(tick, WIRING);
  }

  // ---- every moment ----

  /** `ticks` are the lines that are ticked off, `mine` what the learner has measured: { volts, ohms }. */
  update(ticks, mine, seconds) {
    this.ticks = ticks;
    const { step, shines } = this;
    const amps = (mine.volts - (shines ? LED.keeps : 0)) / mine.ohms;
    const battery = this.has(FILLS, WIRING);
    this.holder.fill(battery || step === PARTS);
    for (const one of this.cables) {
      one.node.classList.toggle("in", this.lies(one));
      one.node.dataset.volts = battery ? one.volts : "loose";
    }
    const [resistorIn, lampIn] = [step >= WIRING && this.has(0, WIRING), step === LAMP && this.has(2)];
    this.board.use([...(resistorIn ? RESISTOR : []), ...(lampIn ? LEGS : []), ...this.cables.filter((one) => this.lies(one)).flatMap(({ from, to }) => [from, to])].filter((one) => HOLES.includes(one)));
    this.resistor.classList.toggle("away", !resistorIn);
    for (const one of [this.lampPlace, this.legs]) one.classList.toggle("away", !lampIn);
    this.things.meter.classList.toggle("away", !PLACES.meter[step] || (step === LAMP && this.has(0)));
    this.night.classList.toggle("away", step !== LAMP || !this.has(0));
    this.lamp.shine(shines ? 0.7 : 0);
    this.robot.update(shines ? 0.7 : 0, shines ? seconds : 0);
    this.things.board.classList.toggle("with-folded", this.folded);
    this.hold(seconds);
    this.point();
    const stands = `${step} ${this.closed} ${this.measures}`;
    if (stands !== this.stands) {
      this.stands = stands;
      const { way = null, body = null } = this.closed ? this.way() : {};
      this.flow.along(way);
      this.flow.hole = body;
    }
    this.flow.move(amps * PACE * seconds);
    this.read(mine, amps);
  }

  /** The meter's dial and its screen. */
  read(mine, amps) {
    const { step, asks } = this;
    const [line, mark] = asks ? [null, asks] : (TURNS[step] ?? []);
    const turned = line === null || (line !== undefined && this.has(line));
    for (const one of [this.meter, this.other]) one.dial(turned ? mark : step === LAMP ? "mA" : "OFF");
    this.meter.node.classList.toggle("away", this.apart);
    this.other.node.classList.toggle("away", !this.apart);
    const reading = { [OHMS]: String(mine.ohms), [VOLTS]: mine.volts.toFixed(2), [AMPS]: (amps * 1000).toFixed(2) }[step];
    if (this.measures) this.meter.show(reading, mark);
    else if (!turned || asks) this.meter.show(""); // while one only tries its dial, it shows nothing
    else if (mark === "Ω") this.meter.show(NO_CONTACT);
    else this.meter.show("0.00", mark);
  }

  /** Both probes with their cables: they wait near their spots until the list says that they touch. */
  hold(seconds) {
    const { step, hands } = this;
    this.pens.classList.toggle("away", !(step in HANDS));
    if (!(step in HANDS)) return;
    const own = BEFORE[step] ?? step;
    const plugged = step === METER ? this.asks : step !== OHMS || this.has(0);
    for (const [colour, hand] of Object.entries(hands)) {
      const { aside, wait } = HANDS[step][colour];
      const spot = PROBES[own][colour];
      const touches = own === step && this.has(NEXT[step].findIndex((spots) => spots.includes(spot)));
      const [x, y] = this.at(spot, own);
      const plug = plugged ? this.at(`meter ${colour}`) : PLUGS[colour];
      const goal = [x + aside + (touches ? 0 : wait[0]), y + (touches ? 0 : wait[1]), ...plug];
      hand.now = hand.now ? hand.now.map((one, n) => follow(one, goal[n], seconds * 7)) : goal;
      const [tipX, tipY, plugX, plugY] = hand.now;
      hand.pen.node.setAttribute("transform", `translate(${tipX} ${tipY})`);
      hand.plug.setAttribute("transform", `translate(${plugX} ${plugY})`);
      hand.lead.setAttribute("d", this.leadTo(colour, [tipX, tipY], [plugX, plugY]).d);
    }
  }

  /** The cable from its plug to a probe whose tip is at (x, y). */
  leadTo(colour, [x, y], plug = this.at(`meter ${colour}`)) {
    const { down, bend } = HANDS[this.step][colour];
    const tail = [x, y + this.hands[colour].pen.tail[1]];
    return { ...cable(plug, [plug[0], plug[1] + down, tail[0], Math.min(tail[1] + bend, LOWEST), ...tail]), tail };
  }

  /** Rings round the places of the first line that is not done yet, or of what the meter was asked for. After a wrong hole they stand at its two holes. */
  point() {
    const next = this.folded ? ["H10", "G10"] : this.asks ? ["meter red", `dial ${this.asks}`] : ((NEXT[this.step] ?? []).find((_, n) => !this.has(n)) ?? []);
    this.rings.forEach((ring, n) => {
      ring.classList.toggle("away", !next[n]);
      if (!next[n]) return;
      const [x, y] = this.at(next[n]);
      ring.classList.toggle("on-dark", /^(meter|dial|cell)/.test(next[n]));
      const word = next[n].startsWith("dial"); // wider than a hole
      ring.classList.toggle("on-word", word);
      ring.style.setProperty("--wide", word ? PLACES.meter[this.step][2] : 1);
      ring.setAttribute("cx", x);
      ring.setAttribute("cy", y);
    });
  }

  /** The way of the current, from the battery's + round to its −, and where on it the beads are hidden in the resistor. */
  way() {
    const line = (...places) => places.map((one) => `L${(typeof one === "string" ? this.at(one) : one).join(" ")}`).join("");
    const find = (from, to) => this.cables.find((one) => one.from === from && one.to === to && this.lies(one));
    const [supply, leg] = [find("battery +", "+2"), RESISTOR[0]];
    const throughMeter = () => {
      const [red, black] = ["red", "black"].map((colour) => {
        const [x, y] = this.at(PROBES[AMPS][colour]);
        const tip = [x + HANDS[AMPS][colour].aside, y];
        return { tip, ...this.leadTo(colour, tip) };
      });
      return `${find("+10", "J8").forth}${line(red.tip, red.tail)}${red.back}${line(black.start)}${black.forth}${line(black.tip)}`;
    };
    const throughLamp = () => {
      const [[x1, y], [x2]] = LEGS.map((one) => this.at(one));
      const down = y + 52 * this.lampSize;
      return `${find("+10", "J8").forth}${line(LEGS[0], [x1, down], [x2, down], LEGS[1], leg)}`;
    };
    const on = this.step === LAMP ? throughLamp() : this.measures && this.step === AMPS ? throughMeter() : `${find("+10", "J10").forth}${line(leg)}`;
    const before = `M${supply.start.join(" ")}${supply.forth}${line("+10")}${on}`;
    const [x, y] = this.at(leg);
    const body = [SMALL.lead, SMALL.lead + SMALL.long].map((far) => svg("path", { d: `${before}${line([x + ASIDE[2] * far, y])}` }).getTotalLength());
    return { way: `${before}${line(RESISTOR[1], "J20")}${find("J20", "-20").forth}${line("-2")}${find("battery −", "-2").back}`, body };
  }
}

// ---- the pieces ----

/** What each ring of the loose resistor says: two digits, and how many zeros follow. */
function rings(spots) {
  return svg("g", { class: "ring-words" }, [["1", -6], ["0", -4], ["00", 14], ["5%", 20]].map(([words, aside], n) =>
    [svg("path", { d: `M${spots[n]} -42L${spots[n] + aside} -58` }), text(spots[n] + aside, -66, words)]));
}

/** What one needs, by name and with what it is for. The leads of the holder, the two wires and the LED are drawn here. */
function kit(words) {
  const lead = (volts, d) => svg("g", { class: "loose", "data-volts": volts }, svg("path", { d }));
  const wires = [274, 298].map((x) => lead("loose", `M${x} 414C${x - 14} 436 ${x + 28} 450 ${x + 12} 476`));
  const lamp = svg("g", { transform: "translate(704 514)" }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const places = { board: [540, 32], battery: [128, 56], meter: [130, 354], resistor: [486, 640], wires: [308, 512], led: [726, 594] };
  return svg("g", { class: "kit" }, lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamp,
    Object.entries(places).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}

/** The names of the meter's parts, beside the large one. */
function callouts(words) {
  const all = { screen: [[306, 151], [372, 160]], dial: [[250, 321], [372, 330]], holes: [[320, 522], [372, 531]] };
  return svg("g", { class: "callouts" }, Object.entries(all).map(([name, [[x, y], [toX, toY]]]) => [svg("path", { d: `M${x} ${y}L${toX - 10} ${toY - 9}` }), text(toX, toY, words[name], { "text-anchor": "start" })]),
    text(615, 560, words.probes));
}

/** The numbers that many meters have round their dial, with a ring round the one to take. */
function ranges(head) {
  const numbers = [28, 84, 149].map((x) => text(x, 25, ""));
  const node = svg("g", { class: "ranges" }, svg("rect", { width: 188, height: 35, rx: 9 }), svg("rect", { class: "take", x: 55, y: 2, width: 58, height: 31, rx: 15 }), numbers, text(94, -12, head, { class: "of-dial" }));
  return {
    node,
    /** At a place on the table, for a mark of the dial. Without the one or the other it is away. */
    show(place, mark) {
      node.classList.toggle("away", !place || !mark);
      if (!place || !mark) return;
      const [x, y, size] = place;
      node.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
      numbers.forEach((one, n) => (one.textContent = RANGES[mark][n]));
    },
  };
}

/** The circuit in signs, and how the meter sits in it: V beside the resistor, mA in the way of the current. */
function diagram(names) {
  const [left, right, top, bottom] = [46, 196, 26, 170];
  const poles = [90, 106]; // y where the wires meet the battery
  const line = (d, part) => svg("path", { class: "wire", d, style: `stroke:${tint(part)}` });
  const dial = (x, y, words) => svg("g", { class: "dial-sign" }, svg("circle", { cx: x, cy: y, r: 27 }), text(x, y + 9, words));
  const resistorSign = svg("path", { class: "resistor-sign", d: `M${right} 50${zigzag(96, 15, { down: true })}` });
  const whole = line(`M${left} ${poles[0]}V${top}H${right}V50`, 1);
  const beside = svg("g", {}, line(`M${right} ${top}H288V71`, 1), line(`M288 125V${bottom}H${right}`, 0), dial(288, 98, "V"));
  const within = svg("g", {}, line(`M${left} ${poles[0]}V${top}H94`, 1), line(`M148 ${top}H${right}V50`, 1), dial(121, top, "mA"));
  const named = svg("g", { class: "sign-names" }, text(left - 38, 106, names.battery, { "text-anchor": "end" }), text(right + 30, 106, names.resistor, { "text-anchor": "start" }));
  return {
    node: svg("g", { class: "diagram" }, line(`M${right} 146V${bottom}H${left}V${poles[1]}`, 0), whole, beside, within, resistorSign, svg("g", { transform: `translate(${left} 98) scale(0.55)`, class: "battery-sign" }, batterySign({ many: false })), named),
    show(step) {
      whole.classList.toggle("away", step === GAP || step === AMPS);
      beside.classList.toggle("away", step !== VOLTS);
      within.classList.toggle("away", step !== GAP && step !== AMPS);
      named.classList.toggle("away", step !== WIRING);
    },
  };
}
