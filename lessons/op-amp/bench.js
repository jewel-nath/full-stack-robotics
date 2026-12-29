// The same with real parts on a table: an LM358 with its supply, a small voltage, two resistors that make it larger, and in the end a motor with its shunt.
// What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.

import { dip } from "../drawing/dip.js";
import { Flow, svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, cells, clip, gearMotor, meter, place, probe, resistor } from "../drawing/parts.js";
import { BATTERY, KIT } from "./amp.js";
import { LEGS, MOTORED, PARTS, STEPS, THINGS, WIRES, table, volts } from "./table.js";

const PLACES = { // x, y and size: while one gathers the parts, and later
  board: { 0: [474, 66, 0.66], more: [300, 40, 1.3] }, holder: { 0: [28, 66, 0.86], more: [40, 84, 1] }, meter: { 0: [40, 330, 0.86], more: [36, 348, 1] }, motor: { 0: [590, 476, 0.48], more: [400, 486, 0.86] },
};
const SPOTS = { "pin red": [262, 206], "tip red": [262, 316], "tail red": [262, 393], "pin black": [292, 462], "tip black": [292, 566], "tail black": [292, 643] }; // where the free pins and the probes lie, clear of the board
const BENDS = { // how each wire bends on its way from its first end to its second one
  plus: [[270, 116, 334, -8]], minus: [[284, 262, 262, 150]], join: [[794, 160, 794, 340]], feed: [[532, 90, 520, 110]], zero: [[592, 366, 584, 396]], idle: [[554, 160, 566, 160]],
  source: [[770, 130, 748, 220]], signal: [[640, 372, 590, 372]], follow: [[650, 236, 620, 216]], back: [[446, 390, 520, 390]], foot: [[318, 372, 330, 412]], near: [[330, 520, 700, 500]],
  low: [[366, 128, 276, 90], [262, 236, 292, 330]], reads: [[600, 480, 300, 500], [276, 320, 262, 260]], output: [[500, 440, 300, 480], [276, 320, 262, 260]],
  drain: [[752, 372, 746, 396]],
};
const LEADS = { // the two with clips, and the meter's own
  "clip red": { ends: ["pin red", "tip red"], bends: [[262, 246, 262, 280]], clips: true }, "clip black": { ends: ["pin black", "tip black"], bends: [[292, 500, 292, 528]], clips: true },
  "lead red": { ends: ["socket red", "tail red"], bends: [[184, 706, 240, 706, 254, 606], [264, 536, 262, 466]] }, "lead black": { ends: ["socket black", "tail black"], bends: [[130, 716, 292, 728]] },
};
const HUNG = { motorPlus: [[800, 160, 830, 420, 700, 470], [500, 480, 370, 520]], motorMinus: [[640, 420, 520, 470], [350, 520, 340, 590]] }; // how the motor's two wires go from the board to its ends
const PROBE = 0.6; // how large the probes are drawn
const LEG = 6; // units of bare wire at each end of a resistor on the board
const BEADS = 1100; // units a second that the beads run at 1 A
const PINS = [430, 634]; // where leg 1 of the large chip ends that says what its legs are

export class Bench {
  constructor(words) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), gears: gearMotor(), flow: new Flow(), angle: 0 });
    this.big = Object.fromEntries(["board", "holder", "meter"].map((name) => [name, svg("g", { class: `thing the-${name}` }, this[name].node)]));
    this.big.motor = svg("g", { class: "thing the-motor" }, this.gears.node);
    const [first, , , , fifth] = LEGS.map((one) => this.at(one));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, { kind, ohms, legs }]) => [name, kind === "chip" ? place(dip({ pitch: this.at(legs[1])[0] - first[0], apart: first[1] - fifth[1] }).node, ...first) : this.lay(ohms, legs, name === "small" ? 50 : 84)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, this.wire(ends, BENDS[name] ?? HUNG[name])]));
    this.leads = Object.fromEntries(Object.entries(LEADS).map(([name, { ends, bends, clips }]) => {
      const one = this.wire(ends, bends);
      one.node.classList.add("in", name.split(" ")[1]);
      if (clips) one.node.append(clip(SPOTS[ends[0]], 0), clip(SPOTS[ends[1]], 180));
      return [name, one];
    }));
    this.pins = ["red", "black"].map((colour) => svg("path", { class: "free-pin", d: `M${SPOTS[`pin ${colour}`].join(" ")}v13` }));
    this.pens = ["red", "black"].map((colour) => svg("g", { transform: `translate(${SPOTS[`tip ${colour}`].join(" ")}) scale(${PROBE})` }, probe(colour).node));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.measuring = svg("g", {}, this.leads["lead red"].node, this.leads["lead black"].node, this.leads["clip red"].node, this.leads["clip black"].node, this.pens, this.pins);
    this.legend = place(dip({ pitch: 84, apart: 118, name: "LM358", names: words.legs }).node, ...PINS);
    const { chip, ...lying } = this.parts;
    const { motor, ...rest } = this.big;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(rest), motor, chip, Object.values(lying), Object.values(this.wires).map((one) => one.node), this.legend, this.measuring, this.flow.node, this.spots, kit(words.kit));
  }

  /** The place of a hole, or of a part's end, on the table while one builds. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing].more;
      return [left + size * x, top + size * y];
    };
    if (name in SPOTS) return SPOTS[name];
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name.startsWith("motor")) return on("motor", this.gears.ends[name.endsWith("+") ? 0 : 1]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  wire(ends, bends) {
    const [a, b] = ends.map((one) => this.at(one));
    const middles = bends.slice(0, -1).map((one, n) => (one.length === 6 ? one : [...one, (one[2] + bends[n + 1][0]) / 2, (one[3] + bends[n + 1][1]) / 2]));
    const way = cable(a, ...middles, [...bends.at(-1), ...b]);
    return { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) };
  }

  /** A resistor between its two holes, `most` units long at the most. */
  lay(ohms, legs, most) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one));
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEG);
    return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  open(step) {
    this.step = step;
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
    this.big.motor.classList.toggle("away", step !== PARTS && step < MOTORED);
    this.legend.classList.toggle("away", step === PARTS || step >= MOTORED);
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    const gathering = this.step === PARTS;
    const now = gathering ? { lies: new Set(), cells: 4, dial: "OFF" } : table(this.step, ticks);
    const state = volts(now);
    const has = (name) => now.lies.has(name);
    this.holder.fill(now.cells > 0);
    this.big.holder.classList.toggle("one-out", now.cells === 3);
    for (const [name, one] of Object.entries(this.wires)) {
      one.node.classList.toggle("in", has(name));
      one.node.style.setProperty("--own", colour(name, state));
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !has(name));
    this.board.use([...now.lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
    this.measuring.classList.toggle("away", gathering);
    const bites = { red: has("reads") || has("output"), black: has("low") };
    ["red", "black"].forEach((one, n) => {
      this.pins[n].classList.toggle("away", !bites[one]);
      this.leads[`clip ${one}`].node.classList.toggle("away", !bites[one]);
    });
    this.meter.dial(now.dial);
    const reads = bites.red && bites.black ? (has("output") ? state.out : state.plus) : 0;
    this.meter.show(now.dial === "V" ? (reads ?? 0).toFixed(2) : "", "V");
    this.gears.turn((this.angle += state.amps * 40 * seconds));
    this.flow.along(state.amps ? this.way() : null);
    this.flow.move(state.amps * BEADS * seconds);
    this.point(ticks);
  }

  /** The motor's current: from the battery's + through the motor and the shunt, and back. */
  way() {
    const { plus, minus, motorPlus, motorMinus, drain, join } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    return `M${plus.start.join(" ")}${plus.forth}${to("+20")}${motorPlus.forth}${to("motor −")}${motorMinus.back}${to("D18", "D23", "A23")}${drain.forth}${to("N24")}${join.back}${to("-2")}${minus.back}`;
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

const HIGH = ["plus", "feed", "source", "motorPlus"]; // the wires that are joined to the battery's +
const SMALL = ["signal", "follow", "reads", "motorMinus"]; // and to the small voltage

/** The colour of a wire: how high it is, or grey as long as nothing decides that. */
function colour(name, { live, plus, out }) {
  if (name === "plus" || name === "minus") return tint(name === "plus" ? 1 : 0);
  const high = !live || name === "idle" ? null : HIGH.includes(name) ? BATTERY : SMALL.includes(name) || name === "back" ? plus : name === "output" ? out : 0;
  return high === null ? "var(--loose)" : tint(high / BATTERY);
}

/** Where a line of the list is done. */
function places({ add = [], take = [], cells: count, dial }) {
  if (dial) return ["socket red", "socket black", "dial"];
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes])].slice(0, 8);
}

/** What one needs, by name and with what it is for. The holder, the board, the meter and the motor stand there already. */
function kit(words) {
  const wires = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${258 + n * 8} ${456 + n * 11}C${294 + n * 7} ${436 + n * 11} ${326 + n * 5} ${476 + n * 8} ${372 + n * 6} ${450 + n * 11}` })));
  const lying = (ohms, y) => place(resistor(ohms, 74, 26).node, 270, y);
  const lead = (own, y) => svg("g", { class: `cable in ${own}` }, svg("path", { d: `M302 ${y}C324 ${y - 18} 340 ${y + 20} 364 ${y + 2}`, pathLength: 1 }), clip([258, y], -90), clip([408, y + 2], 90));
  const at = { board: [632, 28], battery: [110, 28], meter: [121, 642], small: [333, 154], tens: [333, 312], one: [333, 400], wires: [333, 530], clips: [333, 634], motor: [690, 628], chip: [690, 420] };
  return svg("g", { class: "kit" }, svg("circle", { class: "kit-new", cx: 690, cy: 336, r: 56 }), svg("circle", { class: "kit-new", cx: 333, cy: 364, r: 24 }), [KIT.lower, KIT.small, KIT.rg].map((ohms, n) => lying(ohms, 56 + n * 32)), [0, 1, 2].map((n) => lying(KIT.rf, 214 + n * 32)), lying(KIT.shunt, 364), wires, lead("red", 572), lead("black", 596), place(dip({ pitch: 22, apart: 66 }).node, 657, 369),
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
