// The second half of Learn, and Practice: the machines beside the program, the switchboard, what happens at the start, and a motor that jumps before the first line runs.

import { bands } from "../drawing/bands.js";
import { bitRow } from "../drawing/bits.js";
import { Flow, say, svg, tint } from "../drawing/draw.js";
import { lane } from "../drawing/lanes.js";
import { table } from "../drawing/notes.js";
import { robot } from "../drawing/robot.js";
import { zigzag } from "../drawing/symbols.js";
import { box, seen, wire, word } from "./chip.js";
import { ASKED, CLEARS, DRIVER, INSIDE, LONG, MASK, PULLS, STRAPS, VOLTS, WAIT, bitsIn, drives, hex, show, tied, waiting } from "./micro.js";

const LETTERS = [0x48, 0x69, 0x21]; // "Hi!", sent again and again
const FRAMES = LETTERS.flatMap((byte) => [0, ...Array.from({ length: 8 }, (_, n) => (byte >> n) & 1), 1]);
const FOUND = [1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1]; // the 12 answers of an ADC, invented: 2311
const PARTS = ["program", "timer", "uart", "adc", "dma"];
/** Learn 9: the program waits, and four machines work on. */
export function beside(names) {
  const [HIGH, LEFT, RIGHT] = [132, 200, 760];
  const top = (n) => 26 + n * HIGH;
  const rows = PARTS.map((_, n) => svg("g", { class: "work-row" }, box("work-face", 18, top(n), 764, HIGH - 12, 12), word(38, top(n) + 68, names.rows[n], "strong", "start")));
  const [waits, bar] = [box("work-bar", LEFT, top(0) + 74, RIGHT - LEFT, 16, 8), box("work-done", LEFT, top(0) + 74, 0, 16, 8)];
  const counts = word(LEFT, top(1) + 72, "", "large", "start");
  const steps = lane({ left: 470, right: RIGHT, foot: top(1) + 78, high: 40 });
  const line = lane({ left: 470, right: RIGHT, foot: top(2) + 78, high: 40 });
  const cells = (n, x, count, wide) => Array.from({ length: count }, (_, k) => box("work-cell", x + k * wide, top(n) + 40, wide, 40, 0));
  const [bytes, bits, room] = [cells(2, LEFT, 10, 24), cells(3, LEFT, 12, 27), cells(4, 470, 12, 24)];
  const marks = FOUND.map((bit, k) => word(LEFT + 13.5 + k * 27, top(3) + 69, "", "small"));
  const [found, carried] = [word(560, top(3) + 71, "", "large", "start"), box("work-byte", 0, top(4) + 46, 26, 28, 4)];
  let time = 0;
  return {
    node: [rows, waits, bar, word(LEFT, top(0) + 56, "delay(500);", "code", "start"), counts, steps.node, line.node, bytes, bits, marks, found, room, carried, word(LEFT, top(4) + 71, "0101", "code", "start"), word(470, top(4) + 32, names.toRam, "small", "start")],
    open: () => (time = 0),
    update(_, { beside: part }, seconds) {
      time += seconds;
      rows.forEach((one, n) => one.classList.toggle("lit", PARTS[n] === part));
      bar.setAttribute("width", ((time / 6) % 1) * (RIGHT - LEFT));
      say(counts, `${show(Math.round(time * 1e6))} ${names.counts}`);
      steps.show((at) => Math.floor(at * 4) % 2 === 0, time, time + 2);
      line.show((at) => FRAMES[Math.floor(at * 5) % FRAMES.length], time, time + 4);
      const sent = Math.floor(time / 2) % 11;
      bytes.forEach((one, n) => one.classList.toggle("full", n >= sent));
      const asked = Math.floor(time / 0.22) % 18;
      bits.forEach((one, n) => one.classList.toggle("on", n < asked && FOUND[n] === 1));
      marks.forEach((one, n) => say(one, n < asked ? String(FOUND[n]) : ""));
      say(found, asked >= 12 ? `= ${show(parseInt(FOUND.join(""), 2))}` : "");
      const moved = (time / 0.5) % 14;
      room.forEach((one, n) => one.classList.toggle("full", n < Math.floor(moved)));
      const target = 471 + Math.min(11, Math.floor(moved)) * 24;
      carried.setAttribute("x", 290 + (target - 290) * (moved % 1));
      seen(carried, moved < 12);
    },
  };
}

const ENDS = { four: 0, other: 1, read: 2, wires: 3 };
/** Learn 10: a signal goes through the switchboard to one pin, or to one that cannot take it. */
export function matrix(names) {
  const [LEFT, RIGHT, FROM] = [262, 520, 330];
  const at = (n) => 120 + n * 150;
  const dots = Array.from({ length: 6 * 13 }, (_, n) => svg("circle", { class: "matrix-dot", cx: LEFT + 30 + (n % 6) * 40, cy: 72 + Math.floor(n / 6) * 45, r: 4 }));
  const pins = Object.keys(ENDS).map((name, n) => ({ says: word(646, at(n) + 10, names.ends[name], "strong", "start"), leg: box("leg", RIGHT + 60, at(n) - 14, 50, 28, 4) }));
  const [route, flow] = [svg("path", { class: "route" }), new Flow()];
  const [reads, taken] = [word(646, at(2) + 44, names.onlyReads, "small", "start"), word(646, at(3) + 44, names.isFlash, "small", "start")];
  return {
    node: [box("matrix-face", LEFT, 40, RIGHT - LEFT, 600, 14), dots, word((LEFT + RIGHT) / 2, 676, names.matrix, "strong"), box("signal-face", 20, FROM - 44, 176, 88), word(108, FROM + 11, names.from, "strong"), pins.map((one) => [one.leg, one.says]), route, flow.node, reads, taken],
    update(_, { end }, seconds) {
      const n = ENDS[end];
      const passes = n < 2;
      const way = `M196 ${FROM}H${LEFT + 110 + n * 20}V${at(n)}H${passes ? RIGHT + 60 : RIGHT - 24}`;
      route.setAttribute("d", way);
      route.classList.toggle("stops", !passes);
      pins.forEach(({ leg, says }, k) => {
        leg.classList.toggle("used", k === n);
        says.classList.toggle("danger", k === n && end === "wires");
      });
      flow.along(passes ? way : null);
      flow.move(130 * seconds);
    },
  };
}

const EACH = 0.55; // s that each step of the start is shown
const RUNS = ["on", "small", "asks", "boot", "yours", "setup"];
const TAKES = ["on", "small", "asks", "takes", "writes"];
/** Learn 11: from power-on to setup(), and the other way, on which a new program comes in. */
export function powerOn(names) {
  const [WIDE, HIGH, X, SIDE] = [364, 66, 14, 404];
  const spots = { on: [X, 28], small: [X, 132], asks: [X, 236], boot: [X, 368], yours: [X, 472], setup: [X, 576], takes: [SIDE, 368], writes: [SIDE, 472] };
  const says = { on: names.start[0], small: names.start[1], asks: names.start[2], boot: names.start[3], yours: names.start[4], setup: names.start[5], takes: names.load[0], writes: names.load[1] };
  const boxes = Object.entries(spots).map(([name, [x, y]]) => ({ name, node: svg("g", { class: "start-box" }, box("start-face", x, y, WIDE, HIGH), word(x + WIDE / 2, y + 42, says[name], name === "setup" ? "code" : "")) }));
  const mid = X + WIDE / 2;
  const down = (from, to) => `M${mid} ${from}V${to - 4}l-7 -11M${mid} ${to - 4}l7 -11`;
  const [aside, back] = [SIDE + WIDE / 2, 784];
  const ways = svg("path", { class: "start-way", d: `${down(94, 132)}${down(198, 236)}${down(302, 368)}${down(434, 472)}${down(538, 576)}M${X + WIDE} 269H${aside}V364l-7 -11M${aside} 364l7 -11M${aside} 434V468l-7 -11M${aside} 468l7 -11M${aside} 538V560H${back}V61H${X + WIDE + 4}l11 -7M${X + WIDE + 4} 61l11 7` });
  const level = word(aside, 172, "", "large");
  return {
    long: 6.6,
    node: [ways, boxes.map((one) => one.node), word(mid + 18, 344, `${names.yes}: ${names.levels[1]}`, "small", "start"), word(aside + 18, 316, `${names.no}: ${names.levels[0]}`, "small", "start"), level],
    update(time, { loads }) {
      const all = loads ? [...TAKES, ...RUNS] : RUNS;
      const n = Math.min(all.length - 1, Math.floor(time / EACH));
      boxes.forEach(({ name, node }) => node.classList.toggle("lit", name === all[n]));
      const low = loads && n < TAKES.length;
      say(level, `${names.pin.replace("{n}", 0)}: ${names.levels[low ? 0 : 1]}`);
    },
  };
}

/** Two boxes with a wire between them, and in each a resistor up to 3.3 V or down to 0 V. `show(volts, held)` paints the wire. */
function between({ left, right, held = "" }) {
  const [TOP, FOOT, NODE] = [30, 268, 150];
  const side = ({ x, name, ohms, rises }, inner) => {
    const at = x + 176;
    const own = rises ? `M${at} ${TOP + 44}v10${zigzag(56, 11, { down: true, teeth: 4 })}V${NODE}` : `M${at} ${NODE}v12${zigzag(56, 11, { down: true, teeth: 4 })}V${FOOT - 30}`;
    const pull = svg("path", { class: "side-pull", d: `${own}M${at} ${NODE}H${inner}` });
    const end = word(at, rises ? TOP + 34 : FOOT - 8, rises ? "3.3 V" : "0 V", "small on-dark");
    return { pull, ohms: svg("g", {}, end, word(at - 22, rises ? 116 : 216, ohms, "small on-dark", "end")), node: svg("g", {}, box("side-face", x, TOP, 236, FOOT - TOP, 14), word(x + 16, TOP + (rises ? 220 : 34), name, "strong on-dark", "start")) };
  };
  const [a, b] = [side(left, left.x + 236), side(right, right.x)];
  const middle = (left.x + 236 + right.x) / 2;
  const lead = wire(`M${left.x + 236} ${NODE}H${right.x}`);
  const hold = svg("g", {}, svg("path", { class: "side-pull outside", d: `M${middle} ${NODE}v26${zigzag(62, 12, { down: true, teeth: 4 })}V${FOOT + 20}` }), word(middle, FOOT + 48, "0 V", "small"), word(middle + 22, FOOT + 26, held, "small", "start"));
  const label = word(middle, NODE - 62, left.pin, "strong");
  const volts = word(middle, NODE - 24, "", "strong");
  const far = svg("g", {}, b.node, b.pull, b.ohms);
  return {
    node: svg("g", {}, a.node, a.pull, a.ohms, far, hold, lead, label, volts), pull: a.pull, ohms: a.ohms,
    /** Takes the right one away: then the wire ends in the air. */
    part(away) {
      seen(far, !away);
      lead.setAttribute("d", `M${left.x + 236} ${NODE}H${away ? middle + 30 : right.x}`);
    },
    show(high, holds, says = high === null ? "? V" : `${show(high)} V`) {
      lead.style.stroke = high === null ? "var(--loose)" : tint(high / VOLTS);
      say(volts, says);
      seen(hold, holds);
    },
    call: (words) => say(label, words),
  };
}

const SLOW = 10; // the time before the first line is drawn so many times longer
/** Learn 12 and 13: what the driver hears before the first line, and what the robot does. */
export function jumping(names, { cure = false } = {}) {
  const circuit = between({ left: { x: 24, name: "ESP32", ohms: "45 kΩ", rises: true, pin: names.pin.replace("{n}", 5) }, right: { x: 404, name: names.driver, ohms: "150 kΩ", rises: false }, held: "10 kΩ" });
  const strip = bands({ x: 672, wide: 84, left: true, volt: 90 });
  const level = svg("path", { class: "level-tip" });
  const rolls = robot();
  const [FLOOR, FROM, PACE, LEFT, WIDE] = [640, 118, 100, 24, 560]; // y of the floor, x of the robot at first, units a second, and the time as a bar
  const [bar, dot] = [svg("path", { class: "time-bar", d: `M${LEFT} 424H${LEFT + WIDE}` }), svg("circle", { class: "time-dot", cy: 424, r: 11 })];
  const line = LEFT + WIDE * 0.75;
  const goal = svg("path", { class: "time-mark", d: `M${line} 406V442M${LEFT} 406V442` });
  let [x, turned] = [FROM, 0];
  let was = -1;
  return {
    long: (WAIT * SLOW) / 0.75,
    node: [circuit.node, strip.node, level, bar, goal, dot, word(LEFT, 398, names.on, "small", "start"), word(line, 398, names.first, "small"), word(LEFT + (line - LEFT) / 2, 470, `${show(WAIT)} s, ${names.timeSlow}`, "small quiet"), svg("path", { class: "robot-floor", d: `M24 ${FLOOR}H584` }), rolls.node],
    update(time, { tried, held, free }, seconds) {
      const runs = cure || tried;
      const now = runs ? time : 0;
      const waits = now < WAIT * SLOW;
      const volts = waits ? waiting({ held: cure && held, pulled: !(cure && free) }) : 0;
      if (now < was) x = FROM;
      was = now;
      if (runs && waits && drives(volts)) {
        x += PACE * seconds;
        turned += (PACE * seconds) / 30;
      }
      rolls.node.setAttribute("transform", `translate(${x} ${FLOOR})`);
      rolls.turn(turned);
      circuit.show(runs ? volts : null, cure && held);
      circuit.call(names.pin.replace("{n}", cure && free ? 25 : 5));
      for (const one of [circuit.pull, circuit.ohms]) seen(one, !(cure && free));
      strip.show({ name: names.hears, volts: VOLTS, one: [DRIVER.high, VOLTS], zero: [0, DRIVER.low], notes: [[DRIVER.high, `${DRIVER.high} V`], [DRIVER.low, `${DRIVER.low} V`]] });
      level.setAttribute("d", runs ? `M760 ${strip.up(volts)}l26 -13v26Z` : "");
      dot.setAttribute("cx", LEFT + (WIDE * now) / ((WAIT * SLOW) / 0.75));
    },
  };
}

/** Learn 14: the five pins, what each is by itself, and what pin 12 does to flash. */
export function straps(names) {
  const list = table({ x: 44, y: 24, wide: 712, columns: [[20, "start"], [130, "start"], [350, "start"]], line: 62, most: 5, head: names.straps });
  const rows = Object.entries(STRAPS).map(([pin, high], n) => [pin, names.levels[high], names.asked[n]]);
  const [flash, verdict] = [box("flash-face", 300, 452, 200, 96), word(400, 640, "", "large")];
  const [says, twelve] = [word(400, 512, "", "large on-dark"), word(150, 510, "", "strong")];
  return {
    node: [list.node, svg("path", { class: "start-way", d: "M262 500H290l-11 -7M290 500l-11 7" }), flash, says, twelve, word(400, 580, names.flash, "small"), verdict],
    update(_, { twelve: high }) {
      list.show(rows.map((row, n) => (n === 3 ? [row[0], names.levels[high ? 1 : 0], row[2]] : row)), 3);
      say(says, high ? "1.8 V" : "3.3 V");
      say(twelve, `${names.pin.replace("{n}", 12)}: ${names.levels[high ? 1 : 0]}`);
      flash.classList.toggle("hurt", high);
      say(verdict, high ? names.startsNot : names.starts);
      verdict.classList.toggle("danger", high);
    },
  };
}

// ---- Practice ----

/** Practice 1: the 16 lower bits of the register that clears, in fours, each a digit of hex. */
export function mask(names) {
  const rows = [0, 1].map((half) => bitRow({ x: 86, y: 210 + half * 220, each: 68, high: 74, split: 44 }));
  const digits = [0, 1].flatMap((half) => [0, 1].map((k) => word((rows[half].at(k * 4) + rows[half].at(k * 4 + 3)) / 2, 344 + half * 220, "", "large")));
  return {
    node: [word(86, 84, names.clears, "strong", "start"), word(rows[0].right, 84, hex(CLEARS), "code large", "end"), rows.map((one) => one.node), digits],
    update(_, { told }) {
      const bits = told ? bitsIn(MASK, 16) : [];
      rows.forEach((row, half) => row.show(bits.slice(half * 8, half * 8 + 8), { above: Array.from({ length: 8 }, (_, n) => 15 - half * 8 - n), lit: told && !half ? [15 - ASKED] : [] }));
      digits.forEach((one, n) => say(one, told ? hex(MASK, 4)[n + 2] : "?"));
    },
  };
}

/** Practice 2: the plan, line by line. */
export function planned(names) {
  const list = table({ x: 44, y: 150, wide: 712, columns: [[20, "start"], [140, "start"]], line: 84, most: 4, head: names.plan });
  const rows = [26, 35, 32, 4].map((pin, n) => [String(pin), names.rowsOfPlan[n]]);
  return { node: [list.node, word(44, 100, "ESP32", "large", "start")], update: (_, { told }) => list.show(rows, told ? 1 : -1) };
}

/** Practice 3: one µs with its beats, and how many of them it takes. */
export function counted(names) {
  const [LEFT, RIGHT] = [60, 740];
  const beats = [[LEFT, 370], [430, RIGHT]].map(([left, right]) => lane({ left, right, foot: 300, high: 70 })); // the first and the last ten of the 240
  const says = word(400, 540, "", "huge");
  return {
    node: [beats.map((one) => one.node), word(400, 296, "…", "large"), svg("path", { class: "beat-span", d: `M${LEFT} 326v22H${RIGHT}v-22` }), word(400, 394, names.inMicro, "large"), word(400, 170, names.many.replace("{n}", show(LONG)), "huge"), says, word(400, 590, names.counts, "small quiet")],
    open: () => beats.forEach((one) => one.show((at) => at % 1 < 0.5, 0, 10)),
    update: (_, { told }) => say(says, told ? "250" : "?"),
  };
}

/** Practice 4: a sensor that holds pin 12 up while the board starts. */
export function held(names) {
  const circuit = between({ left: { x: 60, name: "ESP32", ohms: `${INSIDE / 1000} kΩ`, rises: false, pin: names.pin.replace("{n}", 12) }, right: { x: 504, name: names.sensor, ohms: `${PULLS / 1000} kΩ`, rises: true } });
  const sheet = svg("g", { transform: "translate(0 110)" }, circuit.node);

  const verdict = word(400, 560, "", "huge");
  return {
    node: [sheet, verdict],
    update(_, { plugged, told }) {
      circuit.part(!plugged);
      circuit.show(plugged ? tied : 0, false, plugged && !told ? "?" : undefined);
      say(verdict, plugged ? names.startsNot : names.starts);
      verdict.classList.toggle("danger", plugged);
    },
  };
}
