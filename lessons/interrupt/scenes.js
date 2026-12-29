// What stands on the stage: a program above, and below it who calls, who runs and who waits. When something happens comes from calls.js.

import { put, say, svg, text, tint } from "../drawing/draw.js";
import { jobs } from "../drawing/jobs.js";
import { tower } from "../drawing/ladder.js";
import { lane } from "../drawing/lanes.js";
import { program } from "../drawing/program.js";
import { BACK, COST, EDGES, EVERY, IN, INSIDE, LONG, MISSED, PRINT, ROUND, ROUNDS, TAPS, TEARS, TIMER, TORN, WINDOW, HOLD, beside, bytes, counted, filled, high, polled, pulses, readings, served, show, starts, torn } from "./calls.js";
import { ISR, SHOWN } from "./programs.js";

const [LEFT, RIGHT] = [190, 760]; // of the lanes
const card = (source, more) => program({ x: 8, y: 14, wide: 784, source, most: 27.2, ...more }); // so large that one can read it on a phone
const hide = (node, away) => node.classList.toggle("away", away);
const wave = (foot, name, more) => lane({ left: LEFT, right: RIGHT, foot, high: 44, name, ...more });
const ms = (names, last) => (one) => (one === last ? `${one} ${names.ms}` : String(one));
/** A row with a question mark: what the learner is to find out. */
const asked = (row, to) => ({ lane: row, from: 0, to, kind: "waits", words: "?" });

// ---- a wheel, and a program that looks ----

function polling(names) {
  const code = card(SHOWN.polling);
  const wire = wave(410, names.wheel);
  const rows = jobs({ top: 446, names: [names.looks, names.counts], high: 50, gap: 14, to: WINDOW, marks: [0, 7, 14, 21], show: ms(names, 21) });
  const says = text((LEFT + RIGHT) / 2, 668, "", { class: "holds-word" });
  return {
    long: 2.6, node: [code.node, wire.node, rows.node, says],
    update(time, { round, tried }) {
      const now = Math.min(WINDOW, (time / 2.5) * WINDOW);
      const { looks, counts } = polled(round);
      code.show({ line: 3 });
      wire.show(high, 0, WINDOW);
      say(says, names.counted17.replace("{n}", tried ? counts.length : "?"));
      const kind = round < 1 ? "thin" : "";
      rows.show(tried ? [{ lane: 0, at: looks, kind, tall: round >= 1 }, { lane: 1, at: counts, tall: true }] : [{ lane: 0, at: [0], tall: true }, asked(1, WINDOW)], tried ? now : WINDOW);
    },
  };
}

// ---- the doorbell ----

/** What the processor has at each step: the line it is in, the number in its hand, what is put aside of both, and count. */
const STEPS = [
  { line: 5, hand: 30, count: 41 }, { line: 5, hand: 30, count: 41 }, { line: 2, hand: 30, noted: 5, count: 41 }, { line: 2, hand: "", noted: 5, kept: 30, count: 41 }, { line: 2, hand: 42, noted: 5, kept: 30, count: 42 }, { line: 3, hand: 30, noted: 5, count: 42 }, { line: 5, hand: 30, count: 42 },
];
export const LAST_STEP = STEPS.length - 1;

/** A box with a name above it, and what is in it. show(words, lit) */
function box(x, y, wide, name, high = 62) {
  const [frame, value] = [svg("rect", { class: "value-box", x, y, width: wide, height: high, rx: 6 }), text(x + wide / 2, y + high / 2 + 11, "", { class: "value-number" })];
  return {
    node: svg("g", {}, frame, text(x + wide / 2, y - 14, name, { class: "value-name" }), value),
    show(words, lit = false) {
      say(value, String(words));
      frame.classList.toggle("lit", lit);
    },
  };
}

function doorbell(names) {
  const code = card(SHOWN.doorbell);
  const wire = wave(394, names.wheel, { high: 46 });
  const [ONE, TWO] = [470, 596];
  const label = (y, words) => text(172, y + 40, words, { "text-anchor": "end" });
  const boxes = { place: box(190, ONE, 170, names.place), hand: box(380, ONE, 200, names.hand), noted: box(190, TWO, 170, ""), kept: box(380, TWO, 200, ""), count: box(620, ONE, 140, "count") };
  return {
    node: [code.node, wire.node, label(ONE, names.processor), label(TWO, names.aside), Object.values(boxes).map((one) => one.node), text(690, ONE + 94, names.inRam, { class: "small-word" })],
    update(_, { step }) {
      const now = STEPS[step];
      const was = STEPS[step - 1] ?? now;
      const line = (n) => (n ? names.line.replace("{n}", n) : "");
      code.show({ line: now.line - 1, other: now.noted ? now.noted - 1 : -1 });
      wire.show((at) => step > 0 && at > 0.5, 0, 1);
      boxes.place.show(line(now.line), now.line !== was.line);
      boxes.hand.show(now.hand, now.hand !== was.hand);
      boxes.noted.show(line(now.noted), Boolean(now.noted) && !was.noted);
      boxes.kept.show(now.kept ?? "", Boolean(now.kept) && !was.kept);
      boxes.count.show(now.count, now.count !== was.count);
    },
  };
}

// ---- which change ----

const PRESS = [2.5, 7]; // when the finger is on the button, of 10
const WHEEL = Array.from({ length: 5 }, (_, n) => 1 + n * 2); // when the wheel's wire rises. It is high for one
const CHANGES = { rising: [[PRESS[1]], WHEEL], falling: [[PRESS[0]], WHEEL.map((one) => one + 1)], change: [PRESS, WHEEL.flatMap((one) => [one, one + 1])] };
function edges(names) {
  const code = card(SHOWN.edge("FALLING"));
  const wires = [wave(342, names.button, { high: 64 }), wave(540, names.sensor, { high: 64 })];
  const rows = [362, 560].map((top) => jobs({ top, names: [names.calls], high: 40, to: 10 }));
  return {
    long: 2.6, node: [code.node, wires.map((one) => one.node), rows.map((one) => one.node), text((rows[0].x(PRESS[0]) + rows[0].x(PRESS[1])) / 2, 330, names.pressed), [[278, "1"], [342, "0"], [476, "1"], [540, "0"]].map(([y, bit]) => text(776, y + 8, bit, { class: "small-word" }))],
    update(time, { edge }) {
      code.write(SHOWN.edge(edge.toUpperCase()));
      code.show({ line: 3, part: { line: 3, words: edge.toUpperCase() } });
      wires[0].show((at) => at < PRESS[0] || at >= PRESS[1], 0, 10);
      wires[1].show((at) => WHEEL.some((one) => at >= one && at < one + 1), 0, 10);
      rows.forEach((one, n) => one.show([{ lane: 0, at: CHANGES[edge][n], tall: true }], (time / 2.4) * 10));
    },
  };
}

// ---- what a call costs ----

function cost(names) {
  const [FROM, OWN, END] = [1, 0.6, 8]; // µs: when it calls, how long the ISR's own line lasts, and what is shown
  const one = jobs({ top: 150, names: [names.loop, names.isr], high: 62, gap: 12, to: END, marks: [0, 2, 4, 6, 8], show: (at) => (at === END ? `${at} ${names.us}` : String(at)) });
  const all = jobs({ top: 470, names: [names.loop], high: 92, to: 1000, marks: [0, 250, 500, 750, 1000], show: (at) => (at === 1000 ? "" : String(at)), name: names.oneMs });
  const [first, back, end] = [FROM + IN, FROM + IN + OWN, FROM + COST + OWN];
  const over = (a, b, words) => words.map((row, n) => text((one.x(a) + one.x(b)) / 2, 100 + n * 32, row, { class: "small-word" }));
  return {
    long: 2.4, node: [text(475, 44, names.oneCall, { class: "jobs-scale" }), one.node, over(FROM, first, names.wayIn), over(back, end, names.wayBack), all.node],
    update(time, { calls }) {
      one.show([{ lane: 0, from: 0, to: FROM, kind: "job" }, { lane: 1, from: FROM, to: first, kind: "waits" }, { lane: 1, from: first, to: back, kind: "on" }, { lane: 1, from: back, to: end, kind: "waits" }, { lane: 0, from: end, to: END, kind: "job" }], (time / 1.8) * END);
      const each = 1e6 / calls;
      all.show([{ lane: 0, from: 0, to: 1000, kind: "job" }, ...Array.from({ length: Math.round(1000 / each) }, (_, n) => ({ lane: 0, from: (n + 0.5) * each, to: (n + 0.5) * each + COST, kind: "call" }))]);
    },
  };
}

// ---- what belongs into it ----

/** The times in which no ISR runs. */
function between(runs) {
  const all = [];
  let from = 0;
  for (const one of runs) {
    if (one.from > from) all.push({ from, to: one.from });
    from = one.to;
  }
  return from < WINDOW ? [...all, { from, to: WINDOW }] : all;
}
const short = (one) => one.to - one.from < 0.05;
/** The runs of an ISR in a lane: blocks, or ticks where they are too short to be seen. */
const ran = (lane, runs, words) => [...runs.filter((one) => !short(one)).map((one) => ({ lane, ...one, kind: "on", words })), { lane, at: runs.filter(short).map((one) => one.from), kind: "on" }];

function inside(names) {
  const code = card(SHOWN.inside.count, { count: 4 });
  const wire = wave(290, names.wheel);
  const rows = jobs({ top: 320, names: [names.isr, names.loop, names.clock, names.lost], high: 48, gap: 14, to: WINDOW, marks: [0, 5, 10, 15, 20], show: ms(names, 20) });
  return {
    long: 2.6, node: [code.node, wire.node, rows.node],
    update(time, { what }) {
      const now = (time / 2.5) * WINDOW;
      code.write(SHOWN.inside[what]);
      code.show({ line: what === "count" ? 1 : 2 });
      wire.show(high, 0, WINDOW);
      const [first] = pulses();
      if (what === "wait") {
        const until = { from: first, to: WINDOW };
        return rows.show([{ lane: 1, from: 0, to: first }, { lane: 0, ...until, kind: "waits", words: names.unknown }, { lane: 2, ...until, kind: "waits", words: names.standing }, { lane: 3, ...until, kind: "waits", words: "?" }], now);
      }
      const { runs, lost } = filled(what);
      const own = runs.filter(({ who }) => who === 0);
      rows.show([...ran(0, own), ...between(own).map((one) => ({ lane: 1, ...one })), { lane: 2, at: runs.filter(({ who }) => who).map((one) => one.from) }, { lane: 3, at: lost.filter(({ who }) => !who).map((one) => one.at), tall: true }], now);
    },
  };
}

// ---- a flag that nobody sees ----

const [AT, PACE] = [1.9, 0.42]; // s: when the finger comes, and one small step of the processor
/** What the processor does after so many seconds: the step, what it has in hand, and whether it has gone on. */
function waiting(time, guarded) {
  const flag = (at) => (at >= AT ? 1 : 0);
  if (!guarded) return { step: Math.min(2, Math.floor(time / PACE)), hand: 0 };
  let hand = 0;
  for (let n = 0; ; n += 1) {
    const from = n * PACE;
    if (n % 3 === 0) hand = flag(from);
    if (n % 3 === 1 && hand && time >= from) return { step: 1, hand, gone: true };
    if (time < from + PACE) return { step: n % 3, hand };
  }
}
function flag(names) {
  const code = card(SHOWN.flag(false));
  const TOP = 322;
  const steps = [0, 1, 2].map((n) => {
    const y = TOP + n * 78;
    const [face, word] = [svg("rect", { class: "small-step", x: 40, y, width: 380, height: 62, rx: 8 }), text(60, y + 40, "", { "text-anchor": "start" })];
    return { face, word, node: svg("g", {}, face, word) };
  });
  const made = svg("g", {}, text(230, TOP - 26, names.made), steps.map((one) => one.node));
  const [hand, ram] = [box(480, TOP + 24, 280, names.hand), box(480, TOP + 158, 280, `pressed, ${names.inRam}`)];
  const [ends, finger] = [text(400, 642, "", { class: "holds-word" }), text(620, 578, "", { class: "small-word" })];
  return {
    long: 4.6, node: [code.node, made, hand.node, ram.node, ends, finger],
    update(time, { guarded, tried }) {
      const { step, hand: has, gone } = waiting(time, guarded);
      const pressed = time >= AT;
      code.write(SHOWN.flag(guarded));
      code.show({ line: pressed && time < AT + 0.5 ? 1 : gone ? 4 : 3 });
      hide(made, !tried);
      steps.forEach(({ face, word }, n) => {
        say(word, names[guarded ? "withIt" : "without"][n]);
        face.classList.toggle("lit", n === step);
      });
      hand.show(tried ? has : "?");
      ram.show(pressed ? 1 : 0, pressed);
      say(finger, pressed ? names.pressed : "");
      say(ends, !tried ? "" : gone ? names.starts : names.waits);
    },
  };
}

// ---- a number that is torn ----

const [STEP, CALL] = [0.5, 0.8]; // s for one byte, and for the ISR
/** Two rows of four boxes, and a yellow line where the ISR comes between two of them. `value` is the count before. */
function tearing(names, value, top) {
  const [X, APART, WIDE, HIGH] = [196, 112, 96, 66];
  const row = (y, name) => {
    const all = [0, 1, 2, 3].map((n) => ({ frame: svg("rect", { class: "box", x: X + n * APART, y, width: WIDE, height: HIGH }), byte: text(X + n * APART + WIDE / 2, y + HIGH / 2 + 10, "", { class: "box-byte" }) }));
    const sum = text(X + 4 * APART + 4, y + HIGH / 2 + 11, "", { class: "value-number", "text-anchor": "start" });
    return {
      node: svg("g", {}, all.map(({ frame, byte }) => [frame, byte]), sum, name.map((words, n) => text(X - 16, y + 22 + n * 42, words, { "text-anchor": "end" }))),
      show(shown, lit = [], total = "") {
        all.forEach(({ frame, byte }, n) => {
          say(byte, String(shown[n]));
          frame.classList.toggle("lit", lit.includes(n));
        });
        say(sum, total === "" ? "" : names.makes.replace("{n}", show(total)));
      },
    };
  };
  const [ram, copy] = [row(top, names.ram), row(top + 176, names.copy)];
  const [line, word, arrow] = [svg("path", { class: "strike" }), text(0, 0, "", { class: "holds-word" }), svg("path", { class: "fetch" })];
  return {
    node: svg("g", {}, line, ram.node, copy.node, arrow, word, text(X + WIDE / 2, top + 176 + HIGH + 34, names.low, { class: "small-word" })),
    /** After `time` seconds, when the pulse comes after `at` bytes. With `cure` it has to wait for all four. `known` is how many of the fetched bytes may be seen. */
    show(time, at, cure = false, known = 4) {
      const comes = at * STEP;
      const runs = cure ? 4 * STEP : comes;
      const struck = time >= runs + CALL / 2;
      const loops = time < runs ? time : Math.max(runs, time - CALL);
      const done = Math.min(4, Math.floor(loops / STEP + 1e-6));
      const after = cure ? 4 : at;
      const got = [0, 1, 2, 3].map((n) => (n >= done ? "" : n >= known ? "?" : bytes(value + (n < after ? 0 : 1))[n]));
      const isIn = time >= runs && time < runs + CALL;
      ram.show(bytes(value + (struck ? 1 : 0)), isIn && struck ? [0, 1] : [], value + (struck ? 1 : 0));
      copy.show(got, !isIn && done > 0 && done <= 4 && loops < 4 * STEP + 0.2 ? [done - 1] : [], done === 4 && known === 4 ? torn(value, after) : "");
      const now = Math.min(3, done);
      arrow.setAttribute("d", isIn || done === 4 ? "" : `M${X + now * APART + WIDE / 2} ${top + HIGH + 10}v66m-12 -14l12 14l12 -14`);
      const x = X + at * APART - (APART - WIDE) / 2;
      const seen = time >= comes;
      line.setAttribute("d", seen ? `M${x} ${top - 14}V${top + 176 + HIGH + 14}` : "");
      line.classList.toggle("held", cure && time < runs);
      put(word, Math.max(X + 60, x), top - 46, !seen ? "" : cure && time < runs ? names.held : names.strikes);
    },
  };
}
const TORN_LONG = 4 * STEP + CALL + 0.4;
function tornNumber(names) {
  const code = card(SHOWN.copy, { longest: 26, count: 3 });
  const rows = tearing(names, TEARS, 296);
  return {
    long: TORN_LONG, node: [code.node, rows.node],
    update(time, { strike, cure }) {
      code.write(cure ? SHOWN.cured : SHOWN.copy);
      code.show({ line: cure ? 1 : 0 });
      rows.show(time, strike, cure);
    },
  };
}

// ---- a button that bounces ----

/** The first bounces, and those of the letting go. `turns` adds a lane for what the ISR remembers: whether the button is down. */
const bouncing = (turns) => (names) => {
  const code = card(SHOWN.bounce.half);
  const [WIRE, TOP, HIGH] = turns ? [458, 474, 36] : [470, 492, 46];
  const rowsOf = turns ? [names.calls, names.down, names.counted] : [names.calls, names.counted];
  const [halves, long] = [[[LEFT, 452], [498, 738]], 5];
  const parts = halves.map(([left, right], n) => {
    const from = n * 150;
    return { from, wire: lane({ left, right, foot: WIRE, high: 50, name: n ? "" : names.wire }), rows: jobs({ left, right, top: TOP, names: n ? rowsOf.map(() => "") : rowsOf, high: HIGH, gap: 10, from, to: from + long, marks: [from, from + long], show: ms(names, 155) }), title: text((left + right) / 2, WIRE - 62, n ? names.letGo : names.press, { class: "holds-word" }) };
  });
  const level = (n) => (at) => {
    const last = EDGES[n].findLast((one) => one.at <= at);
    return last ? !last.falls : n === 0;
  };
  return {
    long: 2.6, node: [code.node, parts.map(({ wire, rows, title }) => [wire.node, rows.node, title]), text(475, 678, names.between, { class: "small-word" })],
    update(time, { how, tried }) {
      const { calls, counts } = counted(how);
      const now = (time / 2.4) * 2 * long;
      code.write(SHOWN.bounce[how]);
      code.show({ line: how === "bare" ? 1 : how === "quiet" ? 2 : 4 });
      parts.forEach(({ from, wire, rows }, n) => {
        const open = n === 0 || turns || tried;
        if (open) wire.show(level(n), from, from + long);
        hide(wire.node, !open);
        const isDown = turns && how === "half" ? [{ lane: 1, from: n ? from : counts[0], to: n ? EDGES[1][0].at : from + long, kind: "on", words: "true" }] : [];
        rows.show(open ? [{ lane: 0, at: calls, tall: true }, { lane: rowsOf.length - 1, at: counts, tall: true, kind: "on" }, ...isDown] : [0, 1].map((row) => ({ lane: row, from, to: from + long, kind: "waits", words: "?" })), open ? from + now - n * long : from + long);
      });
    },
  };
};

// ---- two at once ----

function twoCalls(names) {
  const rows = jobs({ top: 130, names: [names.pin, names.onPulse, names.timer, names.lost], high: 76, gap: 26, to: WINDOW, marks: [0, 5, 10, 15, 20], show: ms(names, 20) });
  return {
    long: 2.8, node: [rows.node],
    update(time, { lasts }) {
      const { runs, lost } = beside(lasts);
      const by = (who) => runs.filter((one) => one.who === who);
      rows.show([{ lane: 0, at: pulses(), tall: true }, { lane: 1, at: by(0).map((one) => one.from), tall: true, kind: "on" }, ...by(1).map((one) => ({ lane: 2, ...one, kind: "job" })), { lane: 3, at: lost.map((one) => one.at), tall: true }], (time / 2.7) * WINDOW);
    },
  };
}

// ---- an even beat ----

function evenly(names) {
  const code = card(SHOWN.beat.loop, { count: 8 });
  const rows = jobs({ top: 392, names: [names.rounds, names.reads, names.sums], high: 54, gap: 16, to: LONG, marks: [0, 20, 40, 60, 80, 100], show: ms(names, 100) });
  const blocks = starts.map((from, n) => ({ lane: 0, from, to: from + ROUNDS[n], kind: n % 2 ? "robot" : "job" }));
  return {
    long: 2.8, node: [code.node, rows.node],
    update(time, { byTimer }) {
      const { reads, sums } = readings(byTimer);
      code.write(SHOWN.beat[byTimer ? "timer" : "loop"]);
      code.show({ line: byTimer ? 2 : 3 });
      rows.show([...blocks, { lane: 1, at: reads, tall: true }, { lane: 2, at: sums, tall: true }], (time / 2.6) * LONG);
    },
  };
}

// ---- when not ----

const VOLTS = 6;
function whenNot(names) {
  const COLUMNS = [40, 330, 590];
  const cells = [names.table, ...names.rows].flatMap((row, n) => row.map((words, k) => text(COLUMNS[k], 52 + n * 52, words, { class: n ? "" : "table-head", "text-anchor": "start" })));
  const [UP, DOWN, X] = [400, 640, 400];
  const wire = (d) => svg("path", { class: "wire", d });
  const source = tower({ x: 96, foot: DOWN, volt: (DOWN - UP) / VOLTS, full: VOLTS });
  source.show(VOLTS);
  const block = (x, y, wide, words, kind) => svg("g", {}, svg("rect", { class: `part-box ${kind}`, x: x - wide / 2, y: y - 44, width: wide, height: 88, rx: 10 }), text(x, y + 9, words, { class: "in-box" }));
  const [before, after, home] = [wire(`M96 ${UP}H${X - 36}`), wire(`M${X + 36} ${UP}H670V${UP + 80}`), wire(`M670 ${UP + 140}V${DOWN}H96`)];
  const [arm, whole] = [svg("path", { class: "contact-arm" }), wire(`M96 ${UP}H670V${UP + 80}`)];
  const button = svg("g", {}, svg("circle", { class: "stop-plate", r: 32 }), svg("circle", { class: "stop-head", r: 21 }));
  const [mark, says] = [text(0, 0, "?", { class: "holds-word" }), text(470, 602, names.tells, { class: "small-word" })];
  const told = svg("path", { class: "tells-line", d: `M${X} ${UP + 14}V${UP + 78}` });
  const closed = svg("g", {}, before, after, arm, [X - 36, X + 36].map((cx) => svg("circle", { class: "contact", cx, cy: UP, r: 8 })), told, says);
  return {
    long: 3, node: [cells, svg("path", { class: "table-line", d: "M30 72H770" }), whole, closed, home, source.node, block(670, UP + 110, 170, names.motors, "motor-box"), block(X, UP + 122, 170, names.brain, "brain-box"), button, mark, text(96, DOWN + 44, names.battery, { class: "small-word" })],
    update(time, { tried }) {
      const open = tried && time > 1;
      hide(whole, tried);
      hide(closed, !tried);
      hide(mark, tried);
      button.setAttribute("transform", tried ? `translate(${X} ${UP - 62}) scale(${open ? 0.92 : 1})` : `translate(${X - 24} ${UP - 58})`);
      put(mark, X + 36, UP - 46, "?");
      arm.setAttribute("d", `M${X - 36} ${UP}L${open ? `${X + 28} ${UP - 24}` : `${X + 36} ${UP}`}`);
      whole.style.stroke = before.style.stroke = tint(1);
      after.style.stroke = open ? tint(0) : tint(1); // through the motors it is joined to the lower wire
      home.style.stroke = tint(0);
      told.classList.toggle("on", open);
    },
  };
}

// ---- Practice ----

function missed(names) {
  const code = card(SHOWN.missed);
  const { round, second } = MISSED;
  const each = 1000 / second;
  const wire = wave(470, names.wheel, { high: 52 });
  const rows = jobs({ top: 500, names: [names.looks], high: 50, to: round, marks: [0, 5, 10, 15, 20], show: ms(names, 20), now: false });
  const cover = text((LEFT + RIGHT) / 2, 456, "?", { class: "holds-word" });
  return {
    node: [code.node, wire.node, rows.node, cover],
    update(_, { told }) {
      code.show({ line: -1 });
      hide(cover, told);
      wire.show((at) => told && ((at + 1) / each) % 1 < 0.5 && at > 0, 0, round);
      rows.show([{ lane: 0, at: [0, round], tall: true }]);
    },
  };
}

function fault(names) {
  const code = card(SHOWN.echo);
  const rows = jobs({ top: 300, names: [names.pin, "onEcho()", names.lost], high: 64, gap: 22, to: WINDOW, marks: [0, 5, 10, 15, 20], show: ms(names, 20) });
  const { runs, lost } = served([{ times: pulses(), lasts: COST / 1000 }, { times: [4.2], lasts: PRINT }]);
  return {
    long: 2.4, node: [code.node, rows.node],
    update(time, { told }) {
      code.show({ line: told ? 2 : -1 });
      rows.show([{ lane: 0, at: pulses(), tall: true }, ...runs.filter(({ who }) => who).map((one) => ({ lane: 1, ...one, kind: "job" })), { lane: 2, at: lost.map((one) => one.at), tall: true }], (time / 2.3) * WINDOW);
    },
  };
}

function tornAgain(names) {
  const code = card(SHOWN.copy, { longest: 26 });
  const rows = tearing(names, TORN, 240);
  return {
    long: TORN_LONG, node: [code.node, rows.node],
    update(time, { told }) {
      code.show({ line: 0 });
      rows.show(time, 1, false, told ? 4 : 1);
    },
  };
}

function letGo(names) {
  const code = card(SHOWN.edge("?"));
  const wire = wave(400, names.button, { high: 76 });
  const rows = jobs({ top: 430, names: [names.calls], high: 56, to: 10 });
  return {
    long: 2.4, node: [code.node, wire.node, rows.node, text((rows.x(PRESS[0]) + rows.x(PRESS[1])) / 2, 386, names.pressed)],
    update(time, { told }) {
      code.write(SHOWN.edge(told ? "RISING" : "?"));
      code.show({ line: 3 });
      wire.show((at) => at < PRESS[0] || at >= PRESS[1], 0, 10);
      rows.show(told ? [{ lane: 0, at: [PRESS[1]], tall: true }] : [asked(0, 10)], (time / 2.2) * 10);
    },
  };
}

// ---- Build ----

const TAP = 120; // ms that the finger stays down. Assumed
/** The function that counts, ten taps, and what the program has printed. Where only loop() looks, its few looks are there too. */
const built = (source, word) => (names) => {
  const code = card(source);
  const looking = word === "looked";
  const until = 6000;
  const each = 1000 / TAPS.second;
  const rows = jobs({ top: code.foot + 20, names: looking ? [names.taps, names.looks] : [names.taps], high: 40, gap: 10, to: until, marks: [0, 2000, 4000, 6000], show: (one) => (one === until ? "6 s" : String(one / 1000)) });
  const top = rows.foot + 54;
  const printed = text(LEFT + 20, top + 46, "", { class: "printed", "text-anchor": "start" });
  return {
    long: 4, node: [code.node, rows.node, svg("rect", { class: "printer", x: LEFT, y: top, width: RIGHT - LEFT, height: 64, rx: 12 }), printed, text(LEFT - 14, top + 42, names.printed, { class: "jobs-name", "text-anchor": "end" })],
    update(time, { typed }) {
      code.show({ line: -1 });
      say(printed, `${word}: ${typed ?? "?"}`);
      rows.show([...Array.from({ length: TAPS.count }, (_, n) => ({ lane: 0, from: 300 + n * each, to: 300 + n * each + TAP, kind: "on" })), { lane: 1, at: looking ? Array.from({ length: 6 }, (_, n) => n * 2 * HOLD) : [], tall: true }], (time / 3.8) * until);
    },
  };
};

export const SCENES = {
  "learn-0": polling, "learn-1": doorbell, "learn-2": edges, "learn-3": cost, "learn-4": inside, "learn-5": flag, "learn-6": tornNumber, "learn-7": bouncing(false), "learn-8": bouncing(true), "learn-9": twoCalls, "learn-10": evenly, "learn-11": whenNot,
  "practice-0": missed, "practice-1": fault, "practice-2": tornAgain, "practice-3": letGo,
  "build-2": built(SHOWN.look, "looked"), "build-3": built(ISR.many, "called"), "build-4": built(ISR.quiet, "called"), "build-5": built(ISR.half, "called"),
};
/** What begins a scene anew. */
export const mark = ({ round, edge, calls, what, guarded, strike, cure, how, lasts, byTimer, tried, told }) => [round, edge, calls, what, guarded, strike, cure, how, lasts, byTimer, tried, told].join();
