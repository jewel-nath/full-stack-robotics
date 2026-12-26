// The circuit with both kinds of joining, with real parts on a table: built, its volts measured, then the current of each way and of both, and in the end
// an LED in the place of the 1000 Ω. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What
// lies where stands in table.js. The beads divide at the first resistor, and where the meter sits in the way they run through it.

import { follow, put, svg, text, tint } from "../drawing/draw.js";
import { Net } from "../drawing/net.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { BENCH, FULL, LARGE, SPARE, mixed, reads } from "./circuit.js";
import { LAMP, PARTS, STEPS, THINGS, WIRE, WIRES, table } from "./table.js";

const SIZE = 1.3; // of the board on the table
const PLACES = { board: { 0: [336, 72, 0.86], more: [300, 40, SIZE] }, holder: { 0: [32, 100, 1], more: [40, 84, 1] }, meter: { 0: [44, 398, 0.9], more: [36, 348, 1] } }; // while one gathers the parts, and later
const BENDS = { // how each wire bends on its way, from its two ends
  plus: [32, -12, -26, -105], minus: [54, -6, 14, 62], in: [-14, 24, -14, -24], out: [16, -18, 14, 12],
  one: [3, -60, -4, -24], two: [2, -48, -2, -48], oneOff: [0, -62, 2, -34], twoOff: [0, -46, 2, -52],
};
const BARE = 17; // units of a pin that stands only halfway in its hole
const LEAD = 6; // units of bare wire at each end of a resistor on the board
const HANDS = { red: { wait: [262, 402], down: 46, bend: 70 }, black: { wait: [288, 430], down: 74, bend: 96 } }; // where a probe waits, clear of the board, and how its cable bends
const LOWEST = 706; // no cable hangs further down
const BEADS = 210; // a second for 1 A: more than in the other pictures, so that one sees 3 mA too
const LED_TAKES = 1.82; // V at some 7 mA: the curve in Vishay's data sheet
const LAMP_SIZE = 0.85; // of the LED
const LAMP_DOWN = 24; // units from its holes to its body: so far its legs are spread
const DIAGRAM = [440, 462];

/** A wire of one curve as corners, so that beads can run along it. */
function corners([x0, y0], [x1, y1, x2, y2, x3, y3]) {
  return Array.from({ length: 15 }, (_, n) => {
    const t = n / 14;
    const [a, b, c, d] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3];
  });
}

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA") });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { ohms, legs }]) => [name, ohms ? this.lay(ohms, legs) : this.stand(legs)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, { ends, bare }]) => {
      const [[x, y], b] = ends.map((one) => this.at(one));
      const a = [x, bare ? y - BARE : y];
      const [x1, y1, x2, y2] = BENDS[name];
      const curve = [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b];
      const pin = bare ? svg("path", { class: "pin", d: `M${x} ${y - BARE}V${y}`, pathLength: 1 }) : [];
      return [name, { way: [...(bare ? [[x, y]] : []), ...corners(a, curve)], node: svg("g", { class: "cable" }, pin, svg("path", { d: cable(a, curve).d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.together = svg("path", { class: "node-glow bench-node", d: [`M${this.at("F10").join(" ")}V${this.at("J10")[1]}`, `M${this.at("F15").join(" ")}V${this.at("J15")[1]}`, `M${this.at("F16").join(" ")}V${this.at("J16")[1]}`].join("") });
    this.beads = svg("g", {});
    this.diagram = diagram(words.signs);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), this.together, Object.entries(this.parts).filter(([, one]) => !one.lamp).map(([, one]) => one.node), Object.values(this.wires).map((one) => one.node),
      this.parts.led.node, svg("g", { class: "built" }, place(this.diagram.node, ...DIAGRAM)), this.pens, this.beads, this.spots, kit(words.kit));
  }

  /** The place of a hole, or of a part's end, on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("cell")) return on("holder", this.holder.middles[name.slice(5) - 1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name.startsWith("dial")) return on("meter", this.meter.marks[name.slice(5)]);
    return on("board", this.board.at(name));
  }

  /** A resistor that lies between its two holes. */
  lay(ohms, legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const long = Math.min(84, x2 - x1 - 2 * LEAD);
    return { node: place(resistor(ohms, long, (x2 - x1 - long) / 2).node, x1, y) };
  }

  /** An LED that lies on the board, its legs spread to their two holes and its head towards the reader. `way` is that of the current through it. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const lamp = led();
    const [a, b] = [-22, 22].map((aside) => (x1 + x2) / 2 + aside * LAMP_SIZE);
    const [top, foot] = [y + LAMP_DOWN, y + LAMP_DOWN + 52 * LAMP_SIZE];
    const spread = svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` });
    return { lamp, way: [[x1, y], [a, top], [a, foot], [b, foot], [b, top], [x2, y]], node: svg("g", {}, spread, svg("g", { transform: `translate(${b} ${top}) rotate(90) scale(${LAMP_SIZE})` }, lamp.node)) };
  }

  open(step) {
    Object.assign(this, { step, stands: "" });
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  /** `ticks` are the lines that are ticked off, `mine` the volts that the learner's own battery gives. */
  update(ticks, mine, seconds) {
    const { step } = this;
    const gathering = step === PARTS;
    const now = gathering ? { lies: new Set(), cells: 4, dial: "OFF", probes: null } : table(step, ticks);
    const state = this.state(now, mine);
    const high = (volts) => (volts === null ? "var(--loose)" : tint(volts / mine));
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", high(state.wires[name] ?? null));
    }
    for (const [name, one] of Object.entries(this.parts)) one.node.classList.toggle("away", !now.lies.has(name));
    this.board.use(Object.entries({ ...THINGS, ...WIRES }).filter(([name]) => now.lies.has(name)).flatMap(([, one]) => one.legs ?? one.ends).filter((one) => HOLES.includes(one)));
    this.together.classList.toggle("on", step === WIRE && ticks.has(4) && !ticks.has(5)); // the three strips that have just become one node
    this.parts.led.lamp.shine(state.amps.led ? 0.75 : 0);
    this.measure(now, state, seconds);
    const stands = `${step} ${[...now.lies].join()} ${now.cells} ${state.gap}`;
    if (stands !== this.stands) {
      this.stands = stands;
      this.net = state.amps.whole ? new Net(this.ways(now, state), { beads: BEADS }) : null;
      this.beads.replaceChildren(...(this.net ? [this.net.node] : []));
    }
    const { whole, one, two } = state.amps;
    this.net?.set({ whole, back: whole, through: whole, one, two, oneIn: one, twoIn: two });
    this.net?.move(seconds);
    this.diagram.show(state, now, step);
    this.point(ticks);
  }

  /** What flows, how high each wire is, and where the meter sits in the way: { gap, amps: { whole, one, two, led }, wires, volts(spot) }. */
  state({ lies, cells: count, dial, probes }, mine) {
    const live = count === 4 && ["plus", "minus", "in", "first", "out"].every((name) => lies.has(name));
    const [offOne, offTwo] = [lies.has("oneOff"), lies.has("twoOff")];
    const through = dial === "mA" && probes !== null;
    const gap = !through ? null : offOne && offTwo ? "both" : offOne ? "one" : offTwo ? "two" : null; // the way that the meter closes
    const joined = { one: lies.has("beside") && (lies.has("one") || (offOne && through)), two: (lies.has("large") || lies.has("led")) && (lies.has("two") || (offTwo && through)) };
    const lamp = lies.has("led") && lies.has("two");
    let [pair, one, two] = [mine, 0, 0];
    if (live && lamp) [pair, one] = [LED_TAKES, LED_TAKES / SPARE];
    else if (live && gap) {
      [one, two] = { one: [reads(mine, 0), (mine * (1 - 330 / 578)) / LARGE], two: [(mine * (1 - 330 / 578)) / SPARE, reads(mine, 1)], both: [(reads(mine, "both") * LARGE) / (SPARE + LARGE), (reads(mine, "both") * SPARE) / (SPARE + LARGE)] }[gap];
      pair = mine - (one + two) * SPARE;
    } else if (live && joined.one && joined.two) ({ pair, each: [one, two] } = mixed(mine, BENCH));
    else if (live && joined.one) [one, pair] = [mine / (2 * SPARE), mine / 2];
    else if (live && joined.two) [two, pair] = [mine / (SPARE + LARGE), (mine * LARGE) / (SPARE + LARGE)];
    const whole = lamp && live ? (mine - LED_TAKES) / SPARE : one + two;
    if (lamp && live) two = whole - one;
    const on = count === 4 && lies.has("plus");
    const high = on ? mine : null;
    const middle = live ? pair : on && lies.has("in") && lies.has("first") ? mine : null;
    const behind = (yes) => (live ? (yes ? pair : 0) : middle); // a way that is cut hangs down to 0 V, for nothing flows in its resistor
    const wires = { plus: high, in: high, minus: on ? 0 : null, out: on ? 0 : null, one: middle, two: middle, oneOff: behind(joined.one), twoOff: behind(joined.two) };
    const volts = (spot) => ({ 5: mine, 10: pair, 15: joined.one ? pair : 0, 16: joined.two ? pair : 0, 20: 0, 22: pair })[spot.slice(1)];
    return { gap, amps: { whole, one, two, led: lamp && live ? two : 0 }, wires, volts: (spot) => (live ? volts(spot) : 0) };
  }

  /** The ways of the beads, piece by piece from one junction to the next. The two places called "cells" are the two ends of the battery. */
  ways({ lies, probes }, { gap }) {
    const at = (...names) => names.map((name) => this.at(name));
    const wire = (name) => this.wires[name].way;
    const second = [...at("J16"), ...(lies.has("led") ? this.parts.led.way : at("F16", "F20")), ...at("J20")];
    const ends = { one: [...at("J15", "H15", "H20", "J20")], two: second };
    const [first, other] = [lies.has("oneOff") ? "oneOff" : "one", lies.has("twoOff") ? "twoOff" : "two"];
    const all = {
      whole: { from: "cells", to: "ten", way: [...wire("plus"), ...at("+5"), ...wire("in"), ...at("F5", "F10")] },
      back: { from: "low", to: "cells", way: [...at("J20"), ...wire("out"), ...at("-2"), ...wire("minus").toReversed()] },
    };
    if (gap) { // through the red lead into the meter, and out of the black one
      const [red, black] = ["red", "black"].map((colour, n) => {
        const { points, tail } = this.lead(colour, this.at(probes[n]));
        return [...points, tail, this.at(probes[n])];
      });
      const into = [...at("F10"), ...red.toReversed()];
      if (gap === "both") Object.assign(all, { through: { from: "ten", to: "pins", way: into }, pins: { from: "pins", to: "pins", way: at("H22", "J22") } });
      else all[`${gap}In`] = { from: "ten", to: "meter", way: into };
      if (gap === "both") {
        delete all.pins;
        all.one = { from: "pins", to: "low", way: [...black, ...at("H22"), ...wire(first), ...ends.one] };
        all.two = { from: "pins", to: "low", way: [...black, ...at("J22"), ...wire(other), ...ends.two] };
        return all;
      }
      all[gap] = { from: "meter", to: "low", way: [...black, ...wire(gap === "one" ? first : other), ...ends[gap]] };
    }
    for (const [name, own] of [["one", first], ["two", other]]) if (name !== gap && !own.endsWith("Off")) all[name] = { from: "ten", to: "low", way: [...at("F10", WIRES[own].ends[0]), ...wire(own), ...ends[name]] };
    return all;
  }

  /** The cable from the meter to a probe whose tip is at (x, y). */
  lead(colour, [x, y]) {
    const { down, bend } = HANDS[colour];
    const [from, tail] = [this.at(`socket ${colour}`), [x, y + this.hands[colour].pen.tail[1]]];
    const curve = [from[0], from[1] + down, tail[0], Math.min(tail[1] + bend, LOWEST), ...tail];
    return { d: cable(from, curve).d, points: corners(from, curve), tail };
  }

  /** The meter, and both probes with their cables: they wait beside the board until the list says where they touch. */
  measure({ dial, probes }, state, seconds) {
    this.meter.dial(dial);
    const reading = !probes ? 0 : dial === "V" ? state.volts(probes[0]) - state.volts(probes[1]) : (state.gap === "both" ? state.amps.whole : state.amps[state.gap] ?? 0) * 1000;
    this.meter.show(dial === "V" || dial === "mA" ? reading.toFixed(2) : "", dial);
    this.pens.classList.toggle("away", this.step === PARTS);
    if (this.step === PARTS) return;
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const goal = probes ? this.at(probes[n]) : HANDS[colour].wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      hand.lead.setAttribute("d", this.lead(colour, hand.now).d);
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const line = (STEPS[this.step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const holes = ({ add = [] }) => add.flatMap((name) => THINGS[name]?.legs ?? WIRES[name].ends).filter((one) => HOLES.includes(one));
    const spots = !line ? [] : line.spots ?? line.probes ?? (line.dial ? ["socket red", "socket black", `dial ${line.dial}`] : [...holes(line), ...(line.cells ? ["cell 1"] : [])]);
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

// ---- the circuit in signs, by height as in the pictures of Learn, and where the meter sits in it ----

function diagram(caption) {
  const [LEFT, X, SIDE, TOP, MIDDLE, FOOT] = [12, 116, 196, 12, 122, 226];
  const wire = (d) => svg("path", { class: "wire", d });
  const ohms = (x, y) => svg("path", { class: "resistor-sign", d: `M${x} ${y}${zigzag(44, 11, { down: true, teeth: 5 })}` });
  const wires = { high: wire(`M${LEFT} 108V${TOP}H${X}V26`), upper: wire(`M${X} 70V${MIDDLE}`), middle: wire(`M${X} ${MIDDLE}H${SIDE}`), one: wire(`M${X} ${MIDDLE}V168`), two: wire(`M${SIDE} ${MIDDLE}V168`), low: wire(`M${X} 212V${FOOT}M${SIDE} 212V${FOOT}H${LEFT}V130`) };
  const [face, words] = [svg("circle", { r: 21 }), text(0, 8, "")];
  const dial = svg("g", { class: "dial-sign" }, face, words);
  const names = [text(X + 20, 56, `${SPARE} Ω`, { "text-anchor": "start" }), text(X - 18, 198, `${SPARE} Ω`, { "text-anchor": "end" }), text(SIDE + 20, 206, "", { "text-anchor": "start" })];
  const says = caption.map((words, n) => text(X + 118, 26 + n * 32, words, { class: "what-for", "text-anchor": "start" }));
  const second = ohms(SIDE, 168);
  const lamp = svg("circle", { class: "diagram-led", cx: SIDE, cy: 190, r: 19 });
  const SEATS = { one: [X, 146], two: [SIDE, 146], both: [X, 96], "F5 F10": [X - 40, 48], "H15 H20": [X + 40, 190], "F16 F20": [SIDE + 44, 162] };
  return {
    node: svg("g", { class: "diagram" }, Object.values(wires), ohms(X, 26), ohms(X, 168), second, lamp, svg("g", { transform: `translate(${LEFT} 119) scale(0.5)`, class: "battery-sign" }, batterySign({ many: false })), names, says, dial),
    show({ wires: heights, gap, amps }, { lies, dial: turned, probes }, step) {
      const own = { high: heights.in, upper: heights.one, middle: heights.one, one: lies.has("oneOff") ? heights.oneOff : heights.one, two: lies.has("twoOff") ? heights.twoOff : heights.one, low: heights.out };
      for (const [name, node] of Object.entries(wires)) node.style.stroke = own[name] === null ? "var(--loose)" : tint(own[name] / (heights.plus || FULL));
      const withLed = step === LAMP && lies.has("led");
      second.classList.toggle("away", withLed);
      lamp.classList.toggle("away", !withLed);
      lamp.classList.toggle("lit", amps.led > 0);
      put(names[2], SIDE + (withLed ? 26 : 20), withLed ? 198 : 206, withLed ? "LED" : `${LARGE} Ω`, "start");
      const seat = gap ? SEATS[gap] : turned === "V" ? SEATS[probes?.join(" ")] : null;
      dial.classList.toggle("away", !seat);
      if (!seat) return;
      dial.setAttribute("transform", `translate(${seat.join(" ")})`);
      words.textContent = gap ? "mA" : "V";
    },
  };
}

// ---- what one needs ----

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${296 + n * 10} ${574 + n * 14}C${340 + n * 8} ${552 + n * 14} ${400 + n * 6} ${598 + n * 10} ${456 + n * 8} ${568 + n * 14}` })));
  const lamp = svg("g", { transform: "translate(374 440) scale(0.68)" }, svg("path", { class: "led-leg", d: "M0 0V50M44 0V32" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const lying = (ohms, x, y) => place(resistor(ohms, 116, 36).node, x, y);
  const lead = (volts, d) => svg("g", { class: "loose", "data-volts": volts }, svg("path", { d }));
  const places = { board: [542, 28], battery: [128, 52], meter: [130, 352], led: [388, 504], pair: [648, 504], wires: [388, 656], large: [648, 656] };
  return svg("g", { class: "kit" }, lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamp, lying(SPARE, 554, 396), lying(SPARE, 554, 446), lying(LARGE, 554, 598),
    Object.entries(places).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
