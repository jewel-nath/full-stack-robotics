// What stands on the stage: a program above, and below it the memory after the line that was done last. What is there comes from the machine that runs the program.

import { printed, street } from "../drawing/bytes.js";
import { put, say, svg, text } from "../drawing/draw.js";
import { run } from "../drawing/machine.js";
import { table } from "../drawing/notes.js";
import { program } from "../drawing/program.js";
import { sheet } from "../drawing/sheet.js";
import { FAR, SCAN, STACK, START, TURN, counted, range, show } from "./memory.js";
import { BUILD, PROGRAMS, TOLD, TYPES, array, declared, lineOf } from "./programs.js";

const [LEFT, WIDE, HIGH] = [24, 716, 700];
const FLIES = 0.6; // s that a value takes on its way into its boxes
const MOST_TURNS = 40;

/** Which program a screen shows, and after how many steps it waits for the learner's guess. */
export const RUNS = {
  "learn-0": () => "row", "learn-2": () => "copy", "learn-3": () => "address", "learn-4": () => "there", "learn-5": () => "copies", "learn-6": ({ way }) => way, "learn-8": () => "loop", "learn-9": () => "past", "learn-12": ({ fate }) => fate,
  "practice-1": () => "follow", "practice-2": () => "crash",
};
export const WAITS = { "learn-2": 2, "learn-5": 2, "learn-9": 10, "practice-1": 3, "practice-2": 4 };

const known = {};
export const stepsOf = (name) => (known[name] ??= run(PROGRAMS[name], { start: START }).steps);

/** A dark screen on which a program or a board writes. Its lines stand in the letters of a program. */
function monitor({ x = LEFT, y, wide = WIDE, count, size = 27.3, name }) {
  const line = size * 1.5;
  const lines = Array.from({ length: count }, (_, n) => text(x + 20, y + 74 + n * line, "", { class: "monitor-line", "text-anchor": "start", style: `font-size: ${size}px` }));
  return {
    node: svg("g", {}, svg("rect", { class: "monitor-face", x, y, width: wide, height: 56 + count * line, rx: 12 }), text(x + 20, y + 34, name, { class: "monitor-name", "text-anchor": "start" }), lines),
    write: (all) => lines.forEach((one, n) => say(one, (all[n] ?? "").replaceAll(" ", "\u00a0"))), // or SVG makes one space of several
  };
}

/** Values on their way: from the variable that was read, or from the line of the program that names them. */
function flight() {
  const chips = [0, 1].map(() => {
    const [face, words] = [svg("rect", { class: "chip-face", height: 44, rx: 9 }), text(0, 0, "", { class: "chip-value" })];
    return { face, words, node: svg("g", { class: "away" }, face, words) };
  });
  let [moves, gone] = [[], FLIES];
  return {
    node: svg("g", { class: "flight" }, chips.map((one) => one.node)),
    get over() {
      return gone >= FLIES;
    },
    start(all) {
      moves = all;
      gone = all.length ? 0 : FLIES;
      chips.forEach(({ words, face }, n) => {
        const says = moves[n]?.words ?? "";
        say(words, says);
        face.setAttribute("width", says.length * 17 + 30);
        face.setAttribute("x", -(says.length * 17 + 30) / 2);
      });
    },
    move(seconds) {
      gone = Math.min(FLIES, gone + seconds);
      const share = (1 - Math.cos((Math.PI * gone) / FLIES)) / 2;
      chips.forEach(({ node, words, face }, n) => {
        node.classList.toggle("away", this.over || !moves[n]);
        if (!moves[n]) return;
        const { from, to } = moves[n];
        const [x, y] = [0, 1].map((i) => from[i] + (to[i] - from[i]) * share);
        node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        put(words, 0, 10, words.textContent);
        face.setAttribute("y", -22);
      });
    },
  };
}

/**
 * A program that is done line by line. `names` are those that this screen can show, on one card of one size. `heads(step, names)` says whose boxes a row holds,
 * `marks` frames words of a line while it is done, and `below` is something under the boxes.
 */
function stepped({ all, per = 12, rows = 1, arrays = false, every = false, most, heads = () => [], marks = {}, kind, below }) {
  return (names) => {
    const texts = all.map((one) => PROGRAMS[one].split("\n"));
    const make = (y) => {
      const card = program({ x: LEFT, y, wide: WIDE, most, source: PROGRAMS[all[0]], count: Math.max(...texts.map((one) => one.length)), longest: Math.max(...texts.flat().map((one) => one.length)) });
      return { card, boxes: street({ x: LEFT, y: card.foot + 26, wide: WIDE, per, rows, start: START, arrays, every }) };
    };
    const under = below?.(names);
    const free = HIGH - make(0).boxes.foot - (under?.high ?? 0) - 20;
    const { card, boxes } = make(Math.max(14, free * 0.42)); // a little above the middle
    const foot = under?.make(boxes.foot);
    const whose = Array.from({ length: rows }, () => text(LEFT + WIDE, 0, "", { class: "whose", "text-anchor": "end" }));
    const flying = flight();
    let [shown, at] = [null, 0];

    const middle = ({ at: from, size }) => {
      const { x, y } = boxes.spot(from);
      return [x + ((size - 1) / 2) * boxes.step, y + boxes.box / 2];
    };
    const movesOf = (step, before) => {
      if (!step.wrote || step.trouble === "null") return [];
      const [from, long] = step.wrote;
      const written = step.cells.filter((one) => !one.gone && one.at >= from && one.at < from + long);
      const sources = step.read.map((one) => before.cells.find((cell) => cell.at === one)).filter(Boolean);
      return written.slice(0, 2).map((cell) => {
        const source = sources.find((one) => one.value === cell.value && one.size === cell.size && one.at !== cell.at);
        if (source) sources.splice(sources.indexOf(source), 1);
        return { from: source ? middle(source) : card.at(step.line), to: middle(cell), words: printed(cell) };
      });
    };
    const settle = (step) => {
      boxes.show(step, { kind });
      const says = heads(step, names);
      whose.forEach((one, n) => {
        one.setAttribute("y", boxes.spot(START + n * per).y + boxes.box + 26);
        say(one, says[n] ?? "");
      });
    };
    return {
      node: [card.node, boxes.node, whose, foot?.node ?? [], flying.node],
      update(_, state, seconds) {
        const name = RUNS[state.key](state);
        const steps = stepsOf(name);
        const step = steps[state.done];
        if (shown !== name || at !== state.done) {
          const next = shown === name && state.done === at + 1;
          if (next && !flying.over) settle(steps[at]);
          if (shown !== name) card.write(PROGRAMS[name]);
          card.show({ line: step.line, part: marks[step.line] && { line: step.line, words: marks[step.line] } });
          flying.start(next ? movesOf(step, steps[at]) : []);
          [shown, at] = [name, state.done];
          if (flying.over) settle(step);
        } else if (!flying.over) {
          flying.move(seconds);
          if (flying.over) settle(step);
        }
        foot?.show(step, state);
      },
    };
  };
}

// ---- the screens that are more than a program ----

/** One variable in each type, and how much fits into its boxes. */
function types(names) {
  const card = program({ x: LEFT, y: 40, wide: WIDE, source: declared("tiny"), longest: 22 });
  const boxes = street({ x: LEFT, y: card.foot + 24, wide: WIDE, per: 8, rows: 1, start: START });
  const list = table({ x: LEFT + 20, y: boxes.foot + 40, wide: WIDE - 40, columns: [[0, "start"], [190, "middle"], [WIDE - 40, "end"]], line: 54, most: 4, head: names.typeHead });
  const holds = [range(1, false), range(2), range(4)].map(([from, to]) => names.fromTo.replace("{a}", show(from)).replace("{b}", show(to)));
  const rows = Object.values(TYPES).map(({ type }, n) => [type, String([1, 2, 4, 4][n]), holds[n] ?? names.point]);
  return {
    node: [card.node, boxes.node, list.node],
    update(_, { which, inside }) {
      card.write(declared(which));
      card.show({ line: 0, part: { line: 0, words: TYPES[which].type } });
      boxes.show(run(declared(which)).steps.at(-1), { as: inside ? "decimal" : "value" });
      list.show(rows, Object.keys(TYPES).indexOf(which));
    },
  };
}

/** An array, of which the slider takes one element. */
function elements() {
  const card = program({ x: LEFT, y: 40, wide: WIDE, source: array("int16_t", 0), longest: 38 });
  const boxes = street({ x: LEFT, y: card.foot + 24, wide: WIDE, per: 12, rows: 2, start: START, arrays: true });
  return {
    node: [card.node, boxes.node],
    update(_, { wideType, i }) {
      const type = wideType ? "int" : "int16_t";
      const step = run(array(type, i)).steps.at(-1);
      const { at, size } = step.cells[i];
      card.write(array(type, i));
      card.show({ line: 1, part: { line: 1, words: `dist[${i}]` } });
      boxes.show({ ...step, wrote: [at, size] });
    },
  };
}

/** One program that was built in two ways, and what each of them writes. */
function builds(names) {
  const card = program({ x: LEFT, y: 50, wide: WIDE, source: TOLD.source });
  const screen = monitor({ y: card.foot + 24, count: 1, name: names.writes, size: 38 });
  return {
    node: [card.node, screen.node],
    update(_, { build }) {
      card.show({ line: 8, part: { line: 8, words: "robot.speed" } });
      screen.write([TOLD[build]]);
    },
  };
}

/** Two scenes for one screen, of which one is seen. */
const either = (which, all) => (names) => {
  const scenes = Object.entries(all).map(([name, make]) => {
    const scene = make(names);
    return { ...scene, name, node: svg("g", {}, scene.node) };
  });
  return {
    node: scenes.map((one) => one.node),
    update(time, state, seconds) {
      for (const { node, name, update } of scenes) {
        node.classList.toggle("away", name !== which(state));
        if (name === which(state)) update(time, state, seconds);
      }
    },
  };
};

/** A count of 16 bits while the wheel turns: its boxes, and its line over the turns. */
function full(names) {
  const card = program({ x: LEFT, y: 24, wide: WIDE, source: "int16_t count = 0;\ncount = count + 1;  // 1,320 a turn", most: 27 });
  const boxes = street({ x: LEFT, y: card.foot + 14, wide: WIDE, per: 8, rows: 1, start: START });
  const [least, most] = range(2);
  const paper = sheet({ left: 150, right: 740, top: 356, foot: 590, across: { to: MOST_TURNS, marks: [0, 10, 20, 30, 40], name: names.turns }, up: { from: -36000, to: 54000, marks: [least, 0, most], show, at: LEFT, name: names.inCount } });
  const [line, truth, dot] = [svg("path", { class: "drawn of-thing" }), svg("path", { class: "drawn supposed" }), svg("circle", { class: "count-dot", r: 10 })];
  const points = (turns) => {
    const jump = (most + 0.5) / TURN;
    return turns <= jump ? [[0, 0], [turns, counted(turns)]] : [[0, 0], [jump, most], [jump, least], [turns, counted(turns)]];
  };
  return {
    node: [card.node, boxes.node, paper.node, truth, line, dot],
    update(_, { turns }) {
      const value = counted(turns);
      const step = run(`int16_t count = ${Math.round(turns * TURN)};`).steps.at(-1);
      card.show({ line: turns ? 1 : 0 });
      boxes.show({ ...step, cells: step.cells.map((one) => ({ ...one, hurt: turns * TURN > most })) });
      line.setAttribute("d", paper.line(points(turns)));
      truth.setAttribute("d", turns * TURN > most ? paper.line([[most / TURN, most], [turns, turns * TURN]]) : "");
      dot.setAttribute("cx", paper.x(turns));
      dot.setAttribute("cy", paper.y(value));
    },
  };
}

/** What an ESP32 writes when a program goes to address 0: Espressif, "Fatal Errors". */
const CRASH = ["Guru Meditation Error: Core 1 panic'ed", "(LoadProhibited). Exception was unhandled.", "EXCVADDR: 0x00000000"];
const panics = (name, always = false) => ({
  high: 198,
  make(y) {
    const screen = monitor({ y: y + 22, count: 3, name });
    return { node: screen.node, show: ({ trouble }) => screen.write(always || trouble === "null" ? CRASH : []) };
  },
});

/** Ten numbers side by side, of which one sees three until the question is solved. */
function far() {
  const source = `${FAR.type} distances[${FAR.count}];`;
  const card = program({ x: LEFT, y: 24, wide: WIDE, source });
  const boxes = street({ x: LEFT, y: card.foot + 10, wide: WIDE, per: 12, rows: 3, start: FAR.start, arrays: true });
  const step = run(source, { start: FAR.start }).steps.at(-1);
  return {
    node: [card.node, boxes.node],
    update(_, { told }) {
      card.show({ line: 0 });
      boxes.show({ ...step, cells: told ? step.cells.slice(0, 9) : step.cells.slice(0, 3), wrote: told ? [FAR.start + FAR.asked * 4, 4] : null });
    },
  };
}

/** The boxes that loop() may use, and those that an array wants, on one scale. */
function room(names) {
  const card = program({ x: LEFT, y: 60, wide: WIDE, source: `void loop() {\n  int scan[${SCAN.count}];\n}` });
  const scale = (boxes) => (boxes / SCAN.boxes) * WIDE;
  const wants = svg("rect", { class: "room-asked", x: LEFT, y: 512, height: 74 });
  const over = svg("rect", { class: "room-over", x: LEFT + scale(STACK), y: 512, width: scale(SCAN.boxes - STACK), height: 74 });
  const says = text(LEFT + 16, 558, "", { class: "room-word", "text-anchor": "start" });
  return {
    node: [card.node, text(LEFT, 322, names.mayUse, { "text-anchor": "start" }), svg("rect", { class: "room-there", x: LEFT, y: 340, width: scale(STACK), height: 74 }), text(LEFT + 16, 386, names.boxes.replace("{n}", show(STACK)), { class: "room-word", "text-anchor": "start" }), text(LEFT, 494, names.scanWants, { "text-anchor": "start" }), wants, over, says],
    update(_, { told }) {
      card.show({ line: 1 });
      wants.setAttribute("width", scale(told ? STACK : STACK / 2));
      wants.classList.toggle("open", !told);
      over.classList.toggle("away", !told);
      say(says, told ? names.boxes.replace("{n}", show(SCAN.boxes)) : "?");
    },
  };
}

// ---- Build: the program, and what the computer writes ----

const MAIN = lineOf(BUILD.past, "int main"); // what stands above it is known from Learn

/** The three panes of Compiler Explorer, and in which of them the next step is done. */
function explorer(names) {
  const [top, high, each] = [150, 400, WIDE / 3];
  const panes = names.panes.map((words, n) => {
    const x = LEFT + n * each;
    const face = svg("rect", { class: "pane", x: x + 5, y: top, width: each - 10, height: high, rx: 8 });
    const disc = svg("circle", { class: "pane-disc", cx: x + each / 2, cy: top + 36, r: 24 });
    return { disc, node: svg("g", {}, face, disc, text(x + each / 2, top + 48, String(n + 1), { class: "pane-number" }), words.map((one, i) => text(x + each / 2, top + 100 + i * 36, one, { class: "pane-word" }))) };
  });
  const options = [svg("rect", { class: "options-field", x: LEFT + 2 * each + 16, y: top + 158, width: each - 32, height: 76, rx: 8 }), ...["Compiler", "options..."].map((one, n) => text(LEFT + 2.5 * each, top + 190 + n * 31, one, { class: "pane-word" }))];
  const out = [text(LEFT + 2.5 * each, top + 292, "Program stdout", { class: "pane-word" }), text(LEFT + 2.5 * each, top + 344, "120", { class: "pane-out" })];
  return {
    node: [svg("rect", { class: "window-frame", x: LEFT - 14, y: 70, width: WIDE + 28, height: 500, rx: 16 }), svg("rect", { class: "address-bar", x: LEFT + 6, y: 88, width: 360, height: 42, rx: 21 }), text(LEFT + 28, 118, "godbolt.org", { class: "pane-word", "text-anchor": "start" }), panes.map((one) => one.node), options, out],
    update(_, { ticks }) {
      panes.forEach(({ disc }, n) => disc.classList.toggle("lit", n === Math.min(ticks - 1, 2)));
      for (const one of out) one.classList.toggle("away", ticks < 4);
    },
  };
}

/** A program and below it what it writes. Until the learner has foretold it, `open` stands there. */
const written = ({ source, first, most, count, lines, open = lines.map(() => "?"), name = "Program stdout", from = ({ told }) => told }) => () => {
  const card = program({ x: LEFT, y: 30, wide: WIDE, source, first, most });
  const screen = monitor({ y: card.foot + 24, count, name });
  return {
    node: [card.node, screen.node],
    update: (_, state) => screen.write(from(state) ? lines : open),
  };
};

/** The three calls of main in Build, each with what stands in left and right after it. */
const calls = (after) => BUILD.swap.split("\n").filter((line) => /^ {2}swap/.test(line)).map((line, n) => `${line.trim().replace(";", "").padEnd(26)}${after[n]}`);

export const SCENES = {
  "learn-0": stepped({ all: ["row"], rows: 2, every: true }),
  "learn-1": types,
  "learn-2": stepped({ all: ["copy"] }),
  "learn-3": stepped({ all: ["address"], every: true, marks: { 2: "&left", 3: "&right" } }),
  "learn-4": stepped({ all: ["there"], every: true, marks: { 2: "*p", 3: "*p" } }),
  "learn-5": stepped({ all: ["copies"], per: 8, rows: 2, heads: whoseBoxes }),
  "learn-6": stepped({ all: ["pointers", "names"], per: 8, rows: 2, heads: whoseBoxes }),
  "learn-7": elements,
  "learn-8": stepped({ all: ["loop"], arrays: true }),
  "learn-9": stepped({ all: ["past"], per: 16, arrays: true, kind: ({ name }) => (name === "speed" ? "robot" : "") }),
  "learn-10": builds,
  "learn-11": full,
  "learn-12": either(({ fate }) => fate, { gone: stepped({ all: ["gone"], most: 27.3 }), nowhere: (names) => stepped({ all: ["nowhere"], below: () => panics(names.boardSays) })(names) }),
  "practice-0": far,
  "practice-1": stepped({ all: ["follow"] }),
  "practice-2": (names) => stepped({ all: ["crash"], most: 27.3, below: () => panics(names.boardSays, true) })(names),
  "practice-3": room,
  "build-0": explorer,
  "build-1": written({ source: BUILD.boxes.trimEnd(), count: 3, lines: ["140735103817520", "140735103817524", "140735103817532"] }),
  "build-2": (names) => written({ source: BUILD.swap.split("\n\n")[1], first: 3, count: 3, name: names.afterEach, lines: calls(["120 80", "80 120", "120 80"]), open: calls(["?", "?", "?"]) })(),
  "build-3": written({ source: BUILD.past.trimEnd().split("\n").slice(MAIN - 1).join("\n"), first: MAIN, count: 3, name: "Program stderr", lines: ["example.cpp:12:21: runtime error:", "index 4 out of bounds for type", "'short int [4]'"] }),
  "build-4": (names) => written({ source: BUILD.nowhere.trimEnd().replace("\n\nvoid loop() {\n}", ""), count: 4, name: names.boardSays, lines: ["before", ...CRASH], from: ({ ticks }) => ticks >= 3 })(),
};

/** The first row belongs to the program, the second one to the function while it works. */
function whoseBoxes({ cells }, names) {
  const own = cells.filter(({ of }) => of);
  return [cells.length ? names.yours : "", own.length ? (own.every(({ gone }) => gone) ? names.givenBack : names.ofFunction) : cells.some(({ also }) => also.length) ? names.noneOwn : ""];
}
