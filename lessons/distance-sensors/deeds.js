// The pictures of what a robot makes of its readings: what lies above and below, answers that mean "I do not know", the middle of three, the way to a stop, and which pair.

import { follow, put, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { standing } from "../drawing/frame.js";
import { table } from "../drawing/notes.js";
import { robot } from "../drawing/robot.js";
import { sheet } from "../drawing/sheet.js";
import { chip, line, puck, said, seen } from "./room.js";
import { CAN, GAP, HALT, OTHER, PRICES, UNKNOWN, covered, middle, show, stops } from "./sensors.js";

// ---- above and below the plane of a lidar ----

const FLOOR = 540;
export function planes(names) {
  const [EDGE, WALL, HIGH] = [560, 770, 176]; // where the step goes down, the wall behind all, and how high the light of the lidar runs
  const own = robot();
  const [beam, down] = [line("thin-ray"), line("looks-at")];
  const tall = svg("g", {}, line("mast", "M-30 -118V-350"), svg("rect", { class: "parcel-box", x: -58, y: -402, width: 56, height: 52, rx: 4 }));
  const eye = svg("g", { transform: "translate(104 -64) rotate(90)" }, chip());
  const rider = svg("g", {}, tall, own.node, svg("g", { transform: "translate(66 -98)" }, puck()), eye, down);
  const table = svg("g", {}, svg("rect", { class: "wood", x: 470, y: FLOOR - 376, width: 230, height: 18, rx: 3 }), svg("rect", { class: "wood", x: 676, y: FLOOR - 358, width: 14, height: 358 }));
  const shoe = svg("path", { class: "shoe-body", d: `M520 ${FLOOR}V${FLOOR - 58}H560Q568 ${FLOOR - 32} 606 ${FLOOR - 26}Q624 ${FLOOR - 20} 622 ${FLOOR}Z` });
  const ground = line("room-wall-edge");
  const [says, second, ends] = [said("", "start"), said("", "start"), said("", "start", "sum-word on-stage")];
  const STOPS = { shoe: 412, table: 470 + 6, step: EDGE - 40 };
  let [x, fallen, clock, last] = [110, 0, 0, ""];
  return {
    node: [ground, beam, table, shoe, rider, says, second, ends],
    update(_, { stands, looks }, passed) {
      const key = `${stands}${looks}`;
      if (key !== last) [x, fallen, clock, last] = [110, 0, 0, key];
      clock += passed;
      const step = stands === "step";
      const saved = step && looks;
      const most = saved ? EDGE - 88 : { shoe: STOPS.shoe, table: STOPS.table + 2, step: EDGE + 14 }[stands];
      const before = x;
      if (clock > 0.6) x = Math.min(most, x + passed * 190);
      if (step && !looks && x >= most) fallen = follow(fallen, 1, passed * 4);
      own.turn((x - 110) / 30 / 5);
      ground.setAttribute("d", step ? `M-40 ${FLOOR + 9}H${EDGE - 9}V${FLOOR + 90}H840` : `M-40 ${FLOOR + 9}H840`);
      rider.setAttribute("transform", `translate(${x.toFixed(1)} ${(FLOOR + fallen * 22).toFixed(1)}) rotate(${(fallen * 24).toFixed(1)} 50 0)`);
      seen(tall, stands === "table");
      seen(table, stands === "table");
      seen(shoe, stands === "shoe");
      seen(eye, looks);
      const over = step && x + 104 > EDGE;
      down.setAttribute("d", looks ? `M104 -64L${over ? 76 : 90} ${over ? 80 : 0}H${over ? 132 : 118}Z` : "");
      beam.setAttribute("d", fallen < 0.1 ? `M${x + 82} ${FLOOR - 120}H800` : "");
      put(says, 40, 60, names.lidarFree, "start");
      put(second, 40, 104, looks ? (over ? names.floorGone : names.floorThere) : "", "start");
      const arrived = x >= most && before === x;
      put(ends, 40, 660, arrived ? names.ends[saved ? "saved" : stands] : "", "start");
    },
  };
}

// ---- nothing came back, and the program takes it for a number ----

/** For each answer: what the program reads, whether it drives on, and whether a glass door stands before the robot. */
const CASES = { zero: { says: "0", drives: false, glass: false }, big: { says: "8190", drives: true, glass: true }, late: { says: "65535", drives: true, glass: true }, none: { says: "inf", drives: true, glass: true } };
export function unknown(names) {
  const own = robot();
  const GROUND = 306;
  const door = svg("g", { transform: `translate(620 ${GROUND})` }, svg("rect", { class: "window-pane", x: 0, y: -236, width: 13, height: 236 }));
  const rider = svg("g", {}, own.node, svg("g", { transform: "translate(110 -66)" }, chip()));
  const rows = table({ x: 60, y: 466, wide: 680, columns: [[0, "start"], [290, "start"], [450, "start"]], line: 42, most: 4, head: names.codeHead });
  const [says, does, riddle] = [said("", "middle", "sum-word on-stage"), said("", "start"), text(400, 560, "?", { class: "sum-word on-stage" })];
  const old = text(60, 356, names.codeLine, { class: "code-word", "text-anchor": "start" });
  const fix = svg("g", {}, text(60, 396, names.fixes, { class: "small-word", "text-anchor": "start" }), names.codeFix.map((one, n) => text(60, 426 + n * 28, one, { class: "code-word", "text-anchor": "start" })));
  let [x, last] = [120, ""];
  return {
    node: [line("floor", `M20 ${GROUND}H780`), door, rider, says, does, old, fix, rows.node, riddle],
    update(_, { code, tried }, passed) {
      const key = `${code}${tried}`;
      if (key !== last) [x, last] = [120, key];
      const now = CASES[code];
      if (tried && now.drives) x = Math.min(502, x + passed * 190);
      own.turn((x - 120) / 30 / 5);
      rider.setAttribute("transform", `translate(${x.toFixed(1)} ${GROUND})`);
      seen(door, now.glass);
      put(says, Math.min(540, x + 40), 130, now.says);
      put(does, 60, 70, !tried ? "" : now.drives ? (x >= 502 ? names.bumps : names.drivesOn) : names.stays, "start");
      seen(rows.node, tried);
      seen(fix, tried);
      seen(riddle, !tried);
      rows.show(names.codes, Object.keys(CASES).indexOf(code));
    },
  };
}

// ---- the middle of three ----

export const SERIES = { wild: [100, 99, 12, 100, 98, 99, 100], gap: [100, 99, UNKNOWN, 100, 98, 99, 100], both: [100, 99, UNKNOWN, 12, 98, 99, 100], true: [100, 99, 100, 25, 24, 24, 23] };
const LIMIT = 30; // cm, assumed

export function three(names) {
  const [LEFT, GAP_X, W, H, TOP] = [58, 98, 86, 62, 130];
  const box = () => svg("rect", { class: "reading-box", width: W, height: H, rx: 9 });
  const cell = (x, y) => {
    const [face, value] = [box(), text(W / 2, H / 2 + 11, "", { class: "reading" })];
    return { node: svg("g", { transform: `translate(${x} ${y})` }, face, value), face, value };
  };
  const above = Array.from({ length: 7 }, (_, n) => cell(LEFT + n * GAP_X, TOP));
  const sorted = [0, 1, 2].map((n) => cell(400 - W / 2 + (n - 1) * (W + 34), 350));
  const frame = svg("rect", { class: "cut-line", y: TOP - 14, width: 2 * GAP_X + W + 12, height: H + 28, rx: 12 });
  const [first, verdict, small, large] = [said("", "middle", "sum-word on-stage"), said("", "middle", "beside-word"), text(230, 450, names.smallest, { class: "note-word" }), text(570, 450, names.largest, { class: "note-word" })];
  const write = ({ face, value }, reading, chosen) => {
    const none = reading === UNKNOWN;
    face.setAttribute("class", `reading-box ${chosen ? "chosen" : ""} ${none ? "empty" : ""}`);
    value.textContent = none ? "?" : String(reading);
  };
  return {
    long: 5.4,
    node: [text(58, 84, names.lastThree, { class: "beside-word", "text-anchor": "start" }), above.map((one) => one.node), frame, text(58, 304, names.inOrder, { class: "beside-word", "text-anchor": "start" }), sorted.map((one) => one.node), small, large, first, verdict],
    update(time, { series }) {
      const all = SERIES[series];
      const at = Math.min(4, Math.floor(time / 1.1)); // the first of the three
      const now = all.slice(at, at + 3);
      above.forEach((one, n) => {
        write(one, all[n]);
        one.node.style.opacity = n > at + 2 ? 0.25 : 1;
      });
      frame.setAttribute("x", LEFT + at * GAP_X - 6);
      const mid = middle(now);
      now.toSorted((a, b) => a - b).forEach((reading, n) => write(sorted[n], reading, n === 1));
      put(first, 400, 548, `${names.middleSays} ${mid === UNKNOWN ? "?" : `${mid} cm`}`);
      put(verdict, 400, 604, mid === UNKNOWN ? names.slowly : mid < LIMIT ? names.halts : names.goes);
    },
  };
}

// ---- how far a robot goes until it stands ----

/** The speed over the time, whose area is the way, and above it the robot that drives it. `given` may take another case than the slider's. */
export function halt(names, given = () => ({})) {
  const [LEFT, RIGHT] = [130, 740];
  const TO = 1.2; // s
  const paper = sheet({ left: LEFT, right: RIGHT, top: 350, foot: 570, across: { to: TO, marks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], name: names.seconds }, up: { to: 1, marks: [0, 0.2, 0.4, 0.6, 0.8, 1], name: names.speed, at: 40 } });
  const [blind, brakes, drawnLine] = [line("below-corner"), line("below-line"), line("drawn")];
  const METRE = 760; // units on the floor
  const [NOSE, Y] = [120, 160];
  const rider = standing(1);
  const [strip, rest] = ["below-corner", "below-line"].map((kind) => svg("rect", { class: kind, x: NOSE, y: 66, height: 20 }));
  const ticks = [0, 0.2, 0.4, 0.6, 0.8];
  const whole = said("", "end", "sum-word on-stage");
  return {
    long: 2.4,
    node: [line("true-line", `M${NOSE} 218H760${ticks.map((m) => `M${NOSE + m * METRE} 218v12`).join("")}`), ticks.map((m) => text(NOSE + m * METRE, 256, m ? `${show(m * 100, 0)} cm` : "0", { class: "small-word" })), rider.node, rest, strip, paper.node, brakes, blind, drawnLine, whole],
    update(time, state) {
      const { speed, blind: waits, brake, hidden } = { speed: state.speed, blind: undefined, brake: undefined, ...given(state) };
      const { knows, time: slows, all } = stops(speed, { blind: waits, brake });
      const first = knows / speed;
      const now = Math.min(hidden ? first : first + slows, time / 1.6); // slower than it is
      const gone = now < first ? speed * now : knows + speed * (now - first) - ((speed / slows) * (now - first) ** 2) / 2;
      rider.set([NOSE + (hidden ? 0 : gone) * METRE - 33, Y], 0);
      const v = (t) => (t < first ? speed : speed * (1 - (t - first) / slows));
      blind.setAttribute("d", `${paper.line([[0, 0], [0, speed], [Math.min(now, first), speed], [Math.min(now, first), 0]])}Z`);
      brakes.setAttribute("d", now > first ? `${paper.line([[first, 0], [first, speed], [now, v(now)], [now, 0]])}Z` : "");
      drawnLine.setAttribute("d", paper.line([[0, speed], [first, speed], ...(hidden ? [] : [[first + slows, 0]])]));
      const done = now >= first + slows && !hidden;
      const far = hidden ? 0 : gone;
      strip.setAttribute("width", (Math.min(far, knows) * METRE).toFixed(1));
      rest.setAttribute("width", (far * METRE).toFixed(1));
      put(whole, 700, 54, done ? `${show(all * 100, 0)} cm` : hidden ? "? cm" : "", "end");
    },
  };
}
export const asked = (names) => halt(names, ({ told }) => ({ ...HALT, hidden: !told }));

// ---- which pair ----

const NAMES = Object.keys(CAN);
export function pairs(names) {
  const [X, WIDE, TOP, LINE] = [330, 116, 176, 58];
  const column = (n) => X + 48 + n * WIDE;
  const lit = NAMES.map((_, n) => svg("rect", { class: "pair-lit", x: column(n) - 50, y: 66, width: 100, height: TOP + LINE * 6 - 34, rx: 12 }));
  const rows = names.dangers.map((words, row) => ({
    mark: svg("rect", { class: "pair-lit", x: 24, y: TOP + row * LINE - 32, width: 282, height: 44, rx: 10 }),
    node: [text(40, TOP + row * LINE, words, { class: "small-word", "text-anchor": "start" }), line("row-line", `M24 ${TOP + row * LINE + 21}H776`), NAMES.map((name, n) => svg("circle", { class: CAN[name][row] ? "can" : "can-not", cx: column(n), cy: TOP + row * LINE - 9, r: 12 }))],
  }));
  const sum = said("", "start", "sum-word on-stage");
  return {
    node: [lit, NAMES.map((name, n) => names.short[name].map((one, k) => text(column(n), 98 + k * 28, one, { class: "small-word" }))), rows.map(({ mark, node }) => [mark, node]), NAMES.map((name, n) => text(column(n), TOP + 6 * LINE + 20, `$${PRICES[name].toFixed(2)}`, { class: "small-word" })), text(40, TOP + 6 * LINE + 20, names.price, { class: "small-word", "text-anchor": "start" }),
      svg("circle", { class: "can", cx: 50, cy: 594, r: 12 }), text(72, 603, names.can, { class: "small-word", "text-anchor": "start" }), svg("circle", { class: "can-not", cx: 290, cy: 594, r: 12 }), text(312, 603, names.canNot, { class: "small-word", "text-anchor": "start" }), sum],
    update(_, { pair }) {
      NAMES.forEach((name, n) => seen(lit[n], pair.includes(name)));
      const all = covered(pair);
      rows.forEach(({ mark }, n) => seen(mark, all[n]));
      put(sum, 40, 662, `${names.covers.replace("{n}", all.filter(Boolean).length)}, $${pair.reduce((total, one) => total + PRICES[one], 0).toFixed(2)}`, "start");
    },
  };
}

// ---- Practice ----

/** Another lidar: its dots on a wall, and how far apart they lie. */
export function otherGap(names) {
  const [X, WALL] = [110, 690];
  const own = distance();
  const step = 62;
  const rays = Array.from({ length: 7 }, (_, n) => (n - 3) * step);
  const words = said("", "end", "sum-word on-stage");
  return {
    node: [rays.map((y) => line("thin-ray faint", `M${X} 330L${WALL} ${330 + y}`)), line("room-wall-edge", `M${WALL + 9} 90V570`), line("room-wall", `M${WALL + 9} 90V570`), line("lidar-dots", rays.map((y) => `M${WALL} ${330 + y}h0`).join("")), svg("g", { transform: `translate(${X} 330)` }, svg("circle", { class: "robot-body", r: 34 }), svg("circle", { class: "puck-head", r: 18 })), own.node, line("lane", `M${WALL - 22} 330H${WALL - 40}V${330 - step}H${WALL - 22}`), words, text(400, 670, names.wider, { class: "note-word" })],
    update(_, { told }) {
      own.set(X, WALL, 620, `${OTHER.far} m`);
      put(words, WALL - 52, 330 - step / 2 + 11, told ? `${show(GAP, 1)} cm` : "? cm", "end");
    },
  };
}

/** Two ultrasonic sensors on one robot, and what the left one says: first alone, then with the other one, then with the other one's mouth covered. */
export function crosstalk(names) {
  const [LEFT, RIGHT] = [130, 740];
  const paper = sheet({ left: LEFT, right: RIGHT, top: 380, foot: 580, across: { to: 9, marks: [0, 3, 6, 9], name: names.seconds }, up: { to: 200, marks: [0, 50, 100, 150, 200], name: names.leftSays, at: 40 } });
  const JUMPS = [100, 62, 100, 134, 47, 100, 88, 155, 100, 71, 126, 100, 53, 100, 142];
  const points = Array.from({ length: 46 }, (_, n) => [n / 5, n < 15 || n >= 30 ? 100 + ((n * 7) % 3) - 1 : JUMPS[n - 15]]);
  const run = line("drawn");
  const phases = names.phases.map((words, n) => text(paper.x(1.5 + n * 3), 410, words, { class: "small-word" }));
  const calls = [250, 550].map((x) => svg("g", {}, [0, 1, 2].map((n) => line("wave-out", `M${x - 34 - n * 12} ${150 - n * 22}Q${x} ${120 - n * 26} ${x + 34 + n * 12} ${150 - n * 22}`))));
  const cross = [line("wave-edge", "M540 150L400 62L268 150"), line("wave-back", "M540 150L400 62L268 150")];
  const wall = [line("room-wall-edge", "M60 44H740"), line("room-wall", "M60 44H740")];
  const cover = svg("rect", { class: "book-cover", x: 500, y: 172, width: 100, height: 16, rx: 3 });
  return {
    long: 6,
    node: [wall, calls, cross, svg("rect", { class: "robot-body", x: 190, y: 216, width: 420, height: 74, rx: 16 }), [250, 550].map((x) => svg("g", { transform: `translate(${x} 194) rotate(-90) scale(1.4)` }, svg("rect", { class: "module-eye", x: -22, y: -15, width: 22, height: 30, rx: 3 }), svg("rect", { class: "module-board", x: -30, y: -24, width: 9, height: 48, rx: 2 }))), cover, [names.left, names.right].map((one, n) => text([250, 550][n], 262, one, { class: "pin-name" })), paper.node, run, phases],
    update(time, { told }) {
      const at = Math.min(9, (time / 6) * 9);
      const phase = Math.min(2, Math.floor(at / 3));
      run.setAttribute("d", paper.line(points.filter(([t]) => t <= at)));
      seen(calls[1], phase > 0);
      seen(cover, phase === 2);
      for (const one of cross) seen(one, told && phase === 1);
      phases.forEach((one, n) => (one.style.opacity = n <= phase ? 1 : 0.25));
    },
  };
}

/** Three readings, of which one is missing. */
export function oneMissing(names) {
  const values = [95, UNKNOWN, 93];
  const faces = values.map((one, n) => svg("g", { transform: `translate(${150 + n * 180} 210)` }, svg("rect", { class: `reading-box ${one === UNKNOWN ? "empty" : ""}`, width: 140, height: 96, rx: 12 }), text(70, 60, one === UNKNOWN ? "?" : String(one), { class: "reading" })));
  const row = [UNKNOWN, 93, 95].map((one, n) => svg("g", { transform: `translate(${150 + n * 180} 430)` }, svg("rect", { class: `reading-box ${n === 1 ? "chosen" : ""} ${one === UNKNOWN ? "empty" : ""}`, width: 140, height: 96, rx: 12 }), text(70, 60, one === UNKNOWN ? "?" : String(one), { class: "reading" })));
  const below = svg("g", {}, text(400, 400, names.inOrder, { class: "beside-word" }), row);
  return { node: [text(400, 170, names.threeCm, { class: "beside-word" }), faces, below], update: (_, { told }) => seen(below, told) };
}
