// Build: a wedge between a ruler and a line, in which a strip of card shows its length, two heaps of strips, and a row of five that is foretold from them.

import { draggable } from "../drawing/drag.js";
import { follow, pressable, put, say, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { heap } from "../drawing/heap.js";
import { ruler } from "../drawing/parts.js";
import { COINS, STRIPS, WEDGE, place, row, show, wide } from "./fits.js";
import { fill, moved, path, said, seen } from "./zones.js";

const [LEFT, MM] = [62, 2.8]; // where the ruler's 0 is, and how many units a mm has, in all directions
const BROAD = 20; // mm: a strip is so broad
const x = (mm) => LEFT + mm * MM;
const scissors = (at) => svg("g", { class: "scissors", transform: at }, svg("path", { d: "M-6 0L34 -11L36 -7L2 5Z" }), svg("path", { d: "M-6 0L34 11L36 7L2 -5Z" }), svg("circle", { cx: -14, cy: -9, r: 8 }), svg("circle", { cx: -14, cy: 9, r: 8 }));
const card = (wideness, high) => svg("rect", { class: "card", width: wideness, height: high, rx: 2 });

function things(kit) {
  const cup = (at) => svg("path", { class: "cup-body", d: `M${at - 38} -40h76l-10 90h-56Z` });
  const drawings = {
    rule: moved(ruler(5, 42), -115, 10), paper: [svg("rect", { class: "paper-sheet", x: -80, y: -62, width: 100, height: 126 }), svg("rect", { class: "paper-sheet", x: -26, y: -48, width: 100, height: 126 })],
    card: moved(card(170, 112), -85, -44), tools: [scissors("translate(-54 10) rotate(-60) scale(2.1)"), svg("g", { transform: "translate(44 6) rotate(24)" }, svg("path", { class: "pencil-wood", d: "M-9 -62H9V34L0 62L-9 34Z" }), svg("path", { class: "pencil-tip", d: "M-4 50H4L0 62Z" }))],
    coin: [svg("circle", { class: "coin", r: 52, cy: 8 }), svg("circle", { class: "coin-edge", r: 42, cy: 8 })], cup: [cup(-46), cup(46)],
  };
  return svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => moved([drawings[name], text(0, 106, what, { class: "kit-name" }), text(0, 138, job, { class: "kit-job" })].flat(), n % 2 ? 598 : 202, 92 + Math.floor(n / 2) * 226)));
}

/** The ruler with the line above it, whose distance grows from 25 to 33 mm. `base` is the edge of the ruler. */
function wedge(base) {
  const line = path("pencil-line", `M${x(0)} ${base - WEDGE.near * MM}L${x(WEDGE.long)} ${base - WEDGE.far * MM}`);
  const under = path("pencil-line", `M${x(0)} ${base}H${x(WEDGE.long)}`);
  const marks = Array.from({ length: WEDGE.long / 5 + 1 }, (_, n) => `M${x(n * 5).toFixed(1)} ${base}v${n % 2 ? 9 : 16}`).join("");
  const rule = svg("g", {}, svg("rect", { class: "ruler-body", x: x(0) - 12, y: base, width: WEDGE.long * MM + 24, height: 62, rx: 3 }), path("ruler-marks", marks), [0, 50, 100, 150, 200].map((mm) => text(x(mm), base + 46, mm, { class: "chart-word" })));
  return { line, under, rule };
}

/** The wedge comes into being step by step, as the steps are ticked off. */
function drawn() {
  const BASE = 330;
  const { line, under, rule } = wedge(BASE);
  const sizes = [[0, WEDGE.near, 22], [150, 30, 0], [WEDGE.long, WEDGE.far, -22]].map(([mm, high, aside]) => {
    const one = height();
    one.set(BASE - high * MM, BASE, x(mm), "");
    return svg("g", {}, one.node, text(x(mm) + (aside || 34), BASE - high * MM - 16, `${high} mm`, { class: "beside-word" }));
  });
  const dots = [[0, WEDGE.near], [WEDGE.long, WEDGE.far]].map(([mm, high]) => svg("circle", { class: "pencil-dot", r: 6, cx: x(mm), cy: BASE - high * MM }));
  const ends = [0, WEDGE.long].map((mm) => text(x(mm), BASE + 36, mm, { class: "chart-word" }));
  return {
    node: svg("g", {}, svg("rect", { class: "paper-sheet", x: 14, y: 120, width: 772, height: 360 }), under, line, dots, ends, sizes, rule),
    update({ ticks }) {
      const from = (step, ...all) => all.flat().forEach((one) => (one.style.opacity = ticks >= step ? 1 : ticks === step - 1 ? 0.3 : 0)); // the next step is pale
      from(1, under, ends);
      from(2, dots, sizes[0], sizes[2]);
      from(3, line, sizes[1]);
      from(4, rule);
      ends.forEach((one) => seen(one, ticks < 4));
    },
  };
}

/** The coin in the wedge, where the learner says that it stopped. */
function trusted(names) {
  const BASE = 380;
  const { line, under, rule } = wedge(BASE);
  const [coin, stem, says] = [svg("circle", { class: "coin" }), path("goal-line"), said("", "beside-word")];
  let now = place(COINS.pound);
  return {
    node: svg("g", {}, svg("rect", { class: "paper-sheet", x: 14, y: 170, width: 772, height: 360 }), under, line, coin, rule, stem, says),
    update({ coin: size, coinAt }, passed) {
      now = follow(now, coinAt, passed * 8);
      const r = (size / 2) * MM;
      for (const [name, value] of Object.entries({ cx: x(now), cy: BASE - r, r })) coin.setAttribute(name, value);
      stem.setAttribute("d", `M${x(now)} ${BASE - r}V${BASE + 90}`);
      put(says, x(now), BASE + 122, fill(names.at, { n: coinAt }));
    },
  };
}

/** Strips that are put down one after the other. `kinds` are the heaps that lie below the wedge; the last one is the one that grows. */
function strips(names, kinds, hands) {
  const BASE = 212;
  const { line, under, rule } = wedge(BASE);
  const strip = svg("rect", { class: "card", width: BROAD * MM, rx: 1 });
  const [stem, says, count, note] = [path("goal-line"), said(), said("", "beside-word", "start"), text(400, 28, "", { class: "note-word" })];
  const grip = svg("rect", { class: "pull-grip", y: 92, height: 200, width: BROAD * MM + 60 });
  const button = (words, at, press) => pressable(svg("g", { class: "push-button", role: "button" }, svg("rect", { class: "hit", x: at, y: 318, width: 210, height: 58, rx: 10 }), text(at + 105, 356, words)), press);
  const last = kinds.at(-1);
  const places = kinds.length > 1 ? [[432, 508], [562, 626]] : [[440, 604]];
  const piles = kinds.map((kind, n) => ({ kind, own: heap({ left: 90, right: 730, from: 28.4, to: 32, bin: 0.1, marks: n === kinds.length - 1 ? [29, 30, 31, 32] : [], top: places[n][0], foot: places[n][1], most: 5 }), words: kinds.length > 1 ? text(92, places[n][0] + 22, names[kind], { class: "note-word", "text-anchor": "start" }) : "" }));
  let now = null;
  return {
    grip,
    node: svg("g", {}, svg("rect", { class: "paper-sheet", x: 14, y: 40, width: 772, height: 264 }), under, line, rule, strip, stem, says, button(names.down, 60, hands.down), button(names.back, 288, hands.back), count, path("goal-line", `M${piles[0].own.x(30)} ${places[0][0] - 12}V${places.at(-1)[1]}`), piles.map(({ own, words }) => [own.node, words]), text(410, 694, names.sizes, { class: "note-word" }), note, grip),
    update({ at, sets, borrowed }, passed) {
      now = now === null ? at : follow(now, at, passed * 16);
      const long = wide(now) * MM;
      for (const [name, value] of Object.entries({ x: x(now), y: BASE - long, height: long })) strip.setAttribute(name, value);
      stem.setAttribute("d", `M${x(now)} ${BASE - long - 22}V${BASE + 62}`);
      grip.setAttribute("x", x(now) - 30);
      put(says, x(now) + 6, BASE - long - 32, fill(names.at, { n: at }), "start");
      put(count, 528, 357, fill(names.of, { n: sets[last].length }), "start");
      piles.forEach(({ kind, own }) => own.put(sets[kind].map(({ mm }) => mm)));
      say(note, kinds.some((kind) => borrowed[kind]) ? names.example : "");
    },
  };
}

/** The stop from above: a narrow strip of card on a larger piece, 30 mm from its straight edge. A band is pushed against it and cut along the edge. */
function stopped(names) {
  const [X, Y, UNIT] = [130, 130, 7]; // the corner of the piece of card, and how many units a mm has here
  const [EDGE, STOP] = [X + 60 * UNIT, X + (60 - STRIPS.long) * UNIT];
  const [size, band] = [distance(), svg("g", {}, card(110 * UNIT, BROAD * UNIT))];
  size.set(STOP, EDGE, Y + 50 * UNIT, `${STRIPS.long} mm`);
  const cutter = svg("g");
  cutter.append(scissors("rotate(-90) scale(2)"));
  let time = 0;
  return {
    node: svg("g", {}, svg("rect", { class: "card-under", x: X, y: Y, width: 60 * UNIT, height: 60 * UNIT, rx: 2 }), svg("rect", { class: "card-stop", x: STOP - 6 * UNIT, y: Y + 6 * UNIT, width: 6 * UNIT, height: 36 * UNIT, rx: 2 }), band, path("goal-line", `M${EDGE} ${Y - 60}V${Y + 62 * UNIT}`), cutter, size.node, text(STOP - 3 * UNIT, Y - 18, names.jig, { class: "beside-word" }), text(EDGE, Y - 76, names.cut, { class: "beside-word" })),
    update(_, passed) {
      time = (time + passed) % 5;
      const slid = Math.min(1, time / 1.2);
      band.setAttribute("transform", `translate(${STOP + (1 - slid) * 90} ${Y + 14 * UNIT})`);
      const cut = Math.min(1, Math.max(0, time - 1.6) / 1.6);
      cutter.setAttribute("transform", `translate(${EDGE} ${Y + 46 * UNIT - cut * 34 * UNIT})`);
      seen(cutter, time > 1.4);
    },
  };
}

/** Five strips in a row along the ruler, and the zone in which their end was foretold. */
function laid(names) {
  const [Y, UNIT, FROM] = [300, 4.2, 70];
  const at = (mm) => FROM + mm * UNIT;
  const all = Array.from({ length: STRIPS.row }, () => card(0, BROAD * UNIT));
  const [zone, middle, words, note] = [svg("rect", { class: "zone-good", y: Y - 60, height: 190 }), path("goal-line"), said("", "sum-word on-stage"), text(400, 640, "", { class: "note-word" })];
  const marks = Array.from({ length: 33 }, (_, n) => `M${at(n * 5).toFixed(1)} ${Y + BROAD * UNIT}v${n % 2 ? 10 : 18}`).join("");
  return {
    node: svg("g", {}, zone, svg("rect", { class: "ruler-body", x: FROM - 12, y: Y + BROAD * UNIT, width: 160 * UNIT + 24, height: 60, rx: 3 }), path("ruler-marks", marks), [0, 50, 100, 150].map((mm) => text(at(mm), Y + BROAD * UNIT + 48, mm, { class: "chart-word" })), all, middle, words, text(400, 130, names.fifth, { class: "beside-word" }), note),
    update({ sizes, lent }) {
      const long = sizes.slice(0, STRIPS.row); // for the picture alone: which five it will be nobody knows
      const own = row(sizes);
      const scale = own.middle / long.reduce((sum, one) => sum + one, 0); // so that they end where the middle was foretold
      let from = 0;
      all.forEach((one, n) => {
        for (const [name, value] of Object.entries({ x: at(from), y: Y, width: long[n] * scale * UNIT })) one.setAttribute(name, value);
        from += long[n] * scale;
      });
      for (const [name, value] of Object.entries({ x: at(own.middle - own.aside), width: 2 * own.aside * UNIT })) zone.setAttribute(name, value);
      middle.setAttribute("d", `M${at(own.middle)} ${Y - 60}V${Y + 130}`);
      put(words, at(own.middle), Y - 78, `${show(own.middle, 1)} ± ${show(own.aside, 1)}`);
      say(note, lent ? names.example : "");
    },
  };
}

export class Bench {
  /** `hands`: down() and back() put a strip down and take the last one back, to(at) and by(steps) move the one in the wedge. */
  constructor({ names, kit }, state, hands) {
    this.state = state;
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" });
    this.tables = [{ node: things(kit), update() {} }, drawn(), trusted(names), strips(names, ["eye"], hands), strips(names, ["eye", "stop"], hands), laid(names)];
    this.stop = stopped(names);
    for (const { grip } of this.tables) if (grip) draggable({ node: this.node, grip, to: (at) => hands.to((at - LEFT) / MM - BROAD / 2), by: (right) => hands.by(right) });
  }

  open(index) {
    this.table = index === 4 && this.state.view === "jig" ? this.stop : this.tables[index];
    this.node.replaceChildren(this.table.node);
  }

  update = (passed) => this.table.update(this.state, passed);
}
