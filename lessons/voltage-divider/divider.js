// The main picture: a source as tall as its volts, two resistors on each other, and from between them the middle wire to whatever hangs on it. The two
// resistors and their wire are those of ../drawing/middle.js. Here stands what comes on top of them: one resistor alone that lies flat, a pin and its
// limits, a light, a motor, a board. What a screen shows of all this stands in SCENES.

import { chip, sonar } from "../drawing/chip.js";
import { put, say, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { tower } from "../drawing/ladder.js";
import { Middle, SIDE, STACK, Stream } from "../drawing/middle.js";
import { led, place, resistor } from "../drawing/parts.js";
import { wheel } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { BOARD, FULL, LED, LIMITS, MOTOR, OWN, PAIR, SPINS, beside, digits, middle, short, withLight } from "./circuit.js";

export const SCENES = {
  "learn-1": { source: "sensor", hangs: "pin", limits: ["most"] },
  "learn-2": { source: "sensor", hangs: "pin", limits: ["most"] },
  "learn-3": { source: "sensor", hangs: "pin", limits: ["most"] },
  "learn-4": { source: "sensor", steps: true, goal: true, rings: true },
  "learn-5": { source: "sensor", spans: true },
  "learn-6": { source: "sensor", spans: true },
  "learn-7": { source: "sensor", hangs: "pin", limits: ["most", "least"] },
  "learn-8": { source: "charger", hangs: "pin", offers: true },
  "learn-9": { source: "charger", rings: true, slow: true },
  "learn-10": { source: "charger", rings: true, slow: true },
  "learn-11": { source: "charger", rings: true },
  "learn-12": { source: "charger", hangs: "motor", cells: true },
  "practice-0": { source: "battery", volts: 9, asks: true, spans: true },
  "practice-1": { source: "battery", volts: 12.6, hangs: "pin", limits: ["most"], high: true, counts: true }, // here the pin reads how many volts, so it feels 2.1 V too
  "practice-3": { source: "charger", hangs: "board" },
};

const [LEFT, TOP, BOTTOM, FOOT, TALL, TAIL] = [132, 62, 648, 604, 488, 202]; // of the loop, as in ../drawing/middle.js
const TURNS = 546; // x where the wire to a pin or a thing turns
const CHIP = { low: [598, 392], high: [598, 116] }; // where the chip stands: below its limits, or above them
const THING = { from: 392, to: 584 }; // y between which a light or a motor hangs at SIDE
const BENDS = 14; // so many are drawn at most, for 100 kΩ too
const FASTEST = 9; // beads a second. More of them cannot be followed
const START = 4.6; // V where the middle wire begins, when the second resistor has just been put in. As good as at 5 V, and the upper resistor can be seen
const EDGE = 0.86; // how far apart an LED's legs are in the picture
const SLAB = 26; // units that a resistor keeps when hardly any volts fall in it: squashed flat, but still there

const kilo = (ohms) => (ohms >= 1000 ? `${short(ohms / 1000)} kΩ` : `${ohms} Ω`);

export class Divider {
  state = {};
  now = null; // the middle that is seen

  constructor(words) {
    this.words = words;
    this.middles = Object.fromEntries([FULL, 9, 12.6].map((volts) => {
      const one = new Middle({ volts, cells: 0, bend: volts > 9 ? 5000 : 1000, beads: volts > 9 ? 3000 : 700, digits: 2, named: (ohms) => this.named(ohms), name: words.middle });
      for (const part of Object.values(one.parts)) {
        const { lay } = part;
        part.lay = (from, to, ohms) => lay(from, to, Math.min(ohms, BENDS * 100, (to[1] - from[1]) * 6)); // 200 kΩ, or a flattened one, would be all bends
      }
      return [volts, one];
    }));
    this.flat = flat();
    this.fed = fed(words.names);
    this.chip = chip(words.names.brain);
    this.light = light();
    this.motor = motor(words.names);
    this.board = board(words.names.board);
    this.things = { pin: this.chip, light: this.light, motor: this.motor, board: this.board };
    this.hook = svg("path", { class: "wire" });
    this.back = svg("path", { class: "wire", style: `stroke:${tint(0)}` });
    this.beads = new Stream();
    this.still = new Stream(); // in the wire back, while what hangs there takes nothing
    this.ring = svg("g", { class: "tag" }, svg("circle", { class: "tag-ring", cx: SIDE, cy: 626, r: 18 }), text(SIDE + 28, 636, "", { class: "amps", "text-anchor": "start" })); // how much what hangs there takes, as in middle.js for a resistor
    this.limits = Object.fromEntries(["most", "least"].map((name) => [name, limit(name, `${words.names[name]} ${LIMITS[name]} V`)]));
    this.steps = svg("path", { class: "steps-line" });
    this.goal = svg("g", { class: "goal" }, svg("path", { class: "goal-line" }), text(786, 0, "", { class: "goal-words", "text-anchor": "end" }));
    this.asked = text(0, 0, "", { class: "middle-height" });
    this.letters = [letter("V", "in"), letter("V", "out")];
    this.source = source(words.names);
    this.slots = slots();
    this.steam = [0, 1].map(() => waves({ count: 3, gap: 34 }));
    this.node = svg("svg", { class: "divider", viewBox: "0 0 800 700", role: "group" }, this.steps, this.goal, Object.values(this.limits).map((one) => one.node), this.hook, this.back, Object.values(this.middles).map((one) => one.node), this.flat.node, this.fed.node, this.slots,
      Object.values(this.things).map((one) => one.node), this.beads.node, this.still.node, this.ring, this.asked, this.letters, this.steam.map((one) => svg("g", {}, one.node)), this.source.node, this.motor.cells);
  }

  named(ohms) {
    if (!this.state.letters) return kilo(ohms);
    return ohms === this.state.upper ? "R₁" : "R₂";
  }

  open(key) {
    this.scene = SCENES[key];
    const { volts = FULL, hangs = null } = this.scene;
    this.state = { upper: PAIR[0], lower: PAIR[1], load: null, hangs, letters: false, told: false, fed: false, direct: false, chosen: true };
    this.now = this.middles[volts];
    this.now.battery.show(volts);
    this.now.show({ rings: Boolean(this.scene.rings), spans: Boolean(this.scene.spans), height: true });
    this.fresh = true;
  }

  /** Changes something, and the middle wire goes to its new height by itself. `jump` says that it is there at once. */
  set(what, jump = false) {
    Object.assign(this.state, what);
    if (jump) this.fresh = true;
  }

  /** The volts of the middle wire where it comes to rest. */
  get rests() {
    const { upper, lower, hangs, load } = this.state;
    if (!lower) return this.now.volts;
    if (hangs === "light") return withLight(this.now.volts, upper, lower);
    return middle(this.now.volts, upper, lower, load ?? this.held ?? Infinity);
  }

  /** What hangs there as so many Ω, or null. A light counts as so many at the height where the wire comes to rest. */
  get held() {
    const { hangs, upper, direct } = this.state;
    if (direct) return null; // it hangs on the source, not here
    if (hangs === "light") return this.rests / ((this.rests - LED.keeps) / LED.ohms);
    const enough = upper < 100; // from tiny resistors a motor and a board get enough, and start
    return { motor: enough ? 3 / SPINS : MOTOR, board: enough ? BOARD.awake : BOARD.asleep }[hangs] ?? null;
  }

  update(seconds) {
    const { now, scene, state } = this;
    const { upper, lower, hangs, letters, told, chosen } = state;
    const alone = !lower; // one resistor lies in the wire, and nothing flows
    if (this.wasAlone && !alone) now.height = START;
    this.wasAlone = alone;
    const pair = !alone && !state.fed && chosen;
    for (const one of Object.values(this.middles)) one.node.classList.toggle("away", one !== now || !pair);
    this.flat.node.classList.toggle("away", !alone);
    this.fed.node.classList.toggle("away", !state.fed);
    this.slots.classList.toggle("away", chosen);
    this.source.show(scene.source);
    if (pair) this.stack(seconds);
    if (alone) this.flat.show(upper);
    if (state.fed) this.fed.run(seconds);
    const height = alone ? now.volts : state.fed ? OWN : now.height;
    this.hang(hangs, chosen ? height : null, seconds);
    for (const [name, one] of Object.entries(this.limits)) one.show(scene.limits?.includes(name) ? now.y(LIMITS[name]) : null);
    this.mark(pair, height);
    const hot = pair && now.volts / (upper + (lower ?? 0)) > 0.5; // A
    this.steam.forEach(({ node, move }, n) => {
      node.parentNode.setAttribute("transform", `translate(${STACK + 50} ${n ? now.y(height * 0.22) : (now.y(height) + now.y(now.volts)) / 2}) rotate(90)`); // out of their right sides
      move(hot ? 3 : 0, seconds);
    });
    this.node.classList.toggle("hot", hot);
    this.asked.classList.toggle("away", !scene.asks || told);
    put(this.asked, 276, now.y(this.rests) + 46, "? V");
    this.letters.forEach((one, n) => {
      one.classList.toggle("away", !letters);
      one.setAttribute("transform", n ? `translate(276 ${now.y(height) + 46})` : `translate(84 ${now.y(now.volts) + 16})`);
    });
    this.node.classList.toggle("in-letters", letters);
    this.fresh = false;
  }

  /** The two resistors and their wire. */
  stack(seconds) {
    const { now, scene, state } = this;
    const { upper, lower, hangs } = state;
    const load = state.load ?? this.held;
    now.set({ upper, lower, load });
    now.node.classList.toggle("own-load", state.load === null);
    const amps = now.volts / (upper + beside(lower, load ?? Infinity));
    now.beads = Math.min(now.volts > 9 ? 3000 : 700, FASTEST / amps);
    now.digits = hangs === "light" ? 1 : digits(this.rests); // the 2 V of an LED are no exact number
    if (!scene.slow || hangs) now.height += (this.rests - now.height) * (1 - Math.exp(-seconds * 3)); // only where the text asks why it sinks one has to watch it
    if (this.fresh || Math.abs(now.height - this.rests) < 0.012) now.jump();
    now.show({ height: !(scene.asks && !state.told) && !state.letters });
    if (scene.asks) now.show({ spans: state.told });
    now.update(seconds);
    const y = now.y(now.height);
    const flat = FOOT - y < SLAB;
    if (flat) now.parts.lower.lay([STACK, y], [STACK, y + SLAB], 100);
    if (hangs) put(now.parts.lower.ohms, STACK - 54, FOOT - y < 60 ? (y + BOTTOM) / 2 + 10 : Math.max((y + FOOT) / 2 + 9, y + 99), kilo(lower), "end"); // on the other side there is a wire
    if (state.load === null) now.wires.middle.setAttribute("d", `M${TAIL} ${y}H${STACK}`); // from there on it is ours
    if (y > FOOT - 44) now.high.setAttribute("y", y - 70); // below it would stand on the wire back
    if (flat) now.rings[1].node.classList.add("away"); // no room for it, and hardly anything flows there
    for (const { node } of now.rings) say(node.querySelector("text"), node.querySelector("text").textContent.replace(/^([\d.]+) mA$/, (_, much) => (much >= 100 ? `${short(much / 1000)} A` : `${short(Number(much), hangs === "motor" ? 1 : undefined)} mA`)));
  }

  /** What hangs on the middle wire, and the wires to it and back. */
  hang(hangs, height, seconds) {
    const { now, scene, state } = this;
    for (const [name, one] of Object.entries(this.things)) one.node.classList.toggle("away", name !== hangs);
    const { fed, direct, upper } = state;
    const alone = Boolean((scene.cells && upper >= 100 && !direct) || (scene.offers && hangs !== "motor"));
    this.motor.cells.classList.toggle("away", !alone);
    this.motor.turn(seconds, alone ? 3 : 0, direct ? FULL : fed ? OWN : upper < 100 ? 3 : 0);
    const wired = hangs && height !== null;
    this.hook.classList.toggle("away", !wired);
    this.back.classList.toggle("away", !wired);
    for (const one of [this.beads, this.still]) one.node.classList.toggle("away", !wired);
    this.ring.classList.toggle("away", !wired || !scene.rings);
    if (hangs) this.arrange(hangs);
    if (hangs === "pin" && !wired) this.chip.read("? V");
    if (!wired) return;
    const from = fed ? [500, now.y(OWN)] : direct ? [STACK, TOP] : [state.lower ? STACK : STACK + 6, now.y(height)];
    const thing = this.things[hangs];
    const start = this.at(thing, thing.pin);
    const end = this.at(thing, thing.zero);
    const over = start[0] === SIDE && from[1] < start[1] - 12; // it hangs right below the middle wire
    const lead = [from, ...(over ? [[SIDE, from[1]]] : [[TURNS, from[1]], [TURNS, start[1]]]), start];
    const home = [end, [end[0], BOTTOM], [STACK, BOTTOM]];
    this.hook.setAttribute("d", line(lead));
    this.hook.style.stroke = tint(direct ? 1 : height / now.volts);
    this.back.setAttribute("d", line(home));
    const amps = this.takes(hangs, height);
    say(this.ring.lastChild, Math.abs(height - this.rests) < 0.012 ? `${short(amps * 1000, 1)} mA` : ""); // on the way there it would be much more
    const stands = amps < 1e-5; // a pin takes nothing: then the charge in its wires stands still, but it is there
    this.still.node.classList.toggle("away", !stands);
    if (stands) this.still.run([[end[0], end[1] + 4], [end[0], BOTTOM], [STACK + 18, BOTTOM]], 0);
    this.beads.run([...lead, ...(!stands ? [...(thing.inside ?? []).map((one) => this.at(thing, one)), ...home] : [])], amps * (fed || direct ? 12 : now.beads) * 36 * seconds);
    if (hangs === "pin") this.chip.read(`${short(height)} V`, height > LIMITS.most ? "over" : height >= LIMITS.least || scene.counts ? "noticed" : "low");
    if (hangs === "light") this.light.shine(Math.min(1, (amps / 0.012) * 3)); // dim, but to be seen
    if (hangs === "board") this.board.run(fed || height > 3, seconds);
  }

  /** The A that a thing takes at this height. */
  takes(hangs, height) {
    if (hangs === "light") return Math.max(0, height - LED.keeps) / LED.ohms;
    if (this.state.fed || this.state.direct) return hangs === "motor" ? SPINS : height / BOARD.awake;
    return this.held ? height / this.held : 0;
  }

  arrange(hangs) {
    const at = hangs === "pin" ? CHIP[this.scene.high ? "high" : "low"] : hangs === "board" ? CHIP.low : [SIDE, THING.from];
    this.things[hangs].place = at;
    this.things[hangs].node.setAttribute("transform", `translate(${at[0]} ${at[1]})`);
  }
  at({ place: [x, y] }, [dx, dy]) {
    return [x + dx, y + dy];
  }

  /** What helps to compare heights: a line at each kΩ, and the height that is looked for. */
  mark(pair, height) {
    const { now, scene, state: { upper, lower } } = this;
    const steps = scene.steps && pair ? Array.from({ length: (upper + lower) / 1000 + 1 }, (_, n) => (n * 1000 <= lower ? (n * 1000 * height) / lower : height + ((n * 1000 - lower) * (now.volts - height)) / upper)) : [];
    this.steps.setAttribute("d", steps.map((volts) => `M${STACK - 88} ${now.y(volts)}h44`).join(""));
    this.goal.classList.toggle("away", !scene.goal);
    if (!scene.goal) return;
    const wanted = (FULL * PAIR[1]) / (PAIR[0] + PAIR[1]);
    const [way, words] = this.goal.children;
    way.setAttribute("d", `M${STACK + 84} ${now.y(wanted)}H786`);
    put(words, 786, now.y(wanted) - 16, `${short(wanted)} V`, "end");
    this.node.classList.toggle("same", Math.abs(height - wanted) < 0.02);
  }
}

const line = (corners) => `M${corners.map((one) => one.join(" ")).join("L")}`;

/** A letter with a small word below it, such as V with "in", round (0, 0). */
const letter = (one, small) => svg("text", { class: "letter-sign", "text-anchor": small === "in" ? "end" : "middle" }, one, svg("tspan", { dy: 9, class: "letter-small" }, small));

/** One resistor that lies flat in the wire, because nothing falls in it, with the source before it. `show(ohms)`. */
function flat() {
  const [from, to, y] = [236, 420, FOOT - TALL];
  const cell = tower({ x: LEFT, foot: FOOT, volt: TALL / FULL, full: FULL });
  cell.show(FULL);
  const [part, before, back, beads] = [stretched(), svg("path", { class: "wire", d: `M${LEFT} ${y}H${from}`, style: `stroke:${tint(1)}` }), svg("path", { class: "wire", d: `M${LEFT} ${FOOT}V${BOTTOM}H${STACK}`, style: `stroke:${tint(0)}` }), new Stream()];
  const [ohms, rungs] = [text((from + to) / 2, y + 84, "", { class: "middle-ohms" }), [FULL, 0].map((volts) => text(LEFT - 44, volts ? y + 14 : FOOT + 4, `${volts} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(volts / FULL, true)}` }))];
  const sides = [186, 492].map((x) => text(x, y - 24, `${FULL} V`, { class: "side-volts", style: `fill:${tint(1, true)}` }));
  return {
    node: svg("g", { class: "flat" }, back, before, part.node, cell.node, rungs, ohms, sides, beads.node),
    show(size) {
      const inside = part.lay([from, y], [to, y], Math.min(size / 10, BENDS * 100));
      part.shade(1, 1);
      say(ohms, kilo(size));
      beads.run([[STACK, BOTTOM], [LEFT, BOTTOM], [LEFT, y], ...inside], 0);
    },
  };
}

/** A line at a height that matters to the pin. */
function limit(name, words) {
  const [way, says] = [svg("path", { class: "limit-line" }), text(0, 0, words, { class: "limit-says", "text-anchor": "start" })];
  const node = svg("g", { class: `limit ${name}` }, way, says);
  return {
    node,
    show(y) {
      node.classList.toggle("away", y === null);
      if (y === null) return;
      way.setAttribute("d", `M${TAIL} ${y}H582`);
      put(says, 594, y + 10, words, "start");
    },
  };
}

/** Where the two resistors will stand, as long as none is chosen. */
function slots() {
  const [top, mid] = [FOOT - TALL, FOOT - TALL * 0.5];
  const wire = (d, volts) => svg("path", { class: "wire", d, style: `stroke:${volts === null ? "var(--loose)" : tint(volts)}` });
  const cell = tower({ x: LEFT, foot: FOOT, volt: TALL / 12.6, full: 12.6 });
  cell.show(12.6);
  const beads = [[[LEFT, FOOT], [LEFT, TOP], [STACK, TOP], [STACK, top]], [[LEFT, FOOT + 18], [LEFT, BOTTOM], [STACK, BOTTOM], [STACK, FOOT]], [[STACK + 18, mid], [TURNS, mid], [TURNS, CHIP.high[1] + 60], [580, CHIP.high[1] + 60]]].map((corners) => {
    const one = new Stream();
    one.run(corners, 0);
    return one.node;
  });
  const box = (y, high) => [svg("rect", { class: "slot-box", x: STACK - 40, y, width: 80, height: high, rx: 12 }), text(STACK, y + high / 2 + 14, "?", { class: "slot-sign" })];
  return svg("g", { class: "slots" }, wire(`M${LEFT} ${top}V${TOP}H${STACK}V${top + 6}`, 1), wire(`M${STACK} ${FOOT - 6}V${BOTTOM}H${LEFT}V${FOOT}`, 0), wire(`M${STACK} ${mid - 22}V${mid + 22}M${STACK} ${mid}H${TURNS}V${CHIP.high[1] + 60}H586`, null), box(top + 8, mid - top - 32), box(mid + 24, FOOT - mid - 32), cell.node, beads,
    [12.6, 0].map((volts) => text(LEFT - 40, volts ? top + 14 : FOOT + 4, `${volts} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(volts ? 1 : 0, true)}` })));
}

/** Where the volts come from, at the upper left: a sensor, a charger or a battery. */
function source(names) {
  const icons = { sensor: place(sonar(42).node, 66, 38), charger: svg("g", { class: "charger" }, svg("path", { class: "charger-pins", d: "M44 22V8M64 22V8" }), svg("rect", { class: "charger-body", x: 32, y: 20, width: 44, height: 42, rx: 9 })), battery: svg("g", {}) };
  const name = text(150, 42, "", { class: "source-name", "text-anchor": "start" });
  return {
    node: svg("g", { class: "source" }, Object.values(icons), name),
    show(which) {
      for (const [one, node] of Object.entries(icons)) node.classList.toggle("away", one !== which);
      name.setAttribute("x", { sensor: 122, charger: 92, battery: 92 }[which]);
      say(name, names[which]);
    },
  };
}

/** An LED with its resistor, hanging from (0, 0) down to 0 V. */
function light() {
  const [lamp, long] = [led(), 112];
  const down = THING.to - THING.from;
  const foot = long + 24 + 44 * EDGE;
  return {
    node: svg("g", { class: "hung-light" }, svg("path", { class: "led-leg", d: `M0 ${long}V${long + 24}M0 ${foot}V${down}` }), place(resistor(LED.ohms, 84, 14).node, 0, 0, 90), svg("g", { transform: `translate(0 ${long + 24}) scale(${EDGE})` }, lamp.node)),
    pin: [0, 0], zero: [0, down],
    inside: [[0, long + 24], [52 * EDGE, long + 24], [52 * EDGE, foot], [0, foot]],
    shine: lamp.shine,
  };
}

/** The yellow motor's wheel, hanging from (0, 0). And the same on two cells of its own, at the upper right. `turn(seconds, own, hung)`: the V that each gets, once it turns. */
function motor(names) {
  const [hung, free] = [wheel(56), wheel(46)];
  const middle = (THING.to - THING.from) / 2;
  const angles = [0, 0];
  const cell = (x) => svg("g", { class: "lift" }, svg("rect", { x: x + 84, y: 33, width: 10, height: 18, rx: 3, fill: "var(--thing-dark)" }), svg("rect", { x, y: 22, width: 86, height: 40, rx: 9, fill: "var(--thing)" }), text(x + 14, 51, "−"), text(x + 70, 51, "+"));
  const cells = svg("g", { class: "own-cells", transform: "translate(510 8)" }, svg("path", { class: "wire plain", d: "M20 42H0V142H64M212 42H232V142H168" }), cell(20), cell(118), place(free.node, 116, 142), text(116, 222, names.cells, { class: "cells-words" }));
  return {
    node: svg("g", { class: "hung-motor" }, place(hung.node, 0, middle)),
    cells,
    pin: [0, middle - 50], zero: [0, middle + 50],
    inside: [[0, middle]],
    turn(seconds, ...volts) {
      [free, hung].forEach((one, n) => {
        angles[n] += seconds * volts[n] * 1.1;
        one.turn(angles[n]);
      });
    },
  };
}

/** A small board with Wi-Fi. `run(true)` starts it: its lamp is on, and it sends. */
function board(name) {
  const arcs = [18, 32, 46].map((r) => svg("path", { class: "wifi", d: `M${-r * 0.72} ${-r * 0.72}A${r} ${r} 0 0 1 ${r * 0.72} ${-r * 0.72}` }));
  const lamp = svg("circle", { class: "board-lamp", cx: 24, cy: 26, r: 8 });
  const node = svg("g", { class: "wifi-board" }, [60, 156].map((y) => svg("rect", { class: "leg", x: -26, y: y - 7, width: 30, height: 14, rx: 3 })), svg("rect", { class: "chip-body", width: 170, height: 184, rx: 10 }), svg("path", { class: "antenna", d: "M52 40V22H72V40H92V22H112V40H132V22H150" }), lamp,
    svg("rect", { class: "board-chip", x: 46, y: 62, width: 84, height: 62, rx: 6 }), text(94, 162, name, { class: "board-name" }), svg("g", { class: "arcs", transform: "translate(101 -4)" }, arcs));
  let clock = 0;
  return {
    node, pin: [-26, 60], zero: [-26, 156], inside: [[14, 60], [14, 156]],
    run(on, seconds) {
      clock += seconds;
      node.classList.toggle("runs", on);
      arcs.forEach((one, n) => (one.style.opacity = on ? 0.25 + 0.75 * Math.max(0, Math.sin(clock * 5 - n)) : 0));
    },
  };
}

/** A converter in the place of the two resistors: 5 V above, 0 V below, and at its side a steady 3.3 V. */
function fed(names) {
  const y = (volts) => FOOT - (volts / FULL) * TALL;
  const [x, top, foot] = [STACK, y(OWN) - 86, y(OWN) + 86];
  const cell = tower({ x: LEFT, foot: FOOT, volt: TALL / FULL, full: FULL });
  cell.show(FULL);
  const wire = (d, volts) => svg("path", { class: "wire", d, style: `stroke:${tint(volts / FULL)}` });
  const beads = [new Stream(), new Stream(), new Stream()];
  return {
    node: svg("g", { class: "fed" }, wire(`M${LEFT} ${y(FULL)}V${TOP}H${x}V${top}`, FULL), wire(`M${x} ${foot}V${BOTTOM}H${LEFT}V${FOOT}`, 0), svg("rect", { class: "converter", x: x - 84, y: top, width: 168, height: foot - top, rx: 12 }), text(x, y(OWN) - 8, names.converter, { class: "converter-name" }), text(x, y(OWN) + 40, `${OWN} V`, { class: "converter-volts" }), cell.node,
      [FULL, 0].map((volts) => text(LEFT - 44, y(volts) + (volts ? 14 : 4), `${volts} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(volts / FULL, true)}` })), beads.map((one) => one.node)),
    run(seconds) {
      const units = 2.4 * 36 * seconds;
      beads[0].run([[LEFT, FOOT], [LEFT, TOP], [x, TOP], [x, top]], units);
      beads[1].run([[x, BOTTOM], [LEFT, BOTTOM], [LEFT, FOOT]], units);
      beads[2].run([[x, foot + 14], [x, BOTTOM - 16]], 0); // hardly anything goes down there
    },
  };
}
