// The servo tester with real parts on a table. What is ticked off in the text is done in the picture too, and a yellow spot shows where the next thing goes. What lies where stands in table.js.
// The last two steps have a table of their own: an old stepper.

import { ceramic, electrolytic } from "../drawing/capacitor.js";
import { diode } from "../drawing/diode.js";
import { dip } from "../drawing/dip.js";
import { follow, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { TURN, knob } from "../drawing/knob.js";
import { servo } from "../drawing/motors.js";
import { HOLES, breadboard, cable, cells, led, meter, place, probe, resistor } from "../drawing/parts.js";
import { BATTERY, HIGH, KIT as OHMS, clock, turnsTo } from "./motors.js";
import { Old } from "./old.js";
import { plan } from "./plan.js";
import { CHIP, CLOCK, KIT, LEGS, MEASURE, OLD, QUICK, SERVO, STEPS, THINGS, WIRES, runs, table } from "./table.js";

const PLACES = { board: [236, 14, 1.15], holder: [30, 44, 0.94], meter: [30, 366, 0.94] }; // x, y and size
const PITCH = 15 * PLACES.board[2]; // units from hole to hole
const [SERVO_AT, MM] = [[520, 568], 5.4]; // where its arm turns, and units for one mm of it
const LEAD = 5; // units of bare wire at each end of a part on the board
const PINS = [322, 652]; // where leg 1 of the large chip ends that says what its legs are
const BENDS = { // how each wire leaves its first end and comes to its second one
  plus: [22, 0, -20, -70], minus: [22, 6, -26, 40], zero: [0, 12, 0, -10], awake: [0, 10, 0, -8], supply: [4, 14, 4, -14], join: [-64, 60, -64, -60], both: [30, -12, 26, 12], wiper: [-30, 26, 30, 26], watched: [8, 24, -8, 24],
  servoPlus: [26, 120, 90, -30], servoMinus: [6, 90, 60, -40], order: [150, 110, 130, 60],
};
const SWEEP = 9; // s in which a hand turns the knob there and back
const LOOKS = 0.4; // s between two numbers of a meter
const PUSHED = -9; // degrees that a finger moves the arm

export class Bench {
  now = { turned: 0.5, angle: 0, time: 0, shown: 0, reads: "" };

  constructor({ names, kit: words, legs }) {
    Object.assign(this, { board: breadboard({ named: true, press: () => {} }), holder: cells(), meter: meter("VΩmA"), servo: servo(MM), lamp: led(), knob: knob({ gap: 2 * PITCH, down: 74, r: 42 }), push: arrow("own") });
    this.large = Object.fromEntries(Object.entries(PLACES).map(([name, [x, y, size]]) => [name, svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, this[name].node)]));
    this.driven = place(this.servo.node, ...SERVO_AT);
    this.parts = Object.fromEntries(Object.entries(THINGS).map(([name, one]) => [name, this.part(one)]));
    this.wires = Object.fromEntries(Object.entries(WIRES).map(([name, ends]) => [name, wire(...ends.map((one) => this.at(one)), BENDS[name])]));
    this.hands = Object.fromEntries(["red", "black"].map((colour, n) => [colour, { pen: probe(colour), lead: svg("path", { class: `lead ${colour}` }), wait: [246 + n * 26, 500 + n * 20], now: null }]));
    this.pens = svg("g", {}, Object.values(this.hands).map(({ lead, pen }) => [lead, pen.node]));
    this.spots = Array.from({ length: 8 }, () => svg("circle", { class: "next-spot" }));
    this.legend = place(dip({ pitch: 122, apart: 112, name: "NE555", names: legs }).node, ...PINS);
    this.plan = plan(names);
    this.kit = gather(words);
    this.old = new Old(names);
    const { knob: turning, chip, ...lying } = this.parts;
    this.table = svg("g", {}, Object.values(this.large), chip, turning, Object.values(lying), Object.values(this.wires).map((one) => one.node), this.driven, this.push.node, this.legend, this.plan.node, this.pens, this.spots);
    this.node = svg("svg", { class: "bench", viewBox: "0 0 800 700", role: "group" }, this.table, this.kit, this.old.node);
  }

  /** The place of a hole or of an end on the table. */
  at(name) {
    const on = (thing, [x, y]) => {
      const [left, top, size] = PLACES[thing];
      return [left + size * x, top + size * y];
    };
    if (name.startsWith("battery")) return on("holder", this.holder[name.endsWith("+") ? "plus" : "minus"]);
    if (name === "cell") return on("holder", this.holder.middles[0]);
    if (name === "servo arm") return [SERVO_AT[0], SERVO_AT[1] - 12 * MM];
    if (name.startsWith("servo")) return this.servo.ends[["servo −", "servo +", "servo signal"].indexOf(name)].map((one, n) => one + SERVO_AT[n]);
    if (name.startsWith("socket")) return on("meter", this.meter.sockets[name.endsWith("black") ? "COM" : "VΩmA"]);
    return on("board", this.board.at(name));
  }

  part({ kind, ohms, legs }) {
    const [a, b] = legs.map((one) => this.at(one));
    if (kind === "ohms") return lay((long, before) => resistor(ohms, long, before), a, b, 52);
    if (kind === "diode") return lay(diode, a, b, 36);
    if (kind === "chip") return place(dip({ pitch: PITCH, apart: a[1] - this.at(LEGS[4])[1] }).node, ...a);
    if (kind === "knob") return place(this.knob.node, ...b);
    if (kind === "led") return svg("g", {}, svg("path", { class: "led-leg", d: `M${a[0]} 392V${a[1]}M${b[0]} 392V${b[1]}` }), svg("g", { transform: `translate(${a[0]} 390) rotate(90) scale(${PITCH / 44} ${-PITCH / 44})` }, this.lamp.node));
    if (kind === "can") return place(electrolytic({ wide: 60, high: 78, leg: 396 - a[1], apart: a[0] - b[0], shorter: b[1] - a[1] }).node, ...a, 180); // its legs come from below, so that its body lies free of the board
    return svg("g", {}, svg("path", { class: "can-leg", d: `M${a[0]} ${a[1]}V404M${b[0]} ${b[1]}V404` }), svg("circle", { class: "ceramic-body", cx: (a[0] + b[0]) / 2, cy: 420, r: 21 }), text((a[0] + b[0]) / 2, 428, "104", { class: "leg-word" }));
  }

  open(step) {
    this.step = step;
    Object.assign(this.now, { turned: 0.5, angle: 0, time: 0, shown: 0 });
    for (const hand of Object.values(this.hands)) hand.now = null;
    this.table.classList.toggle("away", step === KIT || step >= OLD);
    this.kit.classList.toggle("away", step !== KIT);
    this.old.node.classList.toggle("away", step < OLD);
    this.old.open(step);
  }

  /** `ticks` are the lines that are ticked off, `tried` says whether the question is answered, and `told` whether rightly. */
  update(ticks, seconds, { tried, told }) {
    if (this.step === KIT) return;
    if (this.step >= OLD) return void this.old.update(ticks, seconds, tried);
    const { now } = this;
    const set = table(this.step, ticks);
    now.time = set.turns || set.pushes ? now.time + seconds : 0;
    now.turned = follow(now.turned, set.turns ? (1 - Math.cos((2 * Math.PI * now.time) / SWEEP)) / 2 : 0.5, seconds * 5);
    this.knob.turn(now.turned * TURN);
    const rest = runs(set);
    const { on, round, mean } = rest ? clock(now.turned, rest) : { on: 0, round: 1, mean: 0 };
    const held = set.pushes ? PUSHED + 0.9 * Math.sin(now.time * 38) : 0;
    if (rest && set.lies.has("order")) now.angle = follow(now.angle, turnsTo(on) + held, seconds * 9);
    this.servo.turn(now.angle);
    this.pushes(set.pushes);
    this.lies(set, { out: (on / round) * (HIGH / BATTERY), live: set.cells === 4 && set.lies.has("plus") });
    this.lamp.shine(rest ? (on / round) ** 0.6 : 0);
    const asks = (this.step === MEASURE && !told) || (this.step === QUICK && set.lies.has("quick") && !tried); // what is still to be foretold
    this.measure(set, asks ? null : mean, seconds);
    this.point(ticks);
    if (this.step === CLOCK || this.step === MEASURE) this.plan.show(set.lies, STEPS[this.step].lines.find((_, n) => !ticks.has(n))?.add ?? []);
  }

  /** The finger at the arm: an arrow from its side. */
  pushes(on) {
    const angle = (this.now.angle * Math.PI) / 180;
    const [x, y] = [SERVO_AT[0] + 13 * MM * Math.sin(angle), SERVO_AT[1] - 13 * MM * Math.cos(angle)];
    this.push.set(x + 88, y, on ? -72 : 0, 0);
  }

  /** What is there and what is not, and the colour of each wire. */
  lies({ lies, cells: count }, { out, live }) {
    this.holder.fill(count > 0);
    this.node.classList.toggle("one-out", count === 3);
    const part = { minus: 0, zero: 0, servoMinus: 0, wiper: 0.5, both: 0.5, watched: 0.5, order: out }; // the capacitor's volts go up and down between a third and two thirds
    for (const [name, { node }] of Object.entries(this.wires)) {
      node.classList.toggle("in", lies.has(name));
      node.style.setProperty("--own", live ? tint(part[name] ?? 1) : "var(--loose)");
    }
    for (const [name, one] of Object.entries(this.parts)) one.classList.toggle("away", !lies.has(name));
    this.legend.classList.toggle("away", this.step !== CHIP);
    this.plan.node.classList.toggle("away", (this.step !== CLOCK && this.step !== MEASURE) || lies.has("plus")); // then the meter's leads lie there
    this.driven.classList.toggle("away", this.step < SERVO);
    this.board.use([...lies].flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one)));
  }

  /** The meter, and both probes with their cables. */
  measure({ dial, probes }, volts, seconds) {
    const { now, hands } = this;
    now.shown -= seconds;
    if (now.shown <= 0) Object.assign(now, { shown: LOOKS, reads: dial !== "V" ? "" : volts === null ? "?" : volts.toFixed(2) });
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
function places({ add = [], take = [], cells: count, probes, spots = [] }) {
  const holes = (add.length ? add : take).flatMap((name) => THINGS[name]?.legs ?? WIRES[name]).filter((one) => HOLES.includes(one));
  return [...new Set([...(count === undefined ? [] : ["cell"]), ...holes, ...(probes ?? []), ...spots])].slice(0, 8);
}

function wire(a, b, [x1, y1, x2, y2]) {
  const line = svg("path", { pathLength: 1, d: cable(a, [a[0] + x1, a[1] + y1, b[0] + x2, b[1] + y2, ...b]).d });
  return { node: svg("g", { class: "cable" }, line) };
}

/** A part between its two holes, `most` units long at the most. */
function lay(draw, [x1, y1], [x2, y2], most) {
  const far = Math.hypot(x2 - x1, y2 - y1);
  const long = Math.min(most, far - 2 * LEAD);
  return svg("g", {}, svg("path", { class: "resistor-lead", d: `M${x1} ${y1}L${x2} ${y2}`, "stroke-width": 3 }), place(draw(long, (far - long) / 2).node, x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI));
}

/** What one needs, by name and with what it is for, in three rows. What is new lies on a pale round. */
function gather(words) {
  const at = (n) => 104 + (n % 4) * 197;
  const rows = [178, 414, 652]; // y of the names in each row
  const small = (node, n, y, size, wide, high) => svg("g", { transform: `translate(${at(n) - (wide * size) / 2} ${y - (high * size) / 2}) scale(${size})` }, node);
  const lying = (ohms, n, y, aside = 0) => place(resistor(ohms, 62, 16).node, at(n) - 47 + aside, y);
  const knobbed = knob({ gap: 24, down: 58, r: 38 });
  knobbed.turn(TURN / 2);
  const names = ["board", "battery", "meter", "servo", "chip", "knob", "diode", "small", "large", "can", "disc", "wires"];
  const loose = [0, 1, 2, 3].map((n) => svg("g", { class: "loose", "data-volts": "loose" }, svg("path", { d: `M${622 + n * 6} ${520 + n * 20}C${660 + n * 6} ${492 + n * 20} ${700 + n * 4} ${552 + n * 14} ${762 + n * 4} ${512 + n * 20}` })));
  const turned = servo(3.6);
  return svg("g", { class: "kit" }, [[3, 78], [8, 548]].map(([n, y]) => svg("circle", { class: "kit-new", cx: at(n), cy: y, r: 74 })),
    small(breadboard().node, 0, 92, 0.38, 480, 318), small(cells().node, 1, 80, 0.7, 190, 220), small(meter("").node, 2, 74, 0.5, 188, 322), place(turned.node, at(3) - 20, 96),
    place(dip({ pitch: 22, apart: 66 }).node, at(4) - 33, 347), place(knobbed.node, at(5), 262), place(diode(54, 30).node, at(6) - 57, 314),
    [OHMS.led, OHMS.first, OHMS.fixed].map((ohms, n) => lying(ohms, 7, 272 + n * 38, -22)), svg("g", { transform: `translate(${at(7) + 62} 336) scale(0.56)` }, svg("path", { class: "led-leg", d: "M0 0V44M44 0V26" }), svg("g", { transform: "rotate(-90)" }, led().node)),
    [OHMS.slow, OHMS.quick].map((ohms, n) => lying(ohms, 8, 526 + n * 44)), place(electrolytic({ wide: 66, high: 96, leg: 30, apart: 24, shorter: 10 }).node, at(9) - 12, 618), svg("g", { transform: `translate(${at(10)} 606) scale(0.82)` }, ceramic()), loose,
    names.map((name, n) => [text(at(n), rows[Math.floor(n / 4)], words[name][0]), text(at(n), rows[Math.floor(n / 4)] + 30, words[name][1], { class: "what-for" })]));
}
