// The same with real parts on a table: an LED that goes on shining when its battery is gone, and a meter that shows how the capacitor fills. What is
// ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { electrolytic } from "../drawing/capacitor.js";
import { Flow, svg, text, tint } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { HOLES, breadboard, cable, cells, clip, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { BENCH, FULL, LAMP, WIRES as BARE, looks, step } from "./fill.js";
import { GLOW, PARTS, PUT, STEPS, THINGS, WIRES, table, ways } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [404, 66, 0.79], more: [300, 180, 1.3] }, one: { 0: [40, 66, 0.86], more: [28, 90, 0.86] }, meter: { 0: [40, 350, 0.86], more: [36, 344, 0.94] },
};
const SPOTS = { "pin red": [262, 330], "tip red": [262, 426], "tail red": [262, 503], "pin black": [292, 500], "tip black": [292, 592], "tail black": [292, 668] };
const BENDS = { plus: [[250, 122, 318, 160]], minus: [[250, 246, 262, 252]], feed: [[340, 150, 346, 330]], feedSlow: [[520, 150, 540, 240]], red: [[372, 420, 268, 250]], black: [[350, 300, 292, 420]] };
const CLIPS = {
  "clip red": { ends: ["pin red", "tip red"], bends: [[262, 366, 262, 394]], clips: true }, "clip black": { ends: ["pin black", "tip black"], bends: [[292, 536, 292, 556]], clips: true },
  "lead red": { ends: ["socket red", "tail red"], bends: [[176, 700, 236, 704, 250, 640], [262, 600, 262, 560]] }, "lead black": { ends: ["socket black", "tail black"], bends: [[126, 706, 292, 716]] },
};
const PROBE = 0.6; // how large the probes are drawn
const LEGS = 6; // units of bare wire at each end of a resistor on the board
const KINDS = { full: FULL, bare: BARE, slow: BENCH.ohms, drain: BENCH.drain, lamp: LAMP.volts };
const AGAIN = 4; // s: so long after the light has gone out the picture shows it once more

export class Bench {
  now = { volts: 0, gone: 0 };

  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), one: cells(), meter: meter("VΩmA"), flow: new Flow(), clock: clock({ x: 744, y: 92 }) });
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
    const [[lx, low], [, high]] = THINGS.led.legs.map((one) => this.at(one));
    this.lamp = led();
    this.parts = {
      can: place(electrolytic({ wide: 66, high: 104, leg: 92, apart: mx - cx, shorter: cy - my }).node, cx, cy),
      front: between("front", LAMP.ohms), drain: between("drain", BENCH.drain), slow: between("slow", BENCH.ohms),
      led: svg("g", { transform: `translate(${lx} ${low}) scale(1 ${-(low - high) / 44})` }, this.lamp.node),
    };
    this.pins = ["red", "black"].map((colour) => svg("path", { class: "free-pin", d: `M${SPOTS[`pin ${colour}`].join(" ")}v13` }));
    this.pens = ["red", "black"].map((colour) => svg("g", { transform: `translate(${SPOTS[`tip ${colour}`].join(" ")}) scale(${PROBE})` }, probe(colour).node));
    this.spots = [0, 1, 2, 3].map(() => svg("circle", { class: "next-spot" }));
    this.measuring = svg("g", {}, ["lead red", "lead black", "clip red", "clip black"].map((name) => this.leads[name].node), this.pens, this.pins);
    const { front, drain, slow, led: lamp, can } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, svg("circle", { class: "kit-new", cx: 306, cy: 140, r: 96 }), Object.values(this.big), front, drain, slow, lamp, can, Object.values(this.wires).map((one) => one.node), this.measuring, this.flow.node, this.clock.node, this.spots, kit(words.kit));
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
    Object.assign(this.now, { volts: 0, gone: 0, count: -1 });
    this.node.classList.toggle("gathering", index === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][index === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    this.measuring.classList.toggle("away", index === PARTS);
    this.fresh = true;
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const { now } = this;
    const set = this.step === PARTS ? { lies: new Set(), cells: 4, dial: "OFF" } : table(this.step, ticks);
    const has = (name) => set.lies.has(name);
    const all = this.step === PARTS ? [] : ways(set, KINDS);
    if (this.fresh) { // it has stood there for a while when the screen opens
      this.fresh = false;
      now.volts = this.step === PUT || (this.step === GLOW && !ticks.size) ? 0 : step(has("slow") ? 0 : LAMP.volts, all.length ? 60 : 0, BENCH.farads, all);
    }
    const feeds = (has("feed") || (has("feedSlow") && has("slow"))) && set.cells === 4;
    now.fills = has("feedSlow") && has("slow") ? (now.fills ?? 0) + seconds : 0;
    if (now.fills > 60) Object.assign(now, { fills: 0, volts: 0 });
    now.volts = has("can") ? step(now.volts, Math.min(0.2, seconds), BENCH.farads, all.filter(([to]) => to !== LAMP.volts || now.volts > LAMP.volts)) : 0;
    const glows = has("front") && has("led") && now.volts > LAMP.volts ? (now.volts - LAMP.volts) / LAMP.ohms : 0;
    const looksNow = looks(glows, (FULL - LAMP.volts) / LAMP.ohms);
    now.gone = this.step === GLOW && ticks.size === STEPS[GLOW].lines.length && looksNow < 0.02 ? now.gone + seconds : 0;
    if (now.gone > AGAIN) Object.assign(now, { gone: 0, volts: FULL });
    this.lamp.shine(looksNow * 0.85);

    this.one.fill(set.cells > 0);
    const part = now.volts / FULL;
    const live = set.cells === 4 ? 1 : null;
    const colour = { plus: live, minus: 0, feed: live, feedSlow: live, red: part, black: 0 };
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", has(name));
      one.node.style.setProperty("--own", colour[name] === null ? "var(--loose)" : tint(colour[name]));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.board.use([...set.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    ["red", "black"].forEach((name, n) => {
      this.pins[n].classList.toggle("away", !has(name));
      this.leads[`clip ${name}`].node.classList.toggle("away", !has(name));
    });
    this.meter.dial(set.dial);
    this.meter.show(set.dial === "V" ? (has("red") && has("black") ? now.volts : 0).toFixed(2) : "", "V");
    this.clock.node.style.display = has("feedSlow") && ticks.size === STEPS[this.step].lines.length ? "" : "none"; // a new filling, not that of the step before
    this.clock.show(Math.min(60, now.fills));
    this.flow.along(glows > 0.0002 && feeds ? this.lightsWay() : null);
    this.flow.move(glows * 5200 * seconds);
    this.point(ticks);
  }

  line(...places) {
    return places.map((one) => `L${this.at(one).join(" ")}`).join("");
  }
  /** From the battery's + through the resistor and the LED, and back. */
  lightsWay() {
    const { plus, feed, minus } = this.wires;
    return `M${plus.start.join(" ")}${plus.forth}${this.line(WIRES.feed[0])}${feed.forth}${this.line(...THINGS.front.legs, ...THINGS.led.legs, WIRES.minus[1])}${minus.back}`;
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
function places({ add = [], take = [], cells: count, dial }) {
  if (dial) return ["socket red", "socket black", "dial"];
  if (count) return ["cell"];
  return (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)).slice(0, 4);
}

/** What one needs, by name and with what it is for. The holder, the board and the meter stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${236 + n * 8} ${520 + n * 11}C${272 + n * 7} ${502 + n * 11} ${304 + n * 5} ${538 + n * 8} ${350 + n * 6} ${516 + n * 11}` })));
  const lead = (colour, y) => svg("g", { class: `cable in ${colour}` }, svg("path", { d: `M664 ${y}C680 ${y - 14} 696 ${y + 16} 714 ${y + 2}`, pathLength: 1 }), clip([620, y], -90), clip([758, y + 2], 90));
  const lamp = svg("g", { transform: "translate(494 520) scale(0.62)" }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const at = { battery: [122, 288], can: [306, 256], board: [594, 28], meter: [121, 660], parts: [330, 418], wires: [306, 594], lamp: [508, 594], clips: [692, 594] };
  return svg("g", { class: "kit" }, wires, svg("g", { transform: "translate(290 212)" }, electrolytic({ wide: 66, high: 100, leg: 42, apart: 30, shorter: 14 }).node), place(resistor(LAMP.ohms, 92, 26).node, 260, 322), place(resistor(BENCH.ohms, 92, 26).node, 260, 364), lamp, lead("red", 520), lead("black", 548),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 30, words[name][1], { class: "what-for" })]));
}
