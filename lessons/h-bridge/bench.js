// The same circuit with real parts on a table. Two slide switches do the work of four: each joins its middle pin to the left one (+ rail) or to the
// right one (− rail). So the left switch is S1 and S3 in one, and the right switch S2 and S4. What is ticked off in the text is done in the picture
// too, and a ring shows where the next thing goes.
//
// SLIDES, WIRES and PROBES are the wiring, hole by hole. The picture is drawn from them, and circuit.test.js checks them.

import { Flow, follow, pace, pressable, svg, text } from "../drawing/draw.js";
import { turning } from "../drawing/force.js";
import { HOLES, breadboard, cable, cells, gearMotor, meter, place, probe } from "../drawing/parts.js";
import { SLOW } from "../drawing/robot.js";

const STEPS = ["parts", "slide", "wiring", "run", "feel", "gap", "measure"]; // as the style sheet calls them
export const [PARTS, SLIDE, WIRING, RUN, FEEL, GAP, MEASURE] = STEPS.keys(); // SLIDE has a picture of its own, slide.js, and in GAP all is made ready for MEASURE
export const SLIDES = [["H9", "H10", "H11"], ["H19", "H20", "H21"]]; // the three pins of each switch
export const WIRES = [ // with which tick of WIRING it comes, the wire of the diagram that it is a part of, from where to where, and how it bends on the way
  { tick: 1, part: "top", from: "+4", to: "J9", bends: [[6, 34, -10, -34]] },
  { tick: 1, part: "top", from: "+20", to: "J19", bends: [[-8, 22, -4, -20]] },
  { tick: 2, part: "bottom", from: "-11", to: "J11", bends: [[8, 14, 8, -14]] },
  { tick: 2, part: "bottom", from: "-21", to: "J21", bends: [[8, 14, 8, -14]] },
  { tick: 3, part: "left", from: "F10", to: "motor 1", bends: [[470, 330, 330, 400, 306, 480], [292, 520, 296, 552]] },
  { tick: 3, part: "right", from: "F20", to: "motor 2", bends: [[668, 400, 330, 400, 284, 500], [262, 560, 280, 588]] },
  { tick: 5, part: "bottom", from: "battery −", to: "-2", bends: [[282, 262, 330, 170]] }, // round the signs of the rails
  { tick: 5, part: "top", from: "battery +", to: "+2", bends: [[262, 122, 300, 14]], when: "direct" },
  { tick: 5, part: "top", from: "battery +", to: "J2", bare: 17, bends: [[268, 122, 330, 60]], when: "measured" }, // halfway in an empty strip: a probe can touch the bare half
];
export const PROBES = { red: "J2", black: "+4" }; // where the two probes touch, while the current is measured
const NEXT = { // where each line of a list is done
  [WIRING]: [["H10", "H20"], ["J9", "J19"], ["J11", "J21"], ["F10", "F20"], ["knob 1", "knob 2"], ["+2", "-2"]],
  [FEEL]: [["cell"], ["knob 1", "knob 2"], ["knob 1", "knob 2"]],
  [GAP]: [["meter 10A", "meter COM"], ["J2"], ["+4"], ["knob 1", "knob 2", "cell"]],
  [MEASURE]: [["J2"], ["+4"]],
};
const PULLED = 14; // units that the end of a wire stands out of its hole while a probe has to touch it
const [CELLS, MOTOR, METER] = [[40, 84], [324, 464], [36, 348]];
const BOARD = { x: 300, y: 40, size: 1.3 };
const LAID = { board: [300, 74, 1], cells: [32, 100, 1], motor: [340, 474, 0.95], meter: [44, 398, 0.9] }; // on the first screen, where they lie side by side
const HANDS = { red: { lean: 0, wait: [-70, 250] }, black: { lean: 68, wait: [-60, -34] } }; // how each probe is held, and where it waits before that
const HAND_RPM = 60; // so fast a hand turns the wheel: once in a second

export class Bench {
  step = 0;

  /** `slide(n)` hears which of the two switches was pushed. */
  constructor(words, slide) {
    const [board, holder, motor, dmm] = [breadboard({ named: true, press() {} }), cells(), gearMotor(), meter("10A")];
    for (const one of board.node.querySelectorAll("[tabindex]")) for (const name of ["tabindex", "role", "aria-label"]) one.removeAttribute(name); // its strips show which are in use, and are not pressed here
    Object.assign(this, { board, holder, motor, meter: dmm, words });
    const put = ([x, y], [dx, dy]) => [x + dx, y + dy];
    this.spots = { "motor 1": put(MOTOR, motor.ends[0]), "motor 2": put(MOTOR, motor.ends[1]), "battery +": put(CELLS, holder.plus), "battery −": put(CELLS, holder.minus), cell: put(CELLS, holder.middles[0]), "meter 10A": put(METER, dmm.sockets["10A"]), "meter COM": put(METER, dmm.sockets.COM) };
    this.cables = WIRES.map((wire) => ({ ...wire, ...this.cable(wire) }));
    this.flow = new Flow();
    this.switches = SLIDES.map((pins, n) => this.slider(pins, n, slide));
    this.hands = Object.fromEntries(Object.keys(HANDS).map((colour) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), now: null }]));
    this.rings = [0, 1, 2].map(() => svg("circle", { class: "next-spot" }));
    this.turn = turning("by-hand", 128);
    this.feels = text(498, 502, "", { class: "feels", "text-anchor": "end" });
    this.motorPlace = place(motor.node, ...MOTOR);
    this.pens = svg("g", { class: "pens" }, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.things = { board: svg("g", {}, board.node), cells: svg("g", {}, holder.node), motor: svg("g", {}, motor.node), meter: svg("g", {}, dmm.node) };
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, Object.values(this.things), this.switches,
      this.cables.map((one) => one.node), svg("g", { class: "at-the-wheel" }, svg("g", { transform: `translate(${MOTOR[0] + 298} ${MOTOR[1] + 106})` }, this.turn.node), this.feels, text(520, 654, words.byHand.turn, { "text-anchor": "end" })),
      this.pens, this.flow.node, this.rings, kit(words.kit));
  }

  /** The place of a hole, or of a part's end, on the table. */
  at(name) {
    if (this.spots[name]) return this.spots[name];
    if (name.startsWith("knob")) return this.at(SLIDES[name.slice(5) - 1][1]);
    const [x, y] = this.board.at(name);
    return [BOARD.x + BOARD.size * x, BOARD.y + BOARD.size * y];
  }

  /** Short bends are given from the two ends, long ones as places on the table. */
  cable({ from, to, bends, bare = 0 }) {
    const [a, [x, y]] = [this.at(from), this.at(to)];
    const b = [x, y - bare];
    const short = Math.abs(bends[0][0]) < 20;
    const [[x1, y1, x2, y2]] = bends;
    const own = short ? cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]) : cable(a, ...bends.map((one, n) => (n === bends.length - 1 ? [...one, ...b] : one)));
    const pin = bare ? svg("path", { class: "pin", d: `M${x} ${y - bare}V${y}`, pathLength: 1 }) : [];
    return { ...own, node: svg("g", { class: "cable" }, pin, svg("path", { d: own.d, pathLength: 1 })) };
  }

  slider(pins, n, slide) {
    const [[left, y], [middle], [right]] = pins.map((pin) => this.at(pin));
    const names = n ? ["S2", "S4"] : ["S1", "S3"];
    return pressable(svg("g", { class: `slider slider-${n + 1}`, role: "switch", "aria-label": names.join(" / ") },
      svg("rect", { class: "hit", x: middle - 82, y: y - 38, width: 164, height: 76, rx: 12 }),
      text(left - 38, y + 9, names[0], { class: "slider-name first" }), text(right + 38, y + 9, names[1], { class: "slider-name second" }),
      svg("rect", { class: "slider-body", x: left - 15, y: y - 15, width: right - left + 30, height: 30, rx: 5 }),
      svg("rect", { class: "slider-slot", x: left - 5, y: y - 9, width: right - left + 10, height: 18, rx: 3 }),
      svg("rect", { class: "slider-nub", x: middle - 10, y: y - 12, width: 20, height: 24, rx: 3 })), () => slide(n));
  }

  /** A step opens: everything lies in its place. */
  open(step) {
    this.step = step;
    this.node.dataset.step = STEPS[step];
    const own = { board: [BOARD.x, BOARD.y, BOARD.size], cells: [...CELLS, 1], motor: [...MOTOR, 1], meter: [...METER, 1] };
    for (const [name, node] of Object.entries(this.things)) {
      const [x, y, size] = (step === PARTS ? LAID : own)[name];
      node.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    }
    for (const hand of Object.values(this.hands)) hand.now = null;
  }

  // ---- what is done so far ----

  /** Whether a line of the list of this step is done, or of an earlier step. */
  has(line, step = this.step) {
    return step < this.step || (step === this.step && this.ticks.has(line));
  }

  /** Whether all four cells are in their holder. One is out while the wheel is turned by hand, and until the meter is ready. */
  get full() {
    if (this.step === PARTS) return true;
    if (this.step === FEEL) return !this.has(0);
    if (this.step === GAP) return this.has(3);
    return this.has(5, WIRING);
  }

  /** Whether the meter is ready and both probes touch. */
  get measures() {
    return this.step === MEASURE && this.has(0) && this.has(1);
  }

  /** Whether the battery is joined to both rails. */
  get ready() {
    if (this.step >= GAP) return this.measures;
    return this.step >= WIRING && this.full && [0, 1, 2, 3].every((line) => this.has(line, WIRING));
  }

  /** How fast a hand turns the wheel, in rpm. */
  get byHand() {
    return this.step === FEEL && this.has(0) && (this.has(1) || this.has(2)) ? HAND_RPM : 0;
  }

  /** Which of the battery's + leads lies there now: into the rail, or halfway into the empty strip where the meter is. */
  get how() {
    return this.step >= GAP && this.has(1, GAP) ? "measured" : "direct";
  }

  lies({ tick, when }) {
    return this.has(tick, WIRING) && (!when || when === this.how);
  }

  /** What each wire of the diagram carries on the table: the same, as far as it is joined to the battery already. */
  volts({ from, part }, { wires }) {
    if (from === "battery +") return this.full ? "plus" : "loose"; // the cell that is out is the upper one, so only the + side is cut off
    const whole = this.full && (this.how === "measured" ? this.measures : this.has(5, WIRING));
    if (part === "bottom") return this.has(5, WIRING) ? "minus" : "loose";
    if (part === "top") return whole ? "plus" : "loose";
    const reaches = { plus: whole && this.has(1, WIRING), minus: this.has(5, WIRING) && this.has(2, WIRING) };
    const side = (...both) => both.find((one) => reaches[one]) ?? "loose"; // what this side of the motor has, or the other side, through the motor
    return part === "left" ? side(wires.left, wires.right) : side(wires.right, wires.left);
  }

  // ---- every moment ----

  /** `ticks` are the lines that are ticked off. */
  update(circuit, ticks, seconds) {
    this.ticks = ticks;
    const { on, state, amps } = circuit;
    const { step } = this;
    const [first] = this.holder.node.querySelectorAll(".cell");
    const [slot] = this.holder.node.querySelectorAll(".slot");
    const out = !this.full && this.has(5, WIRING);
    this.holder.fill(this.full || out);
    first.classList.toggle("away", out);
    slot.classList.toggle("seen", out);
    for (const one of this.cables) {
      one.node.classList.toggle("in", this.lies(one));
      one.node.dataset.volts = this.volts(one, circuit);
      const pulled = one.from === PROBES.black && step >= GAP && this.has(2, GAP);
      one.node.setAttribute("transform", pulled ? `translate(0 ${-PULLED})` : "");
    }
    const holes = this.cables.filter((one) => this.lies(one)).flatMap(({ from, to }) => [from, to]);
    this.board.use([...holes, ...(this.has(0, WIRING) ? SLIDES.flat() : [])].filter((one) => step > SLIDE && HOLES.includes(one)));
    this.switches.forEach((one, n) => {
      one.classList.toggle("away", step > SLIDE && !this.has(0, WIRING));
      one.setAttribute("aria-checked", Boolean(on[n]));
      one.classList.toggle("right", Boolean(on[n + 2]));
    });
    const runs = this.ready || (this.byHand && state === "brake");
    this.flow.along(amps > 0.01 && runs ? this.way(on) : null);
    this.flow.move((state === "brake" ? Math.sign(circuit.current) : 1) * pace(amps) * seconds);
    this.motor.turn(circuit.angle * (this.byHand ? 1 : SLOW));
    this.feel(state);
    this.read(amps);
    this.hold(seconds);
    this.point();
  }

  /** The hand on the wheel: an arrow round it, thick where the wheel is stiff. */
  feel(state) {
    const { byHand, words } = this;
    this.turn.set(150, byHand ? 30 : 150);
    this.turn.node.classList.toggle("stiff", state === "brake");
    this.feels.textContent = byHand ? words.byHand[state === "brake" ? "stiff" : "easy"] : "";
    this.node.classList.toggle("turned", byHand > 0);
  }

  read(amps) {
    const set = this.step >= GAP && this.has(0, GAP);
    this.meter.show(set ? (this.measures ? amps : 0).toFixed(2) : "", "A");
    this.meter.dial(set ? "10A" : "OFF");
  }

  /** Both probes with their cables: they wait beside the board until the list says that they touch. */
  hold(seconds) {
    const shown = this.step >= GAP && this.has(0, GAP);
    this.pens.classList.toggle("away", !shown);
    if (!shown) return;
    for (const [n, [colour, hand]] of Object.entries(this.hands).entries()) {
      const { wait } = HANDS[colour];
      const [x, y] = this.tip(colour);
      const goal = this.step === MEASURE && this.has(n) ? [x, y] : [x + wait[0], y + wait[1]];
      hand.now = hand.now ? hand.now.map((one, n) => follow(one, goal[n], seconds * 7)) : goal;
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")}) rotate(${HANDS[colour].lean})`);
      hand.lead.setAttribute("d", this.leadTo(colour, hand.now).d);
    }
  }

  /** Where the tip of a probe touches: the bare metal above its hole. */
  tip(colour) {
    const [x, y] = this.at(PROBES[colour]);
    return [x, y - (colour === "red" ? 8 : PULLED - 4)];
  }

  /** The cable from its socket to a probe whose tip is at (x, y). */
  leadTo(colour, [x, y]) {
    const lean = (HANDS[colour].lean * Math.PI) / 180;
    const long = this.hands[colour].pen.tail[1];
    const tail = [x - long * Math.sin(lean), y + long * Math.cos(lean)];
    const red = colour === "red";
    const from = this.at(red ? "meter 10A" : "meter COM");
    const own = red ? cable(from, [from[0], from[1] + 60, 250, 706, 262, 560], [272, 430, tail[0], tail[1] + 90, ...tail])
      : cable(from, [from[0], from[1] + 40, 238, 690, 246, 540], [254, 400, 268, Math.max(tail[1] + 60, 170), ...tail]);
    return { ...own, tail };
  }

  /** Rings round the places of the first line that is not done yet. */
  point() {
    const next = (NEXT[this.step] ?? []).find((_, n) => !this.has(n)) ?? [];
    this.rings.forEach((ring, n) => {
      ring.classList.toggle("away", !next[n]);
      if (!next[n]) return;
      const [x, y] = this.at(next[n]);
      ring.classList.toggle("on-dark", /^(meter|cell|knob)/.test(next[n]));
      ring.setAttribute("cx", x);
      ring.setAttribute("cy", y);
    });
  }

  /** The way of the current from the cells and back, or round the motor alone in a brake. */
  way(on) {
    const line = (...names) => names.map((name) => `L${(typeof name === "string" ? this.at(name) : name).join(" ")}`).join("");
    const find = (test) => this.cables.find((one) => test(one) && (!one.when || one.when === this.how));
    const leg = (n, right) => { // from its rail through switch n to its end of the motor, and back
      const [pin, middle] = [SLIDES[n][right ? 2 : 0], SLIDES[n][1]];
      const hole = `J${pin.slice(1)}`;
      const wire = find((one) => one.to === hole);
      const lead = find((one) => one.to === `motor ${n + 1}`);
      return {
        rail: wire.from, minus: right,
        forth: `${wire.forth}${line(pin, middle, lead.from)}${lead.forth}`,
        back: `${lead.back}${line(middle, pin, hole)}${wire.back}`,
      };
    };
    const [left, right] = [leg(0, Boolean(on[2])), leg(1, Boolean(on[3]))];
    if (left.minus === right.minus) return `M${this.at(left.rail).join(" ")}${left.forth}${line("motor 2")}${right.back}Z`;
    const supply = find((one) => one.from === "battery +");
    const out = `M${supply.start.join(" ")}${supply.forth}${this.measures ? this.throughMeter(line) : ""}`;
    const [first, second, end] = left.minus ? [right, left, "motor 1"] : [left, right, "motor 2"];
    return `${out}${line(first.rail)}${first.forth}${line(end)}${second.back}${line("-2")}${find((one) => one.from === "battery −").back}`;
  }

  /** In at the red probe, through the meter, and out at the black one. */
  throughMeter(line) {
    const [red, black] = ["red", "black"].map((colour) => ({ tip: this.tip(colour), ...this.leadTo(colour, this.tip(colour)) }));
    return `${line(red.tip, red.tail)}${red.back}${line(black.start)}${black.forth}${line(black.tip)}`;
  }
}

/** The names of the parts and what each is for, the two loose switches and a few wires, for the first step. */
function kit(words) {
  const wires = [226, 246, 266, 286].map((x, n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${x} ${416 + (n % 2) * 6}C${x - 12} 436 ${x + 22} 446 ${x + 8} 470` })));
  const leads = [["plus", "M222 138C252 132 236 170 262 184"], ["minus", "M222 282C252 276 236 314 262 328"]].map(([volts, d]) => svg("g", { class: "loose", "data-volts": volts }, svg("path", { d })));
  const slides = [332, 412].map((x) => svg("g", { transform: `translate(${x} 420)` }, [12, 30, 48].map((dx) => svg("rect", { class: "copper", x: dx - 3, y: 26, width: 6, height: 20 })), svg("rect", { class: "slider-body", width: 60, height: 28, rx: 5 }), svg("rect", { class: "slider-slot", x: 11, y: 6, width: 38, height: 16, rx: 3 }), svg("rect", { class: "slider-nub loose-nub", x: 11, y: 3, width: 20, height: 22, rx: 3 })));
  const motorWires = svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: "M342 558C318 556 322 566 300 566M342 592C318 592 322 606 298 604" }));
  const places = { board: [540, 31], battery: [128, 54], meter: [130, 352], wires: [302, 502], switches: [490, 434, "start"], motor: [420, 658] };
  return svg("g", { class: "kit" }, leads, wires, slides, motorWires,
    Object.entries(places).map(([name, [x, y, anchor = "middle"]]) => [text(x, y, words[name][0], { "text-anchor": anchor }), text(x, y + 31, words[name][1], { class: "what-for", "text-anchor": anchor })]));
}
