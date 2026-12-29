// Build: what one needs, and the breadboard on which three LEDs and a button are joined to an ESP32. What is ticked off in the text is done in the picture too, and yellow spots show where the next thing goes.

import { button } from "../drawing/button.js";
import { svg, text, tint } from "../drawing/draw.js";
import { HOLES, breadboard, cable, led, place, resistor } from "../drawing/parts.js";
import { EDGE, KEY, LEDS, LINES, PINS, RESISTORS, WIRES, endsOf, lies } from "./table.js";

const [LEFT, TOP, SIZE] = [88, 252, 1.3]; // of the breadboard
const MM = 7.68; // units on the table for one millimetre
const PITCH = 2.54 * MM;
const BOARD = { right: 646, wide: 54.4 * MM, foot: 196, high: 25 * MM }; // the ESP32 board, about 54 × 28 mm, drawn a little narrower
const LEAD = 6; // units of bare wire at each end of a resistor

const pinAt = (name) => [BOARD.right - 26 - EDGE.indexOf(name) * PITCH, BOARD.foot - 12];

/** An ESP32 board from above, its lower right corner at (0, 0) and its USB socket to the left. */
function esp32() {
  const [x, y] = [-BOARD.wide, -BOARD.high];
  const row = (high) => EDGE.map((_, n) => svg("circle", { class: "board-pin", cx: -26 - n * PITCH, cy: high, r: 5 }));
  return svg("g", { class: "esp32" }, svg("rect", { class: "esp32-body", x, y, width: BOARD.wide, height: BOARD.high, rx: 8 }), svg("rect", { class: "esp32-usb", x: x - 14, y: -BOARD.high / 2 - 26, width: 52, height: 52, rx: 4 }),
    svg("rect", { class: "esp32-can", x: -196, y: y + 34, width: 138, height: BOARD.high - 96, rx: 4 }), svg("path", { class: "esp32-antenna", d: `M-44 ${y + 38}h30v14h-30v14h30v14h-30v14h30v14h-30v14h30` }), text(-127, -BOARD.high / 2 - 5, "ESP32", { class: "esp32-name" }), row(-12), row(y + 12));
}

/** An LED from above that stands on the board. The flat side of its rim is at the short leg. */
const ledTop = ([x1, y], [x2]) => svg("g", {}, svg("path", { class: "led-leg", d: `M${x1} ${y}H${x2}` }), svg("path", { class: "led-top", d: `M${(x1 + x2) / 2 + 10} ${y - 10}V${y + 10}A14 14 0 1 1 ${(x1 + x2) / 2 + 10} ${y - 10}Z` }));

export class Bench {
  constructor({ kit: words, names }) {
    const board = breadboard({ named: true });
    this.board = board;
    const things = [...Object.keys(RESISTORS), ...Object.keys(LEDS), "key"];
    this.parts = Object.fromEntries(things.map((name) => [name, this.lay(name)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => {
      const [a, b] = ends.map((one) => this.at(one));
      const bend = Math.max(16, Math.abs(b[1] - a[1]) * 0.55) * Math.sign(b[1] - a[1] || 1);
      const way = cable(a, [a[0], a[1] + bend, b[0], b[1] - bend, ...b]);
      return [name, svg("g", { class: "cable" }, svg("path", { d: way.d, pathLength: 1 }))];
    }));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    const usb = `M${BOARD.right - BOARD.wide - 14} ${BOARD.foot - BOARD.high / 2}`;
    this.plug = svg("g", {}, svg("path", { class: "usb-lead", d: `${usb}m-34 0C130 ${BOARD.foot - 100} 100 40 20 46` }), svg("rect", { class: "usb-plug", x: BOARD.right - BOARD.wide - 62, y: BOARD.foot - BOARD.high / 2 - 20, width: 54, height: 40, rx: 5 }));
    const printed = [...Object.values(PINS), "GND2"].map((name) => text(pinAt(name)[0], pinAt(name)[1] - (name === "GND2" ? 30 : 13), name.replace("GND2", "GND"), { class: "pin-print" }));
    this.table = svg("g", {}, svg("g", { transform: `translate(${LEFT} ${TOP}) scale(${SIZE})` }, board.node), svg("g", { transform: `translate(${BOARD.right} ${BOARD.foot})` }, esp32()), printed, this.plug, Object.values(this.parts), Object.values(this.wires), this.spots,
      ["A", "B", "C"].map((name) => text(this.middle(LEDS[`led${name}`])[0], this.at("F6")[1] + 48, `${names.light} ${name}`, { class: "led-letter" })));
    this.kit = kit(words, names);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.table, this.kit);
  }

  /** The place of a hole or of a pin of the ESP32 board. */
  at(name) {
    if (EDGE.includes(name)) return pinAt(name);
    const [x, y] = this.board.at(name);
    return [LEFT + SIZE * x, TOP + SIZE * y];
  }
  middle(holes) {
    const all = holes.map((one) => this.at(one));
    return [0, 1].map((n) => all.reduce((sum, one) => sum + one[n], 0) / all.length);
  }
  lay(name) {
    const ends = endsOf(name).map((one) => this.at(one));
    if (name === "key") return place(button(MM).node, ...this.middle(KEY));
    if (LEDS[name]) return ledTop(...ends);
    const far = ends[1][0] - ends[0][0];
    return place(resistor(330, far - 2 * LEAD, LEAD).node, ...ends[0]);
  }

  open(index) {
    this.table.style.display = index ? "" : "none";
    this.kit.style.display = index ? "none" : "";
  }

  update(ticked) {
    const now = lies(ticked);
    this.plug.classList.toggle("away", ticked.has(0) && !ticked.has(LINES.length - 1));
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !now.has(name));
    for (const [name, one] of Object.entries(this.wires)) {
      one.classList.toggle("in", now.has(name));
      one.style.setProperty("--own", now.has("ground") && /ground|minus/.test(name) ? tint(0) : "var(--loose)"); // no voltage yet: the USB cable is out
    }
    const next = ticked.has(0) ? LINES.find((_, n) => !ticked.has(n)) : [];
    const spots = (next ?? []).flatMap(endsOf).filter((one) => HOLES.includes(one) || EDGE.includes(one)).map((one) => this.at(one));
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      spot.setAttribute("cx", spots[n][0]);
      spot.setAttribute("cy", spots[n][1]);
    });
  }
}

/** What one needs, by name and with what it is for. */
function kit(words) {
  const wires = [0, 1, 2].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M-54 ${-12 + n * 12}C-20 ${-34 + n * 12} 16 ${6 + n * 11} 54 ${-18 + n * 12}` })));
  const lamp = (x) => svg("g", { transform: `translate(${x} 34) scale(0.42) rotate(-90)` }, led().node);
  const laptop = svg("g", {}, svg("rect", { class: "laptop-lid", x: -62, y: -46, width: 124, height: 78, rx: 7 }), svg("path", { class: "laptop-lines", d: "M-46 -28H4M-34 -12H24M-34 4H12" }), svg("path", { class: "laptop-base", d: "M-82 32H82L74 46H-74Z" }));
  const drawings = {
    board: svg("g", { transform: "translate(92 42) scale(0.44)" }, esp32()), cable: svg("g", {}, svg("path", { class: "usb-lead", d: "M-40 0C-10 -40 10 40 40 0" }), svg("rect", { class: "usb-plug", x: -78, y: -14, width: 40, height: 28, rx: 4 }), svg("rect", { class: "usb-plug", x: 38, y: -10, width: 32, height: 20, rx: 4 })), bread: svg("g", { transform: "translate(-94 -62) scale(0.39)" }, breadboard().node),
    leds: svg("g", {}, [-60, -8, 44].map(lamp)), ohms: svg("g", {}, [-28, 0, 28].map((y) => place(resistor(330, 76, 20).node, -58, y))), key: place(button(8).node, 0, 0),
    wires: svg("g", {}, wires), computer: laptop,
  };
  return svg("g", { class: "kit" }, Object.entries(drawings).map(([name, drawing], n) => svg("g", { transform: `translate(${n > 5 ? 268 + (n - 6) * 264 : 138 + (n % 3) * 262} ${90 + Math.floor(n / 3) * 226})` }, drawing, text(0, 94, words[name][0], { class: "kit-name" }), text(0, 124, words[name][1], { class: "kit-job" }))));
}
