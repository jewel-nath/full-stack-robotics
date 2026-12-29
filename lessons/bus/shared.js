// The screens with a clock and many parts: I2C with its address and its pull-ups, SPI with its select wires, the three side by side, and what a logic analyzer shows when something is wrong.

import { Fade, say, svg } from "../drawing/draw.js";
import { track } from "../drawing/frames.js";
import { table } from "../drawing/notes.js";
import { sheet } from "../drawing/sheet.js";
import { span } from "../drawing/papers.js";
import { BAUD, CLOCKS, HIGH, HIGHEST, LOW, MOTION, NOBODY, RACE, SECOND, VOLTS, WRONG, bitsOf, called, clocked, codeOf, hex, i2c, levelAt, placesOf, read, rise, show, spi, uartEdges } from "./bus.js";
import { paint, seen, words } from "./uart.js";

const BIT = 0.24; // s for one bit
const FIRST = 0.3; // s before it begins
const WAITS = 1.4;
const PAIR = { left: 104, bit: 58, from: 0, to: 11 }; // of SCL and SDA, one above the other
const box = (x, y, wide, high, kind = "part-body") => svg("rect", { class: kind, x, y, width: wide, height: high, rx: 14 });
const wire = (d) => svg("path", { class: "wire thin", d });

/** The cells of start, nine bits and stop on SDA. `under` are the words of the nine, and `bits` false leaves out what is still asked. */
function nine(byte, ack, names, under, bits = true) {
  const levels = [...bitsOf(byte, HIGHEST), ack];
  return [{ at: 0, frame: true, under: names.start }, ...levels.map((level, n) => ({ at: n + 1, frame: n === 8, over: bits ? level : "", under: under[n] })), { at: 10, frame: true, under: names.stop }];
}
const plain = Array.from({ length: 11 }, (_, at) => ({ at, frame: at === 0 || at > 8 }));

// ---- 6: a clock that one turns by hand ----

function byHand(names) {
  const [scl, sda] = [track({ ...PAIR, foot: 210, high: 100, name: "SCL" }), track({ ...PAIR, foot: 480, high: 100, name: "SDA" })];
  const dots = Array.from({ length: 9 }, () => svg("circle", { class: "look-dot", r: 8 }));
  const byte = codeOf("A");
  const lines = i2c(byte);
  const [now, sum] = [words(400, 282), words(400, 610, "", "large")];
  return {
    node: [scl.node, sda.node, dots, now, sum],
    update(_, { clock, mark }) {
      const until = clock / 2;
      const lit = { start: 0, stop: 10 }[mark] ?? -1;
      scl.show(lines.scl, plain, { until, lit });
      sda.show(lines.sda, nine(byte, "", names, [...HIGHEST, names.ninth]), { until, lit });
      dots.forEach((one, n) => {
        const at = n + 1.72;
        seen(one, at <= until + 0.23);
        one.setAttribute("cx", sda.x(at));
        one.setAttribute("cy", sda.foot - levelAt(lines.sda, at) * 100);
      });
      const inside = until >= 1 && until < 10;
      say(now, until < 1 ? names.begins : until >= 10.75 ? names.ends : inside && levelAt(lines.scl, until + 0.02) ? names.reads : names.changes);
      say(sum, until >= 9 ? `${placesOf(byte, HIGHEST)} = ${byte}` : "");
    },
  };
}

// ---- 7 and Practice 3: who is meant ----

const PARTS = [[312, 190], [552, 190]]; // the corners of the two sensors

/** The brain and two sensors on the same two wires. `show(levels, addresses, called)`: the levels of SCL and SDA now, what stands on the sensors, and the one that feels called. */
function hanging(names) {
  const [scl, sda] = [wire("M190 90H700"), wire("M190 140H700")];
  const drops = PARTS.map(([x]) => [wire(`M${x + 54} 90V190`), wire(`M${x + 112} 140V190`)]);
  const joints = PARTS.map(([x]) => [svg("circle", { class: "joint-dot", cx: x + 54, cy: 90, r: 9 }), svg("circle", { class: "joint-dot", cx: x + 112, cy: 140, r: 9 })]);
  const sensors = PARTS.map(([x, y], n) => {
    const [body, address, more] = [box(x, y, 172, 118), words(x + 86, y + 78, "", "on-dark large"), words(x + 86, y + 154, "", "small")];
    return { body, address, more, node: svg("g", {}, body, words(x + 86, y + 34, `${names.sensor} ${n + 1}`, "on-dark small"), address, more) };
  });
  return {
    node: svg("g", {}, scl, sda, drops, joints, box(30, 56, 160, 118), words(110, 124, names.brain, "on-dark"), sensors.map((one) => one.node), words(720, 98, "SCL", "small", "start"), words(720, 148, "SDA", "small", "start")),
    show([high, data], addresses, chosen = -1, more = []) {
      for (const one of [scl, ...drops.map((pair) => pair[0])]) paint(one, high);
      for (const one of [sda, ...drops.map((pair) => pair[1])]) paint(one, data);
      sensors.forEach(({ body, address, more: note }, n) => {
        body.classList.toggle("meant", n === chosen);
        say(address, addresses[n]);
        say(note, more[n] ?? "");
      });
    },
  };
}

function meant(names) {
  const bus = hanging(names);
  const [scl, sda] = [track({ ...PAIR, foot: 420, high: 38, name: "SCL" }), track({ ...PAIR, foot: 570, high: 62, name: "SDA" })];
  const sum = words(400, 672, "", "large");
  return {
    long: FIRST + 11 * BIT + WAITS,
    node: [bus.node, scl.node, sda.node, sum],
    update(time, { address }) {
      const at = Math.max(0, (time - FIRST) / BIT);
      const who = [MOTION, SECOND].indexOf(address);
      const [lines, there] = [i2c(called(address), who < 0 ? 1 : 0), at > 9.1];
      bus.show([lines.scl, lines.sda].map((one) => levelAt(one, at)), [MOTION, SECOND].map(hex), there ? who : -1);
      scl.show(lines.scl, [], { until: at });
      sda.show(lines.sda, nine(called(address), who < 0 ? 1 : 0, names, [...HIGHEST.slice(1), names.write, "ACK"]), { until: at, lit: there ? 9 : -1 });
      say(sum, at > 9.8 ? (who < 0 ? names.nobody : names.here) : at > 8 ? `${placesOf(address, HIGHEST)} = ${address} = ${hex(address)}` : "");
    },
  };
}

function twins(names) {
  const bus = hanging(names);
  return {
    node: [svg("g", { transform: "translate(0 110)" }, bus.node)],
    update(_, { told }) {
      bus.show([1, 1], [hex(MOTION), told ? hex(SECOND) : hex(MOTION)], -1, told ? ["AD0: 0 V", "AD0: 3.3 V"] : ["AD0: 0 V", "AD0: 0 V"]);
    },
  };
}

// ---- 8: how fast a pull-up fills the wire ----

const [FROM, MOST] = [110, 4000]; // x where the bars begin, and ns at their end
const along = (ns) => FROM + (ns / MOST) * 620;

function filling(names) {
  const papers = Object.fromEntries(Object.entries(CLOCKS).map(([name, { rate }]) => {
    const long = 4e6 / rate; // µs, four periods
    const paper = sheet({ left: FROM, right: 730, top: 74, foot: 330, across: { to: long, marks: [0, 1, 2, 3, 4].map((n) => (n * long) / 4), name: names.micro }, up: { to: 3.6, marks: [0, 1, 2, 3], name: names.clockVolts, at: 40 } });
    return [name, { paper, long, rate, times: span(0, long * 0.9999, 900) }];
  }));
  const fade = new Fade([0, 330], [0, 74 + 0.3 * 71]);
  fade.set(0, 1);
  const [stage, line] = [svg("g"), svg("path", { class: "volts-line", stroke: fade.paint })];
  const y = papers.slow.paper.y;
  const limits = [[HIGH, names.oneFrom], [LOW, names.zeroTo]].map(([share, said]) => [svg("path", { class: "goal-line", d: `M${FROM} ${y(share * VOLTS)}H730` }), words(724, y(share * VOLTS) - 8, said, "small on-paper", "end")]);
  const bar = svg("rect", { class: "rise-bar", x: FROM, y: 516, height: 34 });
  const [limit, allowed, takes] = [svg("path", { class: "goal-line" }), words(0, 598, "", "small", "start"), words(FROM, 498, "", "", "start")];
  const verdict = words(FROM, 654, "", "large", "start");
  let last = "";
  return {
    node: [fade.node, stage, line, limits, bar, limit, allowed, takes, verdict],
    open: () => (last = ""),
    update(_, { kilo, speed }) {
      const mark = `${kilo} ${speed}`;
      if (mark === last) return;
      last = mark;
      const { paper, rate, times } = papers[speed];
      stage.replaceChildren(paper.node);
      line.setAttribute("d", paper.line(times.map((time) => [time, clocked(time * 1000, kilo, rate)])));
      const [needs, most] = [rise(kilo), CLOCKS[speed].rise];
      bar.setAttribute("width", along(needs) - FROM);
      bar.classList.toggle("over", needs > most);
      limit.setAttribute("d", `M${along(most)} 506V572`);
      allowed.setAttribute("x", along(most) - 20);
      say(allowed, names.allowed.replace("{v}", show(most / 1000)));
      say(takes, names.takes.replace("{v}", show(needs / 1000)));
      say(verdict, needs > most ? names.tooSlow : names.inTime);
    },
  };
}

// ---- 9: SPI ----

const SHARED = [186, 206, 226]; // y of the three wires that all share
const ALONE = [262, 288, 314]; // and of the select wires, one for each part
const TOPS = [362, 506, 650];

function selected(names) {
  const shared = SHARED.map((y, n) => svg("g", {}, wire(`M170 ${y}H${TOPS[2] + 30 + n * 20}`), TOPS.map((x) => wire(`M${x + 30 + n * 20} ${y}V130`)), TOPS.slice(0, 2).map((x) => svg("circle", { class: "joint-dot", cx: x + 30 + n * 20, cy: y, r: 6 }))));
  const selects = ALONE.map((y, n) => [svg("path", { class: "casing thin", d: `M${TOPS[n] + 104} ${y - 24}V140` }), wire(`M170 ${y}H${TOPS[n] + 104}V130`)]);
  const parts = TOPS.map((x, n) => ({ body: box(x, 40, 128, 96), name: words(x + 64, 98, names.parts[n], "on-dark small") }));
  const row = (foot, name, high = 34) => track({ left: 60, bit: 66, from: 0, to: 10, foot, high, name });
  const lanes = { cs: row(402, "CS"), sck: row(454, "SCK"), mosi: row(550, "MOSI"), miso: row(648, "MISO") };
  const shows = svg("g", { transform: "translate(40 0)" }, Object.values(lanes).map((one) => one.node));
  const [out, back] = [codeOf("A"), codeOf("R")];
  const lines = spi(out, back);
  return {
    long: FIRST + 10 * BIT + WAITS,
    node: [shared, selects, box(30, 160, 140, 178), words(100, 258, names.brain, "on-dark"), words(180, 170, "SCK, MOSI, MISO", "small", "start"), words(180, 348, names.selects, "small", "start"), parts.map(({ body, name }) => [body, name]), shows],
    update(time, { part }) {
      const at = Math.max(0, (time - FIRST) / BIT);
      const now = Object.fromEntries(Object.entries(lines).map(([name, edges]) => [name, levelAt(edges, at)]));
      shared.forEach((one, n) => [...one.querySelectorAll(".wire")].forEach((each) => paint(each, [now.sck, now.mosi, now.miso][n])));
      selects.forEach(([, one], n) => paint(one, n === part ? now.cs : 1));
      parts.forEach(({ body }, n) => body.classList.toggle("meant", n === part && !now.cs));
      const inside = (byte, under = []) => bitsOf(byte, HIGHEST).map((over, n) => ({ at: n + 1, over, under: under[n] }));
      for (const [name, own] of Object.entries(lanes)) own.show(lines[name], { mosi: inside(out), miso: inside(back, HIGHEST) }[name] ?? [], { until: at });
    },
  };
}

// ---- 10: side by side, and a race of 100 bytes ----

const SLOWER = 300; // times as slow as in truth
const LANE = { left: 292, long: 330, top: 406, step: 60 };

function side(names) {
  const own = table({ x: 36, y: 34, wide: 728, columns: [[0, "start"], [262, "middle"], [440, "middle"], [630, "middle"]], line: 46, most: 5, head: ["", "UART", "I2C", "SPI"] });
  own.show(names.rows);
  const most = Math.max(...RACE.map((one) => one.milli));
  const rows = RACE.map(({ bus, rate, milli }, n) => {
    const y = LANE.top + n * LANE.step;
    const [bar, time] = [svg("rect", { class: "race-bar", x: LANE.left, y: y - 24, height: 32 }), words(0, y + 3, "", "", "start")];
    return { milli, bar, time, node: svg("g", {}, words(36, y + 3, bus, "", "start"), words(112, y + 3, rate, "small", "start"), svg("path", { class: "race-start", d: `M${LANE.left} ${y - 30}V${y + 14}` }), bar, time) };
  });
  return {
    long: (most * SLOWER) / 1000 + 3, // so that the times can be read
    node: [own.node, words(36, 354, names.race, "", "start"), rows.map((one) => one.node)],
    update(time) {
      const milli = (time * 1000) / SLOWER;
      rows.forEach(({ milli: needs, bar, time: says }) => {
        const wide = Math.max(3, (Math.min(needs, milli) / most) * LANE.long);
        bar.setAttribute("width", wide);
        says.setAttribute("x", LANE.left + wide + 12);
        say(says, milli >= needs ? `${show(needs, needs < 1 ? 2 : 1)} ms` : "");
      });
    },
  };
}

// ---- 11 and Practice 4: what the analyzer shows ----

/** The two wires of I2C on the screen of an analyzer, and what its program makes of them. */
const screen = () => box(16, 60, 768, 470, "analyzer-screen");

function analyzed(names) {
  const [top, low, alone] = [track({ left: 100, bit: 60, from: 0, to: 11, foot: 220, high: 70 }), track({ left: 100, bit: 60, from: 0, to: 11, foot: 400, high: 70 }), track({ left: 130, bit: 58, from: -1, to: 11, foot: 290, high: 110, name: "TX" })];
  const [reads, finds] = [words(400, 502, "", "large"), words(400, 600, "", "large")];
  const narrow = svg("g", {}, svg("path", { class: "span-line", d: `M${alone.x(1)} 336V356H${alone.x(2)}V336` }), words(alone.x(1.5), 392, "104 µs", "small"));
  const [pair, one] = [svg("g", {}, top.node, low.node), svg("g", {}, alone.node, narrow)];
  const flat = [[-9, 0]];
  const under = [...HIGHEST.slice(1), names.write, "ACK"];
  const well = i2c(called(MOTION));
  const missed = i2c(called(NOBODY), 1);
  const letter = uartEdges(codeOf("A"));
  const VIEWS = {
    well: { scl: well.scl, sda: well.sda, cells: nine(called(MOTION), 0, names, under), lit: 9, reads: `${hex(MOTION)}, ACK` },
    flat: { scl: flat, sda: flat, cells: [], reads: names.nothing },
    missed: { scl: missed.scl, sda: missed.sda, cells: nine(called(NOBODY), 1, names, under), lit: 9, reads: `${hex(NOBODY)}, ${names.noAck}` },
    swapped: { scl: well.sda, sda: well.scl, cells: [], reads: names.nothing },
  };
  return {
    node: [words(16, 40, names.analyzer, "", "start"), screen(), pair, one, reads, finds],
    update(_, { fault }) {
      const view = VIEWS[fault];
      seen(pair, view);
      seen(one, !view);
      say(finds, names.finds[fault]);
      top.call("SCL");
      low.call("SDA");
      if (!view) {
        alone.show(letter, []);
        say(reads, `${WRONG.toLocaleString("en")} baud: ${read(letter, BAUD / WRONG).byte}`);
        return;
      }
      top.show(view.scl, []);
      low.show(view.sda, view.cells, { lit: view.lit });
      say(reads, view.reads);
    },
  };
}

/** Two wires to read by eye: the address and the ninth bit are asked. */
function askedNine(names) {
  const [scl, sda] = [track({ left: 100, bit: 60, from: 0, to: 11, foot: 200, high: 70, name: "SCL" }), track({ left: 100, bit: 60, from: 0, to: 11, foot: 380, high: 90, name: "SDA" })];
  const { scl: clock, sda: data } = i2c(called(SECOND), 1);
  const sum = words(400, 502, "", "large");
  return {
    node: [words(16, 40, names.analyzer, "", "start"), screen(), scl.node, sda.node, sum],
    update(_, { told }) {
      scl.show(clock, []);
      sda.show(data, nine(called(SECOND), 1, names, told ? [...HIGHEST.slice(1), names.write, "ACK"] : [], told), { lit: told ? 9 : -1 });
      say(sum, told ? `${placesOf(SECOND, HIGHEST)} = ${SECOND} = ${hex(SECOND)}` : "?");
    },
  };
}

export const SHARING = { "learn-5": byHand, "learn-6": meant, "learn-7": filling, "learn-8": selected, "learn-9": side, "learn-10": analyzed, "practice-2": twins, "practice-3": askedNine };
