// The filter with real parts on a table: a hand moves a wire between the + and the − rail, and a meter shows what comes out. What is ticked off in the
// text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { step } from "../capacitor/fill.js";
import { electrolytic } from "../drawing/capacitor.js";
import { svg, text, tint } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { HOLES, breadboard, cable, cells, clip, meter, place, probe, resistor } from "../drawing/parts.js";
import { BENCH } from "./filter.js";
import { MOVE, PARTS, QUICK, SAY, SLOW, STEPS, THINGS, WIRES, table } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [404, 66, 0.79], more: [300, 180, 1.3] }, one: { 0: [40, 66, 0.86], more: [28, 90, 0.86] }, meter: { 0: [40, 350, 0.86], more: [36, 344, 0.94] },
};
const SPOTS = { "pin red": [262, 330], "tip red": [262, 426], "tail red": [262, 503], "pin black": [292, 500], "tip black": [292, 592], "tail black": [292, 668] };
const BENDS = { plus: [[250, 122, 318, 160]], minus: [[250, 246, 262, 252]], low: [[520, 150, 540, 240]], high: [[520, 150, 540, 240]], red: [[372, 420, 268, 250]], black: [[350, 300, 292, 420]] };
const CLIPS = {
  "clip red": { ends: ["pin red", "tip red"], bends: [[262, 366, 262, 394]], clips: true }, "clip black": { ends: ["pin black", "tip black"], bends: [[292, 536, 292, 556]], clips: true },
  "lead red": { ends: ["socket red", "tail red"], bends: [[176, 700, 236, 704, 250, 640], [262, 600, 262, 560]] }, "lead black": { ends: ["socket black", "tail black"], bends: [[126, 706, 292, 716]] },
};
const PROBE = 0.6; // how large the probes are drawn
const LEGS = 6; // units of bare wire at each end of a resistor on the board
const RENEWS = 0.4; // s until a meter shows a new number, assumed
const QUICKER = 10; // so many times as fast runs the picture of the slow hand
const HALF = BENCH.full / 2;

export class Bench {
  now = { volts: 0 };

  constructor(words, state) {
    Object.assign(this, { state, board: breadboard({ named: true, press: () => {} }), one: cells(), meter: meter("VΩmA"), clock: clock({ x: 744, y: 92 }) });
    this.big = Object.fromEntries(["board", "one", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, this.wire(ends, BENDS[name])]));
    this.leads = Object.fromEntries(Object.entries(CLIPS).map(([name, { ends, bends, clips }]) => {
      const one = this.wire(ends, bends);
      one.node.classList.add("in", name.split(" ")[1]);
      if (clips) one.node.append(clip(SPOTS[ends[0]], 0), clip(SPOTS[ends[1]], 180));
      return [name, one];
    }));
    const between = (name, ohms) => { // a resistor between its two holes
      const [[x1, y1], [x2, y2]] = THINGS[name].legs.map((one) => this.at(one));
      const far = Math.hypot(x2 - x1, y2 - y1);
      const long = Math.min(72, far - 2 * LEGS);
      return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
    };
    const [[cx, cy], [mx, my]] = THINGS.can.legs.map((one) => this.at(one));
    this.parts = { can: place(electrolytic({ wide: 66, high: 104, leg: 92, apart: mx - cx, shorter: cy - my }).node, cx, cy), slow: between("slow", BENCH.slow), quick: between("quick", BENCH.quick) };
    this.pins = ["red", "black"].map((colour) => svg("path", { class: "free-pin", d: `M${SPOTS[`pin ${colour}`].join(" ")}v13` }));
    this.pens = ["red", "black"].map((colour) => svg("g", { transform: `translate(${SPOTS[`tip ${colour}`].join(" ")}) scale(${PROBE})` }, probe(colour).node));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.hand = svg("circle", { class: "hand-spot", r: 19 });
    this.measuring = svg("g", {}, ["lead red", "lead black", "clip red", "clip black"].map((name) => this.leads[name].node), this.pens, this.pins);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(this.parts).reverse(), Object.values(this.wires).map((one) => one.node), this.measuring, this.hand, this.clock.node, this.spots, kit(words.kit));
  }

  /** The place of a hole or of a free end on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name in SPOTS) return SPOTS[name];
    if (name.startsWith("one ")) return on("one", this.one[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("one", this.one.middles[1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  wire(ends, bends) {
    const [a, b] = ends.map((one) => this.at(one));
    const way = cable(a, ...bends.slice(0, -1), [...bends.at(-1), ...b]);
    return { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
  }

  open(index) {
    this.step = index;
    this.now = { volts: index === SAY ? HALF : 0, time: 0, reads: null, wait: 0 };
    this.node.classList.toggle("gathering", index === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    this.measuring.classList.toggle("away", index === PARTS);
    for (const spot of this.spots) spot.classList.add("away");
  }

  /** What lies there, with the wire where the hand has it just now, and how fast the time goes. */
  lies(ticks) {
    const { step: index, now, state } = this;
    const set = table(index, ticks);
    const { hold } = STEPS[index];
    const swings = index === QUICK ? set.swings : Boolean(hold) && state.tried;
    if (index === MOVE && state.tried) {
      set.lies.delete("slow");
      set.lies.add("quick");
    }
    if (!swings) return { ...set, swings, high: set.lies.has("high"), speed: 1 };
    const high = Math.floor(now.time / hold) % 2 === (index === QUICK ? 1 : 0); // the quick hand comes from the + rail
    for (const one of ["low", "high"]) set.lies.delete(one);
    set.lies.add(high ? "high" : "low");
    return { ...set, swings, high, speed: index === SLOW ? QUICKER : 1, held: now.time % hold };
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    if (this.step === PARTS) return this.show({ lies: new Set(), cells: 4, dial: "OFF" });
    const { now } = this;
    const before = this.lies(ticks);
    if (before.swings && !now.swings) Object.assign(now, { time: 0, volts: this.step === QUICK ? HALF : 0 });
    now.swings = before.swings;
    const passed = Math.min(0.2, seconds) * before.speed;
    if (before.swings) now.time += passed;
    const set = this.lies(ticks);
    const { lies } = set;
    const ohms = lies.has("quick") ? BENCH.quick : BENCH.slow;
    const joined = lies.has("low") || lies.has("high");
    if (this.step === QUICK && set.high && !set.swings) now.volts = Math.min(HALF, step(now.volts, passed, BENCH.farads, [[BENCH.full, ohms]])); // it waits at 3 V for the next line
    else if (this.step !== SAY && joined && lies.has("can")) now.volts = step(now.volts, passed, BENCH.farads, [[set.high ? BENCH.full : 0, ohms]]);
    now.wait -= seconds;
    if (now.reads === null || now.wait <= 0) Object.assign(now, { reads: now.volts, wait: RENEWS });
    this.show(set);
    this.point(ticks);
  }

  show({ lies, cells: count, dial, swings = false, high = false, held = 0 }) {
    const { now } = this;
    const has = (name) => lies.has(name);
    this.one.fill(count > 0);
    const live = count === 4 ? 1 : null;
    const part = now.volts / BENCH.full;
    const colour = { plus: live, minus: 0, low: 0, high: live, red: part, black: 0 };
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", has(name));
      one.node.style.setProperty("--own", colour[name] === null ? "var(--loose)" : tint(colour[name]));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    ["red", "black"].forEach((name, n) => {
      this.pins[n].classList.toggle("away", !has(name));
      this.leads[`clip ${name}`].node.classList.toggle("away", !has(name));
    });
    this.meter.dial(dial);
    this.meter.show(dial === "V" ? (has("red") && has("black") ? now.reads : 0).toFixed(2) : "", "V");
    this.clock.node.style.display = swings ? "" : "none";
    this.clock.show(held);
    this.hand.classList.toggle("away", !swings);
    const [x, y] = this.at(WIRES[high ? "high" : "low"][0]);
    this.hand.setAttribute("cx", x);
    this.hand.setAttribute("cy", y);
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = STEPS[this.step].lines.find((line, n) => !ticks.has(n) && !line.swings);
    const spots = next && !this.now.swings ? places(next) : [];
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
function places({ add = [], take = [], cells: count, dial }) {
  if (dial) return ["socket red", "socket black", "dial"];
  if (count) return ["cell"];
  return (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)).slice(0, 4);
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${236 + n * 8} ${520 + n * 11}C${272 + n * 7} ${502 + n * 11} ${304 + n * 5} ${538 + n * 8} ${350 + n * 6} ${516 + n * 11}` })));
  const lead = (colour, y) => svg("g", { class: `cable in ${colour}` }, svg("path", { d: `M664 ${y}C680 ${y - 14} 696 ${y + 16} 714 ${y + 2}`, pathLength: 1 }), clip([620, y], -90), clip([758, y + 2], 90));
  const at = { battery: [122, 288], can: [306, 256], board: [594, 28], meter: [121, 660], parts: [330, 418], wires: [306, 594], clock: [508, 594], clips: [692, 594] };
  return svg("g", { class: "kit" }, wires, svg("g", { transform: "translate(290 212)" }, electrolytic({ wide: 66, high: 100, leg: 42, apart: 30, shorter: 14 }).node), place(resistor(BENCH.slow, 92, 26).node, 260, 322), place(resistor(BENCH.quick, 92, 26).node, 260, 364), svg("g", { transform: "translate(508 528)" }, clock({ x: 0, y: 0 }).node.firstChild), lead("red", 520), lead("black", 548),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
