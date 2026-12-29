// The breadboard of Build: what is ticked off in the text is done in the picture too, and yellow spots show where the next thing goes. What lies where stands in table.js.

import { button } from "../drawing/button.js";
import { Flow, svg, text, tint } from "../drawing/draw.js";
import { finger } from "../drawing/hand.js";
import { to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, led, place, resistor } from "../drawing/parts.js";
import { LINES, PARTS, THINGS, WIRES, table } from "./table.js";

const PLACES = { board: { 0: [330, 76, 0.94], more: [300, 60, 1.3] }, holder: { 0: [40, 96, 1], more: [40, 104, 1] } }; // x, y and size: while one gathers the parts, and later
const BENDS = { plus: [28, 0, -20, -70], minus: [30, 10, -28, 40], out: [-8, 16, 8, -12], feed: [10, -16, -8, 14], line: [16, 34, -24, 34], leftMinus: [-10, -20, -10, 14], rightMinus: [10, -20, 12, 14], join: [6, 16, -6, 16] };
const LEAD = 6; // units of bare wire at each end of a part
const LAMP = { size: 0.85, down: 24 }; // of the LED, and units from its holes to its body
const MM = 7.68; // units on the table for one millimetre
const TAPS = 1.4; // s from one press to the next
const RAILS = { P: 1, N: 0 };

export class Bench {
  time = 0;

  constructor({ kit: words }) {
    Object.assign(this, { board: breadboard({ named: true }), holder: cells(), flow: new Flow(), lamp: led(), keys: { left: button(MM), right: button(MM) } });
    this.big = Object.fromEntries(["board", "holder"].map((name) => [name, svg("g", { class: "thing" }, this[name].node)]));
    const lying = [...new Set(LINES.flatMap((line) => line.add ?? []))];
    this.parts = Object.fromEntries(lying.filter((name) => THINGS[name]).map((name) => {
      const { kind, ohms, legs } = THINGS[name];
      return [name, { led: () => this.stand(legs), fet: () => this.lean(legs), key: () => place(this.keys[name].node, ...this.middle(legs)), ohms: () => this.lay(ohms, legs, name === "saver" ? 78 : 50) }[kind]()];
    }));
    this.wires = Object.fromEntries(lying.filter((name) => WIRES[name]).map((name) => {
      const [a, b] = WIRES[name].map((one) => this.at(one));
      const [x1, y1, x2, y2] = BENDS[name];
      const way = cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]);
      return [name, { ...way, node: svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 })) }];
    }));
    this.spots = Array.from({ length: 6 }, () => svg("circle", { class: "next-spot" }));
    this.hand = svg("g", {}, svg("g", { transform: "rotate(180) scale(0.62)" }, finger()));
    const { led: lamp, fet, ...rest } = this.parts;
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.big), Object.values(rest), Object.values(this.wires).map((one) => one.node), fet, lamp, this.flow.node, this.hand, this.spots, kit(words));
  }

  /** The place of a hole, or of an end of the battery, on the table while one builds. */
  at(name) {
    const [thing, [x, y]] = name.startsWith("battery") ? ["holder", this.holder[name.endsWith("+") ? "plus" : "minus"]] : ["board", this.board.at(name)];
    const [left, top, size] = PLACES[thing].more;
    return [left + size * x, top + size * y];
  }
  middle(holes) {
    const all = holes.map((one) => this.at(one));
    return [0, 1].map((n) => all.reduce((sum, one) => sum + one[n], 0) / all.length);
  }

  /** A resistor between its two holes, `most` units long at the most. */
  lay(ohms, legs, most) {
    const [[x1, y1], [x2, y2]] = legs.map((one) => this.at(one)).toSorted((a, b) => a[0] - b[0]);
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    return place(resistor(ohms, long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  }

  /** The LED lies on the board, its legs spread to their two holes. The current goes in at the right one. */
  stand(legs) {
    const [[x1, y], [x2]] = legs.map((one) => this.at(one));
    const [a, b] = [22, -22].map((aside) => (x1 + x2) / 2 + aside * LAMP.size);
    const top = y + LAMP.down;
    this.lampWay = `L${a} ${top}v${52 * LAMP.size}H${b}V${top}L${x2} ${y}`;
    return svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}L${a} ${top}M${x2} ${y}L${b} ${top}` }), svg("g", { transform: `translate(${a} ${top}) rotate(90) scale(${LAMP.size})` }, this.lamp.node));
  }

  /** The MOSFET, drawn as if it leant back, so that one sees its front. */
  lean(legs) {
    const [x, y] = this.at(legs[1]);
    const own = to220(MM, "", 6);
    return svg("g", {}, place(own.node, x, y), ["G", "D", "S"].map((name, n) => text(x + own.legs[n][0], y - 6 * MM - 12, name, { class: "leg-name" })));
  }

  open(step) {
    Object.assign(this, { step, time: 0 });
    this.node.classList.toggle("gathering", step === PARTS);
    for (const [name, node] of Object.entries(this.big)) {
      const [x, y, size] = PLACES[name][step === PARTS ? 0 : "more"];
      node.style.transform = `translate(${x}px, ${y}px) scale(${size})`;
    }
  }

  update(ticks, seconds) {
    this.time += seconds;
    const now = this.step === PARTS ? { lies: new Set(), whole: false, taps: [] } : table(ticks);
    const turn = Math.floor(this.time / TAPS); // the two buttons take turns
    const pressed = now.taps.length && this.time % TAPS < TAPS / 2 ? now.taps[turn % 2] : null;
    const shines = now.whole && !pressed;
    this.holder.fill(this.step === PARTS || now.lies.has("plus"));
    this.lamp.shine(shines ? 0.7 : 0);
    this.flow.along(shines ? this.way() : null);
    this.flow.move(64 * seconds);
    const signal = pressed ? 0 : 1; // of the wire that all share
    for (const [name, one] of Object.entries(this.wires)) {
      const rail = WIRES[name].map((end) => RAILS[end[0]]).find((level) => level !== undefined);
      one.node.classList.toggle("in", now.lies.has(name));
      one.node.style.setProperty("--own", now.lies.has("plus") ? tint(rail ?? signal) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.lies.has(name));
    for (const [side, one] of Object.entries(this.keys)) one.press(side === pressed);
    this.hand.classList.toggle("away", !pressed);
    if (pressed) {
      const [x, y] = this.middle(THINGS[pressed].legs);
      this.hand.setAttribute("transform", `translate(${x} ${y + 6})`);
    }
    this.point(ticks);
  }

  /** The way of the current, from the battery's + through the LED and back. */
  way() {
    const { plus, minus, feed, out } = this.wires;
    const to = (...names) => names.map((name) => `L${this.at(name).join(" ")}`).join("");
    const [x, y] = this.at("E12");
    return `M${plus.start.join(" ")}${plus.forth}${to("P22")}${feed.forth}${to("B22", "B17", "D17")}${this.lampWay}L${x} ${y}V${y - 6 * MM}H${this.at("E13")[0]}V${y}${to("A13")}${out.forth}${to("N2")}${minus.back}`;
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = this.step === PARTS ? null : LINES.find((_, n) => !ticks.has(n));
    const spots = next?.taps ? next.taps.map((side) => this.middle(THINGS[side].legs)) : (next?.add ?? []).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)).map((one) => this.at(one));
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      spot.setAttribute("cx", spots[n][0]);
      spot.setAttribute("cy", spots[n][1]);
    });
  }
}

/** What one needs, by name and with what it is for. The holder and the board stand there already. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${622 + n * 8} ${422 + n * 11}C${654 + n * 8} ${402 + n * 11} ${688 + n * 6} ${440 + n * 9} ${724 + n * 8} ${416 + n * 10}` })));
  const lamp = svg("g", { transform: "translate(277 428) scale(0.46)" }, svg("path", { class: "led-leg", d: "M0 0V32M44 0V50" }), svg("g", { transform: "rotate(-90)" }, led().node));
  const paper = svg("g", {}, svg("rect", { class: "paper-sheet", x: 306, y: 578, width: 150, height: 44 }), svg("path", { class: "list-lines", d: "M321 578V622M336 578V622M351 578V622M366 578V622M381 578V622M396 578V622M411 578V622M426 578V622M441 578V622" }));
  const at = { board: [555, 30], battery: [135, 60], keys: [124, 484], led: [288, 484], ohms: [456, 484], wires: [682, 484], fet: [124, 660], paper: [381, 660], pull: [640, 660] };
  return svg("g", { class: "kit" }, wires, lamp, place(button(6.4).node, 88, 420), place(button(6.4).node, 160, 420), place(to220(3, "", 9).node, 124, 610), place(resistor(330, 86, 22).node, 391, 426), place(resistor(10000, 86, 22).node, 575, 606), paper,
    Object.entries(at).map(([name, [x, y]]) => [text(x, y, words[name][0]), text(x, y + 28, words[name][1], { class: "what-for" })]));
}
