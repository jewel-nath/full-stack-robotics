// The inside of a wire that is thick, then narrow, then thick again. All of the charge has to pass everywhere, so it runs faster where the way is
// narrow. There its bumps into the particles of the metal are larger, and they shake more: that is heat. The wire has no colour of a voltage here, because
// beside "hot" and "cold" orange and blue would be read as these.

import { follow, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";

const MIDDLE = 330; // y of the wire's middle
const [THICK, THIN] = [152, 47]; // half of what it measures across
const [ENDS, SLOPE] = [[-140, 940], [[222, 300], [500, 578]]]; // where it begins and ends, and where it gets narrow and wide again
const LANES = 8; // of the charge, side by side
const EACH = 44; // units between two of one lane where the wire is thick
const APART = 49; // between two particles
const CURRENTS = { low: 0.34, much: 1 }; // what the two words send, as a share of the larger one
const RUN = 74; // units a second in the thick part at the larger current
const SHAKE = { thick: 0.7, thin: 5.2 }; // units that a particle swings to each side at the larger current

const smooth = (x, [from, to]) => {
  const part = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return part * part * (3 - 2 * part);
};
const half = (x) => THICK + (THIN - THICK) * (smooth(x, SLOPE[0]) - smooth(x, SLOPE[1]));

/** The way through the wire, measured by what passes: where a bit of charge is when so much has gone before it. */
const WAY = (() => {
  const places = [];
  let gone = 0;
  for (let x = ENDS[0]; x <= ENDS[1]; x += 4) {
    places.push([gone, x]);
    gone += half(x) * 4;
  }
  return { places, all: gone };
})();
function placeOf(gone) {
  let [low, high] = [0, WAY.places.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (WAY.places[middle][0] <= gone) low = middle;
    else high = middle;
  }
  const [[a, x1], [b, x2]] = [WAY.places[low], WAY.places[high]];
  return x1 + ((x2 - x1) * (gone - a)) / (b - a);
}

export class Inside {
  gone = 0;
  clock = 0;
  current = CURRENTS.low;

  constructor(words, state) {
    this.state = state;
    const names = words.inside;
    const steps = Array.from({ length: (ENDS[1] - ENDS[0]) / 8 + 1 }, (_, n) => ENDS[0] + n * 8);
    const edge = (side, all) => all.map((x) => `${x} ${(MIDDLE + side * half(x)).toFixed(1)}`).join("L");
    this.metal = particles();
    const count = Math.round(WAY.all / (EACH * THICK));
    this.charge = Array.from({ length: LANES }, (_, lane) => Array.from({ length: count }, (_, n) => ({ lane, at: (n + ((lane * 0.37) % 1)) / count, node: svg("circle", { class: "inside-charge", r: 6 }) }))).flat();
    this.steam = waves({ count: 9, gap: 26 });
    const sign = (x, node, name) => svg("g", { transform: `translate(${x} 640)` }, node, text(24, 9, name, { "text-anchor": "start" }));
    this.node = svg("svg", { class: "inside-picture", viewBox: "0 0 800 700", role: "group" }, svg("path", { class: "inside-wire", d: `M${edge(-1, steps)}L${edge(1, steps.toReversed())}Z` }),
      this.metal.map((one) => one.node), this.charge.map((one) => one.node), svg("g", { transform: `translate(400 ${MIDDLE - THIN - 22})` }, this.steam.node),
      [104, 696].map((x) => [text(x, 530, names.thick, { class: "inside-name" }), text(x, 572, names.cool, { class: "inside-more" })]), text(400, 426, names.thin, { class: "inside-name" }), text(400, 468, names.hot, { class: "inside-more" }),
      sign(150, svg("circle", { class: "inside-metal", r: 14 }), names.metal), sign(566, svg("circle", { class: "inside-charge", r: 7 }), names.charge));
  }

  open() {
    this.current = CURRENTS[this.state.sends];
  }

  update(seconds) {
    this.current = follow(this.current, CURRENTS[this.state.sends], seconds * 4);
    this.clock += seconds;
    this.gone += this.current * RUN * THICK * seconds;
    for (const { node, x, y, own, thin } of this.metal) {
      const wide = this.current * (SHAKE.thick + (SHAKE.thin - SHAKE.thick) * thin);
      node.setAttribute("transform", `translate(${(x + wide * Math.sin(this.clock * 31 + own * 7)).toFixed(2)} ${(y + wide * Math.sin(this.clock * 37 + own * 5)).toFixed(2)})`);
    }
    for (const { node, lane, at } of this.charge) {
      const x = placeOf((at * WAY.all + this.gone) % WAY.all);
      const thin = 1 - (half(x) - THIN) / (THICK - THIN);
      const y = MIDDLE + ((lane + 0.5) / LANES - 0.5) * 2 * (half(x) - 7) + (2 + 4 * thin * this.current) * Math.sin(x / 9 + lane * 2);
      node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    }
    this.steam.move(9 * this.current ** 2 + 0.6, seconds); // the heat goes with the square of the current
  }
}

/** The particles of the metal, in rows, and how far each of them is in the narrow part, from 0 to 1. */
function particles() {
  const all = [];
  for (let x = ENDS[0] + 10; x < ENDS[1]; x += APART) {
    const rows = Math.max(2, Math.round((2 * half(x)) / APART));
    for (let row = 0; row < rows; row++) {
      all.push({ x, y: MIDDLE + ((row + 0.5) / rows - 0.5) * 2 * half(x), own: all.length, thin: 1 - (half(x) - THIN) / (THICK - THIN), node: svg("circle", { class: "inside-metal", r: 14 }) });
    }
  }
  return all;
}
