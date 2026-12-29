// What stands on the stage. Which state follows, how far the robot goes and when the watchdog bites comes from states.js.

import { arm } from "../drawing/arm.js";
import { pressable, put, say, svg, text } from "../drawing/draw.js";
import { jobs, shining } from "../drawing/jobs.js";
import { lane, rider } from "../drawing/lane.js";
import { program } from "../drawing/program.js";
import { robot } from "../drawing/robot.js";
import { sheet } from "../drawing/sheet.js";
import { DOG, EACH, LIMIT, PARTS, SHORT, SHOWN } from "./programs.js";
import { BRAKES, COMBINATIONS, EVENTS, FAR, FINDS, LONGEST, LOST, OPEN, ROOM, SPEED, STATES, TABLE, after, hung, judgeDog, sensible, show, way } from "./states.js";

const [LEFT, WIDE] = [40, 720];
const card = (source, more) => program({ x: 8, y: 14, wide: 784, source, most: 27.2, ...more }); // so large that one can read it on a phone
const box = (name, x, y, width, height, rx = 8) => svg("rect", { class: name, x, y, width, height, rx });
const hide = (node, away) => node.classList.toggle("away", away);
const seconds = (last) => (ms) => (ms === last ? `${ms / 1000} s` : show(ms / 1000, 1));
/** Ticks from `from` on, before `to`. */
const every = (each, from, to) => Array.from({ length: Math.max(0, Math.ceil((to - from) / each)) }, (_, n) => from + n * each);

// ---- three flags ----

const FLAGS = { moving: "isMoving", stopped: "isStopped", error: "hasError" };
/** The robot of three flags, and the eight combinations that they can have. */
function flags(names) {
  const code = card(SHOWN.flags);
  const own = { y: 384, from: -40, metre: 400 };
  const [ground, one] = [lane(own), rider(own)];
  const plates = Object.values(FLAGS).map((name, n) => {
    const x = LEFT + n * 246;
    const [face, value] = [box("value-box", x, 446, 228, 48), text(x + 114, 480, "", { class: "flag-value" })];
    return { face, value, node: svg("g", {}, text(x + 114, 434, name, { class: "code-name" }), face, value) };
  });
  const cells = COMBINATIONS.map((all, n) => {
    const x = LEFT + n * 91;
    const face = box(`combination ${sensible(all) ? "" : "nonsense"}`, x, 552, 82, 92);
    return { all, face, node: svg("g", {}, face, Object.keys(FLAGS).map((name, k) => svg("circle", { class: all[name] ? "flag-dot on" : "flag-dot", cx: x + 20 + k * 21, cy: 598, r: 9 }))) };
  });
  let gone = 1.2;
  return {
    node: [code.node, ground.node, one.node, plates.map((plate) => plate.node), text(LEFT, 540, names.combinations, { class: "small-word", "text-anchor": "start" }), cells.map((cell) => cell.node), text(400, 684, names.dashed, { class: "small-word" })],
    update(_, { flags: now, called }, passed) {
      if (now.moving) gone = (gone + passed * SPEED) % 2.5;
      one.to(gone);
      code.show({ line: { drive: 0, stop: 2, fault: 3 }[called] ?? -1 });
      plates.forEach(({ face, value }, n) => {
        const on = now[Object.keys(FLAGS)[n]];
        face.classList.toggle("lit", on);
        say(value, String(on));
      });
      for (const { all, face } of cells) face.classList.toggle("here", Object.keys(FLAGS).every((name) => all[name] === now[name]));
    },
  };
}

// ---- states ----

const R = 58;
/** The three states as circles, at a height. With `full` they have all their arrows, else only those between the first two. */
function circles(y, full) {
  const at = [120, 400, 680];
  const nodes = STATES.map((name, n) => ({ ring: svg("circle", { class: "state", cx: at[n], cy: y, r: R }), word: text(at[n], y + 9, name, { class: "state-word" }) }));
  const tip = { right: "l-14 -10m14 10l-14 10", left: "l14 -10m-14 10l14 10", up: "l-10 14m10 -14l10 14", down: "l-10 -14m10 14l10 -14" };
  const arrows = [`M176 ${y - 22}H341${tip.right}`, `M344 ${y + 22}H179${tip.left}`, ...(full ? [`M461 ${y}H617${tip.right}`, `M680 ${y + 62}V${y + 98}H120V${y + 63}${tip.up}`, `M120 ${y - 62}V${y - 88}H680V${y - 63}${tip.down}`] : [])];
  const labels = [[260, y - 36, EVENTS[0]], [260, y + 54, EVENTS[1]], ...(full ? [[540, y - 14, EVENTS[2]], [400, y + 89, EVENTS[3]], [400, y - 97, EVENTS[2]]] : [])];
  return {
    node: svg("g", {}, svg("path", { class: "state-arrow", d: arrows.join("") }), nodes.map(({ ring, word }) => [ring, word]), labels.map(([x, high, words]) => text(x, high, words, { class: "state-label" }))),
    light: (name) => nodes.forEach(({ ring }, n) => ring.classList.toggle("lit", STATES[n] === name)),
  };
}

/** What happens one after the other when the state changes: the line that is done, the state, and where it belongs. */
export const STEPS = [
  { line: -1, state: "READY" }, { line: 2, state: "DRIVE" }, { line: 3, state: "DRIVE", lane: 1 }, { line: 5, state: "DRIVE", lane: 2 }, { line: 5, state: "DRIVE", lane: 2 }, { line: 5, state: "DRIVE", lane: 2 },
  { line: 1, state: "DRIVE", lane: 3 }, { line: 2, state: "READY" }, { line: -1, state: "READY" },
];
function going(names) {
  const [code, rings] = [card(SHOWN.go), circles(382, false)];
  const rows = jobs({ top: 484, left: 210, names: [names.state, ...names.moments], high: 38, gap: 9, to: STEPS.length, now: false });
  return {
    node: [code.node, rings.node, rows.node],
    update(_, { step }) {
      const own = STEPS[step];
      code.show({ line: own.line });
      rings.light(own.state);
      const blocks = [{ from: 0, to: 1, words: "READY" }, { from: 1, to: 7, words: "DRIVE", kind: "robot" }, { from: 7, to: STEPS.length, words: "READY" }].map((one) => ({ lane: 0, ...one }));
      rows.show([...blocks, ...STEPS.flatMap((one, n) => (one.lane ? [{ lane: one.lane, from: n, to: n + 1, kind: "on" }] : []))], step + 1);
    },
  };
}

// ---- the table ----

const CELL = { left: 156, top: 62, wide: 151, high: 74 };
/** Rows of states and columns of events. `cell(row, column)` gives a box and what stands in it. */
function grid(rows, columns, wide = CELL.wide) {
  const [x, y] = [(n) => CELL.left + n * wide, (n) => CELL.top + n * CELL.high];
  const cells = rows.map((_, r) => columns.map((_, c) => {
    const [face, words] = [box("cell", x(c) + 3, y(r) + 3, wide - 6, CELL.high - 6, 6), text(x(c) + wide / 2, y(r) + CELL.high / 2 + 9, "", { class: "cell-word" })];
    return { face, words, node: svg("g", {}, face, words) };
  }));
  return {
    cell: (r, c) => cells[r][c],
    node: svg("g", {}, columns.map((name, c) => text(x(c) + wide / 2, y(0) - 14, name, { class: "state-label" })), rows.map((name, r) => text(CELL.left - 12, y(r) + CELL.high / 2 + 9, name, { class: "row-name", "text-anchor": "end" })), cells.flat().map((one) => one.node)),
  };
}

const PLAYS = 3200; // ms
/** The table with two boxes to fill, and the robot that does what stands in them. */
function table(names, fill) {
  const all = grid(STATES, EVENTS);
  const open = Object.fromEntries(Object.entries(OPEN).map(([event, state]) => [event, all.cell(STATES.indexOf(state), EVENTS.indexOf(event))]));
  STATES.forEach((state, r) => EVENTS.forEach((event, c) => say(all.cell(r, c).words, TABLE[state][event] === state ? names.stays : TABLE[state][event])));
  for (const [event, { node, face }] of Object.entries(open)) {
    face.classList.add("open");
    node.classList.add("open-cell");
    pressable(node, () => fill(event));
  }
  const own = { y: 478, from: 170, metre: 340 };
  const [ground, one] = [lane(own), rider(own)];
  const wall = own.from + 1.5 * own.metre;
  const crash = svg("path", { class: "crash", d: `M${wall - 6} 396l-14 -20M${wall + 12} 394v-24M${wall + 30} 396l14 -20` });
  const rows = jobs({ top: 540, names: [names.arrives, names.state], high: 42, gap: 12, to: PLAYS, marks: [0, 1000, 2000, 3000], show: seconds(3000) });
  return {
    long: PLAYS / 1000,
    node: [all.node, ground.node, box("wood", wall, 396, 24, 82, 0), one.node, crash, rows.node],
    update(time, { boxes, plays, tried }) {
      const ms = tried ? time * 1000 : Math.min(1450, time * 1000); // before the guess one sees only how it begins
      for (const [event, { words, face }] of Object.entries(open)) {
        say(words, boxes[event] === null ? "?" : boxes[event] === OPEN[event] ? names.stays : boxes[event]);
        face.classList.toggle("lit", event === plays);
      }
      const from = plays === "silence" ? "DRIVE" : "LOCKED";
      const turn = plays === "silence" ? LOST + LIMIT : LOST;
      const next = boxes[plays] ?? from;
      const drives = plays === "silence" ? next === "DRIVE" : next !== "LOCKED"; // in READY the next forward starts it at once
      const gone = plays === "silence" ? (drives ? (SPEED * ms) / 1000 : ms < turn ? (SPEED * ms) / 1000 : (SPEED * turn) / 1000 + after((ms - turn) / 1000, SPEED, 0).way) : drives ? (SPEED * Math.max(0, ms - turn)) / 1000 : 0;
      const hits = gone >= 1.5;
      const later = plays === "forward" && next === "READY" ? "DRIVE" : next;
      one.to(Math.min(1.5, gone), ms < turn ? from : later);
      hide(crash, !hits);
      const commands = plays === "silence" ? every(EACH, 0, LOST) : every(EACH, LOST, PLAYS);
      rows.show([{ lane: 0, at: commands }, { lane: 1, from: 0, to: turn, words: from, kind: from === "DRIVE" ? "robot" : "job" }, { lane: 1, from: turn, to: PLAYS, words: later, kind: later === "DRIVE" ? "robot" : "job" }], ms);
    },
  };
}

// ---- how far without a command ----

/** The speed over the time after the last command. Dark is the way before the limit, pale the way of braking. */
function limited(names, { numbers = (state) => state, brakes = BRAKES, told = () => true } = {}) {
  const own = { y: 166, from: 110, metre: 420 };
  const [ground, one] = [lane({ ...own, marks: 1 }), rider({ ...own, size: 0.72 })];
  const paper = sheet({ left: 110, right: 740, top: 326, foot: 586, across: { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.sinceLast }, up: { to: 1, marks: [0, 0.5, 1], at: LEFT, name: names.speed } });
  const [dark, pale, line] = [svg("path", { class: "knows-area" }), svg("path", { class: "slows-area" }), svg("path", { class: "drawn" })];
  return {
    long: 2.2,
    node: [ground.node, one.node, paper.node, dark, pale, line],
    update(time, state) {
      const { speed, limit } = numbers(state);
      const known = told(state);
      const { stands } = way(speed, limit, brakes);
      const now = Math.min(known ? 2 : 0.3, time);
      const gone = after(now, speed, limit, brakes);
      one.to(gone.way, `${show(gone.way * 100, now < stands ? 0 : 1)} cm`);
      const mid = Math.min(now, limit);
      dark.setAttribute("d", `${paper.line([[0, 0], [0, speed], [mid, speed], [mid, 0]])}Z`);
      pale.setAttribute("d", now > limit ? `${paper.line([[limit, 0], [limit, speed], [Math.min(now, stands), gone.speed], [Math.min(now, stands), 0]])}Z` : "");
      line.setAttribute("d", paper.line([[0, speed], [mid, speed], ...(now > limit ? [[Math.min(now, stands), gone.speed]] : []), ...(now > stands ? [[now, 0]] : [])]));
    },
  };
}

// ---- a sign of life ----

const ORDER = 300; // ms, when the one order comes
const CRASHES = 2300; // ms, when the brain of the lower robot stops
function beating(names) {
  const until = 6000;
  const group = (top, marks) => jobs({ top, names: [names.fromBrain, names.robot], high: 54, gap: 12, to: until, marks, show: seconds(6000) });
  const [well, dead] = [group(76, []), group(356, [0, 1000, 2000, 3000, 4000, 5000, 6000])];
  const says = [text(LEFT, 246, "", { class: "small-word", "text-anchor": "start" }), text(LEFT, 580, "", { class: "small-word", "text-anchor": "start" })];
  const stops = svg("path", { class: "crash-line", d: `M${dead.x(CRASHES)} 344V488` });
  return {
    long: 3.6,
    node: [text(LEFT, 48, names.brainWell, { class: "group-name", "text-anchor": "start" }), well.node, text(LEFT, 326, names.brainDead, { class: "group-name", "text-anchor": "start" }), dead.node, stops, says],
    update(time, { beat }) {
      const ms = (time / 3) * until;
      const last = every(EACH, ORDER, CRASHES).at(-1) + LIMIT;
      const beats = (to) => (beat ? [{ lane: 0, at: every(EACH, ORDER, to), kind: "thin" }] : []);
      const order = { lane: 0, at: [ORDER], tall: true };
      well.show([order, ...beats(until), { lane: 1, from: ORDER, to: until, kind: "robot", words: names.drives }], ms);
      dead.show([order, ...beats(CRASHES), { lane: 1, from: ORDER, to: beat ? last : until, kind: "robot", words: names.drives }], ms);
      hide(stops, ms < CRASHES);
      say(says[0], beat ? names.wellBeat : names.wellMute);
      say(says[1], ms < CRASHES ? "" : beat ? (ms > last ? names.deadBeat : "") : names.deadMute);
    },
  };
}

// ---- a fault that is over ----

const [FAULT, COOL, PERSON, HEATS] = [1500, 3000, 6000, 1000]; // ms: when the motor is too hot, when it is cool again, when a person says go, and how long it then drives until it is too hot again. Examples of ours
const TOTAL = 8000;
function latched(names) {
  const rings = circles(134, true);
  const rows = jobs({ top: 330, names: [names.tooHot, names.remote, names.person, names.motor], high: 46, gap: 12, to: TOTAL, marks: [0, 2000, 4000, 6000, 8000], show: seconds(8000) });
  const says = text(400, 640, "", { class: "small-word" });
  const again = every(COOL - FAULT + HEATS, FAULT, TOTAL); // by itself: too hot, cool, and too hot again
  return {
    long: 4.6,
    node: [rings.node, rows.node, says],
    update(time, { alone, tried }) {
      const ms = tried ? (time / 4.6) * TOTAL : Math.min(COOL + 300, (time / 4.6) * TOTAL);
      const hot = alone ? again.map((from) => [from, from + COOL - FAULT]) : [[FAULT, COOL]];
      const runs = alone ? [[0, FAULT], ...again.map((from) => [from + COOL - FAULT, from + COOL - FAULT + HEATS])] : [[0, FAULT], [PERSON, TOTAL]];
      rows.show([...hot.map(([from, to]) => ({ lane: 0, from, to, kind: "late" })), { lane: 1, at: every(200, 0, TOTAL) }, ...(alone ? [] : [{ lane: 2, at: [PERSON], tall: true }]), ...runs.map(([from, to]) => ({ lane: 3, from, to, kind: "robot" }))], ms);
      rings.light(runs.some(([from, to]) => ms >= from && ms < to) ? "DRIVE" : "LOCKED");
      say(says, tried ? (alone ? names.againHot : ms > PERSON ? names.personSaid : ms > COOL ? names.staysLocked : "") : ms > COOL ? names.coolNow : "");
    },
  };
}

// ---- what is safe ----

const LETS = 0.8; // s until the motor is let go
function safe(names) {
  const own = { y: 178, from: 130, metre: 300 };
  const [ground, one] = [lane(own), rider({ ...own, size: 0.72 })];
  const [SLOPE, HILL] = [18, svg("path", { class: "wood", d: "M20 610H380V493Z" })];
  const climber = robot();
  const uphill = svg("g", {}, climber.node);
  const own2 = arm([15, 13, 9]);
  const stand = svg("g", { transform: "translate(478 526) scale(0.655)" }, own2.node);
  const says = [text(400, 226, "", { class: "small-word" }), text(200, 660, "", { class: "small-word" }), text(600, 660, "", { class: "small-word" })];
  return {
    long: 3.4,
    node: [ground.node, one.node, HILL, uphill, svg("path", { class: "floor", d: "M400 610H1700" }), stand, says],
    update(time, { safe: how }) {
      const gone = Math.max(0, time - LETS);
      const slow = after(gone, SPEED, 0, how === "off" ? 0.35 : 1.2);
      one.to(SPEED * Math.min(time, LETS) + slow.way);
      const slid = how === "off" ? Math.min(150, 34 * gone ** 2) : how === "brake" ? Math.min(150, 17 * gone) : 0;
      const turn = (SLOPE * Math.PI) / 180;
      const [x, y] = [262 - slid * Math.cos(turn), 531 + slid * Math.sin(turn)];
      uphill.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${-SLOPE}) scale(0.52)`);
      climber.turn(-slid / 16);
      const fell = how === "off" ? Math.min(1, (gone / 0.7) ** 2) : how === "brake" ? Math.min(1, gone / 2.4) : 0;
      own2.pose([64 - 46 * fell, 4 - 38 * fell, -4 - 14 * fell]);
      says.forEach((words, n) => say(words, gone > 0.5 ? names.safe[how][n] : ""));
    },
  };
}

// ---- the watchdog ----

const STARTS = 1.4; // s that the picture shows the restart
/** The loop hangs and the motor turns on. Later the learner is the loop: each press is one round, and it feeds the watchdog. */
function hanging(names) {
  const code = card(SHOWN.hangs);
  const own = { y: 366, from: -40, metre: 400 };
  const [ground, one] = [lane(own), rider(own)];
  const plates = [names.roundsDone, names.motor].map((name, n) => {
    const x = LEFT + n * 372;
    const [face, value] = [box("value-box", x, 452, 348, 56), text(x + 174, 491, "", { class: "value-number" })];
    return { face, value, node: svg("g", {}, text(x + 174, 440, name, { class: "small-word" }), face, value) };
  });
  const [bed, bar, left] = [box("since-bed", LEFT, 584, WIDE, 40, 0), box("since-bar", LEFT, 584, 0, 40, 0), text(400, 664, "", { class: "small-word" })];
  const gauge = svg("g", {}, text(LEFT, 568, names.dog, { class: "small-word", "text-anchor": "start" }), bed, bar, left);
  let [gone, count] = [1, 0];
  return {
    node: [code.node, ground.node, one.node, plates.map((plate) => plate.node), gauge],
    update(_, state, passed) {
      const { dog, hangs } = state;
      if (dog && !state.bitten) {
        state.left = Math.max(0, state.left - passed);
        if (!state.left) Object.assign(state, { bitten: true, bites: state.bites + 1, since: 0 });
      }
      if (state.bitten) state.since += passed;
      const drives = !state.bitten;
      if (drives) gone = (gone + passed * SPEED) % 2.4;
      if (!dog && !hangs) count += passed * 140; // rounds of 7 ms, as in "Two jobs at once"
      one.to(gone);
      code.show({ line: hangs || (dog && !state.bitten && state.left < DOG / 1000 - 0.25) ? 2 : dog ? -1 : Math.floor(count / 40) % 2 ? 1 : 2 });
      say(plates[0].value, String(dog ? state.fed : Math.floor(count)));
      say(plates[1].value, drives ? "PWM 60%" : names.off);
      plates[1].face.classList.toggle("lit", drives);
      hide(gauge, !dog);
      bar.setAttribute("width", (state.left / (DOG / 1000)) * WIDE);
      bar.classList.toggle("lit", state.left > 0);
      say(left, state.bitten ? (state.since < STARTS ? names.restarts : names.locked) : names.leftFor.replace("{n}", state.left.toFixed(1)));
    },
  };
}

const GOES = 2000; // ms, when the fault comes. An example of ours
function feeding(names) {
  const code = card(SHOWN.feeds("none"), { count: 6 });
  const rows = jobs({ top: 312, left: 214, names: [names.rounds, names.distance, names.fed, names.dog], high: 46, gap: 12, to: 5000, marks: [0, 1000, 2000, 3000, 4000, 5000], show: seconds(5000) });
  const says = text(400, 638, "", { class: "small-word" });
  return {
    long: 3.4,
    node: [code.node, rows.node, says],
    update(time, { place, trouble, tried }) {
      const ms = tried ? (time / 3) * 5000 : Math.min(GOES - 100, (time / 3) * 5000);
      const finds = FINDS[place][trouble];
      const end = finds ? GOES + DOG : 5000;
      const [round, read] = [trouble === "hang" ? GOES : end, GOES];
      code.write(SHOWN.feeds(tried ? place : "none"));
      code.show({ line: !tried ? -1 : trouble === "hang" ? (place === "first" ? 3 : 2) : -1 });
      rows.show([{ lane: 0, at: every(EACH, 0, round) }, { lane: 1, at: every(EACH, 50, read) }, ...(tried ? [{ lane: 2, at: every(EACH, 80, finds ? GOES : 5000), kind: "on" }] : []), ...(finds ? [{ lane: 3, from: end, to: end + 900, kind: "on", words: names.restart }] : [])], ms);
      say(says, !tried ? "" : ms < GOES + 400 ? names.trouble[trouble] : finds ? (ms > end ? names.found : "") : names.fedOn);
    },
  };
}

/** How long: below the longest round it bites a healthy program, above the room it bites too late. */
function long(names) {
  const rows = jobs({ top: 66, left: 214, names: [names.rounds, names.dog], high: 50, gap: 14, to: 800, marks: [0, 200, 400, 600, 800], show: (ms) => (ms === 800 ? "800 ms" : String(ms)) , now: false });
  const own = { y: 446, from: 200, metre: 900 };
  const [ground, one] = [lane(own), rider({ ...own, size: 0.8 })];
  const [dark, pale] = [box("knows-area", own.from, 450, 0, 40, 0), box("slows-area", own.from, 450, 0, 40, 0)];
  const edge = own.from + ROOM * own.metre;
  const says = [text(0, 0, ""), text(0, 0, "")];
  return {
    long: 2.6,
    node: [rows.node, ground.node, dark, pale, svg("path", { class: "room-line", d: `M${edge} 316V492` }), text(edge, 302, names.room, { class: "small-word" }), one.node, says, text(400, 640, names.rollsNote, { class: "small-word" })],
    update(time, { dogTime }) {
      const { on, all } = hung(dogTime);
      const share = Math.min(1, time / 1.6);
      const now = all * (1 - (1 - share) ** 2);
      rows.show([...every(LONGEST, 0, 800).map((from, n) => ({ lane: 0, from, to: from + LONGEST, kind: n % 2 ? "robot" : "job" })), { lane: 1, from: 0, to: dogTime, kind: judgeDog(dogTime) === "early" ? "late" : "on", words: `${dogTime} ms` }]);
      one.to(now);
      dark.setAttribute("width", Math.min(now, on) * own.metre);
      pale.setAttribute("x", own.from + on * own.metre);
      pale.setAttribute("width", Math.max(0, now - on) * own.metre);
      const middle = [own.from + (on * own.metre) / 2, own.from + (on + (all - on) / 2) * own.metre];
      put(says[0], Math.max(own.from - 60, middle[0]), 532, `${show(on * 100, 1)} cm`);
      put(says[1], Math.max(own.from + 90, middle[1]), 532, share < 1 ? "" : `${show((all - on) * 100)} cm`);
    },
  };
}

/** From the bite to the first metre: what holds the motor meanwhile, and in which state the program begins. */
function restarted(names) {
  const [HIGH, TOP] = [64, 20];
  const boxes = names.restart5.map((words, n) => {
    const face = box("step-box", LEFT, TOP + n * (HIGH + 18), WIDE, HIGH);
    return { face, words: text(LEFT + 24, TOP + n * (HIGH + 18) + 41, words, { class: "step-word", "text-anchor": "start" }) };
  });
  const own = { y: 610, from: 200, metre: 420 };
  const [ground, one] = [lane(own), rider(own)];
  const remote = text(400, 672, names.stillForward, { class: "small-word" });
  return {
    long: 4.4,
    node: [boxes.map(({ face, words }) => [face, words]), ground.node, one.node, remote],
    update(time, { begins }) {
      const n = Math.min(4, Math.floor(time / 0.6));
      boxes.forEach(({ face, words }, k) => {
        face.classList.toggle("lit", k === n);
        if (k === 4) say(words, names.begins[begins]);
      });
      const ready = begins === "READY";
      one.to(ready ? SPEED * Math.max(0, time - 2.6) : 0, n < 4 ? "" : ready ? "DRIVE" : "LOCKED");
    },
  };
}

// ---- Practice ----

function gripper(names) {
  const { rows, columns, cells, says } = names.gripper;
  const all = grid(rows, columns);
  cells.forEach((row, r) => row.forEach((words, c) => {
    say(all.cell(r, c).words, words);
    all.cell(r, c).face.classList.toggle("open", /^[ABC]$/.test(words));
  }));
  const [left, right] = [1, -1].map((side) => svg("path", { class: "jaw", d: `M${side * -230} -26H${side * -30}V26H${side * -230}Z` }));
  const words = text(400, 616, "", { class: "small-word" });
  return {
    long: 3.2,
    node: [all.node, svg("g", { transform: "translate(400 440)" }, box("jaw-rail", -260, 40, 520, 26, 6), left, right), words],
    update(time, { told }) {
      const gap = Math.max(0, 150 - 110 * time);
      [left, right].forEach((one, n) => one.setAttribute("transform", `translate(${(n ? 1 : -1) * (gap - 30)} 0)`));
      say(words, gap ? says[0] : told ? says[1] : "");
    },
  };
}
const useless = (names) => {
  const code = card(SHOWN.useless);
  const rows = jobs({ top: 410, left: 214, names: [names.rounds, names.fed, names.dog], high: 50, gap: 14, to: 5000 });
  return {
    long: 2.8, node: [code.node, rows.node],
    update(time, { told }) {
      code.show({ line: told ? 3 : -1 });
      rows.show(told ? [{ lane: 0, at: every(EACH, 0, GOES) }, { lane: 1, at: every(EACH, 60, 5000), kind: "on" }] : [{ lane: 0, from: 0, to: 5000, kind: "waits", words: "?" }, { lane: 1, from: 0, to: 5000, kind: "waits", words: "?" }, { lane: 2, from: 0, to: 5000, kind: "waits", words: "?" }], time * 2000);
    },
  };
};
const woken = (names) => {
  const rings = circles(170, true);
  const own = { y: 520, from: 220, metre: 420 };
  const [ground, one] = [lane(own), rider({ ...own, size: 0.8 })];
  return {
    long: 2.4, node: [rings.node, ground.node, one.node, text(400, 600, names.stillForward, { class: "small-word" })],
    update(_, { told }) {
      rings.light(told ? "LOCKED" : "");
      one.to(0.2, told ? "LOCKED" : "?");
    },
  };
};

// ---- Build ----

/** A part of the program, what the finger, the state and the lights do, and the Serial Monitor below. `tells(state)` gives the blocks and what is printed. */
const built = (source, lanes, tells, { to, marks, line = -1 }) => (names) => {
  const code = card(source);
  const rows = jobs({ top: code.foot + 34, left: 214, names: lanes.map((one) => names[one]), high: 44, gap: 12, to, marks, show: seconds(marks.at(-1)) });
  const top = rows.foot + 62;
  const printed = [0, 1].map((n) => text(LEFT + 20, top + 42 + n * 40, "", { class: "printed", "text-anchor": "start" }));
  return {
    long: 3.4,
    node: [code.node, rows.node, box("printer", LEFT, top, WIDE, 100, 12), printed],
    update(time, state) {
      const { blocks, prints } = tells(state, names);
      code.show({ line });
      rows.show(blocks, (time / 3) * to);
      printed.forEach((one, n) => say(one, prints[n] ?? ""));
    },
  };
};
const unknown = (row, from, to) => ({ lane: row, from, to, kind: "waits", words: "?" });
const blinks = (row, from, to) => shining(row, every(150, from, to), to);
const LETS_GO = 1060; // ms, when the finger leaves the button in the picture. An example of ours
const stopping = (limit) => ({ told }) => {
  const stop = every(EACH, 0, LETS_GO).at(-1) + limit;
  return {
    blocks: [{ lane: 0, from: 0, to: LETS_GO, kind: "job" }, { lane: 1, at: every(EACH, 0, LETS_GO) }, ...blinks(2, 0, told ? stop : LETS_GO), ...(told ? [] : [unknown(2, LETS_GO, 2000)])],
    prints: told ? ["READY: silence", `${stop - LETS_GO} ms after the finger`] : ["?"],
  };
};
const faulty = ({ told }) => ({
  blocks: [{ lane: 0, from: 0, to: 4000, kind: "job" }, { lane: 1, at: [1000], tall: true }, { lane: 1, at: told ? [3000] : [], tall: true }, ...blinks(2, 0, 1000), ...(told ? [{ lane: 3, from: 1000, to: 3000, kind: "on" }, ...blinks(2, 3000, 4000)] : [unknown(2, 1000, 4000), unknown(3, 1000, 4000)])],
  prints: told ? ["LOCKED: fault", "READY: go"] : ["LOCKED: fault", "?"],
});
const biting = ({ told }, names) => ({
  blocks: [{ lane: 0, from: 0, to: 5000, kind: "job" }, { lane: 1, at: [1000], tall: true }, ...blinks(2, 0, 1000), ...(told ? [{ lane: 2, from: 1000, to: 1000 + DOG, kind: "waits", words: names.stands }, { lane: 3, from: 1000 + DOG + 700, to: 5000, kind: "on" }] : [unknown(2, 1000, 5000), unknown(3, 1000, 5000)])],
  prints: told ? ["hangs", "LOCKED: the watchdog"] : ["hangs", "?"],
});

const [LIGHTS, HELD] = [["green", "red"], ["finger", "letter"]];
export const makeScenes = (fill) => ({
  "learn-0": flags, "learn-1": going, "learn-2": (names) => table(names, fill), "learn-3": limited, "learn-4": beating, "learn-5": latched, "learn-6": safe, "learn-7": hanging, "learn-8": feeding, "learn-9": long, "learn-10": restarted,
  "practice-0": gripper, "practice-1": (names) => limited(names, { numbers: () => FAR, brakes: FAR.brakes, told: ({ told }) => told }), "practice-2": useless, "practice-3": woken,
  "build-2": built(PARTS.silence, ["finger", "commands", "green"], stopping(LIMIT), { to: 2000, marks: [0, 1000, 2000] }),
  "build-3": built(PARTS.locked, [...HELD, ...LIGHTS], faulty, { to: 4000, marks: [0, 2000, 4000] }),
  "build-4": built(PARTS.hang, [...HELD, ...LIGHTS], biting, { to: 5000, marks: [0, 1000, 2000, 3000, 4000, 5000], line: 2 }),
  "build-5": built(PARTS.short, ["finger", "commands", "green"], stopping(SHORT), { to: 2000, marks: [0, 1000, 2000] }),
});
/** What begins a scene anew. */
export const mark = ({ boxes, plays, speed, limit, beat, alone, safe: how, place, trouble, dogTime, begins, tried, told }) => [boxes.silence, boxes.forward, plays, speed, limit, beat, alone, how, place, trouble, dogTime, begins, tried, told].join();
