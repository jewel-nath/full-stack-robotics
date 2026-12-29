// The screens on which one sees the MOSFET in its circuit: a brain's pin at its gate, a lamp above it, and what goes wrong there. The colour of a wire is its voltage, and white beads
// are the current. What is joined to nothing is grey.

import { chip } from "../drawing/chip.js";
import { Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { finger } from "../drawing/hand.js";
import { waves } from "../drawing/heat.js";
import { ladder, tower } from "../drawing/ladder.js";
import { lamp } from "../drawing/lamp.js";
import { mosfet, mosfetSign, to220 } from "../drawing/mosfet.js";
import { place, resistor } from "../drawing/parts.js";
import { batterySign } from "../drawing/symbols.js";
import { Water } from "../drawing/water.js";
import { FULL, GUARD, INNER, LAMP, PARTS, PIN, meet, resists, show, under } from "./mosfet.js";

const [LEFT, X, TOP, FOOT, LOW] = [112, 590, 84, 580, 644]; // the battery, the column of the lamp and the MOSFET, the upper wire, where the battery stands, and the lower wire
const STEP = 112; // units for one cell
const BREAKS = 0.8; // s until a pin dies that gives too much
const [REACH, HIGH] = [96, 90]; // of the MOSFET: how far its gate's end is from its middle, and half of its height
const CHIP = { x: 214, out: 196, pin: 60, zero: 156 }; // x of the brain, and where its two legs end that are used, from its corner

const wire = (d = "") => svg("path", { class: "wire", d });
const said = (x, y, words = "", kind = "loop-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const paint = (one, volts) => (one.style.stroke = volts === null ? "var(--loose)" : tint(volts / FULL));
const seen = (one, on) => (one.style.display = on ? "" : "none");
const share = (volts) => (volts === null ? null : volts / FULL);

/** A battery of four cells on the left. */
function battery() {
  const own = ladder({ x: LEFT, foot: FOOT, step: STEP, count: 4 });
  own.show(4, true);
  return own.node;
}

/** The brain, its used pin at the height `y`. */
function brain(name, y) {
  const own = chip(name);
  return { ...own, node: place(own.node, CHIP.x, y - CHIP.pin), pin: [CHIP.x + CHIP.out, y], zero: [CHIP.x + CHIP.out, y - CHIP.pin + CHIP.zero] };
}

/**
 * The circuit of most screens: battery, lamp, MOSFET, and a brain whose pin leads to the gate. With `under` the lamp sits below the MOSFET. `update({ gate, amps, high, low }, passed)`:
 * V at the gate, or null when nothing is joined to it, the lamp's A, and V at the upper and the lower end of the MOSFET.
 */
class Drive {
  constructor(names, { under: below = false, diode = false } = {}) {
    const [lit, part] = below ? [470, 262] : [168, 424]; // y of the lamp's upper wire, and of the middle of the MOSFET
    Object.assign(this, { below, lamp: lamp(), part: mosfet({ diode }), brain: brain(names.brain, part), flow: new Flow(), warm: waves({ count: 4, gap: 24 }) });
    const [top, foot] = [part - HIGH, part + HIGH];
    this.at = { lamp: lit, part, top, foot };
    const start = `M${LEFT} ${FOOT - 4 * STEP}V${TOP}H${X}`;
    const end = `V${LOW}H${LEFT}V${FOOT}`;
    this.wires = below
      ? { high: wire(`${start}V${top}`), middle: wire(`M${X} ${foot}V${lit}`), low: wire(`M${X} ${lit + 44}${end}`) }
      : { high: wire(`${start}V${lit}`), middle: wire(`M${X} ${lit + 44}V${top}`), low: wire(`M${X} ${foot}${end}`) };
    const [px, py] = this.brain.pin;
    this.gate = wire(`M${px} ${py}H${X - REACH}`);
    this.zero = wire(`M${this.brain.zero.join(" ")}h22V${LOW}`);
    paint(this.zero, 0);
    const inside = `M${LEFT} ${FOOT}V${TOP}H${X}V${lit}${this.lamp.way}`;
    this.ways = { through: inside + end, diode: `${inside}V${part - 54}h48V${part + 54}h-48${end}` };
    this.node = svg("g", {}, Object.values(this.wires), this.zero, this.gate, battery(), this.brain.node, place(this.lamp.node, X, lit), place(this.part.node, X, part), place(this.warm.node, X + 112, part + 30, 0), this.flow.node);
  }

  update({ gate, amps, high, low, turned = false, open = amps / LAMP.amps, charge, way = "through" }, passed) {
    const { wires, below } = this;
    paint(wires.high, FULL);
    paint(wires.middle, below ? low : high);
    paint(wires.low, 0);
    paint(this.gate, gate);
    this.part.show({ drain: share(turned ? low : high), source: share(turned ? high : low), gate: share(gate), open, charge, turned }, passed);
    this.lamp.shine((amps / LAMP.amps) ** 1.4);
    this.flow.along(this.ways[way]);
    seen(this.flow.node, amps > 0.002);
    this.flow.move(pace(amps) * passed);
    this.warm.move(((high - low) * amps) / 0.19, passed);
  }
}

/** The lamp straight on a pin, or a MOSFET between. */
function weak(names) {
  const own = new Drive(names);
  const [px, py] = own.brain.pin;
  const bare = { up: wire(`M${px} ${py}H484V120H${X}V168`), down: wire(`M${X} 212V${LOW}H${LEFT}V${FOOT}`) };
  const smoke = svg("g", { class: "chip-smoke" }, [[px - 26, 334, 11], [px + 4, 314, 15], [px + 34, 334, 10]].map(([cx, cy, r]) => svg("circle", { cx, cy, r })));
  const says = said(CHIP.x + 48, py - 88, "", "loop-says");
  const straight = svg("g", {}, Object.values(bare));
  own.node.prepend(straight);
  own.node.append(smoke, says);
  let age = 0;
  return {
    node: [own.node, said(X + 112, 280, names.lamp)],
    open: () => (age = 0),
    update(_, { way, signal }, passed) {
      const [pin, between] = [way === "pin", way === "between"];
      age = pin ? age + passed : 0;
      const dead = age > BREAKS;
      const { amps, on } = meet(PARTS.logic, between && signal ? PIN.volts : 0);
      own.update({ gate: signal ? PIN.volts : 0, amps: between ? amps : 0, high: on, low: 0 }, passed);
      for (const one of [own.wires.high, own.wires.middle, own.wires.low, own.gate, own.part.node.parentNode]) seen(one, between);
      seen(own.zero, pin || between);
      seen(straight, pin);
      paint(bare.up, dead ? null : PIN.volts);
      paint(bare.down, 0);
      own.brain.read(pin ? (dead ? "" : "500 mA?") : between ? (signal ? "5 V" : "0 V") : "20 mA", pin ? "over" : between && signal ? "noticed" : "low");
      if (pin) own.lamp.shine(dead ? 0 : 0.35);
      smoke.classList.toggle("on", dead);
      says.textContent = dead ? names.dead : "";
      says.classList.add("danger");
    },
  };
}

/** What is inside, large, beside the real part and its sign. The same as water: a tap that is opened by the pressure in a thin pipe. */
function legs(names) {
  const [part, real, sign, flow] = [mosfet(), to220(13, "", 9), mosfetSign(48), new Flow()];
  const [px, py, size] = [272, 350, 1.62];
  const ends = { up: wire(`M${px} 60V${py - HIGH * size}`), down: wire(`M${px} ${py + HIGH * size}V640`), gate: wire(`M36 ${py}H${px - REACH * size}`) };
  flow.along(`M${px} 60V640`);
  const [rx, ry] = [618, 330];
  const label = (n, words) => said(real.legs[n][0] + rx, ry + 34, words, "loop-volts");
  const labels = [said(px + 22, 86, names.drain, "loop-word", "start"), said(px + 22, 634, names.source, "loop-word", "start"), said(24, py - 26, names.gate, "loop-word", "start"), said(24, py + 44, "", "loop-word", "start")];
  const dry = svg("g", {}, Object.values(ends), place(part.node, px, py), flow.node, labels, place(real.node, rx, ry), ["G", "D", "S"].map((one, n) => label(n, one)), place(sign, 640, 520), ["D", "S"].map((one, n) => said(664, n ? 584 : 474, one)), said(570, 534, "G"), said(640, 636, names.sign));
  part.node.parentNode.setAttribute("transform", `translate(${px} ${py}) scale(${size})`);
  const water = new Water({ tank: "", pump: "", narrow: names.narrow, tap: "", count: ["", ""] }, () => {});
  water.begin({ tap: true });
  const thin = svg("path", { class: "thin-pipe" });
  const level = svg("path", { class: "thin-water" });
  const word = said(0, 0, names.thin);
  water.node.append(thin, level, word);
  let wide = 0;
  return {
    node: [dry, water.node],
    update(_, { charged, water: wet }, passed) {
      seen(dry, !wet);
      seen(water.node, wet);
      if (wet) {
        water.update({ cells: 4, ohms: 100, open: charged }, charged ? 90 * passed : 0, passed);
        const y = water.outlet;
        thin.setAttribute("d", `M316 ${y - 42}V24H430`);
        level.setAttribute("d", `M316 ${y - 42}V24H430`);
        level.style.stroke = charged ? tint(PIN.volts / FULL) : tint(0);
        put(word, 444, 34, names.thin, "start");
        return;
      }
      wide = follow(wide, charged ? 1 : 0, passed * 9);
      const { on } = meet(PARTS.logic, charged ? PIN.volts : 0);
      paint(ends.up, on);
      paint(ends.down, 0);
      paint(ends.gate, charged ? PIN.volts : 0);
      labels[3].textContent = charged ? "5 V" : "0 V";
      part.show({ drain: on / FULL, source: 0, gate: charged ? PIN.volts / FULL : 0, open: charged ? 1 : 0 }, passed);
      seen(flow.node, charged);
      flow.move(pace(LAMP.amps) * passed);
    },
  };
}

/** The gate's wire is pulled out. Then a finger may join the gate to + or to −, and 10 kΩ may lead its charge away. */
function keeps(names) {
  const own = new Drive(names);
  const [px, py] = own.brain.pin;
  const end = X - REACH; // x of the gate's end
  const [stub, loose, leak] = [wire(`M${end - 30} ${py}H${end}`), wire(`M${px} ${py}h26v44`), svg("g", {}, wire(`M${end - 14} ${py}V${LOW}`), place(resistor(10000, 92, 0).node, end - 14, py + 72, 90))];
  const hand = finger();
  const [drawn, where, ohms] = [svg("g", {}, hand), said(end - 86, py - 128, "", "loop-says", "end"), said(end + 14, py + 196, "10 kΩ", "loop-word", "start")];
  own.node.append(stub, loose, leak, ohms, drawn, where);
  let charge = PIN.volts;
  let touch = 0;
  return {
    node: [own.node],
    open: () => (charge = PIN.volts),
    update(_, { tried: answered, finger: on, leak: drains }, passed) {
      const tried = answered || Boolean(on) || drains; // whoever tries it at once pulls the wire out by that
      const joined = !tried;
      const goal = drains ? 0 : joined ? PIN.volts : on === "plus" ? FULL : on === "minus" ? 0 : charge;
      charge = follow(charge, goal, passed * 5);
      const { amps, on: rests } = meet(PARTS.logic, charge);
      own.update({ gate: charge, amps, high: rests, low: 0 }, passed);
      seen(own.gate, joined);
      for (const one of [stub, loose]) seen(one, tried);
      for (const one of [leak, ohms]) seen(one, drains);
      paint(stub, charge);
      paint(loose, PIN.volts);
      paint(leak.firstChild, 0);
      own.brain.read("5 V", "noticed");
      touch = follow(touch, tried && on ? 1 : 0, passed * 8);
      seen(drawn, tried && Boolean(on));
      drawn.setAttribute("transform", `translate(${end - 22} ${py - 10 - 60 * (1 - touch)}) rotate(180) scale(0.95)`);
      where.textContent = tried && on ? names[on === "plus" ? "fromPlus" : "fromMinus"] : "";
    },
  };
}

/** The brain has a battery of its own, and no wire leads from its − to that of the lamp. */
function apart(names) {
  const own = new Drive(names);
  const [x, foot] = [330, 238]; // of the brain's own source
  const cell = tower({ x, foot, volt: 26, full: FULL });
  cell.show(PIN.volts);
  const [zx, zy] = own.brain.zero;
  const link = wire(`M${zx} ${zy}h22V${LOW}`);
  const [asks, says] = [said(X - REACH - 40, own.at.part + 60, "", "loop-volts"), said(x + 46, foot - 60, names.own, "loop-word", "start")];
  own.zero.remove();
  own.node.append(link, cell.node);
  let time = 0;
  return {
    node: [own.node, asks, says],
    update(_, { ground }, passed) {
      time += passed;
      const { amps, on } = meet(PARTS.logic, ground ? PIN.volts : 0);
      own.update({ gate: ground ? PIN.volts : null, amps, high: on, low: 0, charge: ground ? PIN.volts / FULL : 0 }, passed);
      cell.node.style.opacity = ground ? 1 : 0.55 + 0.12 * Math.sin(time * 2);
      seen(link, ground);
      paint(link, 0);
      own.brain.read("5 V", "noticed");
      asks.textContent = ground ? "5 V" : "? V";
    },
  };
}

/** The lamp above the MOSFET, or below its source, which then rises with it. */
function lifted(names) {
  const both = { above: new Drive(names), below: new Drive(names, { under: true }) };
  const tags = Object.fromEntries(Object.entries(both).map(([kind, one]) => {
    const { top, foot } = one.at;
    const all = { gate: said(X - REACH - 12, one.at.part + 44, "", "loop-volts", "end"), source: said(X + 22, foot + 34, "", "loop-volts", "start"), drain: said(X + 22, top - 14, "", "loop-volts", "start") };
    one.node.append(...Object.values(all));
    return [kind, all];
  }));
  return {
    node: Object.values(both).map((one) => one.node),
    update(_, { sits }, passed) {
      for (const [kind, one] of Object.entries(both)) seen(one.node, kind === sits);
      const own = both[sits];
      const low = sits === "below";
      const now = low ? under(PARTS.logic, PIN.volts) : { ...meet(PARTS.logic, PIN.volts), source: 0 };
      own.update({ gate: PIN.volts, amps: now.amps, high: low ? FULL : now.on, low: now.source }, passed);
      own.brain.read("5 V", "noticed");
      tags[sits].gate.textContent = "5 V";
      tags[sits].source.textContent = `${show(now.source, 1)} V`;
      tags[sits].drain.textContent = low ? "6 V" : "";
    },
  };
}

/** The pin says 0 V all the time. Turned round, the diode inside lets the current through. */
function round(names) {
  const own = new Drive(names, { diode: true });
  const step = said(X + 92, own.at.part + 10, "", "loop-volts", "start");
  own.node.append(step);
  return {
    node: [own.node],
    update(_, { turned }, passed) {
      const amps = turned ? (FULL - INNER) / LAMP.ohms : 0;
      own.update({ gate: 0, amps, high: turned ? INNER : FULL, low: 0, turned, open: 0, way: "diode" }, passed);
      own.warm.move(0, passed);
      own.part.node.classList.toggle("by-diode", turned);
      own.brain.read("0 V", "low");
      step.textContent = turned ? `${INNER} V` : "";
    },
  };
}

/** The guard in the lower wire, its source towards the robot. The battery can be put in backwards. */
function guards(names) {
  const [part, flow, robot] = [mosfet({ diode: true, lies: true }), new Flow(), chip(names.robot)];
  const [px, rx, ry, low, down] = [214, 602, 220, 612, 540]; // x of the MOSFET, the corner of the robot, y of the lower wire, and x of the upright ones
  const cells = svg("g", {}, battery());
  const into = [rx - 26, ry + 60];
  const out = [rx - 26, ry + 156];
  const wires = {
    high: wire(`M${LEFT} ${FOOT - 4 * STEP}V${TOP}H${down}V${into[1]}H${into[0]}`), gate: wire(`M${px} ${TOP}V${low - REACH}`), right: wire(`M${out.join(" ")}H${down}V${low}H${px + HIGH}`), left: wire(`M${px - HIGH} ${low}H${LEFT}V${FOOT}`),
  };
  const inner = svg("g", { transform: `translate(${px} ${low}) rotate(90)` }, part.node); // its drain to the right, and turned over to the left
  const there = `M${LEFT} ${FOOT}V${TOP}H${down}V${into[1]}H${rx + 40}V${out[1]}H${down}V${low}`;
  const ways = { through: `${there}H${LEFT}V${FOOT}`, diode: `${there}H${px + 54}v48H${px - 54}v-48H${LEFT}V${FOOT}` };
  const says = [said(244, 330, "", "watts-word", "start"), said(244, 372, "", "loop-word", "start")];
  const { volts, watts } = resists(PARTS.logic.rows[1][1], GUARD.amps);
  let angle = 0;
  return {
    node: [Object.values(wires), cells, inner, place(robot.node, rx, ry), flow.node, says],
    open: () => (angle = 0),
    update(_, { reversed, begins }, passed) {
      const first = begins && !reversed;
      angle = follow(angle, reversed ? 180 : 0, passed * 9);
      cells.setAttribute("transform", `rotate(${angle.toFixed(1)} ${LEFT} ${FOOT - 2 * STEP})`);

      const step = first ? INNER : volts;
      paint(wires.high, reversed ? 0 : FULL);
      paint(wires.gate, reversed ? 0 : FULL);
      paint(wires.left, reversed ? FULL : 0);
      paint(wires.right, reversed ? 0 : step);
      part.show({ drain: reversed ? 1 : 0, source: reversed ? 0 : step / FULL, gate: reversed ? 0 : 1, open: reversed || first ? 0 : 1, turned: true }, passed);
      part.node.classList.toggle("by-diode", first);
      robot.read(reversed ? "0 V" : `${show(FULL - step)} V`, reversed ? "low" : "noticed");
      flow.along(ways[first ? "diode" : "through"]);
      seen(flow.node, !reversed);
      flow.move(pace(GUARD.amps) * passed * 0.7);
      says[0].textContent = reversed ? names.safe : `${show(step)} V`;
      says[1].textContent = reversed ? "" : first ? names.first : `× ${GUARD.amps} A = ${show(watts)} W`;
    },
  };
}

/** Four small circuits in signs. Only in one of them the pin can switch the lamp on and off. The one that was picked shows what it does. */
function four(names) {
  const all = ["below", "right", "turned", "apart"].map((kind, n) => {
    const [x, y] = [64 + (n % 2) * 376, 40 + (n > 1) * 336];
    const [col, high, low] = [x + 230, y, y + 250]; // the column of lamp and MOSFET
    const [bulb, part] = kind === "below" ? [y + 200, y + 76] : [y + 62, y + 172];
    const flip = kind === "turned" ? -1 : 1;
    const gate = part + 19 * flip;
    const glow = svg("circle", { class: "small-glow", cx: col, cy: bulb, r: 46 });
    const [[first, a], [second, b]] = kind === "below" ? [[part, 38], [bulb, 22]] : [[bulb, 22], [part, 38]]; // the middles of the upper and the lower one, and half of how high they are
    const lines = `M${x} ${y + 111}V${high}H${col}V${first - a}M${col} ${first + a}V${second - b}M${col} ${second + b}V${low}H${x}V${y + 139}`;
    const pin = [x + 100, y + 96];
    const node = svg("g", {}, glow, svg("path", { class: "sign-wire", d: `${lines}M${pin[0] + 74} ${gate}H${col - 38}${kind === "apart" ? "" : `M${pin[0] + 37} ${gate + 34}V${low}`}` }),
      svg("g", { class: "small-battery", transform: `translate(${x} ${y + 125})` }, batterySign({ many: false })), svg("circle", { class: "small-lamp", cx: col, cy: bulb, r: 22 }), svg("path", { class: "sign-wire", d: `M${col - 15} ${bulb - 15}l30 30m0 -30l-30 30` }),
      svg("g", { transform: `translate(${col} ${part}) scale(1 ${flip})` }, mosfetSign(38)), svg("rect", { class: "small-brain", x: pin[0], y: gate - 34, width: 74, height: 68, rx: 8 }), said(pin[0] + 37, gate + 9, names.pin, "small-pin"), said(col + 40, y + 34, "ABCD"[n], "small-name", "start"));
    const says = said(x + 120, low + 38, "", "loop-word");
    return { kind, glow, says, node: svg("g", {}, node, says) };
  });
  let time = 0;
  return {
    node: all.map((one) => one.node),
    update(_, { picked }, passed) {
      time += passed;
      all.forEach(({ kind, glow, says }, n) => {
        const mine = picked === n;
        const lit = { below: 0.3, right: time % 2 < 1 ? 0.85 : 0, turned: 0.75, apart: 0 }[kind];
        glow.style.opacity = mine ? lit : 0;
        says.textContent = mine ? names.does[kind] : "";
      });
    },
  };
}

/** A lamp that never goes out, and what a meter says about its MOSFET. After the right answer it has been turned round. */
function stays(names) {
  const own = new Drive(names);
  const lines = [names.atGate, names.onIt].map((words, n) => [said(196, 164 + n * 54, words, "loop-word", "start"), said(552, 164 + n * 54, "0.00 V", "loop-volts", "end")]);
  return {
    node: [own.node, lines],
    update(_, { told }, passed) {
      const amps = told ? 0 : (FULL - INNER) / LAMP.ohms;
      own.update({ gate: 0, amps, high: told ? FULL : INNER, low: 0, turned: !told, open: 0 }, passed);
      own.warm.move(0, passed);
      own.part.node.classList.toggle("hides", !told);
      own.brain.read("0 V", "low");
      lines[1][1].textContent = told ? "6.00 V" : `${INNER.toFixed(2)} V`;
    },
  };
}

export const LOOPS = { "learn-0": weak, "learn-1": legs, "learn-2": keeps, "learn-7": apart, "learn-8": lifted, "learn-9": round, "learn-10": guards, "practice-0": four, "practice-3": stays };
