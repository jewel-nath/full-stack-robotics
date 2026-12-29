// Build: a ruler at the edge of a table, as the learner measured it. How far it sinks by hand, by the FEA and in truth stands beside each other.

import { bar, hanging } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { heavyBook, kitchenScale, ruler } from "../drawing/parts.js";
import { FINE, RULER, coinsFor, foretold, plainBar, ruled, ruledByHand } from "./fea.js";
import { field } from "./field.js";
import { rows } from "./scenes.js";

const [EDGE, TOP, UNIT] = [190, 130, 2.3]; // the edge of the table, its height, and units for a mm
const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height_, rx = 0) => svg("rect", { class: kind, x, y, width, height: height_, rx });
const coin = (x, y) => rect("coin", x - 17, y - 8, 34, 8, 3);

/** The table with the ruler, its coins and what it sinks. */
function table(names) {
  const [stick, coins, down, says, far] = [line("ruler-side"), svg("g"), height(), text(0, 0, "", { class: "beside-word" }), text(0, 0, "", { class: "beside-word" })];
  let [sunk, count] = [0, 0];
  return {
    node: [line("goal-line", `M${EDGE} ${TOP}H730`), rect("wood", 30, TOP, EDGE - 30, 26, 4), rect("wood", 60, TOP + 26, 26, 190), stick, coins, svg("g", { transform: `translate(108 ${TOP - 7})` }, heavyBook()), down.node, says, far],
    set({ long = RULER.long, sinks = 0, own, hung, words = "" }, passed) {
      sunk = follow(sunk, hung ? sinks * UNIT : 0, passed * 5);
      const shape = bar({ high: Math.max(5, own.thick * UNIT) });
      const points = hanging(long * UNIT, sunk, { x: EDGE, y: TOP - 4 });
      shape.set([[40, TOP - 4], ...points]);
      stick.setAttribute("d", shape.body.getAttribute("d"));
      const [x, y] = points.at(-1);
      const many = hung ? Math.min(12, coinsFor(own)) : 0;
      if (many !== count) coins.replaceChildren(...Array.from({ length: (count = many) }, (_, n) => coin(0, -8 * n)));
      coins.setAttribute("transform", `translate(${x - 18} ${y - 4})`);
      down.set(TOP - 4, y, x + 26, "");
      put(says, x + 42, Math.max(y, TOP) + 34, words, "start");
      put(far, EDGE + (long * UNIT) / 2, TOP - 34, names.cm.replace("{n}", long / 10));
    },
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.table = table(names);
    this.bars = rows(330, 440, 330, 20, ["by-hand", "", "own"]);
    this.cut = field();
    this.near = svg("g", {}, svg("clipPath", { id: "ruler-window" }, rect("", 60, 60, 680, 250)), rect("window-ground", 60, 60, 680, 250), svg("g", { "clip-path": "url(#ruler-window)" }, rect("wood", 60, 215, 120, 95), rect("book-cover", 60, 60, 120, 90), this.cut.node), rect("window", 60, 60, 680, 250), text(400, 350, names.edge, { class: "note-word" }));
    this.ruled = svg("g", {}, this.table.node);
    this.rows = svg("g", {}, this.bars.node);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.ruled, this.near, this.rows);
  }

  things(names) {
    const drawings = {
      rule: svg("g", { transform: "translate(-88 0)" }, ruler(18, 10)),
      tape: svg("g", { transform: "translate(-30 -30)" }, line("tape-strip", "M20 24H110V36H20Z"), svg("circle", { class: "tape-body", r: 40, cy: 0 }), svg("circle", { class: "coin", r: 12 })),
      coins: svg("g", {}, [0, 1, 2, 3].map((n) => coin(-24, -n * 8)), [0, 1].map((n) => coin(26, -n * 8))),
      scale: svg("g", { transform: "translate(0 -74)" }, kitchenScale().node),
      book: heavyBook(),
      hand: svg("g", { transform: "translate(-45 -84)" }, rect("typed-box", 0, 0, 90, 92, 4), text(45, 56, "÷ ×", { class: "beside-word on-paper" })),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${130 + Math.floor(n / 2) * 225})` }, drawings[name], text(0, 52, what, { class: "kit-name" }), text(0, 84, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.ruled.style.display = index && index !== 2 ? "" : "none";
    this.near.style.display = index === 2 ? "" : "none";
    this.rows.style.display = index && index !== 5 ? "" : "none";
  }

  update(passed) {
    const { index, state, names, bars } = this;
    if (!index) return;
    const { own, measured, told, solved } = state;
    const hand = ruledByHand(own);
    const called = [names.hand, "FEA", names.measured];
    const by = index > 1 || told ? hand : null;
    if (index === 1) {
      this.table.set({ own, hung: told, sinks: hand, words: told ? `${hand.toFixed(1)} mm` : "" }, passed);
      bars.set([by, null, null], called);
    } else if (index === 2) {
      const count = FINE[state.fine - 1];
      const unit = 34; // for a mm: the window shows the first 16 mm
      this.cut.set(plainBar(count, { long: RULER.long, wide: own.wide, high: own.thick }, 3000), { x: 180, y: 215 - (own.thick / 2) * unit, mm: unit, newtons: 0, mesh: true });
      bars.set([by, ruled(own, count), null], called);
    } else if (index === 3) {
      this.table.set({ own, hung: state.ticks > 2, sinks: solved ? measured : hand, words: state.ticks > 2 ? (solved ? `${measured} mm` : "? mm") : "" }, passed);
      bars.set([by, ruled(own, FINE.at(-1)), solved ? measured : null], called);
    } else if (index === 4) {
      this.table.set({ own, hung: true, sinks: measured, words: `${measured} mm` }, passed);
      bars.set([by, ruled(own, FINE.at(-1), state.giga * 1000), measured], solved ? called : [...called.slice(0, 2), names.ours]);
    } else {
      this.table.set({ own, long: RULER.short, hung: told, sinks: foretold(own, measured), words: told ? `FEA: ${foretold(own, measured).toFixed(1)} mm` : "" }, passed);
    }
  }
}
