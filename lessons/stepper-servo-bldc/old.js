// The last table: an old stepper that one turns with a single AA cell, one touch after the other, and that makes light when a hand spins it.

import { diodeSign } from "../drawing/diode.js";
import { follow, say, svg, text, tint } from "../drawing/draw.js";
import { stepper } from "../drawing/motors.js";
import { cable, place, resistor } from "../drawing/parts.js";
import { KIT as OHMS, MOVES, Magnet, PAIRS, POINTER, ROUND, STEP, STEPPER, counted, field, show } from "./motors.js";
import { LIGHT } from "./table.js";

const [X, Y, MM] = [532, 420, 2.6]; // where its shaft is, and units for one mm
const LARGER = 6; // times as far as the pointer really goes in the picture
const [ON, OFF] = [1.1, 0.5]; // s that the cell touches, and that it is away
const ENDS = [[84, 300], [84, 356], [84, 440], [84, 496]]; // where the ends of the four wires lie: A, A, B, B
const LAMP = [260, 420, 90, 170]; // of the two LEDs: x where they are joined, and y of each
const MIDDLE = 130;
const FAR = [500, MIDDLE]; // where the second end of A goes, once the LEDs are there
const [JOINED, MARKED, TAPED, TOUCHED] = [0, 1, 2, 3]; // the lines of the text, and those of the step with the light:
const [LAMPS, SPINS] = [1, 2];

export class Old {
  constructor(names) {
    this.names = names;
    this.stick = svg("path", { class: "pointer-stick", d: `M-7 24L-4 ${14 - POINTER * MM}L0 ${-POINTER * MM}L4 ${14 - POINTER * MM}L7 24Z` });
    this.motor = stepper(MM, [this.stick]);
    this.knot = svg("path", { class: "old-knot", d: `M${ENDS[0].join(" ")}C${ENDS[0][0] - 50} ${ENDS[0][1]} ${ENDS[1][0] - 50} ${ENDS[1][1]} ${ENDS[1].join(" ")}` });
    this.leads = this.motor.ends.map(() => svg("path", { class: "old-lead" }));
    this.cell = svg("g", {}, svg("rect", { class: "old-nub", x: -10, y: -64, width: 20, height: 12, rx: 3 }), svg("rect", { class: "old-cell", x: -23, y: -54, width: 46, height: 108, rx: 7 }), text(0, -28, "+", { class: "cell-sign" }), text(0, 50, "−", { class: "cell-sign" }), text(0, 9, "AA", { class: "cell-sign small" }));
    this.signs = ["A", "B"].map((name, n) => text(142, ENDS[2 * n][1] + 38, name, { class: "coil-letter" }));
    this.lamps = [0, 1].map((n) => svg("g", { transform: `translate(${(LAMP[0] + LAMP[1]) / 2} ${LAMP[2 + n]}) rotate(${180 * n})` }, diodeSign(24, { light: true })));
    this.pair = svg("g", {}, svg("path", { class: "lamp-wire", d: `M${ENDS[0].join(" ")}V${MIDDLE}H${LAMP[0]}V${LAMP[2]}H${LAMP[1]}V${LAMP[3]}H${LAMP[0]}V${MIDDLE}M${LAMP[1]} ${MIDDLE}H${FAR[0]}` }), place(resistor(OHMS.led, 78, 8).node, 120, MIDDLE), this.lamps);
    this.count = text(532, 672, "", { class: "sum-word on-stage" });
    this.larger = text(532, 634, names.larger, { class: "note-word" });
    this.node = svg("g", { class: "old" }, this.leads, svg("g", { transform: `translate(${X} ${Y})` }, this.motor.node), this.knot, this.signs, this.cell, this.pair, this.count, this.larger);
    this.magnet = new Magnet(0);
  }

  open(step) {
    Object.assign(this, { light: step === LIGHT, time: 0, spun: 0, moves: [40, 180] });
    this.magnet.set(0);
    this.motor.ends.forEach(([x, y], n) => {
      const from = [X + x, Y + y];
      const curve = this.light && n === 1 ? [from[0] - 90, from[1] + 90, 350, 330, ...FAR] : [from[0], from[1] + 50 + 26 * n, ENDS[n][0] + 200, ENDS[n][1] + 10, ...ENDS[n]];
      this.leads[n].setAttribute("d", cable(from, curve).d);
    });
  }

  /** One touch after the other goes on by itself once its line is ticked off, and in the other order once the question is answered. */
  update(ticks, seconds, tried) {
    const { light } = this;
    const [spinning, touching] = [light && ticks.has(SPINS), !light && ticks.has(TOUCHED)];
    this.time = touching ? this.time + seconds : 0;
    const turn = Math.floor(this.time / (ON + OFF));
    const on = touching && this.time % (ON + OFF) < ON;
    const [a, b] = on ? ROUND[(((tried ? -turn : turn) % 4) + 4) % 4] : [0, 0];
    if (on) this.magnet.step(field(PAIRS, [a, b]), seconds);
    if (spinning) this.spun += seconds * 460;
    const real = this.magnet.angle / STEPPER.teeth;
    this.motor.turn(spinning ? this.spun : real * LARGER);
    this.leads.forEach((one, n) => {
      const way = (n < 2 ? a : b) * (n % 2 ? -1 : 1);
      one.style.stroke = way ? tint(way > 0 ? 1 : 0) : "var(--loose)";
    });
    this.touches(on ? [a, b] : null, seconds);
    const seen = (node, is) => (node.style.opacity = is ? 1 : 0);
    seen(this.cell, !light && ticks.has(TAPED));
    for (const one of this.signs) seen(one, light || ticks.has(MARKED));
    seen(this.knot, !light && ticks.has(JOINED) && !ticks.has(MARKED));
    seen(this.stick, light || ticks.has(TAPED));
    seen(this.pair, light && ticks.has(LAMPS));
    seen(this.larger, touching);
    const swing = Math.sin(this.spun / 12);
    this.lamps.forEach((one, n) => one.classList.toggle("lit", spinning && (n ? -swing : swing) > 0.3));
    const steps = Math.round(real / STEP);
    say(this.count, touching ? `${counted(this.names, steps)}, ${show(Math.abs(steps) * MOVES, 1)} mm` : "");
  }

  /** The cell lies aside, or stands between the two ends of a coil, turned round for a current the other way. */
  touches(way, seconds) {
    const goal = !way ? [40, 180] : [40, way[0] ? (ENDS[0][1] + ENDS[1][1]) / 2 : (ENDS[2][1] + ENDS[3][1]) / 2];
    this.moves = this.moves.map((one, n) => follow(one, goal[n], seconds * 14));
    this.cell.setAttribute("transform", `translate(${this.moves.join(" ")}) rotate(${way && way[0] + way[1] < 0 ? 180 : 0}) scale(${way ? 0.6 : 0.8})`);
  }
}
