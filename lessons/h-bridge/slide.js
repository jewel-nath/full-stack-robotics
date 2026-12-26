// A slide switch with its side taken off: a piece of metal moves with the knob, and joins the middle pin to the left one or to the right one.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";

const PINS = [220, 400, 580]; // x
const [INSIDE, FEET, FLOOR] = [330, 470, 560]; // y: where the piece of metal lies, where the housing ends, and where the pins end
const MOVE = 90; // units that the knob goes to each side

export class Slide {
  now = -1; // where the knob is: -1 is left, 1 is right

  constructor(words) {
    this.pins = PINS.map((x) => svg("path", { class: "slide-pin", d: `M${x} ${INSIDE + 26}V${FLOOR}` }));
    this.piece = svg("rect", { class: "slide-metal", y: INSIDE, width: 2 * MOVE + 44, height: 26, rx: 7 });
    this.knob = svg("g", {}, svg("rect", { class: "slide-stem", x: -13, y: 206, width: 26, height: INSIDE - 206 }), svg("rect", { class: "slide-knob", x: -48, y: 120, width: 96, height: 92, rx: 10 }), text(0, 176, words.slide.knob, { class: "on-knob" }));
    this.flow = new Flow();
    this.names = ["S1", "S3"].map((name, n) => text(n ? 736 : 64, 300, name, { class: "slide-name" }));
    this.node = svg("svg", { class: "slide", viewBox: "0 0 800 700", role: "img" },
      svg("path", { class: "slide-case", d: `M124 230H250V262H550V230H676V${FEET}H124Z` }), svg("rect", { class: "slide-room", x: 148, y: 262, width: 504, height: 172, rx: 8 }),
      this.pins, this.knob, this.piece, this.flow.node, this.names,
      words.slide.pins.map(([name, goes], n) => [text(PINS[n], FLOOR + 42, name), text(PINS[n], FLOOR + 80, goes, { class: "what-for" })]));
  }

  /** `right` says to which side the knob is pushed. */
  update(right, seconds) {
    this.now = follow(this.now, right ? 1 : -1, seconds * 9);
    const x = 400 + this.now * MOVE;
    this.knob.setAttribute("transform", `translate(${x} 0)`);
    this.piece.setAttribute("x", x - MOVE - 22);
    const side = right ? 0 : 1; // the voltage that the middle pin gets, as a part of the full one
    const there = Math.abs(this.now - (right ? 1 : -1)) < 0.12;
    [1, there ? side : null, 0].forEach((part, n) => (this.pins[n].style.stroke = part === null ? "var(--loose)" : tint(part)));
    this.piece.style.fill = there ? tint(side) : "var(--metal)";
    this.names.forEach((one, n) => one.classList.toggle("on", there && Boolean(n) === right));
    const y = INSIDE + 13;
    this.flow.along(!there ? null : right ? `M${PINS[1]} ${FLOOR}V${y}H${PINS[2]}V${FLOOR}` : `M${PINS[0]} ${FLOOR}V${y}H${PINS[1]}V${FLOOR}`);
    this.flow.move(60 * seconds);
  }
}
