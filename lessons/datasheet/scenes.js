// The screens with a sheet, a strip or a graph. One scene for each screen; the chips with their pins are in chips.js. What stands on a page of a sheet is the maker's own English.

import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { leaf } from "../drawing/leaf.js";
import { sheet } from "../drawing/sheet.js";
import { fronts, gapped, lettered, pinned } from "./chips.js";
import { ASKED, BAG, CHOICES, COLD, CURVES, DRV, L298, WORST, falls, inside, lost, on, show } from "./limits.js";
import { strip } from "./strip.js";

const { supply, input, trip } = DRV;
const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });
const seen = (one, on) => (one.style.display = on ? "" : "none");
const V = (volts) => `${show(volts, 1)} V`;
const TOP = 13; // V at the top of the strip for the supply

/** The strip of the motor supply. Before the guess it says nothing yet. */
export const ofSupply = (names, volts, known = true) => ({
  name: "VM", most: TOP, here: [[volts, V(volts)]],
  zones: known ? [[0, supply.least, "grey"], [supply.least, supply.most, "works"], [supply.most, supply.breaks, "grey"], [supply.breaks, TOP, "breaks"]] : [[0, TOP, "none"]],
  notes: known ? [[12.5, names.breaks], [11.4, names.nobody], [6.4, names.works], [1.35, names.few]] : [],
});

/** The five places: which pages they are, and their heading. */
const PLACES = { name: { on: [1, 18], head: "Packaging Information" }, bounds: { on: [5], head: "Absolute Maximum Ratings" }, rows: { on: [6], head: "Electrical Characteristics" }, curves: { on: [7], head: "Typical Characteristics" }, pins: { on: [3, 4, 12], head: "Pin Functions, Application" } };
/** The sheet as 30 pages. Each place has its number on its pages, and in the list below them. */
function places(names) {
  const kinds = Object.keys(PLACES);
  const at = (n) => [50 + ((n - 1) % 10) * 72, 58 + Math.floor((n - 1) / 10) * 106];
  const pages = Array.from({ length: DRV.pages }, (_, n) => {
    const [x, y] = at(n + 1);
    const which = kinds.findIndex((kind) => PLACES[kind].on.includes(n + 1));
    const inside = which < 0 ? line("list-lines small-lines", `M${x + 12} ${y + 20}h34M${x + 12} ${y + 34}h34M${x + 12} ${y + 48}h22`) : said(x + 29, y + 50, String(which + 1), "small-place");
    return svg("g", { class: "small-page" }, rect("small-paper", x, y, 58, 74, 3), inside, said(x + 29, y + 97, String(n + 1), "small-number"));
  });
  const rows = kinds.map((kind, n) => svg("g", { class: "leaf-row" }, rect("leaf-lit", 40, 388 + n * 56, 720, 50, 6), said(56, 422 + n * 56, String(n + 1), "small-place", "start"), said(90, 422 + n * 56, PLACES[kind].head, "leaf-word leaf-title", "start"), said(748, 422 + n * 56, names.finds[kind], "leaf-word", "end")));
  return {
    node: [pages, rows],
    update(_, { place }) {
      pages.forEach((one, n) => one.classList.toggle("lit", PLACES[place].on.includes(n + 1)));
      rows.forEach((one, n) => one.classList.toggle("lit", kinds[n] === place));
    },
  };
}

const LIMIT_LINES = [{ title: "6.1 Absolute Maximum Ratings" }, { head: ["", "MIN", "MAX", ""] }, { key: "breaks", cells: ["VM  Supply", "–0.3", "11.8", "V"] }, { small: "" }, { title: "6.3 Recommended" }, { title: "Operating Conditions" }, { head: ["", "MIN", "MAX", ""] }, { key: "works", cells: ["VM  Supply", "2.7", "10.8", "V"] }];
const FOUR = [[0, "start"], [222, "end"], [310, "end"], [326, "start"]]; // the columns of these two tables

/** The supply on its strip, beside the two tables that say where it is white, grey and red. */
function bounds(names) {
  const [own, page] = [strip({ x: 128, wide: 110 }), leaf({ x: 402, y: 96, wide: 394, name: DRV.name, number: DRV.number, foot: `${names.page} 5`, columns: FOUR, lines: LIMIT_LINES })];
  return {
    node: [own.node, page.node],
    update(_, { tried, volts }) {
      own.show(ofSupply(names, volts, tried));
      const where = falls(volts, supply);
      page.light(...(!tried ? [] : where === "breaks" ? ["breaks"] : where === "grey" ? ["breaks", "works"] : ["works"]));
    },
  };
}

const RESIST = ["upper", "lower"];
/** The rows of the resistance, and on the strip what two of them promise together. */
function resistance(names) {
  const key = (which, { volts, degrees }) => `${which}-${volts}-${degrees}`;
  const rows = (which) => DRV.rows.map((row) => ({ key: key(which, row), cells: [`${row.volts} V, 0.5 A, ${row.degrees} °C`, "–", row.column === "typ" ? String(row[which]) : "–", row.column === "max" ? String(row[which]) : "–"] }));
  const page = leaf({ x: 14, y: 40, wide: 500, name: DRV.name, number: "RDS(ON), mΩ", foot: `${names.page} 6`, columns: [[0, "start"], [304, "end"], [380, "end"], [458, "end"]], lines: [{ head: ["TEST CONDITIONS", "MIN", "TYP", "MAX"] }, { title: "HS FET on resistance" }, ...rows("upper"), { title: "LS FET on resistance" }, ...rows("lower")] });
  const own = strip({ x: 552, wide: 90 });
  return {
    node: [page.node, own.node],
    update(_, { at, warm }) {
      const row = inside(at, warm);
      page.light(...RESIST.map((which) => key(which, row)));
      const usual = row.column === "typ";
      own.show({ name: names.both, most: 0.8, zones: usual ? [[0, 0.8, "grey"]] : [[0, row.ohms, "works"], [row.ohms, 0.8, "none"]], typical: usual ? row.ohms : null, notes: [[row.ohms, `${usual ? "typ" : "max"} ${show(row.ohms)}`, true], ...(usual ? [[0.7, names.open]] : [[row.ohms - 0.07, names.all]])] });
    },
  };
}

/** Two numbers of the same chip: of one the largest is the worst, of the other the smallest. The dots are ten invented chips. */
function worst(names) {
  const [ohms, amps] = [strip({ x: 60, wide: 130 }), strip({ x: 510, wide: 130 })];
  const [left, right, bag] = [said(125, 654), said(575, 654), said(400, 690, names.bag, "note-word")];
  return {
    node: [ohms.node, amps.node, left, right, bag],
    update(_, { tried }) {
      ohms.show({ name: names.resists, most: 0.8, zones: [[0, WORST, "works"], [WORST, 0.8, "none"]], notes: [[WORST, "max 0.6", true]], dots: tried ? BAG.ohms.map((one) => [one]) : [] });
      amps.show({ name: names.tripsAt, most: 4.6, zones: tried ? [[0, trip.min, "works"], [trip.min, 4.6, "grey"]] : [[0, 4.6, "none"]], typical: trip.typ, notes: [[trip.typ, "typ 3.3", true], ...(tried ? [[trip.min, "min 2", true]] : [])], here: [[ASKED, `${ASKED} A`]], dots: tried ? BAG.trips.map((one) => [one, one < ASKED]) : [] });
      say(left, tried ? names.countMax : "");
      say(right, tried ? names.countMin : "");
      seen(bag, tried);
    },
  };
}

/** Figure 3 of the L298, drawn again. The learner moves the current and reads both lines. */
function losing(names) {
  const paper = sheet({ left: 130, right: 740, top: 96, foot: 580, across: { name: names.ampere, to: 2.8, marks: [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4] }, up: { at: 30, name: names.loses, to: 2.8, marks: [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4] } });
  const lines = ["upper", "lower"].map((which) => ({ which, own: line("drawn ink-line", paper.line(L298[which])), dot: svg("circle", { class: "chart-dot", r: 10 }), side: line("level-with") }));
  const [down, none] = [line("level-with"), said(0, 300, names.empty, "beside-word on-paper")];
  const rows = Object.entries(L298.loses).map(([amps, { max }], n) => [said(462, 508 + n * 38, `${amps} A`, "leaf-word", "start"), said(712, 508 + n * 38, `max ${max} V`, "leaf-word", "end")]);
  const small = [rect("leaf-paper", 446, 434, 282, 126), said(462, 470, "Total drop, H + L", "leaf-word leaf-title", "start"), rows]; // what the table has for the same
  return {
    node: [paper.node, said(150, 134, "Typical saturation voltage", "leaf-word leaf-title", "start"), lines.map(({ own, side, dot }) => [own, side, dot]), down, small, none, said(paper.x(2.4) + 16, paper.y(2.4) + 4, "H", "sum-word", "start"), said(paper.x(2.4) + 16, paper.y(2) + 14, "L", "sum-word", "start")],
    update(_, { amps }) {
      const known = lost(amps);
      down.setAttribute("d", `M${paper.x(amps)} ${paper.y(0)}V${known ? paper.y(known.upper) : 318}`);
      lines.forEach(({ which, dot, side }) => {
        for (const one of [dot, side]) seen(one, known);
        if (!known) return;
        dot.setAttribute("cx", paper.x(amps));
        dot.setAttribute("cy", paper.y(known[which]));
        side.setAttribute("d", `M130 ${paper.y(known[which])}H${paper.x(amps)}`);
      });
      seen(none, !known);
      none.setAttribute("x", paper.x(0.4) + 14);
      paper.tell([{ time: amps, words: show(amps, 1) }]);
    },
  };
}

/** Three drivers with both wheels blocked: what is left of the 6 V, and how hot the chip gets. */
function choice(names) {
  const [X, WIDE, FOOT, VOLT] = [70, 130, 600, 80];
  const [motor, chip, warm, both] = [rect("left-volts", X, 0, WIDE), rect("power", X, 0, WIDE), waves({ count: 4 }), line("strip-edge", `M${X} ${FOOT}V${FOOT - 6 * VOLT}h${WIDE}V${FOOT}Z`)];
  const place = svg("g", {}, warm.node);
  const [forMotor, forChip] = [said(X + WIDE + 16, 0, "", "beside-word", "start"), said(X + WIDE + 16, 0, "", "beside-word", "start")];
  const glass = thermometer({ x: 600, foot: 580, tall: 360, low: 0, high: 250, limit: DRV.hottest });
  const [name, state] = [said(400, 40, "", "sum-word on-stage"), said(600, 664)];
  let [keeps, degrees, watts] = [0, 25, 0];
  return {
    open: () => ([keeps, degrees, watts] = [0, 25, 0]),
    node: [motor, chip, place, both, said(X + WIDE / 2, FOOT + 42, "6 V"), forMotor, forChip, glass.node, name, state],
    update(_, { choice: which }, passed) {
      const goal = CHOICES[which];
      [keeps, degrees, watts] = [[keeps, goal.keeps, 0.02], [degrees, goal.degrees, 1], [watts, goal.watts, 0.02]].map(([now, to, near]) => (Math.abs(to - now) < near ? to : follow(now, to, passed * 4)));
      const edge = FOOT - (6 - keeps) * VOLT;
      for (const [one, y, tall] of [[motor, edge, (6 - keeps) * VOLT], [chip, FOOT - 6 * VOLT, keeps * VOLT]]) {
        one.setAttribute("y", y);
        one.setAttribute("height", tall);
      }
      motor.style.fill = tint((6 - keeps) / 6);
      place.setAttribute("transform", `translate(${X + WIDE / 2} ${FOOT - 6 * VOLT - 14})`);
      warm.move(0.4 + watts, passed);
      glass.show(degrees);
      say(name, names.choices[which]);
      put(forMotor, X + WIDE + 16, FOOT - (6 - keeps) * VOLT * 0.5, names.forMotor.replace("{v}", show(goal.left, 1)), "start");
      put(forChip, X + WIDE + 16, FOOT - 6 * VOLT + 28, names.forChip.replace("{v}", show(goal.keeps, 1)), "start");
      say(state, goal.degrees > goal.hottest ? names.off : names.holds);
    },
  };
}

// ---- Practice ----

const SEARCH = [
  { title: "6.1 Absolute Maximum Ratings" }, { key: "vm-max", cells: ["VM  Power supply", "–0.3", "11.8", "V"] }, { key: "in-max", cells: ["Digital input pin", "–0.5", "7", "V"] },
  { title: "6.3 Recommended" }, { title: "Operating Conditions" }, { key: "vm", cells: ["VM  Power supply", "2.7", "10.8", "V"] }, { key: "in", cells: ["Digital input pin", "–0.3", "5.75", "V"] },
  { title: "6.5 Logic-Level Inputs" }, { key: "low", cells: ["VIL  nSLEEP", "–", "0.5", "V"] }, { key: "wakes", cells: ["VIH  nSLEEP", "2.5", "–", "V"] }, { key: "one", cells: ["VIH  other pins", "2", "–", "V"] },
];
/** For each question the row that answers it, and what is asked. */
export const QUESTIONS = { twelve: { row: "vm-max", volts: 12 }, six: { row: "in", volts: 6 }, three: { row: "wakes", volts: 3.3 } };
const ANSWERS = {
  twelve: (names) => ({ ...ofSupply(names, 12) }),
  six: (names) => ({ name: names.logic, most: 8, zones: [[0, input.most, "works"], [input.most, input.breaks, "grey"], [input.breaks, 8, "breaks"]], notes: [[7.5, names.breaks], [6.2, names.nobody], [3, names.works]], here: [[6, "6 V"]] }),
  three: (names) => ({ name: "nSLEEP", most: 4, zones: [[0, 0.5, "works"], [0.5, input.wakes, "grey"], [input.wakes, 4, "works"]], notes: [[3.3, names.sureOne], [1.5, names.nobody], [0.25, names.sureZero]], here: [[3.3, "3.3 V"]] }),
};
/** A page to search. The strip answers once the right row was pressed. */
export const search = (press) => (names) => {
  const page = leaf({ x: 8, y: 14, wide: 454, name: DRV.name, number: DRV.number, columns: [[0, "start"], [316, "end"], [390, "end"], [400, "start"]], line: 46, lines: [{ head: ["", "MIN", "MAX", ""] }, ...SEARCH], press });
  const own = strip({ x: 568, wide: 80, top: 80, foot: 610 });
  return {
    node: [page.node, own.node],
    update(_, { asks, row }) {
      page.light(row);
      const right = QUESTIONS[asks].row === row;
      const found = ANSWERS[asks](names);
      own.show(right ? found : { ...found, zones: [[0, found.most, "none"]], notes: [] });
    },
  };
};

/** The rows of the L298 for what is lost in it. */
function rowsOfLoss() {
  const { upper, lower } = L298.table;
  const cells = (name, amps, { min = "–", typ = "–", max }) => ({ key: `${name}${amps}`, cells: [name, `${amps} A`, String(min), String(typ), String(max)] });
  const page = leaf({ x: 40, y: 90, wide: 720, name: L298.name, number: "DS0218 Rev 5", columns: [[0, "start"], [410, "end"], [500, "end"], [590, "end"], [680, "end"]], line: 56, lines: [
    { title: "4 Electrical characteristics" }, { head: ["in V", "IL", "Min.", "Typ.", "Max."] },
    cells("Source saturation voltage", 1, { ...upper[1], min: 0.95 }), cells("Source saturation voltage", 2, upper[2]), cells("Sink saturation voltage", 1, { ...lower[1], min: 0.85 }), cells("Sink saturation voltage", 2, lower[2]), cells("Total drop", 1, { min: "1.80", max: 3.2 }), cells("Total drop", 2, { max: 4.9 }),
  ] });
  return { node: [page.node], update: (_, { told }) => page.light(told ? "Total drop2" : "") };
}

/** Somebody's notes on a sheet of paper. One line is wrong. */
function notes(names) {
  const lines = names.notes.map((words, n) => [said(96, 180 + n * 118, "ABCD"[n], "note-letter"), words.map((one, k) => said(140, 172 + n * 118 + k * 40, one, "note-line", "start"))]);
  const ring = rect("note-ring", 62, 0, 692, 96, 14);
  return {
    node: [rect("paper-sheet", 40, 56, 730, 590), said(96, 110, names.notesOf, "leaf-word leaf-title", "start"), ring, lines],
    update(_, { picked, told }) {
      ring.style.display = picked === undefined ? "none" : "";
      ring.setAttribute("y", 134 + (picked ?? 0) * 118);
      ring.classList.toggle("wrong-line", told);
    },
  };
}

/** Figure 4 of the DRV8833, drawn again: three lines, one for each temperature. */
function curved(names) {
  const paper = sheet({ left: 130, right: 730, top: 100, foot: 580, across: { name: "VM, V", from: 2.7, to: 8.1, marks: [2.7, 3.6, 4.5, 5.4, 6.3, 7.2, 8.1] }, up: { at: 30, name: names.ohmsOver, to: 800, marks: [0, 100, 200, 300, 400, 500, 600, 700, 800] } });
  const until = (points) => [...points.filter(([v]) => v < 8.1), [8.1, on(points, 8.1)]];
  const lines = Object.entries(CURVES).map(([degrees, points]) => line(`drawn ink-line curve-${Math.abs(degrees)}`, paper.line(until(points))));
  const key = [["85", 150], ["25", 192], ["-40", 234]].map(([degrees, y]) => [line(`drawn ink-line curve-${Math.abs(degrees)}`, `M500 ${y}h70`), said(586, y + 9, `${degrees.replace("-", "−")} °C`, "beside-word on-paper", "start")]);
  const [guide, dot] = [line("level-with", `M${paper.x(COLD)} 580V${paper.y(on(CURVES[85], COLD))}H130`), svg("circle", { class: "chart-dot", cx: paper.x(COLD), cy: paper.y(on(CURVES[85], COLD)), r: 10 })];
  return { node: [paper.node, said(150, 146, "Typical Characteristics", "leaf-word leaf-title", "start"), lines, key, guide, dot], update: (_, { told }) => [guide, dot].forEach((one) => seen(one, told)) };
}

export const SCENES = {
  "learn-0": fronts, "learn-1": places, "learn-2": lettered, "learn-3": bounds, "learn-4": resistance, "learn-5": worst, "learn-6": losing, "learn-7": choice, "learn-8": pinned, "learn-9": gapped,
  "practice-1": rowsOfLoss, "practice-2": notes, "practice-3": curved,
};
