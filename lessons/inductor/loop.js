// The circuit: a battery, a coil with its field, and a switch. What happens when the switch opens is shown slowly, again and again. In the place of the
// switch there may be a chip, or two hands that hold the ends of the wire.

import { chip } from "../drawing/chip.js";
import { Fade, Flow, follow, pace, say, svg, text, tint } from "../drawing/draw.js";
import { arrow } from "../drawing/force.js";
import { pushing } from "../drawing/hand.js";
import { humps } from "../drawing/inductor.js";
import { glass, ladder } from "../drawing/ladder.js";
import { tag } from "../drawing/notes.js";
import { groundSign, zigzag } from "../drawing/symbols.js";
import { COIL, FULL, show, step } from "./jump.js";

const [LEFT, TOP, X, LOW, FOOT] = [132, 120, 520, 640, 572]; // the wires, and the foot of the battery
const [HIGH, LONG] = [190, 190]; // y where the coil begins, and how long it is
const [UPPER, LOWER] = [456, 546]; // y of the two contacts below the coil
const [OVER, BESIDE] = [300, 400]; // x of the two contacts of a switch above the coil
const NARROW = 450; // y where the resistor begins then, below the coil
const WOUND = humps(LONG, { high: 1.5, down: true });
const MOST = FULL / COIL.ohms; // A
const SLOW = 1; // s that stand for the 10 ms of τ
const CYCLE = { opens: 0.6, jumps: 2.2, ends: 4.2 }; // s: when the switch opens, how long the jump is shown, and when all begins again
const CUTS = new Set(["learn-0", "learn-8", "practice-1", "practice-3"]);

const star = () => svg("g", { class: "spark" }, svg("path", { d: Array.from({ length: 8 }, (_, n) => { const a = (n * Math.PI) / 4; return `M${(Math.cos(a) * 20).toFixed(1)} ${(Math.sin(a) * 20).toFixed(1)}L${(Math.cos(a) * 42).toFixed(1)} ${(Math.sin(a) * 42).toFixed(1)}`; }).join("") }));

export class Loop {
  now = { amps: 0, time: 0, lever: 0, run: -1 };

  constructor({ names }, state) {
    Object.assign(this, { names, state });
    this.battery = ladder({ x: LEFT, foot: FOOT, step: 100, count: 4, each: 1.5 });
    this.battery.show(4);
    const wire = () => svg("path", { class: "wire" });
    this.wires = { battery: wire(), upper: wire(), lower: wire(), back: wire() };
    [this.fall, this.inside] = [new Fade([330, 0], [450, 0]), new Fade([0, HIGH], [0, HIGH + LONG])];
    this.ohms = svg("g", {}, this.fall.node, glass(326, TOP - 30, 128, 60), svg("path", { class: "inner", stroke: this.fall.paint, d: `M330 ${TOP}${zigzag(120, 15)}` }), text(390, TOP - 46, `${COIL.ohms} Ω`));
    this.under = new Fade([0, NARROW], [0, NARROW + 120]);
    this.below = svg("g", {}, this.under.node, glass(X - 30, NARROW - 4, 60, 128, "upright"), svg("path", { class: "inner", stroke: this.under.paint, d: `M${X} ${NARROW}${zigzag(120, 15, { down: true })}` }), text(X + 46, NARROW + 70, `${COIL.ohms} Ω`, { "text-anchor": "start" }));
    this.field = svg("g", { class: "coil-field" }, [-1, 1].flatMap((side) => [44, 74, 108].map((far) => svg("ellipse", { cx: X + side * (far * 0.5 + 16), cy: HIGH + LONG / 2, rx: far * 0.5, ry: LONG / 2 - 30 + far * 0.62 }))));
    this.coil = svg("g", {}, this.inside.node, svg("path", { class: "coil-line", stroke: this.inside.paint, d: `M${X} ${HIGH}${WOUND}` }));
    this.lever = svg("path", { class: "coil-lever" });
    this.contacts = [0, 1].map(() => svg("circle", { class: "contact", r: 9 }));
    this.spark = star();
    this.brain = chip("chip");
    this.brain.node.setAttribute("transform", `translate(${X + 60} ${UPPER - 60})`);
    this.hands = svg("g", {}, [UPPER, LOWER].map((y) => svg("g", { transform: `translate(${X - 12} ${y}) rotate(90) scale(1.1)` }, pushing())));
    [this.against, this.word] = [arrow("own"), text(X + 158, HIGH + 200, "", { class: "loop-word" })];
    [this.spot, this.volts, this.here] = [svg("circle", { class: "loop-spot", cx: X, cy: UPPER - 36, r: 17 }), text(X + 66, UPPER - 14, "", { class: "loop-volts", "text-anchor": "start" }), text(X + 66, UPPER + 30, "", { class: "loop-word", "text-anchor": "start" })];
    this.signs = [["+", HIGH + LONG + 4], ["−", HIGH - 4]].map(([one, y]) => svg("g", { class: "coil-sign", transform: `translate(${X - 48} ${y})` }, svg("circle", { r: 23 }), text(0, 12, one))); // the current goes out below, so there is the + when it is cut
    this.deep = text(X + 30, TOP - 26, "", { class: "loop-word" }); // of the wire between a switch above and the coil
    this.amps = tag();
    this.amps.put(300, LOW, 300, 520, { wide: 190 });
    this.flow = new Flow();
    this.node = svg("svg", { class: "loop-picture", viewBox: "0 0 800 700", role: "group" }, this.field, Object.values(this.wires), this.battery.node, this.ohms, svg("g", { transform: `translate(${LEFT} ${LOW})` }, groundSign()), this.brain.node, this.below, this.coil, this.lever, this.contacts, this.flow.node, this.hands,
      this.spark, this.spot, this.volts, this.here, this.signs, this.deep, this.against.node, this.word, this.amps.node);
  }

  open(key) {
    this.key = key;
    this.cuts = CUTS.has(key);
    this.above = key === "practice-1"; // the switch is above the coil
    Object.assign(this.now, { amps: this.cuts ? MOST : 0, time: 0, lever: 0, run: this.state.run });
    const { above } = this;
    const set = (name, d) => this.wires[name].setAttribute("d", d);
    set("battery", above ? `M${LEFT} 172V${TOP}H${OVER}` : `M${LEFT} 172V${TOP}H326`);
    set("upper", above ? `M${BESIDE} ${TOP}H${X}V${HIGH}` : `M454 ${TOP}H${X}V${HIGH}`);
    this.ohms.style.display = above ? "none" : "";
    this.below.style.display = above ? "" : "none";
    this.amps.node.style.display = this.cuts ? "none" : "";
    const [[x1, y1], [x2, y2]] = above ? [[OVER, TOP], [BESIDE, TOP]] : [[X, LOWER], [X, UPPER]];
    this.hinge = [x1, y1];
    this.contacts.forEach((one, n) => (one.setAttribute("cx", n ? x2 : x1), one.setAttribute("cy", n ? y2 : y1)));
    this.lever.setAttribute("d", `M${x1} ${y1}L${x2} ${y2}`);
    this.spark.setAttribute("transform", `translate(${x2} ${y2})`);


  }

  /** What stands in the place of the switch. */
  get holds() {
    return this.key === "learn-8" ? this.state.breaks : this.key === "practice-3" ? "chip" : "contact";
  }

  update(seconds) {
    const { now, state, key, cuts, above, holds } = this;
    const waits = cuts && key !== "learn-8" && !state.tried; // the learner guesses first
    if (now.run !== state.run) Object.assign(now, { run: state.run, amps: 0, time: 0 });
    if (now.held !== holds) Object.assign(now, { held: holds, time: 0 });
    now.time = waits ? 0 : now.time + seconds;
    if (cuts && now.time > CYCLE.ends) now.time = 0;
    const since = now.time - CYCLE.opens;
    const phase = !cuts || since < 0 ? "closed" : since < CYCLE.jumps ? "jumps" : "over";
    const closed = phase === "closed" && (cuts || now.time > 0.5);
    now.amps = phase === "over" ? 0 : cuts ? MOST : closed ? step(now.amps, Math.min(0.1, seconds), SLOW, MOST) : 0;
    if (phase === "jumps") now.amps = MOST * (1 - since / CYCLE.jumps); // what is left of it leaps over
    const part = now.amps / MOST;
    const shift = { contact: 1, chip: 0, hand: 0 }[holds];
    now.lever = follow(now.lever, closed || !shift ? 0 : above ? -32 : 32, seconds * 14);

    // what stands where: colours are volts, and more than the battery's have the colour of the battery
    const mid = above ? (phase === "closed" ? 1 : 0) : closed ? 1 - part : 1; // of the upper end of the coil
    const low = above ? part : phase === "closed" ? (closed || holds !== "contact" ? 0 : 1) : 1; // of its lower end
    const paint = (one, value) => (one.style.stroke = tint(value));
    paint(this.wires.battery, 1);
    paint(this.wires.upper, mid);
    paint(this.wires.lower, low);
    paint(this.wires.back, 0);
    this.fall.set(1, mid);
    this.inside.set(mid, low);
    this.under.set(low, 0);
    this.wires.lower.setAttribute("d", `M${X} ${HIGH + LONG}V${above ? NARROW : UPPER}${holds === "chip" ? `H${X + 38}` : ""}`);
    this.wires.back.setAttribute("d", `M${LEFT} ${FOOT}V${LOW}H${X}${above ? `V${NARROW + 120}` : holds === "chip" ? `V${UPPER + 96}H${X + 38}` : `V${LOWER}`}`);
    this.lever.style.display = shift ? "" : "none";
    this.lever.setAttribute("transform", `rotate(${now.lever.toFixed(1)} ${this.hinge.join(" ")})`);
    for (const one of this.contacts) one.style.display = holds === "chip" ? "none" : "";
    this.brain.node.style.display = holds === "chip" ? "" : "none";
    this.hands.style.display = holds === "hand" ? "" : "none";
    this.field.style.opacity = (part * 0.95).toFixed(3);
    this.spark.style.opacity = phase === "jumps" && holds !== "chip" ? 0.4 + 0.6 * Math.abs(Math.sin(now.time * 17)) : 0;

    this.tells(phase, waits, part);
    this.run(seconds, phase, part);
  }

  /** The words beside it: the volts at the switch, which end of the coil is higher, and how hard it works against. */
  tells(phase, waits, part) {
    const { key, holds, names, cuts, above } = this;
    const jumps = phase === "jumps";
    const reads = !cuts || above ? "" : holds === "chip" ? "" : phase === "closed" ? "0 V" : jumps ? names.jumps : `${FULL} V`;
    say(this.volts, reads);
    say(this.here, reads ? names.here : "");
    this.volts.classList.toggle("over", jumps);
    this.spot.style.display = reads ? "" : "none";
    this.brain.read(waits ? "? V" : phase === "closed" ? "0 V" : jumps ? names.jumps : `${FULL} V`, jumps ? "over" : "low");
    say(this.deep, above && jumps ? names.under : "");
    for (const one of this.signs) one.style.display = above && jumps ? "" : "none";
    const push = key === "learn-2" && this.now.time > 0.5 && part < 0.88 ? 1 - part : 0;
    this.against.set(X + 158, HIGH + 166, 0, -150 * push);
    say(this.word, push ? names.against : "");
    this.amps.show(`${show(this.now.amps, 2)} A`);
  }

  /** One loop of beads, as long as there is a current. */
  run(seconds, phase, part) {
    const { flow, holds, above, now } = this;
    const out = holds === "chip" && !above ? `V${UPPER}H${X + 60}V${UPPER + 96}H${X}V${LOW}` : `V${LOW}`;
    flow.along(now.amps > 0.004 ? `M${LEFT} ${FOOT}V${TOP}H${X}V${HIGH}${WOUND}${out}H${LEFT}V${FOOT}` : null);
    flow.move(pace(now.amps) * (phase === "jumps" ? 0.35 : 1) * seconds);
  }
}
