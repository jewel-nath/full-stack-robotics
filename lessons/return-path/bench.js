// Build: a sheet of kitchen foil as the ground, one cell, ten resistors, and the probes of a meter. What is ticked off in the text is done in the picture too.

import { svg, text } from "../drawing/draw.js";
import { multimeter } from "../drawing/multimeter.js";
import { cable, cells, clip, held, place, resistor } from "../drawing/parts.js";
import { FOIL, PAIRS } from "./cases.js";
import { SQUARES, FOILS, foretold } from "./return.js";
import { Returning } from "./sheets.js";

const see = (one, on) => (one.style.display = on ? "" : "none");
const CELL = [30, 604]; // where the holder lies
const BUNDLE = [300, 640];
const METER = [590, 40];
const RED = "var(--warm)";
const BLACK = "var(--ink)";

const lead = (from, to, colour, bend) => svg("g", { class: "cable in lead-of-clip", style: `--own: ${colour}` }, svg("path", { d: cable(from, [from[0] + bend[0], from[1] + bend[1], to[0] + bend[2], to[1] + bend[3], ...to]).d, pathLength: 1 }));

/** Cell, resistors and meter, which are the same on every table. `ends` are the places on the foil where the two clips bite, with the turn of each. */
function table(ends, bends) {
  const own = cells({ count: 1 });
  const meter = multimeter({ face: "milli" });
  const bundle = svg("g", { transform: `translate(${BUNDLE.join(" ")})` }, Array.from({ length: 10 }, (_, n) => place(resistor(22, 58, 22).node, 0, (n - 4.5) * 7.4)), svg("path", { class: "twisted", d: "M0 -33V33M102 -33V33M-24 0H0M102 0H126" }));
  const poles = [own.plus, own.minus].map(([x, y]) => [CELL[0] + x, CELL[1] + y]);
  const wires = svg("g", {}, lead(poles[0], [BUNDLE[0] - 24, BUNDLE[1]], RED, [24, 0, -20, 0]), lead([BUNDLE[0] + 126, BUNDLE[1]], ends[0].at, RED, bends[0]), lead(poles[1], ends[1].at, BLACK, bends[1]));
  const clips = ends.map(({ at, turn }) => clip(at, turn));
  const probes = svg("g");
  return {
    bundle, wires, probes,
    node: [svg("g", { transform: `translate(${CELL.join(" ")})` }, own.node), bundle, svg("g", { transform: `translate(${METER.join(" ")})` }, meter.node), wires, clips.map((one, n) => svg("g", { style: `--own: ${n ? BLACK : RED}` }, one)), probes],
    joined(on) {
      see(wires, on);
      clips.forEach((one) => see(one, on));
    },
    cell: (on) => own.fill(on),
    /** The probes at two places, the red one first, and what the meter says. Without places they lie aside. */
    touch(places, words) {
      const dial = places || words !== undefined ? ["V", 0.2] : ["OFF", null];
      meter.show({ dial: dial[0], range: dial[1], hole: "VΩmA", reading: { text: words ?? "" } });
      const key = String(places);
      if (this.key === key) return;
      this.key = key;
      probes.replaceChildren(...(places ?? []).flatMap((tip, n) => {
        const colour = n ? "black" : "red";
        const pen = held(colour, tip, -52, 0.85);
        const [x, y] = [METER[0] + meter.holes[n ? "COM" : "VΩmA"][0], METER[1] + meter.holes.COM[1]];
        return [svg("g", { class: `cable in ${colour}` }, svg("path", { d: cable(pen.tail, [pen.tail[0] + 60, pen.tail[1] + 60, x, y + 110, x, y]).d, pathLength: 1 })), pen.node];
      }));
    },
  };
}
const reads = (value) => value.toFixed(1).replace("-", "−");

const SEEN = 3; // s that one sees the second reading, before the cell comes out
const CELL_AT = [CELL[0] + 95, CELL[1] + 33];
/** Yellow spots where the first line is done that is not ticked off yet: `lines` holds the places of each. */
function pointing(lines) {
  const spots = Array.from({ length: Math.max(...lines.map((one) => one.length)) }, () => svg("circle", { class: "next-spot" }));
  return {
    node: spots,
    update(ticks) {
      const next = lines.find((_, n) => !ticks.has(n)) ?? [];
      spots.forEach((one, n) => {
        see(one, next[n]);
        if (!next[n]) return;
        one.setAttribute("cx", next[n][0]);
        one.setAttribute("cy", next[n][1]);
        one.classList.toggle("on-dark", next[n] === CELL_AT);
      });
    },
  };
}

/** The strip of ten squares. */
function strip(names, state) {
  const [CM, X, Y] = [18, 60, 300];
  const own = table([{ at: [X + 25.4 * CM, Y], turn: -90 }, { at: [X + 0.6 * CM, Y], turn: 90 }], [[60, -40, 110, 40], [-30, -80, -60, 10]]);
  const foil = svg("g", {}, svg("rect", { class: "cardboard", x: X - 8, y: Y - 60, width: 26 * CM + 16, height: 120, rx: 5 }), svg("rect", { class: "foil", x: X, y: Y - CM, width: 26 * CM, height: 2 * CM }));
  const marks = svg("g", {}, svg("path", { class: "pen-mark", d: [3, 23].map((cm) => `M${X + cm * CM} ${Y - 26}V${Y + 26}`).join("") }), svg("path", { class: "square-lines", d: Array.from({ length: SQUARES - 1 }, (_, n) => `M${X + (5 + 2 * n) * CM} ${Y - CM}V${Y + CM}`).join("") }), text(X + 13 * CM, Y - 76, names.strip, { class: "stage-word" }));
  const at = [23, 3].map((cm) => [X + cm * CM, Y]);
  const spots = pointing([[[BUNDLE[0] + 51, BUNDLE[1]]], [[X + 13 * CM, Y]], [[X, Y], [X + 26 * CM, Y]], [CELL_AT, ...at], [...at, CELL_AT]]);
  return {
    node: [foil, marks, own.node, spots.node],
    update(seconds, ticks) {
      spots.update(ticks);
      see(own.bundle, ticks.has(0));
      see(foil, ticks.has(1));
      see(marks, ticks.has(1));
      own.joined(ticks.has(2));
      const [first, second] = [3, 4].map((n) => ticks.has(n));
      const last = second && (this.swapped = (this.swapped ?? 0) + seconds) > SEEN;
      if (!second) this.swapped = 0;
      own.cell(first && !last);
      const value = state.own * SQUARES;
      own.touch(first && !last ? (second ? [...at].reverse() : at) : null, first && !last ? reads(second ? -value - 0.1 : value - 0.1) : last ? "" : undefined);
    },
  };
}

const [CM, LEFT, TOP] = [23, 72, 66]; // the sheet
const on = ([x, y]) => [LEFT + x * CM, TOP + y * CM];
/** The wide sheet. `does(ticks)` says what is done there: { foil, marks, clips, state, pair }, and `lines` where each line of the list is done. */
function sheet(names, state, lines, does) {
  const side = FOIL.side * CM;
  const own = table([{ at: [LEFT + 0.7 * CM, on(FOIL.clips[1])[1]], turn: 90 }, { at: [LEFT + 0.7 * CM, on(FOIL.clips[0])[1]], turn: 90 }], [[30, -30, -110, 90], [-60, -90, -50, 60]]);
  const foil = svg("g", {}, svg("rect", { class: "cardboard", x: LEFT, y: TOP - 14, width: side + 24, height: side + 28, rx: 5 }), svg("rect", { class: "foil", x: LEFT, y: TOP, width: side, height: side }));
  const cut = (from, to) => svg("rect", { class: "foil-cut", x: LEFT + from * CM, y: on([0, FOIL.cut])[1] - 3, width: (to - from) * CM, height: 8 });
  const cuts = [cut(-0.1, FOIL.bridge[0]), cut(FOIL.bridge[1], FOIL.deep), cut(FOIL.bridge[0] - 0.1, FOIL.bridge[1] + 0.1)];
  const dots = svg("path", { class: "pen-mark", d: Object.values(PAIRS).flat().map(on).map(([x, y]) => `M${x - 6} ${y}h12M${x} ${y - 6}v12`).join("") });
  const flow = new Returning(CM / 10);
  const size = text(LEFT + side / 2, TOP - 26, names.sheet, { class: "stage-word" });
  const spots = pointing(lines);
  return {
    node: [foil, cuts, dots, svg("g", { transform: `translate(${LEFT} ${TOP})` }, flow.node), own.node, spots.node, size],
    update(seconds, ticks) {
      const now = does(ticks);
      const measuring = Boolean(now.pair);
      spots.update(ticks);
      see(foil, now.foil);
      see(size, now.foil);
      see(dots, now.marks);
      own.joined(now.clips);
      own.cell(measuring);
      cuts.forEach((one, n) => see(one, now.state === "through" || (now.state === "bridge" && n < 2)));
      see(flow.node, measuring);
      flow.draw(FOILS[now.state].lines);
      flow.move(90 * seconds);
      own.touch(measuring ? [...PAIRS[now.pair]].reverse().map(on) : null, !measuring ? "" : now.state === "through" && !state.tried ? "?" : reads(foretold(now.state, now.pair, state.own))); // the last one is guessed first
    },
  };
}

function gathered(kit) {
  const small = multimeter({ face: "milli" });
  const cell = cells({ count: 1 });
  small.show({ dial: "OFF", hole: null, reading: { text: "" } });
  const drawings = {
    foil: svg("g", {}, svg("rect", { class: "cardboard", x: -84, y: -64, width: 168, height: 128, rx: 5 }), svg("rect", { class: "foil", x: -84, y: -54, width: 144, height: 108 })),
    cell: svg("g", { transform: "translate(-95 -34)" }, cell.node),
    ohms: svg("g", {}, Array.from({ length: 10 }, (_, n) => place(resistor(22, 62, 26).node, n < 5 ? -122 : 8, (n % 5) * 27 - 54))),
    clips: svg("g", {}, [RED, RED, BLACK].map((colour, n) => svg("g", { style: `--own: ${colour}` }, svg("g", { class: "cable in" }, svg("path", { d: `M-50 ${n * 44 - 44}H50`, pathLength: 1 })), clip([-86, n * 44 - 44], -90), clip([86, n * 44 - 44], 90)))),
    tools: svg("g", {}, svg("rect", { class: "ruler-wood", x: -90, y: 30, width: 180, height: 32, rx: 3 }), svg("path", { class: "ruler-lines", d: Array.from({ length: 17 }, (_, n) => `M${-80 + n * 10} 30v${n % 5 ? 9 : 16}`).join("") }), svg("g", { class: "scissors", transform: "translate(-10 -28)" }, svg("path", { d: "M-10 -4L74 -26L78 -18L-4 8Z" }), svg("path", { d: "M-10 4L74 26L78 18L-4 -8Z" }), svg("circle", { cx: -34, cy: -17, r: 17 }), svg("circle", { cx: -34, cy: 17, r: 17 }))),
    meter: svg("g", { transform: "translate(-46 -84) scale(0.46)", "aria-hidden": "true" }, small.node),
  };
  return { node: svg("g", { class: "gathered" }, Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${138 + (n % 3) * 262} ${n < 3 ? 170 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 150, job, { class: "kit-job" })))), update() {} };
}

export class Bench {
  constructor({ names, kit }, state) {
    const PLACES = ["left", "middle", "right"];
    const laid = { foil: true, marks: true, clips: true };
    const pairs = PLACES.map((name) => PAIRS[name].map(on));
    const slot = [0, FOIL.bridge[0], FOIL.bridge[1], FOIL.deep].map((x) => on([x, FOIL.cut]));
    const middle = on([FOIL.side / 2, FOIL.side / 2]);
    this.tables = [
      gathered(kit), strip(names, state),
      sheet(names, state, [[middle], pairs.flat(), FOIL.clips.map(on)], (ticks) => ({ foil: ticks.has(0), marks: ticks.has(1), clips: ticks.has(2), state: "whole" })),
      sheet(names, state, [[CELL_AT, ...pairs[0]], pairs[1], pairs[2], [CELL_AT]], (ticks) => ({ ...laid, state: "whole", pair: PLACES[Math.max(-1, ...ticks)] })), // of the line that was ticked off last
      sheet(names, state, [slot, [on([10, FOIL.cut])], [CELL_AT, ...pairs[0]], [CELL_AT]], (ticks) => ({ ...laid, state: ticks.has(0) ? "bridge" : "whole", pair: ticks.has(2) && !ticks.has(3) && "left" })),
      sheet(names, state, [[on([4, FOIL.cut])], [CELL_AT, ...pairs[0]], [CELL_AT]], (ticks) => ({ ...laid, state: ticks.has(0) ? "through" : "bridge", pair: ticks.has(1) && !ticks.has(2) && "left" })),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.tables.map((one) => (one.group = svg("g", {}, one.node))));
  }

  open(index) {
    this.table = this.tables[index];
    for (const one of this.tables) see(one.group, one === this.table);
  }
  update = (seconds, ticks) => this.table.update(seconds, ticks);
}
