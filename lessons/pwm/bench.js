// The same with real parts on a table. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.
// The slow clock takes as long as the real one. What is faster than an eye is shown as its mean.

import { ceramic, electrolytic } from "../drawing/capacitor.js";
import { diode } from "../drawing/diode.js";
import { dip } from "../drawing/dip.js";
import { Flow, follow, svg, text, tint } from "../drawing/draw.js";
import { TURN, knob } from "../drawing/knob.js";
import { to220 } from "../drawing/mosfet.js";
import { HOLES, breadboard, cable, cells, gearMotor, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { BATTERY, HIGH, KIT as OHMS, QUARTER, Spin, clock, settled } from "./pwm.js";
import { plan } from "./plan.js";
import { CHIP, CLOCK, HAND, KIT, LEGS, STEPS, THINGS, WIRES, runs, table } from "./table.js";

const PLACES = { board: [236, 14, 1.15], holder: [30, 44, 0.94], meter: [30, 366, 0.94], motor: [470, 506, 0.72] }; // x, y and size
const PITCH = 15 * PLACES.board[2]; // units from hole to hole
const MM = PITCH / 2.54;
const SITS = { fills: 0.32, wiper: 0.62, empties: 0.2 }; // the three that lie above each other: where on their way, so that one sees each
const LEAD = 5; // units of bare wire at each end of a part on the board
const ENDS = { "end gate": [286, 446], "end plus": [346, 446] }; // where the two free ends lie
const MEET = [316, 452]; // and where they touch
const PINS = [322, 652]; // where leg 1 of the large chip ends that says what its legs are
const BENDS = { // how each wire leaves its first end and comes to its second one
  plus: [22, 0, -20, -70], minus: [22, 6, -26, 40], out: [-12, 12, -8, -10], feed: [4, -16, 6, 14], motorHigh: [-34, 90, -60, -40], motorLow: [-20, 130, -80, 20], gateOpen: [-46, 30, 0, -70], touch: [-14, 40, 14, -60],
  gateClock: [10, 74, -40, 82], zero: [-8, 14, -8, -14], awake: [10, 10, 10, -10], supply: [-8, 12, -8, -12], join: [-30, 60, -30, -60], both: [-20, -40, -26, 24],
};
const [ON, OFF] = [0.42, 0.42]; // s that a hand taps
const SWEEP = 12; // s in which a hand turns the knob there and back
const LOOKS = 0.4; // s between two numbers of a meter

export class Bench {
  now = { spin: new Spin(), angle: 0, turned: QUARTER, volts: BATTERY / 3, high: true, time: 0, shown: 0, reads: "" };

  constructor({ names, kit: words, legs }) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), motor: gearMotor(), flow: new Flow(), lamp: led(), knob: knob({ gap: 2 * PITCH, down: 74, r: 42 }) });
    this.large = Object.fromEntries(Object.entries(PLACES).map(([name, [x, y, size]]) => [name, svg("g", { class: `the-${name}`, transform: `translate(${x} ${y}) scale(${size})` }, this[name].node)]));
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, one]) => [name, this.part(name, one)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, this.wire(...ends.map((one) => this.at(one)), BENDS[name])]));
    this.hands = Object.fromEntries(["red", "black"].map((colour, n) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), wait: [246 + n * 26, 500 + n * 20], now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.legend = place(dip({ pitch: 122, apart: 112, name: "NE555", names: legs }).node, ...PINS);
    this.plan = plan(names);
    this.kit = gather(words);
    const { knob: turning, chip, fet, ...lying } = this.parts;
    this.table = svg("g", {}, Object.values(this.large), chip, turning, Object.values(lying), Object.values(this.wires).map((one) => one.node), fet, this.legend, this.plan.node, this.flow.node, this.pens, this.spots);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.table, this.kit);
  }

  /** The place of a hole or of a free end on the table. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing];
      return [left + size * x, top + size * y];
    };
    if (name in ENDS) return ENDS[name];
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name.startsWith("motor")) return on("motor", this.motor.ends[name.slice(6) - 1]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    if (name === "dial") return on("meter", this.meter.marks.V);
    return on("board", this.board.at(name));
  }

  wire(a, b, [x1, y1, x2, y2]) {
    const line = svg("path", { pathLength: 1 });
    const own = { node: svg("g", { class: "cable" }, line) };
    own.to = (end) => {
      Object.assign(own, cable(a, [a[0] + x1, a[1] + y1, end[0] + x2, end[1] + y2, ...end]));
      line.setAttribute("d", own.d);
    };
    own.to(b);
    return own;
  }

  part(name, { kind, ohms, legs }) {
    const [a, b] = legs.map((one) => this.at(one));
    if (kind === "ohms") return this.lay((long, before) => resistor(ohms, long, before), a, b, name === "first" ? 42 : 56, SITS[name]);
    if (kind === "diode") return this.lay(diode, a, b, 40, SITS[name]);
    if (kind === "chip") return place(dip({ pitch: PITCH, apart: a[1] - this.at(LEGS[4])[1] }).node, ...a);
    if (kind === "knob") return place(this.knob.node, ...b);
    if (kind === "fet") { // drawn as if it leant back, so that one sees its front
      const own = to220(MM, "", 6);
      return svg("g", {}, place(own.node, ...b), ["G", "D", "S"].map((one, n) => text(b[0] + own.legs[n][0], b[1] - 6 * MM - 11, one, { class: "leg-name" })));
    }
    if (kind === "led") return svg("g", {}, svg("path", { class: "led-leg", d: `M${a[0]} 392V${a[1]}M${b[0]} 392V${b[1]}` }), svg("g", { transform: `translate(${a[0]} 390) rotate(90) scale(${PITCH / 44} ${-PITCH / 44})` }, this.lamp.node));
    const hangs = 396 - a[1]; // its legs come from below, so that its body lies free of the board
    if (kind === "can") return place(electrolytic({ wide: 60, high: 78, leg: hangs, apart: a[0] - b[0], shorter: b[1] - a[1] }).node, ...a, 180);
    return svg("g", {}, svg("path", { class: "can-leg", d: `M${a[0]} ${a[1]}V404M${b[0]} ${b[1]}V404` }), svg("g", { transform: `translate(${(a[0] + b[0]) / 2} 404) scale(0.62) rotate(180)` }, svg("circle", { class: "ceramic-body", cy: -26, r: 34 })), text((a[0] + b[0]) / 2, 428, "104", { class: "leg-word" }));
  }

  /** A part between its two holes, `most` units long at the most. `sits` is where its middle is on the way. */
  lay(draw, [x1, y1], [x2, y2], most, sits = 0.5) {
    const far = Math.hypot(x2 - x1, y2 - y1);
    const long = Math.min(most, far - 2 * LEAD);
    const aside = (sits - 0.5) * far; // its leads are drawn equally long, so the longer one is a bare wire below it
    return svg("g", {}, svg("path", { class: "resistor-lead", d: `M${x1} ${y1}L${x2} ${y2}`, "stroke-width": 3 }), place(svg("g", { transform: `translate(${aside + Math.abs(aside)} 0)` }, draw(long, (far - long) / 2 - Math.abs(aside)).node), x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI));
  }

  open(step) {
    const { now, hands } = this;
    this.step = step;
    Object.assign(now, { spin: new Spin(), turned: QUARTER, volts: BATTERY / 3, high: true, time: 0, shown: 0 });
    for (const hand of Object.values(hands)) hand.now = null;
    this.table.classList.toggle("away", step === KIT);
    this.kit.classList.toggle("away", step !== KIT);
  }

  /** `ticks` are the lines that are ticked off. */
  update(ticks, seconds) {
    if (this.step === KIT) return;
    const { now, wires } = this;
    const set = table(this.step, ticks);
    const has = (name) => set.lies.has(name);
    now.time = set.taps || set.turns ? now.time + seconds : 0;
    const touches = set.taps && now.time % (ON + OFF) < ON;
    const goal = set.turns ? (1 - Math.cos((2 * Math.PI * now.time) / SWEEP)) / 2 : QUARTER;
    now.turned = follow(now.turned, goal, seconds * 5);
    this.knob.turn(now.turned * TURN);
    const pace = runs(set);
    const { duty } = clock(now.turned);
    if (pace === "slow") this.tick(seconds);
    const out = !pace ? 0 : pace === "fast" ? duty : Number(now.high); // how much of the time the clock's output is on, just now
    const motored = has("motorLow") && set.cells === 4;
    this.spin(motored && has("gateClock") && pace ? duty : null, motored && touches, seconds);
    wires.gateOpen.to(touches ? MEET : ENDS["end gate"]);
    wires.touch.to(touches ? MEET : ENDS["end plus"]);
    this.lies(set, { out, on: touches ? 1 : has("gateClock") ? out : 0, live: set.cells === 4 && has("plus") });
    this.lamp.shine(out ** 0.6 * 0.95);
    this.measure(set, out * HIGH, seconds);
    this.point(ticks);
    if (this.step === CLOCK) this.plan.show(set.lies, STEPS[CLOCK].lines.find((_, n) => !ticks.has(n))?.add ?? []);
  }

  /** The capacitor of the slow clock fills and empties between a third and two thirds of the battery. */
  tick(seconds) {
    const { now } = this;
    const { on, off } = clock(now.turned);
    const [low, high] = [BATTERY / 3, (2 * BATTERY) / 3];
    now.volts += ((high - low) * seconds) / (now.high ? on : -off);
    if (now.volts > high || now.volts < low) Object.assign(now, { high: now.volts < low, volts: Math.max(low, Math.min(high, now.volts)) });
  }

  /** The motor: on a clock that is too fast to be seen, or on a hand. */
  spin(duty, on, seconds) {
    const { spin } = this.now;
    if (duty === null) spin.step(on, seconds);
    else Object.assign(spin, { rpm: follow(spin.rpm, settled(1 / clock(this.now.turned, OHMS.fast).round, Math.round(duty * 50) / 50, 0).rpm, seconds * 3), amps: spin.need });
    this.motor.turn((this.now.angle += (spin.rpm / 60) * 2 * Math.PI * 0.2 * seconds)); // drawn five times slower
    this.flow.along(spin.amps > 0.02 && (on || duty !== null) ? this.way() : null);
    this.flow.move(90 * seconds);
  }

  /** From the battery's + through the motor and the MOSFET, and back. */
  way() {
    const { plus, feed, motorHigh, motorLow, out, minus } = this.wires;
    const line = (...all) => all.map((name) => `L${this.at(name).join(" ")}`).join("");
    const [, y] = this.at("E7");
    return `M${plus.start.join(" ")}${plus.forth}${line("P11")}${feed.forth}${line("C12")}${motorHigh.forth}${line("motor 2")}${motorLow.back}${line("E7")}V${y - 6 * MM}H${this.at("E8")[0]}V${y}${line("A8")}${out.forth}${line("N2")}${minus.back}`;
  }

  /** What is there and what is not, and the colour of each wire. */
  lies({ lies, cells: count }, { out, on, live }) {
    this.holder.fill(count > 0);
    this.node.classList.toggle("one-out", count === 3);
    const high = { minus: 0, out: 0, zero: 0, gateOpen: on, gateClock: (out * HIGH) / BATTERY, motorLow: 1 - on, both: this.now.volts / BATTERY };
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", live ? tint(high[name] ?? 1) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !lies.has(name));
    this.legend.classList.toggle("away", this.step !== CHIP);
    this.plan.node.classList.toggle("away", this.step !== CLOCK);
    this.large.motor.classList.toggle("away", !lies.has("motorLow") && this.step !== HAND);
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
  }

  /** The meter, and both probes with their cables. */
  measure({ dial, probes }, volts, seconds) {
    const { now, hands } = this;
    now.shown -= seconds;
    if (now.shown <= 0) Object.assign(now, { shown: LOOKS, reads: dial === "V" ? (probes ? volts : 0).toFixed(2) : "" });
    this.meter.dial(dial);
    this.meter.show(now.reads, "V");
    this.pens.classList.toggle("away", dial !== "V");
    Object.entries(hands).forEach(([colour, hand], n) => {
      const goal = probes ? this.at(probes[n]) : hand.wait;
      hand.now = hand.now ? hand.now.map((one, i) => follow(one, goal[i], seconds * 7)) : [...goal];
      hand.pen.node.setAttribute("transform", `translate(${hand.now.join(" ")})`);
      const [from, tail] = [this.at(`socket ${colour}`), [hand.now[0], hand.now[1] + hand.pen.tail[1]]];
      hand.lead.setAttribute("d", cable(from, [from[0], from[1] + 50 + 20 * n, tail[0], Math.min(tail[1] + 110 + 26 * n, 700), ...tail]).d);
    });
  }

  /** Spots where the first line is done that is not ticked off yet. */
  point(ticks) {
    const next = STEPS[this.step].lines.find((_, n) => !ticks.has(n));
    const spots = next ? places(next) : [];
    this.spots.forEach((spot, n) => {
      spot.classList.toggle("away", !spots[n]);
      if (!spots[n]) return;
      const [x, y] = this.at(spots[n]);
      spot.setAttribute("cx", x);
      spot.setAttribute("cy", y);
      spot.classList.toggle("on-dark", spots[n] === "cell");
    });
  }
}

/** Where a line of the list is done. */
function places({ add = [], take = [], cells: count, probes, taps, spots = [] }) {
  if (taps) return Object.keys(ENDS);
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one) || one.startsWith("motor"));
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes, ...(probes ?? []), ...spots])].slice(0, 8);
}

/** What one needs, by name and with what it is for, in three rows. */
function gather(words) {
  const at = (n) => 104 + (n % 4) * 197;
  const rows = [178, 414, 652]; // y of the names in each row
  const small = (node, n, y, size, wide, high) => svg("g", { transform: `translate(${at(n) - (wide * size) / 2} ${y - (high * size) / 2}) scale(${size})` }, node);
  const lying = (ohms, y) => place(resistor(ohms, 62, 16).node, at(8) - 74, y);
  const knobbed = knob({ gap: 24, down: 58, r: 38 });
  knobbed.turn(TURN * QUARTER);
  const names = ["board", "battery", "meter", "motor", "chip", "fet", "diode", "knob", "small", "can", "disc", "wires"];
  const loose = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${622 + n * 6} ${520 + n * 20}C${660 + n * 6} ${492 + n * 20} ${700 + n * 4} ${552 + n * 14} ${762 + n * 4} ${512 + n * 20}` })));
  return svg("g", { class: "kit" }, [4, 6, 10].map((n) => svg("circle", { class: "kit-new", cx: at(n), cy: n < 8 ? 314 : 548, r: 74 })),
    small(breadboard().node, 0, 92, 0.38, 480, 318), small(cells().node, 1, 80, 0.7, 190, 220), small(meter("").node, 2, 74, 0.5, 188, 322), small(gearMotor().node, 3, 88, 0.44, 402, 212),
    place(dip({ pitch: 22, apart: 66 }).node, at(4) - 33, 347), place(to220(4.8, "", 11).node, at(5), 376), [270, 312, 354].map((y) => place(diode(54, 30).node, at(6) - 57, y)), place(knobbed.node, at(7), 262),
    [OHMS.led, OHMS.led, OHMS.first, OHMS.leak].map((ohms, n) => lying(ohms, 504 + n * 34)), svg("g", { transform: `translate(${at(8) + 38} 606) scale(0.56)` }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node)),
    place(electrolytic({ wide: 66, high: 96, leg: 30, apart: 24, shorter: 10 }).node, at(9) - 12, 618), svg("g", { transform: `translate(${at(10)} 606) scale(0.82)` }, ceramic()), loose,
    names.map((name, n) => [text(at(n), rows[Math.floor(n / 4)], words[name][0]), text(at(n), rows[Math.floor(n / 4)] + 27, words[name][1], { class: "what-for" })]));
}
