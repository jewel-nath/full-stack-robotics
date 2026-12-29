// The screens of Build: what lies on the table, the first page to look for, a list that fills with the learner's numbers, and the strips that these numbers draw.

import { put, say, svg, text } from "../drawing/draw.js";
import { leaf } from "../drawing/leaf.js";
import { ASKS, LIMITS, MOTOR, OWN, compares, show } from "./limits.js";
import { strip } from "./strip.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x = 0, y = 0, width = 0, height = 0, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const said = (x, y, words = "", kind = "beside-word", anchor = "middle") => text(x, y, words, { class: kind, "text-anchor": anchor });

function kit({ kit: words }) {
  const things = {
    phone: svg("g", {}, rect("phone-body", -62, -112, 124, 224, 16), rect("small-paper", -50, -92, 100, 176, 4), line("list-lines", "M-34 -66h68M-34 -40h68M-34 -14h68M-34 12h42")),
    paper: svg("g", {}, rect("paper-sheet", -76, -104, 152, 208, 4), line("list-lines", "M-52 -64h20M-52 -24h20M-52 16h20M-52 56h20"), svg("g", { transform: "translate(6 40)" }, line("pencil-wood", "M0 0L4 -21L32 -83L50 -75L22 -13Z"), line("pencil-tip", "M0 0L3 -14L14 -9Z"))),
    part: svg("g", {}, [-60, -20, 20, 60].map((x) => [rect("chip-leg", x - 9, -86, 18, 30), rect("chip-leg", x - 9, 56, 18, 30)]), rect("chip-case", -92, -58, 184, 116, 8), said(0, 10, "?", "chip-print")),
  };
  return { node: Object.entries(things).map(([name, node], n) => svg("g", { transform: `translate(${[210, 590, 400][n]} ${[180, 180, 480][n]})` }, node, said(0, 154, words[name][0], "kit-name"), said(0, 188, words[name][1], "kit-job"))), update() {} };
}

/** The first page of the sheet that is wanted, and a yellow ring at what is looked for next. */
function wanted() {
  const page = leaf({ x: 130, y: 30, wide: 540, tall: 640, name: "", number: "", line: 46, lines: [{ small: "" }, { title: "Driver IC for Dual DC motor" }, { small: "" }, { title: "Features" }, { small: "Power supply voltage: VM = …" }, { small: "Output current: IOUT = …" }, { small: "Output low ON resistor: …" }] });
  const spots = [[560, 60, 116, 34], [400, 644, 40, 30], [580, 644, 96, 30]].map(([cx, cy, rx, ry]) => svg("g", {}, ["pull-ring pull-edge", "pull-ring"].map((kind) => svg("ellipse", { class: kind, cx, cy, rx, ry }))));
  return {
    node: [page.node, said(652, 68, OWN, "leaf-word leaf-name", "end"), said(400, 652, "1", "leaf-word leaf-small"), said(652, 652, "2026-05-13", "leaf-word leaf-small", "end"), spots],
    update(_, { ticks }) {
      const next = [1, 2, 3].find((n) => !ticks.has(n));
      spots.forEach((one, n) => (one.style.display = next === n + 1 ? "" : "none"));
    },
  };
}

/** A list of questions, each with the number that was found. */
function list(asked, high, of) {
  const rows = asked.map(([key, words, unit], n) => {
    const y = 54 + n * high;
    const [value, from] = [said(740, y + 46, "", "sum-word", "end"), said(52, y + 82, "", "leaf-word leaf-small", "start")];
    return { key, unit, value, from, node: svg("g", { class: "list-row" }, rect("list-face", 26, y, 748, high - 14, 10), said(52, y + 44, words, "list-word", "start"), value, from) };
  });
  return {
    node: rows.map((one) => one.node),
    update(_, state) {
      const { wants, found, places = {} } = of(state);
      for (const { key, unit, node, value, from } of rows) {
        node.classList.toggle("lit", key === wants);
        say(value, found[key] === undefined ? "?" : `${show(found[key])} ${unit}`);
        say(from, found[key] === undefined ? "" : (places[key] ?? ""));
      }
    },
  };
}

const PLACES = { breaks: "Absolute Maximum Ratings", works: "Operating Range", allDay: "Operating Range, VM ≥ 4.5 V", one: "Electrical Characteristics, VIH", loses: "Electrical Characteristics, Vsat (U + L)" };
const five = ({ limits }) => list(Object.keys(LIMITS).map((key) => [key, ...limits[key]]), 127, ({ wants, limits: found }) => ({ wants, found, places: PLACES }));
const seven = ({ owns }) => list(ASKS.map((key) => [key, ...owns[key]]), 91, ({ asks7, own }) => ({ wants: asks7, found: own }));

/** The TB6612FNG with two yellow motors: volts and amperes on their strips. */
function verdict(names) {
  const [volts, amps] = [strip({ x: 110, wide: 110 }), strip({ x: 520, wide: 110 })];
  return {
    node: [volts.node, amps.node, said(575, 654, names.eachMotor, "note-word")],
    update(_, { tried }) {
      volts.show({ name: "VM", most: 17, zones: [[0, 2.5, "grey"], [2.5, 13.5, "works"], [13.5, 15, "grey"], [15, 17, "breaks"]], notes: [[16, names.breaks], [14.25, names.nobody], [9, names.works]], here: [[MOTOR.volts, "6 V"]] });
      amps.show({ name: "IOUT", most: 1.8, zones: tried ? [[0, 1, "works"], [1, 1.2, "grey"], [1.2, 1.8, "breaks"]] : [[0, 1.8, "none"]], notes: tried ? [[1.65, names.breaks], [1.1, names.nobody], [0.7, names.allDay]] : [], here: [[0.5, "0.5 A"], [MOTOR.blocked, "1.5 A"]] });
    },
  };
}

const EXAMPLE = { breaks: 11.8, works: 10.8, volts: 6, allDay: 1.5, amps: 1.3, one: 2.5, gives: 3.3 }; // the DRV8833PWP of Learn with a blocked wheel, and its nSLEEP
/** The three comparisons for the learner's own part. */
function mine(names) {
  const strips = [84, 350, 616].map((x) => strip({ x, wide: 84, top: 130, foot: 540, room: 4 }));
  const says = [126, 392, 658].map((x) => said(x, 596));
  const whose = said(400, 40, "", "sum-word on-stage");
  return {
    node: [strips.map((one) => one.node), says, whose],
    update(_, { own }) {
      const empty = !Object.keys(own).length;
      const all = empty ? EXAMPLE : own;
      const { breaks, works, volts, allDay, amps, one, gives } = all;
      const top = (...some) => Math.max(...some.filter((value) => value !== undefined), 0.001) * 1.25;
      const level = (value) => (value === undefined ? [] : [[value, show(value), true]]);
      const [most, high, sure] = [top(breaks, works, volts), top(allDay, amps), top(one, gives)];
      const edge = breaks ?? most;
      strips[0].show({ name: names.pairs[0], most, zones: works === undefined ? [] : [[0, works, "works"], [works, edge, "grey"], [edge, most, "breaks"]], notes: level(works).concat(level(breaks)), here: level(volts) });
      strips[1].show({ name: names.pairs[1], most: high, zones: allDay === undefined ? [] : [[0, allDay, "works"], [allDay, high, "grey"]], notes: level(allDay), here: level(amps) });
      strips[2].show({ name: names.pairs[2], most: sure, zones: one === undefined ? [] : [[0, one, "grey"], [one, sure, "works"]], notes: level(one), here: level(gives) });
      Object.values(compares(all)).forEach((kind, n) => {
        say(says[n], names.verdicts[kind ?? "missing"]);
        says[n].classList.toggle("over", kind === "breaks");
      });
      put(whose, 400, 40, empty ? names.example : names.yours);
    },
  };
}

export const TABLE = { "build-0": kit, "build-1": wanted, "build-2": five, "build-3": verdict, "build-4": seven, "build-5": mine };
