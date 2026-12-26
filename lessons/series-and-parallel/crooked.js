// Three circuits with the same battery and the same two resistors, drawn so that the look deceives: in one line and yet parallel, side by side and yet
// in series, and at a slant. Until somebody has answered, the wires are grey and nothing flows.

import { svg, text, tint } from "../drawing/draw.js";
import { Fork } from "../drawing/fork.js";
import { tower } from "../drawing/ladder.js";
import { stretched } from "../drawing/stretch.js";

const OHMS = 200; // of each: two bends
const SLIM = 0.62; // how large the bodies are
const VOLT = 19; // units: the height of one volt of the small battery
const TALL = 6 * VOLT;

/** Where each circuit stands, its battery's x and foot, its two resistors from end to end, and its wires with the part of the full voltage. */
const CIRCUITS = [
  {
    at: 14, battery: [118, 450], resistors: [[[104, 150], [22, 150]], [[132, 150], [214, 150]]], ends: [[1, 0], [1, 0]],
    wires: [[1, [118, 450 - TALL], [118, 150]], [1, [104, 150], [132, 150]], [0, [22, 150], [10, 150], [10, 520], [118, 520], [118, 450]], [0, [214, 150], [226, 150], [226, 520], [118, 520]]],
    trunk: [[118, 520], [118, 150]], ways: [[[118, 150], "first", [10, 150], [10, 520], [118, 520]], [[118, 150], "second", [226, 150], [226, 520], [118, 520]]],
  },
  {
    at: 284, battery: [30, 400], resistors: [[[108, 150], [108, 420]], [[190, 420], [190, 150]]], ends: [[1, 0.5], [0.5, 0]],
    wires: [[1, [30, 400 - TALL], [30, 116], [108, 116], [108, 150]], [0.5, [108, 420], [108, 466], [190, 466], [190, 420]], [0, [190, 150], [190, 116], [236, 116], [236, 530], [30, 530], [30, 400]]],
    trunk: [[236, 530], [30, 530], [30, 116]], ways: [[[30, 116], [108, 116], "first", [108, 466], [190, 466], "second", [190, 116], [236, 116], [236, 530]]],
  },
  {
    at: 542, battery: [28, 430], resistors: [[[116, 186], [84, 420]], [[178, 158], [216, 372]]], ends: [[1, 0], [1, 0]],
    wires: [[1, [28, 430 - TALL], [28, 110], [136, 110], [116, 186]], [1, [136, 110], [178, 158]], [0, [84, 420], [138, 506], [28, 506], [28, 430]], [0, [216, 372], [198, 452], [138, 506]]],
    trunk: [[138, 506], [28, 506], [28, 110], [136, 110]], ways: [[[136, 110], "first", [138, 506]], [[136, 110], "second", [198, 452], [138, 506]]],
  },
];

export class Crooked {
  told = false;

  constructor() {
    this.all = CIRCUITS.map((one, n) => circuit(one, n));
    this.node = svg("svg", { class: "crooked", viewBox: "0 0 800 700", role: "group" }, this.all.map((one) => one.node));
  }

  /** `chosen` is the circuit that was picked, or null. */
  update(seconds, chosen) {
    this.node.classList.toggle("asking", chosen === null);
    this.all.forEach((one, n) => one.update(seconds, chosen !== null, n === chosen));
  }
}

const line = (corners) => `M${corners.map((one) => one.join(" ")).join("L")}`;

function circuit({ at, battery: [x, foot], resistors, ends, wires, trunk, ways }, n) {
  const parts = resistors.map(() => stretched(SLIM));
  const [first, second] = parts.map((one, i) => one.lay(...resistors[i], OHMS));
  const corners = ways.map((way) => way.flatMap((one) => (one === "first" ? first : one === "second" ? second : [one])));
  const lines = wires.map(([, ...own]) => svg("path", { class: "wire", d: line(own) }));
  const [flow, cell] = [new Fork(), tower({ x, foot, volt: VOLT, full: 6 })];
  cell.show(6);
  flow.lay(trunk, corners, corners.map(() => 1));
  const face = svg("circle", { class: "number-face", cx: 118, cy: 26, r: 25 });
  return {
    node: svg("g", { transform: `translate(${at} 74)` }, lines, parts.map((one) => one.node), cell.node, flow.node, face, text(118, 37, String(n + 1), { class: "number" })),
    update(seconds, told, chosen) {
      lines.forEach((one, i) => (one.style.stroke = told ? tint(wires[i][0]) : ""));
      parts.forEach((one, i) => one.shade(...(told ? ends[i] : [])));
      face.classList.toggle("chosen", chosen);
      flow.move(told ? (ways.length === 1 ? 1 : 3) * seconds : 0);
    },
  };
}
