// The screens on which one sees the diode in its circuit: a robot whose battery is in backwards, the way that is open one way only, where the volts stand
// then, and the questions of Practice. The colour of a wire is its voltage, and white beads are the current.

import { chip } from "../drawing/chip.js";
import { diode, diodeSign } from "../drawing/diode.js";
import { Flow, follow, pace, put, svg, text, tint } from "../drawing/draw.js";
import { ladder } from "../drawing/ladder.js";
import { waves } from "../drawing/heat.js";
import { table, tag } from "../drawing/notes.js";
import { led, meter, place, probe, resistor } from "../drawing/parts.js";
import { robot, wheel } from "../drawing/robot.js";
import { stretched } from "../drawing/stretch.js";
import { batterySign, zigzag } from "../drawing/symbols.js";
import { Walk } from "../drawing/walk.js";
import { Water } from "../drawing/water.js";
import { FULL, PARTS, ROBOT, SAVER, guard, settle, show } from "./diode.js";

const [LEFT, RIGHT, TOP, FOOT, LOW] = [132, 604, 96, 580, 640]; // the loop, and where the battery stands
const STEP = 108; // units for one cell
const BREAKS = 0.7; // s until a chip dies that gets its volts the wrong way
const TURNS = 9; // how fast a part turns round, as a share a second

const wire = (d = "") => svg("path", { class: "wire", d });
const said = (x, y, words = "", kind = "loop-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const paint = (one, part) => (one.style.stroke = part === null ? "var(--loose)" : tint(part));

/** Four cells that can be turned round as one: their colours and signs go with them. */
function battery() {
  const own = ladder({ x: LEFT, foot: FOOT, step: STEP, count: 4 });
  own.show(4, true);
  const node = svg("g", {}, own.node);
  let angle = 0;
  return {
    node,
    turn(on, passed) {
      angle = follow(angle, on ? 180 : 0, passed * TURNS);
      node.setAttribute("transform", `rotate(${angle.toFixed(1)} ${LEFT} ${FOOT - 2 * STEP})`);
    },
  };
}

/** The real part in a level wire, its middle at (x, y). Turned round, its stripe is on the left. */
function guarding(x, y, long = 104) {
  const own = diode(long, 0);
  const node = svg("g", {}, svg("g", { transform: `translate(${-own.long / 2} 0)` }, own.node));
  let angle = 0;
  return {
    node,
    turn(on, passed) {
      angle = follow(angle, on ? 180 : 0, passed * TURNS);
      node.setAttribute("transform", `translate(${x} ${y}) rotate(${angle.toFixed(1)})`);
    },
  };
}

/** A robot, its battery and the chip that feeds its motors. `turned` and `guard` are what the learner did. */
function backwards(names) {
  const CHIP = [546, 236];
  const [cells, part, brain, car, flow] = [battery(), guarding(318, TOP), chip(names.chip), robot(), new Flow()];
  const [inX, inY, outY] = [CHIP[0] + brain.pin[0], CHIP[1] + brain.pin[1], CHIP[1] + brain.zero[1]];
  const wires = { first: wire(`M${LEFT} ${FOOT - 4 * STEP}V${TOP}H318`), second: wire(`M318 ${TOP}H${inX - 50}V${inY}H${inX}`), back: wire(`M${inX} ${outY}H${inX - 50}V${LOW}H${LEFT}V${FOOT}`) };
  const says = said(CHIP[0] + 85, CHIP[1] + 226, "", "loop-says");
  const smoke = svg("g", { class: "chip-smoke" }, [[50, -14, 11], [84, -30, 15], [118, -12, 10]].map(([cx, cy, r]) => svg("circle", { cx, cy, r })));
  flow.along(`M${LEFT} ${FOOT}V${TOP}H${inX - 50}V${inY}H${inX + 60}V${outY}H${inX - 50}V${LOW}H${LEFT}V${FOOT}`); // under the chip nobody sees it
  let [age, angle] = [0, 0];
  return {
    node: [Object.values(wires), cells.node, part.node, svg("g", { transform: `translate(322 ${LOW - 64}) scale(1.08)` }, car.node), svg("path", { class: "floor", d: `M206 ${LOW - 64}H440` }), flow.node, place(svg("g", {}, brain.node, smoke), ...CHIP), says],
    update(_, { turned, guard: safe }, passed) {
      age = turned && !safe ? age + passed : 0;
      const dead = age > BREAKS;
      const runs = !turned;
      const gets = safe ? guard("rect", ROBOT.amps).left : FULL;
      cells.turn(turned, passed);
      part.turn(false, passed);
      part.node.style.display = safe ? "" : "none";
      paint(wires.first, turned ? 0 : 1);
      paint(wires.second, turned ? (safe ? 1 : 0) : gets / FULL);
      paint(wires.back, turned ? 1 : 0);
      brain.read(turned ? (safe ? "0 V" : "−6 V") : `${show(gets, 1)} V`, turned && !safe ? "over" : "low");
      smoke.classList.toggle("on", dead);
      put(says, CHIP[0] + 85, CHIP[1] + 226, dead ? names.broken : turned && safe ? names.safe : runs ? names.runs : "");
      says.classList.toggle("danger", dead);
      flow.node.style.display = runs ? "" : "none";
      flow.move(pace(ROBOT.amps) * passed);
      car.turn((angle += runs ? passed * 2.2 * (gets / FULL) : 0));
    },
  };
}

/** A diode and a motor on a battery. The same as water has a flap in its pipe. */
function oneWay(names) {
  const [cells, part, flow, own] = [battery(), guarding(368, TOP, 150), new Flow(), wheel(62)];
  const wires = { first: wire(`M${LEFT} ${FOOT - 4 * STEP}V${TOP}H368`), second: wire(`M368 ${TOP}H${RIGHT}V330`), back: wire(`M${RIGHT} 330V${LOW}H${LEFT}V${FOOT}`) };
  const sign = svg("g", {}, diodeSign(34));
  flow.along(`M${LEFT} ${FOOT}V${TOP}H${RIGHT}V${LOW}H${LEFT}V${FOOT}`);
  const lamp = svg("g", { transform: "translate(346 520) scale(0.8)" }, svg("path", { class: "led-leg", d: "M0 0V74M44 0V44" }), svg("g", { transform: "rotate(-90)" }, led().node)); // its long leg is on the left
  const dry = svg("g", {}, Object.values(wires), lamp, said(330, 572, names.long, "loop-word", "end"), cells.node, svg("path", { class: "sign-wire", d: "M278 262H458" }), sign, said(368, 336, names.sign), part.node, svg("g", { transform: `translate(${RIGHT} 330)` }, own.node), said(RIGHT - 84, 340, names.motor, "loop-word", "end"), flow.node);
  const water = new Water({ tank: "", pump: "", narrow: names.narrow, tap: "", count: ["", ""] }, () => {});
  water.begin();
  const [at, high] = [370, FOOT + 24 - 4 * 122 - 25]; // the middle of the valve, on the pipe from the tank
  const flap = svg("path", { class: "flap", d: `M0 0V46` });
  const spring = svg("path", { class: "spring" });
  const inner = svg("g", {}, svg("path", { class: "valve-stop", d: "M-24 26v-12" }), spring, svg("g", { transform: "translate(-12 -23)" }, flap)); // it opens to the right, and turned round to the left
  const valve = svg("g", {}, svg("rect", { class: "valve-case", x: at - 62, y: high - 40, width: 124, height: 80, rx: 16 }), svg("rect", { class: "valve-room", x: at - 62, y: high - 26, width: 124, height: 52 }), svg("rect", { class: "valve-water" }), inner);
  const room = valve.querySelector(".valve-water");
  const drops = water.flow.node;
  water.node.append(valve, drops);
  water.node.append(said(at, high - 58, names.flap));
  let [angle, open] = [0, 0];
  return {
    node: [dry, water.node],
    update(_, { reversed, water: wet }, passed) {
      dry.style.display = wet ? "none" : "";
      water.node.style.display = wet ? "" : "none";
      const amps = reversed ? 0 : 0.16;
      open = follow(open, reversed ? 0 : 1, passed * TURNS);
      if (wet) {
        water.update({ cells: 4, ohms: 100, open: !reversed }, pace(amps) * 1.6 * passed, passed);
        water.flow.hole = null;
        drops.style.display = reversed ? "none" : "";
        flap.setAttribute("transform", `rotate(${(-62 * open).toFixed(1)})`);
        inner.setAttribute("transform", `translate(${at} ${high}) scale(${reversed ? -1 : 1} 1)`);
        for (const [name, value] of Object.entries({ x: at - 62, y: high - 26, width: reversed ? 70 : 124, height: 52 })) room.setAttribute(name, value);
        room.style.fill = tint(1);
        spring.setAttribute("d", `M52 -4L${(-6 + 42 * open).toFixed(1)} ${(4 - 10 * open).toFixed(1)}`);
        return;
      }
      cells.turn(false, passed);
      part.turn(reversed, passed);
      sign.setAttribute("transform", `translate(368 262) scale(${(2 * open - 1).toFixed(3)} 1)`);
      paint(wires.first, 1);
      paint(wires.second, reversed ? 0 : (FULL - 0.8) / FULL);
      paint(wires.back, 0);
      flow.node.style.display = reversed ? "none" : "";
      flow.move(pace(amps) * 1.6 * passed);
      own.turn((angle += amps * passed * 22));
    },
  };
}

/** What the rolled-out loop needs beside a battery: a diode that lets nothing through, and a resistor in which nothing falls. */
const KINDS = {
  stop() {
    const [high, low] = [wire(), wire()];
    const sign = svg("g", {}, diodeSign(30));
    return {
      node: svg("g", {}, high, low, sign), says: [-4, 0],
      lay(x, from, to, [a, b]) {
        const middle = (from + to) / 2;
        for (const [one, d, part] of [[high, `M${x} ${from}V${middle}`, a], [low, `M${x} ${middle}V${to}`, b]]) {
          one.setAttribute("d", d);
          paint(one, part);
        }
        sign.setAttribute("transform", `translate(${x} ${middle}) rotate(-90)`);
        return [[x, from], [x, to]];
      },
    };
  },
  level({ ohms }) {
    const node = svg("g", {}, resistor(ohms, 96, 0).node);
    return { node, says: null, lay: (x, from) => (node.setAttribute("transform", `translate(${x - 48} ${from})`), [[x - 48, from], [x + 48, from]]) };
  },
};

/** The question: the loop with a diode that is in backwards. The answer: the same loop, rolled out. */
function stands(names) {
  const [cells, part] = [battery(), guarding(368, TOP, 130)];
  part.turn(true, 9);
  const ohms = stretched();
  ohms.lay([RIGHT, 230], [RIGHT, 480], SAVER);
  ohms.shade();
  const asked = svg("g", {}, wire(`M${LEFT} ${FOOT - 4 * STEP}V${TOP}H368`), wire(`M368 ${TOP}H${RIGHT}V230M${RIGHT} 480V${LOW}H${LEFT}V${FOOT}`), cells.node, part.node, ohms.node, said(368, 176, "? V", "loop-volts"), said(RIGHT - 62, 366, "? V", "loop-volts", "end"), said(RIGHT + 58, 366, `${SAVER} Ω`, "loop-word", "start"));
  const walk = new Walk({ ends: names.ends, kinds: KINDS, foot: 590, unit: 78 });
  walk.beads.style.display = "none"; // nothing flows
  walk.lay([{ kind: "cells", count: 4, volts: FULL }, { kind: "stop", volts: -FULL, name: "" }, { kind: "level", volts: 0, ohms: SAVER, name: "0 V" }], { rolled: true });
  return {
    node: [asked, walk.node],
    update(_, { tried }, passed) {
      asked.style.display = tried ? "none" : "";
      walk.node.style.display = tried ? "" : "none";
      paint(asked.firstChild, 1);
      paint(asked.childNodes[1], null);
      if (tried) walk.update(passed);
    },
  };
}

/** Four small circuits in signs. `way` says whether the diode and the LED look the right way, and only where both do it shines. */
function four() {
  const all = [[false, true], [true, false], [true, true], [false, false]].map(([one, two], n) => {
    const [x, y] = [90 + (n % 2) * 370, 78 + (n > 1) * 330];
    const [wide, high] = [240, 190];
    const lamp = svg("g", { class: "small-lamp", transform: `translate(${x + wide} ${y + 95}) rotate(${two ? 90 : -90})` }, svg("circle", { class: "small-glow", r: 60 }), diodeSign(24, { light: true }));
    const flow = new Flow();
    const good = one && two;
    flow.along(`M${x} ${y + 81}V${y}H${x + wide}V${y + high}H${x}V${y + 109}`);
    const node = svg("g", {}, svg("path", { class: "sign-wire", d: `M${x} ${y + 81}V${y}H${x + wide}V${y + high}H${x + 176}M${x + 92} ${y + high}H${x}V${y + 109}` }), svg("path", { class: "sign-zigzag", d: `M${x + 92} ${y + high}${zigzag(84, 15)}` }),
      svg("g", { class: "small-battery", transform: `translate(${x} ${y + 95})` }, batterySign({ many: false })), svg("g", { transform: `translate(${x + 118} ${y})${one ? "" : " scale(-1 1)"}` }, diodeSign(24)), lamp, flow.node, said(x + 118, y + 122, "ABCD"[n], "small-name"));
    return { node, good, flow, lamp };
  });
  return {
    node: all.map((one) => one.node),
    update(_, { told }, passed) {
      for (const { good, flow, lamp } of all) {
        lamp.classList.toggle("on", told && good);
        flow.node.style.display = told && good ? "" : "none";
        flow.move(70 * passed);
      }
    },
  };
}

/** A dark LED with a meter across it. After the right answer it has been turned round. */
function dark(names) {
  const [cells, lamp, own, flow] = [battery(), led(), meter("VΩmA"), new Flow()];
  const [high, low] = [326, 370]; // y of its two legs
  const wires = [wire(`M${LEFT} ${FOOT - 4 * STEP}V${TOP}H316`), wire(`M452 ${TOP}H${RIGHT}V${high}`), wire(`M${RIGHT} ${low}V${LOW}H${LEFT}V${FOOT}`)];
  const pens = [["red", 272, 60], ["black", 418, 120]].map(([colour, y, lean]) => svg("g", {}, svg("g", { transform: `translate(${RIGHT - 9} ${y}) rotate(${lean})` }, probe(colour).node)));
  const [red, black] = [svg("path", { class: "lead red", d: "M419 536C424 610 470 420 484 338" }), svg("path", { class: "lead black", d: "M365 536C370 650 540 640 484 356" })];
  flow.along(`M${LEFT} ${FOOT}V${TOP}H${RIGHT}V${high}${lamp.way}V${LOW}H${LEFT}V${FOOT}`);
  own.dial("V");
  const lit = settle(FULL, SAVER, "red");
  return {
    node: [wires, cells.node, place(resistor(SAVER, 120, 10).node, 314, TOP), said(384, TOP - 40, `${SAVER} Ω`), svg("g", { transform: `translate(${RIGHT} ${high})` }, lamp.node), place(own.node, 271, 226), red, black, pens, flow.node, said(700, 470, names.led)],
    update(_, { told }, passed) {
      cells.turn(false, passed);
      paint(wires[0], 1);
      paint(wires[1], told ? lit.each[0] / FULL : 1);
      paint(wires[2], 0);
      lamp.shine(told ? 0.75 : 0);
      own.show((told ? lit.each[0] : FULL).toFixed(2), "V");
      flow.node.style.display = told ? "" : "none";
      flow.move(60 * passed);
    },
  };
}

/** Which guard for a robot of 2 A: the table of both, and what 2 A do to the one that was chosen. */
function enough(names) {
  const { rect, schottky } = PARTS;
  const row = (one) => [one.name, `${one.bears} A`, `${one.most} V`];
  const list = table({ x: 150, y: 64, wide: 500, columns: [[0, "start"], [290, "end"], [500, "end"]], line: 58, head: names.table });
  const [part, flow, hot, asks] = [guarding(400, 470, 180), new Flow(), waves({ count: 5, gap: 34 }), tag()];
  const line = wire("M60 470H740");
  flow.along("M60 470H740");
  asks.put(652, 470, 652, 584);
  asks.show(`${ROBOT.asks} A`);
  return {
    node: [list.node, line, part.node, flow.node, asks.node, place(hot.node, 400, 412)],
    update(_, { tried, picked }, passed) {
      list.show([row(rect), row(schottky)], tried && picked < 2 ? picked : -1);
      part.turn(false, passed);
      paint(line, 1);
      flow.move(pace(ROBOT.asks) * passed);
      hot.node.classList.toggle("hot", tried);
      hot.move(tried ? 5 : 0, passed);
    },
  };
}

export const LOOPS = { "learn-0": backwards, "learn-1": oneWay, "learn-2": stands, "practice-0": four, "practice-1": dark, "practice-3": enough };
