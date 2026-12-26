// The circuit with both kinds of joining, drawn by height: one resistor above the middle wire, two below it side by side. On top of the shared picture of
// that wire this lesson draws the two ways down and the way round, one resistor in the place of two, the calculation line by line, and three resistors
// whose rings nobody can read.

import { say, svg, text } from "../drawing/draw.js";
import { Way } from "../drawing/fork.js";
import { Middle, SIDE, STACK } from "../drawing/middle.js";
import { says } from "../drawing/walk.js";
import { BENT, FULL, MIXED, WORN, mixed, short, together } from "./circuit.js";

const SCENES = {
  ways: { walks: true, spans: true },
  pull: { rings: true, height: true },
  swap: { rings: true, spans: true, swaps: true },
  paper: { lines: true },
  worn: { worn: true, spans: true },
};
const HIDES = { upper: WORN, lower: 1.5 * (FULL - WORN), load: 3 * (FULL - WORN) }; // the ohms of the worn ones, up to a factor: so 2.2 V fall in the upper one
const [FOOT, BOTTOM] = [604, 648]; // y of 0 V and of the wire back
const APART = 13; // units between a resistor and the middle wire
const PACE = 150; // units a second that the yellow ring walks
const RESTS = 1.2; // s, at the end of its way

export class Pair {
  line = null; // of the calculation, the one that was pressed last
  way = null; // that the ring walks: down through "lower" or through "load", or "round"
  walked = new Set();
  swapped = false; // whether one resistor stands in the place of the lower two
  told = false;
  gone = 0;
  rests = 0;

  constructor(words) {
    this.words = words;
    this.plain = new Middle({ name: words.middle, bend: BENT, apart: APART });
    this.worn = new Middle({ name: words.middle, bend: 2, apart: APART, named: () => "? Ω" });
    this.worn.set(HIDES);
    this.ways = [says(), says()]; // down through the one, up through the other
    this.ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 19 }), svg("circle", { r: 19 }));
    this.frames = [0, 1].map(() => svg("g", {}, ["pair-edge", "pair-frame"].map((name) => svg("rect", { class: name, rx: 20 }))));
    this.sums = [146, 194].map((y) => svg("g", {}, text(748, y, "", { class: "pair-sum", "text-anchor": "end" })));
    this.glow = svg("path", { class: "node-glow" });
    this.node = svg("svg", { class: "pair", viewBox: "0 0 800 700", role: "group" }, this.frames, this.glow, this.plain.node, this.worn.node, this.ways.map((one) => one.node), this.sums, this.ring);
  }

  get middle() {
    return this.scene.worn ? this.worn : this.plain;
  }

  open(name, told) {
    this.scene = SCENES[name];
    const { rings = false, spans = false, height = false, lines, worn, swaps } = this.scene;
    Object.assign(this, { line: null, told, way: null, walked: new Set(), swapped: false });
    this.plain.set(MIXED);
    this.plain.hold(null);
    for (const { node } of [...this.plain.rings, ...Object.values(this.plain.parts).map((one) => one.span)]) node.classList.remove("away", "found"); // what the calculation left
    for (const part of ["lower", "load"]) this.plain.parts[part].span.node.classList.toggle("framed", Boolean(swaps)); // there the frame says from where to where
    this.middle.show({ rings: rings || Boolean(lines), spans: spans || Boolean(lines), height });
    this.middle.jump();
    this.plain.node.classList.toggle("away", Boolean(worn));
    this.worn.node.classList.toggle("away", !worn);
  }

  /** Sends the yellow ring on a way. */
  go(way) {
    Object.assign(this, { way, gone: 0, rests: 0 });
    this.walked.add(way);
  }

  /** Puts one resistor in the place of the lower two, or the two back again. */
  swap() {
    this.swapped = !this.swapped;
    this.plain.set(this.swapped ? { lower: Math.round(together(MIXED.lower, MIXED.load)), load: null } : MIXED);
  }

  update(seconds) {
    const { scene, middle, way, walked } = this;
    middle.update(seconds);
    const { height } = middle;
    const [y, half] = [middle.y(height), (middle.y(height) + FOOT) / 2];
    const { walks, lines, worn, swaps, height: pulled } = scene;
    if (pulled) { // whole mA, as the text beside it says them
      const { comes, goes } = middle.now;
      [comes, ...goes].forEach((one, n) => say(middle.rings[n].node.lastChild, `${Math.round(one * 1000)} mA`));
    }
    const round = way === "round";
    const seen = { lower: round || walked.has("lower"), load: round || walked.has("load") };
    this.ways[0].show(walks && seen.lower ? [STACK - 172, half] : null, -height);
    this.ways[1].show(walks && seen.load ? [SIDE + 76, half] : null, round ? height : -height); // round it, one goes up there
    for (const [part, one] of Object.entries(this.plain.parts)) one.span.node.classList.toggle("away", Boolean(walks) && !seen[part]);
    if (walks) for (const part of ["lower", "load"]) this.volts(part, "");
    if (worn) for (const part of ["lower", "load"]) this.volts(part, this.told ? `${short(height)} V` : "? V");
    this.walk(walks, y, seconds);
    this.reckon(lines ? this.line ?? -1 : null, y);
    if (swaps) this.around(0, y, true); // these two are meant
  }

  /** Writes beside a resistor how many volts fall in it. */
  volts(part, words) {
    say(this.middle.parts[part].span.node.lastChild, words);
  }

  /** The yellow ring: from the middle wire down through the one or the other, or down through the one and up through the other. */
  walk(on, y, seconds) {
    this.ring.classList.toggle("away", !on);
    if (!on) return undefined;
    const { inside } = this.middle;
    const [top, end] = [[STACK, y], [STACK, BOTTOM]];
    const stand = (spot) => this.ring.setAttribute("transform", `translate(${spot.map((one) => one.toFixed(1)).join(" ")})`);
    if (!this.way) return stand(top); // until somebody says which way
    const [lower, load] = [[...inside.lower, end], [...inside.load, [SIDE, BOTTOM], end]];
    const way = new Way({ lower, load, round: [...lower, ...load.toReversed()] }[this.way]);
    if (this.gone < way.long) this.gone = Math.min(way.long, this.gone + seconds * PACE);
    else if ((this.rests += seconds) > RESTS) Object.assign(this, { gone: 0, rests: 0 });
    return stand(way.at(this.gone));
  }

  /** A frame round the lower two (0), or round all three (1). It passes behind their ends and keeps away from the wires, or it would look like one more. */
  around(k, y, on) {
    const [left, right] = [STACK - 58, k ? 772 : SIDE + 58]; // the larger one has the two sums inside
    const [top, foot] = [k ? this.plain.y(FULL) - 24 : y + 24, FOOT - 14];
    const place = Object.entries({ x: left, y: top, width: right - left, height: foot - top });
    for (const one of this.frames[k].children) for (const [name, value] of place) one.setAttribute(name, value);
    this.frames[k].classList.toggle("away", !on);
  }

  /** The calculation as far as line `n`: what it has found stands in the picture, and what it finds itself is lit. Null: no calculation here. */
  reckon(n, y) {
    const { plain, sums, glow } = this;
    const { amps, first, pair, each } = mixed(FULL, MIXED);
    const milli = (value) => `${short(value * 1000)} mA`;
    const ohms = [together(MIXED.lower, MIXED.load), mixed(FULL, MIXED).ohms];
    [0, 1].forEach((k) => {
      this.around(k, y, n === k);
      sums[k].classList.toggle("away", n === null || n < k);
      sums[k].classList.toggle("found", n === k);
      say(sums[k].firstChild, `${this.words.together[k]} ${Math.round(ohms[k])} Ω`);
    });
    glow.setAttribute("d", `M${STACK - 210} ${y}H${SIDE}`);
    glow.classList.toggle("on", n === 7);
    if (n === null) return;
    const [upper, lower, load] = plain.rings.map((one) => one.node);
    [[upper, 2, amps], [lower, 5, each[0]], [load, 6, each[1]]].forEach(([node, line, value]) => {
      node.classList.toggle("away", n < line);
      node.classList.toggle("found", n === line || n === 7);
      say(node.lastChild, milli(value));
    });
    [["upper", 3, first], ["lower", 4, pair], ["load", 4, pair]].forEach(([part, line, value]) => {
      const { node } = plain.parts[part].span;
      node.classList.toggle("away", n < line);
      node.classList.toggle("found", n === line);
      say(node.lastChild, `${short(value)} V`);
    });
  }
}
