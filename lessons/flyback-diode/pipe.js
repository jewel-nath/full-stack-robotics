// The same as water: a tank that stays full, a heavy wheel that no water passes without turning it, a tap, and round the wheel a side pipe with a flap. While the tap is open the
// flap is pressed shut. When it closes, the wheel turns on and drives the water round through the side pipe.

import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { FULL } from "./spike.js";

const [FOOT, VOLT, PIPE, SIDE] = [560, 60, 500, 236]; // y of the floor of the tank, units for a volt, y of the pipe, and of the side pipe
const [FROM, TO] = [40, 176]; // x of the tank
const [IN, WHEEL, OUT, TAP, END] = [262, 416, 570, 644, 742]; // x along the pipe: where the side pipe joins it twice, and between
const [ROUND, FLAP] = [74, 416]; // the radius of the wheel, and x of the flap

export class Pipe {
  angle = 0;
  lifted = 0;

  constructor(names) {
    const top = FOOT - FULL * VOLT;
    const pipe = (name, d) => svg("path", { class: name, d });
    const [main, side] = [`M${TO + 6} ${PIPE}H${END}V650`, `M${OUT} ${PIPE}V${SIDE}H${IN}V${PIPE}`];
    this.water = { before: pipe("pipe-water", `M${TO + 4} ${PIPE}H${WHEEL}`), after: pipe("pipe-water", `M${WHEEL} ${PIPE}H${TAP}`), out: pipe("pipe-water", `M${TAP} ${PIPE}H${END}V650`), up: pipe("pipe-water", `M${OUT} ${PIPE}V${SIDE}H${FLAP}`), back: pipe("pipe-water", `M${FLAP} ${SIDE}H${IN}V${PIPE}`) };
    this.wheel = svg("g", {}, svg("circle", { class: "heavy-wheel", r: ROUND }), pipe("wheel-blades", Array.from({ length: 6 }, (_, n) => `M0 0L${[Math.cos, Math.sin].map((one) => (one((n * Math.PI) / 3) * ROUND * 0.9).toFixed(1)).join(" ")}`).join("")), svg("circle", { class: "wheel-pin", r: 8 }));
    [this.flap, this.gate] = [pipe("flap", `M${FLAP + 10} ${SIDE - 16}V${SIDE + 16}`), svg("rect", { class: "tap-shut", x: TAP - 6, y: PIPE - 19, width: 12, height: 38, rx: 3 })];
    const word = (x, y, words) => text(x, y, words, { class: "loop-word" });
    this.flow = new Flow();
    this.ways = { open: main, round: `M${WHEEL} ${PIPE}H${OUT}V${SIDE}H${IN}V${PIPE}H${WHEEL}` };
    this.node = svg("g", {}, svg("rect", { class: "tank-wall", x: FROM - 12, y: top - 34, width: TO - FROM + 24, height: FOOT - top + 46, rx: 8 }), svg("rect", { class: "tank-air", x: FROM, y: top - 34, width: TO - FROM, height: 36 }),
      svg("rect", { x: FROM, y: top, width: TO - FROM, height: FOOT - top, fill: tint(1) }), pipe("pipe-wall", main), pipe("pipe-wall", side), svg("circle", { class: "wheel-house", cx: WHEEL, cy: PIPE, r: ROUND + 9 }), Object.values(this.water), this.wheel, this.flap, this.gate, this.flow.node,
      word((FROM + TO) / 2, top - 52, names.battery), word(WHEEL, PIPE + ROUND + 46, names.wheel), word(FLAP, SIDE - 40, names.flap), word(TAP + 48, PIPE - 38, names.tap));
  }

  /** `flows` is how fast the water runs, from 0 to 1, and `open` whether the tap is. */
  update({ flows, open }, passed) {
    const { water } = this;
    const high = open ? 0 : 1; // of the water behind the wheel
    for (const [name, part] of Object.entries({ before: 1, back: 1, after: high, up: high, out: 0 })) water[name].style.stroke = tint(part);
    this.gate.style.opacity = open ? 0 : 1;
    this.angle += flows * passed * 150;
    this.wheel.setAttribute("transform", `translate(${WHEEL} ${PIPE}) rotate(${this.angle.toFixed(1)})`);
    this.lifted = follow(this.lifted, !open && flows > 0.03 ? 62 : 0, passed * 9);
    this.flap.setAttribute("transform", `rotate(${this.lifted.toFixed(1)} ${FLAP + 10} ${SIDE - 16})`);
    this.flow.along(this.ways[open ? "open" : "round"]);
    this.flow.node.style.opacity = flows > 0.02 ? 1 : 0;
    this.flow.move(flows * 140 * passed);
  }
}
