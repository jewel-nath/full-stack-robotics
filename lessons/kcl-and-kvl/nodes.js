// The circuit of this lesson drawn crookedly: one resistor, then two side by side. Whoever presses a wire sees how far the same node goes. Until somebody
// has said how many nodes there are, the wires are grey and nothing flows. Then each node has the colour of its height.

import { pressable, svg, text, tint } from "../drawing/draw.js";
import { tower } from "../drawing/ladder.js";
import { Net } from "../drawing/net.js";
import { BEND, stretched } from "../drawing/stretch.js";
import { BENT, FULL, MIXED, mixed } from "./circuit.js";

const [BATTERY, FOOT, VOLT] = [146, 500, 32]; // x and foot of the battery, and how high one volt of it is
const SLIM = 0.78; // how large the bodies are
const [FORK, MEET] = [[622, 140], [352, 606]]; // the two junctions
const PLACES = { upper: [[306, 96], [506, 140]], lower: [[424, 238], [352, 462]], load: [[688, 250], [622, 470]] }; // of the resistors, from end to end
const NODES = { // the pieces of wire that belong together
  high: [[[BATTERY, FOOT - FULL * VOLT], [BATTERY, 96], PLACES.upper[0]]],
  middle: [[PLACES.upper[1], FORK], [FORK, [622, 238], PLACES.lower[0]], [FORK, [688, 140], PLACES.load[0]]],
  low: [[PLACES.lower[1], MEET], [PLACES.load[1], [622, 606], MEET], [MEET, [BATTERY, 606], [BATTERY, FOOT]]],
};
export const HEIGHTS = { high: FULL, middle: mixed(FULL, MIXED).pair, low: 0 }; // V
/** What there is to count, right or wrong. */
export const COUNTS = { junctions: 2, nodes: Object.keys(NODES).length, things: 4, pieces: Object.values(NODES).flat().length };

const line = (corners) => `M${corners.map((one) => one.join(" ")).join("L")}`;

export class Nodes {
  lit = null; // the node whose wire was pressed
  told = false;

  constructor() {
    this.parts = Object.fromEntries(Object.entries(PLACES).map(([name, ends]) => {
      const one = stretched(SLIM);
      return [name, { ...one, inside: one.lay(...ends, (MIXED[name] * BEND) / BENT) }];
    }));
    this.cell = tower({ x: BATTERY, foot: FOOT, volt: VOLT, full: FULL });
    this.cell.show(FULL);
    this.wires = Object.entries(NODES).map(([name, pieces]) => {
      const d = pieces.map(line).join("");
      const wire = svg("path", { class: "wire", d });
      const node = svg("g", { class: "node", role: "button", "aria-label": name }, svg("path", { class: "node-edge", d }), svg("path", { class: "node-glow", d }), wire, svg("path", { class: "node-hit hit", d }));
      return { name, wire, node: pressable(node, () => (this.lit = this.lit === name ? null : name)) };
    });
    const { upper, lower, load } = this.parts;
    const [first, second, last] = [NODES.high[0], NODES.middle, NODES.low];
    this.net = new Net({
      whole: { from: "meet", to: "fork", way: [...last[2], ...first, ...upper.inside, ...second[0]] },
      lower: { from: "fork", to: "meet", way: [...second[1], ...lower.inside, ...last[0]] }, load: { from: "fork", to: "meet", way: [...second[2], ...load.inside, ...last[1]] },
    });
    const dots = [FORK, MEET].map(([cx, cy]) => svg("circle", { class: "junction-dot", cx, cy, r: 12 }));
    this.node = svg("svg", { class: "nodes", viewBox: "0 0 800 700", role: "group" }, this.wires.map((one) => one.node), Object.values(this.parts).map((one) => one.node), this.cell.node, dots, this.net.node,
      text(410, 62, `${MIXED.upper} Ω`), text(330, 330, `${MIXED.lower} Ω`, { "text-anchor": "end" }), text(704, 388, `${MIXED.load} Ω`, { "text-anchor": "start" }));
  }

  open(told) {
    Object.assign(this, { lit: null, told });
  }

  update(seconds) {
    const { told, lit, parts, net } = this;
    const [high, middle] = [1, HEIGHTS.middle / FULL];
    for (const { name, wire, node } of this.wires) {
      wire.style.stroke = told ? tint(HEIGHTS[name] / FULL) : "";
      node.classList.toggle("on", lit === name);
    }
    parts.upper.shade(...(told ? [high, middle] : []));
    for (const one of [parts.lower, parts.load]) one.shade(...(told ? [middle, 0] : []));
    const { amps, each } = mixed(FULL, MIXED);
    net.node.style.opacity = told ? 1 : 0;
    net.set({ whole: amps, lower: each[0], load: each[1] });
    net.move(told ? seconds : 0);
  }
}
