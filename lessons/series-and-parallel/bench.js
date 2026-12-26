// The same with real parts on a table: two LEDs in series, then in parallel, and in the end two resistors whose volts are measured.
// What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { FULL, LARGE, SPARE, lit, series } from "./circuit.js";
import { robot, shine } from "./robots.js";
import { PARTS, PULL, SIDE, STEPS, THINGS, WHOLE, WIRES, table } from "./table.js";

const SIZE = 1.3; // of the board on the table
const PLACES = { board: { 0: [336, 72, 0.86], more: [300, 40, SIZE] }, holder: { 0: [32, 100, 1], more: [40, 84, 1] }, meter: { 0: [44, 398, 0.9], more: [36, 348, 1] } }; // while one gathers the parts, and later
const BENDS = { // how each wire bends on its way, from its two ends
  plus: [32, -12, -26, -105], minus: [54, -6, 14, 62], in: [-14, 24, -14, -24], link: [0, -34, 0, -34], up: [-14, 24, -14, -24], back: [16, -18, 14, 12], out: [16, -18, 14, 12], end: [16, -18, 14, 12],
};
const LEAD = 6; // units of bare wire at each end of a resistor on the board
const HANDS = { red: { aside: 0, wait: [262, 402], down: 46, bend: 70 }, black: { aside: 0, wait: [288, 430], down: 74, bend: 96 } }; // where a probe waits, clear of the board, and how its cable bends
const LOWEST = 706; // no cable hangs further down
const PACE = 5200; // units a second that the beads run at 1 A. Faster than in the other pictures, so that one sees 3 mA too

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), flows: [new Flow(), new Flow()] });
    this.big = { board: this.board.node, holder: this.holder.node, meter: this.meter.node };
    for (const [name, node] of Object.entries(this.big)) this.big[name] = svg("g", { class: `thing the-${name}` }, node);
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { ohms, legs }]) => [name, ohms ? this.lay(ohms, legs) : this.stand(legs)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, { ends, volts }]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, volts, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.hands = Object.fromEntries(["red", "black"].map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.spots = [0, 1, 2].map(() => svg("circle", { class: "next-spot" }));
    this.robots = words.robots.map((name, n) => robot(n, name, () => {})); // which of the two one has built
    this.robots.forEach((one) => one.node.setAttribute("transform", "translate(135 282) scale(0.6)"));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(this.parts).filter((one) => !one.lamp).map((one) => one.node), Object.values(this.wires).map((one) => one.node),
      Object.values(this.parts).filter((one) => one.lamp).map((one) => one.node), this.flows.map((one) => one.node), svg("g", { class: "built" }, shine(), this.robots.map((one) => one.node)), this.pens, this.spots, kit(words.kit));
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
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  /** A resistor that lies between its two holes. */
  lay(ohms, legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const long = Math.min(84, x2 - x1 - 2 * LEAD);
    return { node: place(resistor(ohms, long, (x2 - x1 - long) / 2).node, x1, y) };
  }

  /** An LED that lies on the board, its two legs in their holes and its head towards the reader. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [lamp, size] = [led(), (x2 - x1) / 44];
    return { lamp, down: 52 * size, node: svg("g", { transform: `translate(${x2} ${y}) rotate(90) scale(${size})` }, lamp.node) };
  }

  open(step) {
    this.step = step;
    this.stands = "";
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
    this.now = now;
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    this.big.meter.classList.toggle("away", !gathering && step < WHOLE);
    const live = now.cells === 4; // before that nothing has a voltage
    const row = now.lies.has("link");
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.dataset.volts = live && one.volts !== "between" ? one.volts : "loose";
      if (one.volts === "between") one.node.style.setProperty("--own", live ? tint(now.lies.has("right") ? 0.5 : 1) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.node.classList.toggle("away", !now.lies.has(name));
    this.board.use(Object.entries({ ...THINGS, ...WIRES }).filter(([name]) => now.lies.has(name)).flatMap(([, one]) => one.legs ?? one.ends).filter((one) => HOLES.includes(one)));
    const [left, right] = this.shines(now);
    const amps = now.lies.has("large") ? series(mine, [SPARE, LARGE]).amps : row ? lit(FULL, 2 * SPARE, 2) : lit(FULL, SPARE);
    this.parts.left.lamp.shine(left ? (row ? 0.4 : 0.9) : 0);
    this.parts.right.lamp.shine(right ? (row ? 0.4 : 0.9) : 0);
    this.robots.forEach((one, n) => {
      const seen = !gathering && step < WHOLE && n === Number(step === SIDE);
      one.node.classList.toggle("away", !seen);
      const runs = step === PULL ? live : left || right; // it is as far as the board
      if (seen) one.update([true, !runs || now.lies.has("right")], seconds, runs);
    });
    const stands = `${[...now.lies].join()} ${now.cells}`;
    if (stands !== this.stands) {
      this.stands = stands;
      this.ways(now).forEach((way, n) => this.flows[n].along(way));
    }
    for (const flow of this.flows) flow.move(amps * PACE * seconds);
    this.measure(now, mine, seconds);
    this.point(ticks);
  }

  /** Whether each of the two LEDs shines: in series only both together. */
  shines({ lies, cells: count }) {
    const has = (...all) => count === 4 && all.every((one) => lies.has(one));
    if (lies.has("link")) return Array(2).fill(has("plus", "minus", "in", "first", "left", "second", "right", "out"));
    return [has("in", "first", "left", "back"), has("up", "second", "right", "out")];
  }

  /** The ways that the current takes now, each from the battery's + round to its −. */
  ways(now) {
    const { lies } = now;
    const line = (...places) => places.map((one) => `L${(typeof one === "string" ? this.at(one) : one).join(" ")}`).join("");
    const along = (name) => `${line(WIRES[name].ends[0])}${this.wires[name].forth}`;
    const through = (name) => {
      const { legs } = THINGS[name];
      const [[x1, y], [x2]] = legs.map((one) => this.at(one));
      const { down } = this.parts[name];
      return down ? line([x1, y], [x1, y + down], [x2, y + down], [x2, y]) : line(...legs);
    };
    const whole = (...middle) => `M${this.wires.plus.start.join(" ")}${this.wires.plus.forth}${middle.join("")}${line("-2")}${this.wires.minus.back}`;
    const [left, right] = this.shines(now);
    if (lies.has("large") && lies.has("end") && now.cells === 4) return [whole(along("in"), through("first"), through("large"), along("end")), null];
    if (lies.has("link")) return [left ? whole(along("in"), through("first"), through("left"), along("link"), through("second"), through("right"), along("out")) : null, null];
    return [left ? whole(along("in"), through("first"), through("left"), along("back")) : null, right ? whole(along("up"), through("second"), through("right"), along("out")) : null];
  }

  /** The meter, and both probes with their cables: they wait beside the board until the list says where they touch. */
  measure({ dial, probes }, mine, seconds) {
    this.meter.dial(dial);
    const { volts } = series(mine, [SPARE, LARGE]);
    const reads = { "H5 G20": mine, "H5 H10": volts[0], "G10 G20": volts[1] }[probes?.join(" ")];
    this.meter.show(dial === "V" ? (reads ?? 0).toFixed(2) : "", "V");
    this.pens.classList.toggle("away", this.step < WHOLE);
    if (this.step < WHOLE) return;
    Object.entries(this.hands).forEach(([colour, hand], n) => {
      const { wait, down, bend } = HANDS[colour];
      const goal = probes ? this.at(probes[n]) : wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      const [x, y] = hand.now;
      const [from, tail] = [this.at(`socket ${colour}`), [x, y + hand.pen.tail[1]]];
      hand.pen.node.setAttribute("transform", `translate(${x} ${y})`);
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + down, tail[0], Math.min(tail[1] + bend, LOWEST), ...tail]).d);
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const { step } = this;
    const line = (STEPS[step]?.lines ?? []).find((_, n) => !ticks.has(n));
    const spots = line ? this.places(line) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", /^(cell|dial|socket)/.test(spots[n]));
    });
  }

  /** Where a line of the list is done: at most three places. */
  places({ add = [], take = [], cells: count, dial, probes }) {
    if (probes) return probes;
    if (dial) return ["socket red", "socket black", "dial"];
    const holes = (names) => names.flatMap((name) => (THINGS[name]?.legs ?? WIRES[name].ends).filter((one) => HOLES.includes(one)));
    if (take.length > 1) return ["cell 1"];
    if (add.includes("up")) return ["J12", "+15"]; // the end that is moved, from where to where
    return [...holes(add.length ? add : take), ...(count === undefined ? [] : ["cell 1"])];
  }
}

// ---- what one needs ----

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${296 + n * 10} ${574 + n * 14}C${340 + n * 8} ${552 + n * 14} ${400 + n * 6} ${598 + n * 10} ${456 + n * 8} ${568 + n * 14}` })));
  const lamps = [332, 416].map((x) => svg("g", { transform: `translate(${x} 440) scale(0.68)` }, svg("path", { class: "led-leg", d: "M0 0V50M44 0V32" }), svg("g", { transform: "rotate(-90)" }, led().node)));
  const lying = (ohms, x, y) => place(resistor(ohms, 116, 36).node, x, y);
  const lead = (volts, d) => svg("g", { class: "loose", "data-volts": volts }, svg("path", { d }));
  const places = { board: [542, 28], battery: [128, 52], meter: [130, 352], led: [388, 504], pair: [648, 504], wires: [388, 656], large: [648, 656] };
  return svg("g", { class: "kit" }, lead("plus", "M222 138C256 132 238 176 266 190"), lead("minus", "M222 282C256 276 238 320 266 334"), wires, lamps, lying(SPARE, 554, 396), lying(SPARE, 554, 446), lying(LARGE, 554, 598),
    Object.entries(places).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
