// What stands on paper: how long the current goes on, how a zener shortens that, how much more a stuck motor holds, and which diode to take.

import { diodeSign } from "../drawing/diode.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { ONE, TWO, graph, papers, span } from "../drawing/papers.js";
import { place } from "../drawing/parts.js";
import { shoe, wheel } from "../drawing/robot.js";
import { AMPS, BREAKS, FULL, LETS_GO, STEP, TURNS, dies, left, show, times } from "./spike.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const word = (kind, x = 0, y = 0, words = "", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const END = 25; // ms on the papers
const BEFORE = 3; // ms before the switch is opened

/** The current in A over the time in ms, for so many volts that work against it. The switch opens at 0. */
const falls = (against) => [[-BEFORE, AMPS], [0, AMPS], ...span(0, dies(against) * 1000, 40).slice(1).map((ms) => [ms, left(ms / 1000, against)]), [END, 0]];
const scale = (name) => ({ from: -BEFORE, to: END, marks: [0, 5, 10, 15, 20, 25], name });
const milli = (against) => dies(against) * 1000;

/** Below this line a relay has let go for sure. */
const release = (paper, names) => [line("goal-line", `M${paper.x(-BEFORE)} ${paper.y(AMPS * LETS_GO)}H740`), word("goal-word", 732, paper.y(AMPS * LETS_GO) - 13, names.letsGo, "end")];

/** The current ends, with a diode and without one. The learner says first which way it is over sooner. */
function long(names) {
  const [paper] = papers(ONE, scale(names.milli), [{ to: 0.66, marks: [0, 0.2, 0.4, 0.6], name: names.amps }]);
  const [alone, caught] = [graph(paper, falls(BREAKS), { kind: "drawn supposed" }), graph(paper, falls(STEP), { kind: "drawn of-thing" })];
  const says = [word("goal-word"), word("goal-word")];
  return {
    long: 5,
    node: [paper.node, release(paper, names), line("level-with", `M${paper.x(0)} 74V594`), alone.node, caught.node, says],
    update(time, { tried }) {
      const now = tried ? -BEFORE + time * 6 : 0;
      for (const one of [alone, caught]) one.to(now);
      put(says[0], paper.x(2.6), paper.y(0.52), tried && now > 1.5 ? `${names.without}: ${show(milli(BREAKS), 1)} ms` : "", "start");
      put(says[1], paper.x(8), paper.y(0.28), tried && now > 9 ? `${names.with}: ${show(milli(STEP), 0)} ms` : "", "start");
    },
  };
}

/** The way from the drain to the +: a diode, and a zener that faces it. */
function pair(names) {
  const Y = 104;
  const zener = svg("g", {}, svg("g", { transform: `translate(626 ${Y}) rotate(180)` }, diodeSign(16, { zener: true })), word("goal-word", 626, Y + 50, names.zener));
  const bare = line("sign-wire", `M600 ${Y}H652`);
  const guard = svg("g", {}, svg("g", { transform: `translate(534 ${Y})` }, diodeSign(16)), word("goal-word", 534, Y + 50, names.diode));
  return {
    node: svg("g", {}, line("sign-wire", `M494 ${Y}H518M550 ${Y}H610M642 ${Y}H690`), bare, zener, guard, word("goal-word", 484, Y + 8, names.drain, "end"), word("goal-word", 706, Y + 8, "+")),
    show(against) {
      guard.style.display = against < BREAKS ? "" : "none"; // without it the way has a gap
      const turned = against > STEP && against < BREAKS;
      bare.style.display = turned ? "none" : "";
      zener.style.display = turned ? "" : "none";
    },
  };
}

/** Above the current, below the volts at the drain. The more volts the zener adds, the sooner it is over. `volts` are those of the zener, or null when the spike is not caught at all. */
function sooner(names, asks) {
  const [a, b] = papers(TWO, scale(names.milli), [{ to: 0.66, marks: [0, 0.3, 0.6], name: names.amps }, { to: 62, marks: [0, 30, 55], name: names.atDrainVolts }]);
  const [falling, standing] = [line("drawn of-thing"), line("drawn of-thing")];
  const signs = pair(names);
  const says = [word("goal-word"), word("goal-word")];
  let against = STEP;
  return {
    node: [a.node, b.node, release(a, names), line("level-with", `M${a.x(0)} 74V262M${b.x(0)} 368V594`), falling, standing, signs.node, says],
    open: () => (against = STEP),
    update(_, state, passed) {
      const goal = asks(state);
      against = follow(against, goal, passed * 8);
      const [ms, volts] = [milli(against), against + FULL];
      falling.setAttribute("d", a.line(falls(against)));
      standing.setAttribute("d", b.line([[-BEFORE, 0], [0, 0], [0, volts], [ms, volts], [ms, FULL], [END, FULL]]));
      signs.show(goal);
      put(says[0], a.x(ms) + 10, a.y(0.3), `${show(milli(goal), milli(goal) < 10 ? 1 : 0)} ms`, "start");
      put(says[1], b.x(ms) + 12, b.y(volts) - 6, `${show(goal + FULL, 1)} V`, "start");
    },
  };
}
const CURES = { 0: BREAKS, 1: STEP + 12, 2: STEP }; // V against the coil after each answer of Practice 3

/** What the field of a motor's coil holds, as squares: as wide and as high as the current. */
function squares(names) {
  const [X, FOOT, SIDE] = [316, 610, 47]; // the corner of the square, and units for the current of a motor that turns freely
  const [face, cuts, small] = [svg("rect", { class: "field-square", x: X }), line("field-cuts"), svg("rect", { class: "field-one", x: X, y: FOOT - SIDE, width: SIDE, height: SIDE })];
  const [one, hold] = [wheel(84), svg("g", { class: "held" }, place(shoe(84), 160, 330))];
  const [amps, much] = [word("loop-volts", 160, 506), word("loop-volts")];
  let [now, angle] = [1, 0];
  return {
    node: [place(one.node, 160, 330), hold, face, cuts, small, amps, much, word("loop-word", 160, 544, names.inMotor)],
    update(_, { stuck }, passed) {
      const goal = stuck ? TURNS.held / TURNS.free : 1;
      now = follow(now, goal, passed * 5);
      const side = now * SIDE;
      for (const [name, value] of Object.entries({ y: FOOT - side, width: side, height: side })) face.setAttribute(name, value);
      const steps = Array.from({ length: Math.ceil(now) - 1 }, (_, n) => (n + 1) * SIDE).filter((at) => at < side - 2);
      cuts.setAttribute("d", steps.map((at) => `M${X + at} ${FOOT}V${FOOT - side}M${X} ${FOOT - at}H${X + side}`).join(""));
      hold.style.display = stuck ? "" : "none";
      if (!stuck) one.turn((angle += passed * 5));
      amps.textContent = `${stuck ? TURNS.held : TURNS.free} A`;
      put(much, X + 4, FOOT - side - 20, stuck ? `${show(times(TURNS.held, TURNS.free), 0)} ${names.squares}` : `1 ${names.square}`, "start");
    },
  };
}

/** Below a table of three diodes, above it the current of a motor: switched off once, or on and off all the time. What runs through the diode is drawn dark. */
function choice(names) {
  const [paper] = papers([{ top: 74, foot: 236 }], { to: 10, marks: [], squares: span(0, 10, 10), name: "" }, [{ to: 1.15, marks: [], squares: [0, 0.5, 1], name: names.motorAmps }]);
  const rise = (from, wide, begin, long) => span(0, wide, 40).map((t) => [from + t, 1 - (1 - begin) * Math.exp(-t / long)]);
  const fall = (from, wide, begin, long) => span(0, wide, 40).map((t) => [from + t, begin * Math.exp(-t / long)]);
  const once = { by: [rise(0, 5, 0, 0.7)], through: [[...fall(5, 4, 1, 0.7), [10, 0]]] };
  const often = { by: [], through: [] };
  for (let [n, at] = [0, 0]; n < 14; n++) {
    const up = rise(n * (10 / 14), 5 / 14, at, 0.9);
    const down = fall(n * (10 / 14) + 5 / 14, 5 / 14, up.at(-1)[1], 1.6);
    often.by.push(up);
    often.through.push(down);
    at = down.at(-1)[1];
  }
  const [by, through] = [line("drawn"), line("drawn by-guard")];
  const keys = [[60, "drawn", names.throughSwitch], [436, "drawn by-guard", names.throughDiode]].map(([x, kind, words]) => [line(kind, `M${x} 278h46`), word("loop-word", x + 60, 287, words, "start")]);
  const rows = table({ x: 40, y: 330, wide: 720, columns: [[0, "start"], [300, "middle"], [455, "middle"], [720, "end"]], line: 62, most: 3, head: names.heads });
  rows.show(names.diodes, -1);
  return {
    node: [paper.node, by, through, keys, rows.node],
    update(_, { often: many }) {
      const now = many ? often : once;
      by.setAttribute("d", now.by.map(paper.line).join(""));
      through.setAttribute("d", now.through.map(paper.line).join(""));
      rows.show(names.diodes, many ? 2 : 0);
    },
  };
}

export const GRAPHS = { "learn-4": long, "learn-5": (names) => sooner(names, ({ zener }) => STEP + zener), "learn-6": squares, "learn-7": choice, "practice-2": (names) => sooner(names, ({ picked }) => (picked === null ? STEP : CURES[picked])) };
