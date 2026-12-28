// Heights that are counted from a place: one battery with two probes on it (Learn 2), the same battery with its 0 V wherever one likes (Learn 3), and two
// places above ground (Practice 1).

import { follow, put, svg, text, tint } from "../drawing/draw.js";
import { ladder } from "../drawing/ladder.js";
import { Stream } from "../drawing/middle.js";
import { held, led, meter, place, resistor } from "../drawing/parts.js";
import { LEFT, plain, shows } from "./ground.js";

const [X, FOOT, STEP] = [200, 626, 132]; // the battery: its middle, its foot, and how tall a cell is
const FULL = LEFT.cells * LEFT.each;
const y = (volts) => FOOT - (volts / LEFT.each) * STEP;
const TIP = 270; // x that the probes touch
const PEN = 0.92; // how large they are drawn
const METER = [560, 316];
const [LAMP, LEDS] = [560, 0.86]; // x of the light, and how large its LED is
const PLACES = { A: 9, B: 5 }; // V above ground
const spot = (volts) => FOOT - volts * 56; // y of a place in Practice

export class Heights {
  black = 0; // V above the lowest place: where the black probe is, and the red one stays at the top
  swapped = false;
  zero = 0; // V above the lowest place: where the 0 is counted from

  constructor({ names }) {
    this.stubs = Array.from({ length: LEFT.cells + 1 }, (_, n) => svg("path", { class: "wire", d: `M${X} ${y(n * LEFT.each)}H${TIP - 6}`, style: `stroke:${tint(n / LEFT.cells)}` }));
    this.battery = ladder({ x: X, foot: FOOT, step: STEP, count: LEFT.cells });
    this.battery.show(LEFT.cells, true);
    this.levels = svg("path", { class: "plumb" });
    this.span = svg("path", { class: "height-span" });
    this.apart = text(0, 0, "", { class: "height-words" });
    this.leads = { red: svg("path", { class: "probe-lead red" }), black: svg("path", { class: "probe-lead black" }) };
    this.pens = { red: held("red", [0, 0], -90, PEN), black: held("black", [0, 0], -90, PEN) };
    this.at = { red: y(FULL), black: y(0) };
    this.meter = meter("VΩmA");
    this.meter.dial("V");
    this.probes = svg("g", {}, this.levels, this.span, this.apart, Object.values(this.leads), place(this.meter.node, ...METER), Object.values(this.pens).map((one) => svg("g", {}, one.node)));
    this.rungs = this.stubs.map(() => text(0, 0, "", { class: "height-rung" }));
    this.line = svg("path", { class: "zero-line" });
    this.word = text(0, 0, names.zero, { class: "zero-word" });
    this.light = light();
    this.zeroes = svg("g", {}, this.light.node, this.line, this.word, this.rungs);
    this.points = points();
    this.node = svg("svg", { class: "heights", viewBox: "0 0 800 700", role: "group" }, this.zeroes, svg("g", { class: "whole-battery" }, this.stubs, this.battery.node), this.points, this.probes);
  }

  open(key, told) {
    Object.assign(this, { key, told, black: 0, swapped: false, zero: 0, fresh: true });
  }

  update(seconds) {
    const { key } = this;
    const [asks, counts] = [key === "practice-0", key === "learn-2"];
    this.zeroes.classList.toggle("away", !counts);
    this.probes.classList.toggle("away", counts);
    this.points.classList.toggle("away", !asks);
    this.node.querySelector(".whole-battery").classList.toggle("away", asks);
    if (counts) this.count(seconds);
    else this.measure(seconds, asks);
    this.fresh = false;
  }

  /** The two probes, how far they are apart, and what the meter makes of it. */
  measure(seconds, asks) {
    const goal = asks ? { red: PLACES.B, black: PLACES.A } : this.swapped ? { red: this.black, black: FULL } : { red: FULL, black: this.black };
    const height = asks ? spot : y;
    for (const [n, colour] of ["red", "black"].entries()) {
      const other = colour === "red" ? "black" : "red";
      const aside = Math.abs(goal.red - goal.black) < 0.1 ? (n ? 13 : -13) : 0; // both at one place: one above the other
      this.at[colour] = follow(this.at[colour], height(goal[colour]) + aside, this.fresh ? 1 : seconds * 6);
      const at = this.at[colour];
      this.pens[colour].node.parentNode.setAttribute("transform", `translate(${TIP} ${at})`);
      const [tail, socket] = [TIP + 128 * PEN, METER[0] + (n ? 94 : 148)];
      const low = this.at[other] < at ? 0 : 26; // the two leads do not lie on each other
      this.leads[colour].setAttribute("d", `M${tail} ${at}C${470 + low} ${at} ${420 + low} 600 ${500 + low / 2} ${668 - n * 18}S${socket} ${716 - n * 22} ${socket} ${METER[1] + 300}`);
    }
    const [high, low] = [Math.min(this.at.red, this.at.black), Math.max(this.at.red, this.at.black)];
    this.levels.setAttribute("d", asks ? "" : `M108 ${high}H${X - 34}M108 ${low}H${X - 34}`);
    const seen = !asks && low - high > 40;
    this.span.setAttribute("d", seen ? `M99 ${high}h18M99 ${low}h18M108 ${high}V${low}` : "");
    put(this.apart, 94, (high + low) / 2 + 12, seen ? `${plain(Math.abs(goal.red - goal.black))} V` : "", "end");
    this.meter.show(asks && !this.told() ? "?" : plain(shows(goal.red, goal.black)), "V");
  }

  /** The same battery, counted from another place. */
  count(seconds) {
    this.level = follow(this.level ?? 0, this.zero, this.fresh ? 1 : seconds * 6);
    this.rungs.forEach((one, n) => {
      const volts = n * LEFT.each;
      put(one, X - 48, y(volts) + (n === LEFT.cells ? 18 : n ? 10 : 4), `${plain(volts - this.zero)} V`, "end");
      one.style.fill = tint(n / LEFT.cells, true);
      one.classList.toggle("is-zero", volts === this.zero);
    });
    this.line.setAttribute("d", `M20 ${y(this.level) + 22}H${LAMP - 80}`);
    put(this.word, 372, y(this.level) + (this.zero ? 60 : -8), this.word.textContent);
    this.light.run(seconds);
  }
}

/** An LED with its resistor across the whole battery. */
function light() {
  const [lamp, part, flow] = [led(), resistor(330, 96, 16), new Stream()];
  const [top, from, glow, foot] = [y(FULL), 210, 210 + 128 + 34, 210 + 128 + 34 + 44 * LEDS];
  lamp.shine(0.8);
  const wire = (d, volts) => svg("path", { class: "wire", d, style: `stroke:${tint(volts / FULL)}` });
  const way = [[X, FOOT], [X, top], [LAMP, top], [LAMP, glow], [LAMP + 52 * LEDS, glow], [LAMP + 52 * LEDS, foot], [LAMP, foot], [LAMP, FOOT], [X, FOOT]];
  return {
    node: svg("g", {}, wire(`M${X} ${top}H${LAMP}V${from}`, FULL), wire(`M${LAMP} ${from + 124}V${glow}`, 2), wire(`M${LAMP} ${foot}V${FOOT}H${X}`, 0), place(part.node, LAMP, from, 90), svg("g", { transform: `translate(${LAMP} ${glow}) scale(${LEDS})` }, lamp.node), flow.node),
    run: (seconds) => flow.run(way, 70 * seconds),
  };
}

/** Two places above ground, and how high they are. */
function points() {
  const post = svg("path", { class: "height-post", d: `M${X} ${FOOT}V${spot(9.6)}` });
  const one = ([name, volts]) => [svg("path", { class: "wire", d: `M${X} ${spot(volts)}H${TIP - 6}`, style: `stroke:${tint(volts / PLACES.A)}` }), text(X - 26, spot(volts) + 12, `${name}: ${volts} V`, { class: "place-words", "text-anchor": "end" })];
  return svg("g", {}, post, svg("path", { class: "floor", d: `M40 ${FOOT}H${TIP + 70}` }), Object.entries(PLACES).map(one), text(X - 26, FOOT - 16, "0 V", { class: "place-words", "text-anchor": "end" }), text(X - 26, FOOT + 42, "Ground", { class: "place-words" }));
}
