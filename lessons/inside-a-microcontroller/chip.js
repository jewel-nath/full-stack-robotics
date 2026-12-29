// The first half of Learn: the open microcontroller, one line of a program step by step, one beat, and the registers behind a pin. Each scene is one screen: papers.js says what it has to have.

import { bitRow } from "../drawing/bits.js";
import { Flow, follow, say, svg, text } from "../drawing/draw.js";
import { inside } from "../drawing/inside.js";
import { gearMotor, led, place, resistor } from "../drawing/parts.js";
import { pinInside } from "../drawing/pin.js";
import { program } from "../drawing/program.js";
import { switchSign } from "../drawing/symbols.js";
import { BEATS, ENABLE, GIVES, IN, LAMP, LAMPS, LOADS, OTHER, OUT, SAVER, SETS, beat, bitsIn, hex, show } from "./micro.js";
import { BOARDS, on } from "./programs.js";

const NUMBERS = [7, 6, 5, 4, 3, 2, 1, 0]; // how the bits are called
export const word = (x, y, words = "", kind = "", anchor = "middle") => text(x, y, words, { class: `micro-word ${kind}`, "text-anchor": anchor });
export const box = (kind, x, y, width, height, rx = 10) => svg("rect", { class: kind, x, y, width, height, rx });
export const wire = (d = "", part) => svg("path", { class: "micro-wire", d, ...(part === undefined ? {} : { style: `stroke: ${part}` }) });
export const seen = (one, is) => one.classList.toggle("away", !is);
const HIGH = "var(--warm)";
const ZERO = "var(--cool)";

/** An LED with its resistor, fed at (x, y): to the right through both, and 44 units lower back to 0 V. `way` is that of the current. */
function lamp(x, y, back = x) {
  const [own, end] = [led(), x + 118];
  return {
    node: svg("g", {}, wire(`M${end} ${y + 44}H${back}`, ZERO), place(resistor(SAVER, 78, 20).node, x, y), place(own.node, end, y), word(back - 12, y + 53, "0 V", "small", "end")),
    shine: own.shine, way: `H${end}${own.way}H${back}`,
  };
}

const CARD = 'digitalWrite(4, HIGH);';
const PARTS = { flash: ["flash"], processor: ["processor"], ram: ["ram"], clock: ["clock"], machines: ["pin", "timer", "uart", "adc"] };
/** Learn 1: the lid comes off, and the line walks from flash through the processor to the pin. */
export function opened(names) {
  const card = program({ x: 40, y: 10, wide: 430, source: CARD });
  const chip = inside(names, { x: 40, y: 88, lid: names.lid });
  const [x, y] = chip.leg;
  const light = lamp(x, y + 62, x - 60);
  const lead = wire(`M${x} ${y}V${y + 62}`);
  let since = 0;
  let glows = 0;
  const begin = (from = 0) => {
    since = from;
    chip.again();
  };
  return {
    node: [lead, chip.node, card.node, light.node, word(x + 22, y + 24, names.pin.replace("{n}", LAMP), "small", "start")],
    open: () => begin(),
    update(_, { part }, seconds) {
      since += seconds;
      chip.lid(Math.min(1, since / 0.7));
      chip.walk(["flash", "processor", "pin"]);
      const gone = since > 0.8 ? chip.move(260 * seconds) : 0;
      const shines = gone >= 1;
      if (shines && since > 5) begin(0.8);
      chip.light(part ? PARTS[part] : [["flash", "processor", "pin"][gone < 0.25 ? 0 : gone < 0.85 ? 1 : 2]]);
      glows = follow(glows, shines ? 1 : 0, seconds * 9);
      light.shine(glows);
      lead.style.stroke = shines ? HIGH : ZERO;
      card.show({ line: 0 });
    },
  };
}

const [COUNT, BOX] = [41, 1000]; // what stands in count at first, and its address: both assumed
/** Learn 2: the four instructions of one line. `done` of them are over. */
export function fourSteps(names) {
  const card = program({ x: 24, y: 22, wide: 690, source: "count = count + 1;", most: 32 });
  const heads = [[24, names.inFlash], [392, names.inProcessor], [628, names.inRam]].map(([x, words]) => word(x, 160, words, "strong", "start"));
  const rows = names.steps.map((words, n) => svg("g", { class: "step-row" }, box("step-face", 24, 182 + n * 100, 330, 84), word(48, 235 + n * 100, `${n + 1}`, "large", "start"), word(86, 234 + n * 100, words, "", "start")));
  const slots = [names.address, names.number].map((words, n) => ({ says: word(484, 283 + n * 176, "", "large"), node: svg("g", {}, box("slot-face", 392, 232 + n * 176, 184, 78), word(392, 214 + n * 176, words, "small", "start")) }));
  const [face, holds] = [box("count-face", 628, 408, 148, 78, 4), word(702, 459, "", "large")];
  const chip = svg("g", { class: "step-chip" }, box("chip-face", -48, -26, 96, 52), word(0, 11, "", "large"));
  const PLACES = { address: [484, 271], number: [484, 447], ram: [702, 447], row: (n) => [190, 224 + n * 100] };
  const moves = [[PLACES.row(0), PLACES.address, String(BOX)], [PLACES.ram, PLACES.number, String(COUNT)], [PLACES.number, PLACES.number, String(COUNT + 1)], [PLACES.number, PLACES.ram, String(COUNT + 1)]];
  let [was, gone] = [0, 1];
  return {
    node: [card.node, heads, rows, slots.map((one) => [one.node, one.says]), face, holds, word(628, 390, "count", "code", "start"), word(702, 516, String(BOX), "small quiet"), chip],
    open: () => ([was, gone] = [0, 1]),
    update(_, { done }, seconds) {
      if (done !== was) [was, gone] = [done, 0];
      gone = Math.min(1, gone + seconds / 0.5);
      const over = gone >= 1 ? done : done - 1; // what has arrived already
      rows.forEach((one, n) => one.classList.toggle("lit", n === done - 1));
      say(slots[0].says, over >= 1 ? String(BOX) : "");
      say(slots[1].says, over >= 3 ? String(COUNT + 1) : over >= 2 ? String(COUNT) : "");
      say(holds, String(over >= 4 ? COUNT + 1 : COUNT));
      face.classList.toggle("lit", over >= 4);
      seen(chip, gone < 1 && done > 0);
      card.show({ line: done ? 0 : -1 });
      if (!done) return;
      const [[x1, y1], [x2, y2], words] = moves[done - 1];
      const part = (1 - Math.cos(Math.PI * gone)) / 2;
      chip.setAttribute("transform", `translate(${x1 + (x2 - x1) * part} ${y1 + (y2 - y1) * part})`);
      say(chip.lastChild, words);
    },
  };
}

/** Learn 3: one beat, and how far light gets in it. One table is as long as the way at 240 MHz, and 15 of them are the way at 16 MHz. */
export function oneBeat(names) {
  const [LEFT, RIGHT, LONG] = [90, 710, 2.2]; // the way on the stage, and the s that one beat takes there
  const high = [210, 120];
  const wave = svg("path", { class: "beat-line", d: `M${LEFT - 50} ${high[0]}H${LEFT}V${high[1]}H${(LEFT + RIGHT) / 2}V${high[0]}H${RIGHT}V${high[1]}h50` });
  const bracket = svg("path", { class: "beat-span", d: `M${LEFT} 238v22H${RIGHT}v-22` });
  const [lasts, goes] = [word(400, 306, "", "large"), word(400, 640, "", "large")];
  const [hand, light] = [svg("path", { class: "beat-hand" }), svg("circle", { class: "beat-light", cy: 420, r: 17 })];
  const trace = svg("path", { class: "beat-trace" });
  const tables = [1, 15].map((count) => {
    const each = (RIGHT - LEFT) / count;
    return svg("g", { class: "tables" }, Array.from({ length: count }, (_, n) => svg("path", { d: `M${LEFT + n * each + each * 0.02} 480h${each * 0.96}v${count > 1 ? 8 : 18}h${-each * 0.08}V560h${-each * 0.06}V${count > 1 ? 488 : 498}H${LEFT + n * each + each * 0.16}V560h${-each * 0.06}V${count > 1 ? 488 : 498}h${-each * 0.08}Z` })));
  });
  let gone = 0;
  return {
    node: [wave, bracket, lasts, hand, tables, trace, light, goes],
    open: () => (gone = 0),
    update(_, { tried, board }, seconds) {
      gone = (gone + seconds / LONG) % 1.25;
      const x = LEFT + (RIGHT - LEFT) * Math.min(1, gone);
      const { ns, metres } = beat(BEATS[board === "uno" ? "uno" : "esp"]);
      hand.setAttribute("d", `M${x} 100V230`);
      light.setAttribute("cx", x);
      trace.setAttribute("d", `M${LEFT} 420H${x}`);
      tables.forEach((one, n) => seen(one, tried && (board === "uno") === (n === 1)));
      say(lasts, names.oneBeat.replace("{ns}", tried ? show(ns, 1) : "?"));
      say(goes, names.light.replace("{m}", tried ? show(metres, metres > 10 ? 1 : 2) : "?"));
    },
  };
}

/** The row of a register with its name and address, and the numbers of its bits above. */
function register({ x = 60, y, each = 74, title, address, press }) {
  const row = bitRow({ x, y, each, high: 70, press });
  return { ...row, node: svg("g", {}, row.node, word(x, y - 56, title, "strong", "start"), word(row.right, y - 56, address, "code", "end")) };
}

/** Learn 4: the output register, and behind bit 4 the two switches of pin 4 with its LED. */
export function switching(names, { flip }) {
  const row = register({ y: 106, title: names.outputs, address: hex(OUT), press: flip });
  const pin = pinInside({ x: 130, y: 288 });
  const [x, y] = pin.out;
  const light = lamp(x + 96, y, x + 74);
  const [lead, name, volts] = [wire(), word(x + 44, y - 22, names.pin.replace("{n}", LAMP), "small"), word(x + 330, y - 60, "", "large")];
  const flow = new Flow();
  let high = 0;
  return {
    node: [svg("path", { class: "bit-reach", d: `M${row.at(3)} ${row.foot + 8}V${288 - 6}` }), row.node, pin.node, lead, light.node, flow.node, name, volts],
    update(_, { bits }, seconds) {
      const is = (bits >> LAMP) & 1;
      high = follow(high, is, seconds * 12);
      row.show(bitsIn(bits), { above: NUMBERS, lit: [3] });
      pin.show({ out: is, volts: high });
      lead.setAttribute("d", `M${x} ${y}h96`);
      lead.style.stroke = is ? HIGH : ZERO;
      light.shine(high);
      say(volts, is ? "3.3 V" : "0 V");
      flow.along(is ? `${pin.up}h96${light.way}` : null);
      flow.move(120 * seconds);
    },
  };
}

const TURNS = "1011001010011010"; // invented: what one reads from a pin that nothing holds
/** Learn 5: three registers and their bit 4, the two switches, and a button outside. */
export function listening(names) {
  const cells = [OUT, ENABLE, IN].map((address, n) => {
    const own = bitRow({ x: 24, y: 96 + n * 204, count: 1, each: 74, high: 74 });
    return { own, node: svg("g", {}, own.node, word(24, 46 + n * 204, names.three[n], "strong", "start"), word(24, 78 + n * 204, hex(address), "code", "start"), word(112, 143 + n * 204, "bit 4", "", "start")) };
  });
  const pin = pinInside({ x: 310, y: 118 });
  const [x, y] = pin.out;
  const [KEY, LOW] = [x + 104, y + 236];
  const key = switchSign(78, names.button);
  const [lead, down, volts] = [wire(`M${x} ${y}H${KEY}V${y + 60}`), wire(`M${KEY} ${y + 138}V${LOW}H${KEY - 70}`, ZERO), word(x + 52, y - 26, "", "large")];
  const flow = new Flow();
  let time = 0;
  let high = 1;
  return {
    node: [cells.map((one) => one.node), pin.node, lead, down, place(key, KEY, y + 60, 90), flow.node, volts, word(KEY - 82, LOW + 9, "0 V", "small", "end"), word(KEY - 22, y + 108, names.button, "small", "end")],
    update(_, { enable, pull, press }, seconds) {
      time += seconds;
      const floats = !enable && !pull && !press;
      const goal = enable ? 1 : press ? 0 : pull ? 1 : null;
      high = goal === null ? 0.5 + 0.42 * Math.sin(time * 2.3) : follow(high, goal, seconds * 14);
      const reads = floats ? Number(TURNS[Math.floor(time / 0.35) % TURNS.length]) : goal;
      pin.show({ out: 1, enable, pull: pull && !enable, volts: floats ? null : high });
      key.setAttribute("aria-checked", String(press));
      lead.style.stroke = floats ? "var(--loose)" : `color-mix(in srgb, ${HIGH} ${(high * 100).toFixed(0)}%, ${ZERO})`;
      say(volts, floats ? "? V" : goal ? "3.3 V" : "0 V");
      [1, Number(enable), reads].forEach((bit, n) => cells[n].own.show([bit], { lit: n === 2 ? [0] : [] }));
      flow.along(!enable && pull && press ? `${pin.pulled}H${KEY}V${LOW}` : null);
      flow.move(26 * seconds);
    },
  };
}

/** Learn 6: what hangs on the pin, and its current beside what the pin is made for. */
export function bearing(names) {
  const [LEFT, PER, FOOT] = [40, 9, 554]; // the scale: its 0, units for each mA, and the y of the bar
  const pin = pinInside({ x: 60, y: 60 });
  const [x, y] = pin.out;
  const [first, many] = [led(), Array.from({ length: LAMPS }, () => led())];
  const [lead, bar, says, over] = [wire(`M${x} ${y}h90`, HIGH), box("load-bar", LEFT, FOOT, 0, 52, 4), word(LEFT, FOOT - 52, "", "strong", "start"), word(740, FOOT - 52, names.tooMuch, "strong danger", "end")];
  const motor = gearMotor();
  const things = {
    lamp: svg("g", {}, place(resistor(SAVER, 78, 10).node, x + 90, y), place(first.node, x + 188, y)),
    lamps: svg("g", {}, many.map((one, n) => svg("g", { transform: `translate(${x + 98 + Math.floor(n / 5) * 190} ${y - 126 + (n % 5) * 58}) scale(0.58)` }, resistor(SAVER, 78, 10).node, place(one.node, 98, 0)))), motor: svg("g", { transform: `translate(${x + 88} ${y - 98}) scale(0.94)` }, motor.node),
  };
  const marks = Object.values(GIVES).map((milli, n) => [svg("path", { class: "limit-line", d: `M${LEFT + milli * PER} ${FOOT - 24}V${FOOT + 66}` }), word(LEFT + milli * PER, FOOT + 98, `${milli} mA`, "strong"), word(LEFT + milli * PER, FOOT + 131, names.bears[n], "small quiet")]);
  const flow = new Flow();
  for (const one of [first, ...many]) one.shine(0.8);
  let long = 0;
  let turned = 0;
  return {
    node: [pin.node, lead, Object.values(things), flow.node, bar, marks, says, over],
    update(_, { load }, seconds) {
      const milli = LOADS[load];
      const most = 730 - LEFT;
      long = follow(long, Math.min(most, milli * PER), seconds * 7);
      pin.show({ out: 1 });
      for (const [name, one] of Object.entries(things)) seen(one, name === load);
      const bad = milli > GIVES.most;
      bar.setAttribute("width", long);
      bar.classList.toggle("over", milli > GIVES.first && !bad);
      bar.classList.toggle("far", bad);
      pin.node.classList.toggle("too-much", bad);
      seen(over, milli > GIVES.first);
      say(says, `${names.loads[load]}: ${show(milli, milli < 10 ? 1 : 0)} mA`);
      flow.along(`${pin.up}h90`);
      flow.move(seconds * (30 + 60 * Math.log10(milli)));
      if (load === "motor") motor.turn((turned += seconds * 1.2));
    },
  };
}

const TIMES = { reads: [0.3, 0.7], changes: [1.1, 1.5], writes: [2, 3], alone: [0.6, 1.5] }; // s: when A and B do it
/** Learn 7: two processors at one register, each with a copy of its own. With the register that sets, each writes only its own bit. */
export function twoJobs(names) {
  const row = register({ x: 180, y: 112, each: 48, title: names.box, address: "" });
  const code = word(180, 214, "", "code", "start");
  const jobs = [LAMP, OTHER].map((bit, n) => {
    const x = 24 + n * 392;
    const own = bitRow({ x: x + 20, y: 376, each: 37, high: 48, gap: 3, split: 10 });
    const acts = [0, 1, 2].map((k) => ({ lit: box("act-lit", x + 14, 452 + k * 54, 332, 46, 8), says: word(x + 30, 484 + k * 54, "", "", "start") }));
    const line = svg("path", { class: "job-line", d: `M${x + 180} 262V${226}` });
    return { bit, own, acts, line, node: svg("g", {}, box("job-face", x, 262, 360, 372, 14), word(x + 20, 304, names.jobs[n], "strong", "start"), word(x + 20, 340, names.wants.replace("{n}", bit), "small", "start"), own.node, acts.map((one) => [one.lit, one.says])) };
  });
  return {
    long: 5.5,
    node: [row.node, code, jobs.map((one) => [one.line, one.node])],
    update(time, { tried, alone }) {
      const now = tried || alone ? time : Math.min(time, TIMES.writes[0] - 0.3);
      const after = (when) => now >= when;
      let register = 0;
      if (alone) jobs.forEach(({ bit }, n) => after(TIMES.alone[n]) && (register |= 1 << bit));
      else jobs.forEach(({ bit }, n) => after(TIMES.writes[n]) && (register = 1 << bit)); // each has read a 0 and writes back all of its copy
      say(code, alone ? `${hex(SETS)}: ${names.sets}` : hex(OUT));
      row.show(bitsIn(register), { above: NUMBERS, lit: [LAMP, OTHER].filter((bit) => (register >> bit) & 1).map((bit) => 7 - bit) });
      jobs.forEach(({ bit, own, acts, line }, n) => {
        const steps = alone ? [after(TIMES.alone[n])] : ["reads", "changes", "writes"].map((one) => after(TIMES[one][n]));
        const last = steps.lastIndexOf(true);
        const copy = alone || steps[1] ? 1 << bit : steps[0] ? 0 : null;
        own.show(copy === null ? [] : bitsIn(copy));
        acts.forEach(({ lit, says }, k) => {
          say(says, alone ? (k ? "" : names.sets) : names.acts[k].replace("{n}", bit));
          seen(lit, k === last);
        });
        line.classList.toggle("lit", last === (alone ? 0 : 2) || (!alone && last === 0));
      });
    },
  };
}

const PIECES = { value: "1 << 4", address: "0x3FF44008", type: "(volatile uint32_t*)", star: "*", volatile: "volatile" };
const ORDER = Object.keys(PIECES);
/** Learn 8: the line in its pieces. What has been pressed up to now stands below, and at the star the number goes into its box. */
export function apart(names) {
  const source = on(BOARDS.esp);
  const card = program({ x: 24, y: 62, wide: 752, source });
  const says = word(400, 178, "", "large");
  const value = bitRow({ x: 40, y: 262, each: 38, high: 52, gap: 4, split: 12 });
  const [code, address] = [word(40, 352, "0x10", "code", "start"), word(610, 296, hex(SETS), "code large")];
  const [points, target] = [svg("path", { class: "points-line", d: "M610 312V382" }), bitRow({ x: 440, y: 400, each: 36, high: 60, gap: 3, split: 10 })];
  const [tip, size] = [svg("path", { class: "points-tip", d: "M610 394l-11 -18h22Z" }), word(610, 494, "32 bit", "small quiet")];
  const lead = svg("path", { class: "bit-reach", d: `M${target.at(3)} 468V530H330` });
  const light = lamp(150, 560, 130);
  const [feed, name] = [wire("M150 560H130V530H330"), word(330, 516, names.pin.replace("{n}", LAMP), "small", "end")];
  let [was, since, glows] = ["", 0, 0];
  return {
    node: [card.node, says, value.node, code, address, points, tip, target.node, size, lead, feed, light.node, name],
    open: () => ([was, since, glows] = ["", 0, 0]),
    update(_, { piece }, seconds) {
      if (piece !== was) [was, since] = [piece, 0];
      since += seconds;
      const rank = ORDER.indexOf(piece);
      const written = rank >= 3 && (since > 0.6 || rank > 3);
      card.show({ line: 0, part: piece ? { line: 0, words: PIECES[piece] } : null });
      say(says, piece ? names.pieces[piece] : "");
      value.show(bitsIn(1 << LAMP));
      for (const one of [value.node, code]) seen(one, rank >= 0);
      seen(address, rank >= 1);
      for (const one of [points, tip, target.node, size]) seen(one, rank >= 2);
      for (const one of [lead, feed, light.node, name]) seen(one, rank >= 3);
      const blinks = rank === 4 && since % 1.1 < 0.25; // it is written each time anew
      target.show(written && !blinks ? bitsIn(1 << LAMP) : [], { lit: written ? [3] : [] });
      glows = follow(glows, written ? 1 : 0, seconds * 10);
      light.shine(glows);
      feed.style.stroke = written ? HIGH : ZERO;
    },
  };
}
