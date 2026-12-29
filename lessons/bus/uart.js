// The screens with one wire and no clock: a letter that crosses it, how long its bits are, what a reader with another speed makes of it, and which pins are joined.

import { chip } from "../drawing/chip.js";
import { Flow, follow, say, svg, text, tint } from "../drawing/draw.js";
import { track } from "../drawing/frames.js";
import { ASKED, BAUD, BYTES, FRAME, LOWEST, SPEED, codeOf, lasts, letterOf, levelAt, placesOf, read, show, uart, uartEdges, uartTime } from "./bus.js";

const BIT = 0.24; // s for one bit in the pictures, so that a letter is over in three seconds
const FIRST = 0.35; // s before it begins
const WAITS = 1.4; // s that a finished letter stays
const wire = (d) => svg("path", { class: "wire thin", d });
export const words = (x, y, said = "", kind = "", anchor = "middle") => text(x, y, said, { class: `bus-word ${kind}`, "text-anchor": anchor });
export const paint = (one, level) => (one.style.stroke = level === null ? "var(--loose)" : tint(level));
export const seen = (one, on) => (one.style.display = on ? "" : "none");

/** The cells of one byte by UART: start, what each place counts, and stop. `known` false leaves out what is still asked. */
export function cellsOf(byte, names, { places = true, bits = true } = {}) {
  const levels = uart(byte);
  return levels.map((level, n) => {
    const frame = n === 0 || n === FRAME - 1;
    return { at: n, frame, over: bits ? level : "", under: n === 0 ? names.start : frame ? names.stop : places ? LOWEST[n - 1] : "" };
  });
}

// ---- 1 and 2: a letter on its way ----

const LETTER = { left: 118, bit: 56 }; // of the track under the two parts

/** Two parts with a wire between them, and below it the line of its volts, drawn while the bits come. */
function crossing(names, { frame = false } = {}) {
  const [sends, gets] = [chip(names.brain), chip(names.laptop)];
  const [line, ground] = [wire("M212 142H588"), wire("M212 238H588")];
  const own = track({ ...LETTER, foot: 510, high: 110 });
  const sum = words(400, 640, "", "large");
  paint(ground, 0);
  return {
    long: FIRST + 11 * BIT + WAITS,
    node: [line, ground, svg("g", { transform: "translate(40 82)" }, sends.node), svg("g", { transform: "translate(590 82)" }, gets.node), words(400, 118, names.wire), words(400, 276, "ground"), own.node, sum],
    update(time, { byte }) {
      const bits = (time - FIRST) / BIT;
      const edges = uartEdges(byte);
      const letter = letterOf(byte) || String(byte);
      const there = bits >= FRAME;
      paint(line, levelAt(edges, Math.min(bits, 11)));
      sends.read(letter, "noticed");
      gets.read(there ? letter : "…", there ? "noticed" : "low");
      const cells = cellsOf(byte, names).map((one) => (one.frame && !frame ? { ...one, over: "", under: "" } : one));
      own.show(edges, cells, { until: Math.max(-1, bits) });
      say(sum, there ? `${placesOf(byte)} = ${byte}` : "");
    },
  };
}

// ---- 3: how long a bit is ----

const [LONG, LAST] = [1250, 640]; // µs from the left edge to the right one, and units

function lasting(names) {
  const rows = [0, 1].map(() => svg("g"));
  const axis = svg("g", {}, svg("path", { class: "chart-axes", fill: "none", d: `M96 420H760${[0, 250, 500, 750, 1000, 1250].map((at) => `M${96 + (at / LONG) * LAST} 412v16`).join("")}` }), [0, 500, 1000].map((at) => words(96 + (at / LONG) * LAST, 462, at)), words(428, 512, names.micro));
  let [last, own] = [0, null];
  const looks = Array.from({ length: FRAME }, () => svg("circle", { class: "look-dot", r: 7 }));
  const [bit, whole, same] = [words(96, 590, "", "large", "start"), words(96, 640, "", "large", "start"), words(170, 280, names.quick, "", "start")];
  return {
    long: 3.6,
    node: [rows, axis, looks, words(96, 92, names.wire, "", "start"), bit, whole, same],
    update(time, { baud }) {
      const [wide, foot] = [(1e6 / baud / LONG) * LAST, 330];
      if (last !== baud) {
        own = track({ left: 96, foot, high: 120, bit: wide, from: 0, to: LAST / wide });
        rows[0].replaceChildren(own.node);
        last = baud;
      }
      const until = (time / 2.4) * (LAST / wide);
      const byte = codeOf("C");
      own.show([[0, 0], ...uartEdges(byte).slice(2)], wide > 20 ? cellsOf(byte, names, { places: false }).map((one) => (wide < 40 ? { ...one, over: "", under: "" } : { ...one, over: "" })) : [], { until });
      read(uartEdges(byte)).looks.forEach(({ time: at, level }, n) => {
        seen(looks[n], wide > 20 && at <= until);
        looks[n].setAttribute("cx", own.x(at));
        looks[n].setAttribute("cy", foot - level * 120);
      });
      seen(same, wide <= 20);
      const says = lasts(baud);
      say(bit, names.oneBit.replace("{v}", says.bit));
      say(whole, names.oneByte.replace("{v}", says.whole));
    },
  };
}

// ---- 4: a reader with a speed of its own ----

function misread(names) {
  const own = track({ left: 92, bit: 57, foot: 262, high: 96 });
  const looks = Array.from({ length: FRAME }, () => ({ stem: svg("path", { class: "look-stem" }), dot: svg("circle", { class: "look-dot", r: 8 }), bit: words(0, 370, "", "bit") }));
  const [sum, says, stop] = [words(400, 486, "", "large"), words(400, 548, "", "large"), words(400, 604)];
  return {
    node: [words(36, 72, "", "", "start"), own.node, looks.map((one) => [one.stem, one.dot, one.bit]), words(36, 430, names.readerSees, "", "start"), sum, says, stop],
    open() {
      say(this.node[0], names.sent.replace("{v}", BAUD));
    },
    update(_, { reader, tried }) {
      const edges = uartEdges(codeOf("A"));
      const { looks: all, byte, whole } = read(edges, BAUD / reader);
      own.show(edges, cellsOf(codeOf("A"), names).map((one) => ({ ...one, under: "" })));
      all.forEach(({ time, level }, n) => {
        const { stem, dot, bit } = looks[n];
        const [x, y] = [own.x(time), own.foot - level * 96];
        stem.setAttribute("d", `M${x} ${y}V344`);
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y);
        bit.setAttribute("x", x);
        say(bit, tried ? String(level) : "?");
        bit.classList.toggle("pale", n === 0 || n === FRAME - 1);
      });
      const letter = letterOf(byte);
      say(sum, tried ? `${placesOf(byte)} = ${byte}` : "?");
      say(says, tried ? (letter ? names.letter.replace("{v}", letter) : names.noLetter) : "");
      say(stop, tried ? (whole ? names.stopThere : names.stopGone) : "");
    },
  };
}

// ---- 5: which pin to which ----

const PINS = [142, 206, 270]; // y of TX, RX and ground
const [HERE, THERE] = [232, 568]; // x of the pins of the two boards

function crossed(names) {
  const board = (x, name) => svg("g", {}, svg("rect", { class: "part-body", x, y: 76, width: 178, height: 250, rx: 14 }), words(x + 89, 112, name, "on-dark"));
  const pin = (x, y, name, anchor) => [svg("circle", { class: "pin-dot", cx: x, cy: y, r: 9 }), words(x + (anchor === "end" ? -20 : 20), y + 9, name, "on-dark small", anchor)];
  const PIN_NAMES = ["TX", "RX", "ground"];
  const left = svg("g", {}, board(54, names.brain), PINS.map((y, n) => pin(HERE, y, PIN_NAMES[n], "end")));
  const right = svg("g", {}, board(568, names.radio), PINS.map((y, n) => pin(THERE, y, PIN_NAMES[n], "start")));
  const lines = [wire(), wire(), wire()];
  const flows = [new Flow(), new Flow()];
  const hears = [words(143, 372), words(657, 372)];
  const says = words(400, 470, "", "large");
  let [clock, sway] = [0, 0];
  return {
    node: [lines, flows.map((one) => one.node), left, right, hears, says],
    update(_, { join, ground }, passed) {
      clock += passed;
      sway = follow(sway, ground ? 0 : 1, passed * 5);
      const drift = sway * 24 * Math.sin(clock * 2.3);
      right.setAttribute("transform", `translate(0 ${drift.toFixed(1)})`);
      const [tx, rx, zero] = PINS;
      const across = (from, to) => `M${HERE} ${from}C360 ${from} 440 ${to + drift} ${THERE} ${to + drift}`;
      const ways = { straight: [[tx, tx], [rx, rx]], crossed: [[tx, rx], [rx, tx]] }[join] ?? [];
      const good = join === "crossed" && ground;
      lines.slice(0, 2).forEach((one, n) => {
        seen(one, ways.length);
        if (ways.length) one.setAttribute("d", across(...ways[n]));
        paint(one, join === "straight" && n === 1 ? null : 1);
      });
      seen(lines[2], ground);
      lines[2].setAttribute("d", across(zero, zero));
      paint(lines[2], 0);
      flows.forEach((one, n) => {
        one.along(good ? `M${n ? THERE : HERE} ${n ? tx : tx}C${n ? `440 ${tx} 360 ${rx} ${HERE} ${rx}` : `360 ${tx} 440 ${rx} ${THERE} ${rx}`}` : null);
        one.move(120 * passed);
      });
      hears.forEach((one, n) => say(one, !join ? "" : good ? names.hears[n] : names.hearsNot));
      say(says, !ground ? names.noGround : !join ? "?" : join === "straight" ? names.bothSpeak : names.understood);
    },
  };
}

// ---- Practice ----

/** A line to read by eye, and its places when it has been read. */
function asked(names) {
  const own = track({ left: 118, bit: 56, foot: 330, high: 130 });
  const sum = words(400, 500, "", "large");
  return {
    node: [own.node, sum],
    update(_, { told }) {
      own.show(uartEdges(ASKED), cellsOf(ASKED, names, { places: told, bits: told }));
      say(sum, told ? `${placesOf(ASKED)} = ${ASKED}: ${letterOf(ASKED)}` : "?");
    },
  };
}

/** So many bytes, and the clock beside them. */
function many(names) {
  const [WIDE, SIDE] = [12, 50];
  const boxes = Array.from({ length: BYTES }, (_, n) => svg("rect", { class: "byte-box", x: 102 + (n % WIDE) * SIDE, y: 130 + Math.floor(n / WIDE) * SIDE, width: SIDE - 8, height: SIDE - 8, rx: 5 }));
  const time = words(400, 500, "", "huge");
  return {
    long: 3,
    node: [words(102, 98, names.bytes.replace("{v}", BYTES), "", "start"), words(698, 98, `${SPEED.toLocaleString("en")} baud`, "", "end"), boxes, time],
    update(now, { told }) {
      boxes.forEach((one, n) => one.classList.toggle("sent", now / 2.4 >= (n + 1) / BYTES));
      say(time, told ? `${show(uartTime(BYTES, SPEED) * 1000)} ms` : "? ms");
    },
  };
}

export const UART = { "learn-0": (names) => crossing(names), "learn-1": (names) => crossing(names, { frame: true }), "learn-2": lasting, "learn-3": misread, "learn-4": crossed, "practice-0": asked, "practice-1": many };
