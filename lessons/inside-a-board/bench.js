// Build: three strips of kitchen foil on a card, with staples as vias, and then the board of an old gadget. What is ticked off in the text is done in the picture too.

import { board } from "../drawing/board.js";
import { svg, text } from "../drawing/draw.js";
import { DESIGN } from "../drawing/motor-switch.js";
import { beepSign, multimeter } from "../drawing/multimeter.js";
import { cable, held } from "../drawing/parts.js";
import { line, rect, said, see } from "./cuts.js";

const METER = [574, 110];
const TIPS = { A: [110, 200], B: [262, 522], C: [110, 370], together: [470, 330], one: [470, 353], two: [380, 365] }; // where a probe touches

/** The meter on its beep with its two probes. `show(where, joined)`: where the two tips are, or null. */
function measuring() {
  const own = multimeter();
  const waves = svg("g", { class: "loud" }, beepSign(METER[0] + 100, METER[1] - 38, 2));
  const probes = Object.fromEntries(["black", "red"].map((colour) => [colour, svg("g")]));
  return {
    node: svg("g", {}, svg("g", { transform: `translate(${METER.join(" ")})` }, own.node), waves, Object.values(probes)),
    show(where, joined) {
      own.show({ dial: "beep", hole: "VΩmA", reading: !where ? { text: "1", over: true } : joined ? { text: "000" } : { text: "1", over: true } });
      see(waves, where && joined ? 1 : 0);
      if (this.where === String(where)) return;
      this.where = String(where);
      ["black", "red"].forEach((colour, n) => {
        if (!where) return probes[colour].replaceChildren();
        const tip = TIPS[where[n]].map((one, axis) => one + (where[0] === where[1] && !axis ? n * 10 - 5 : 0));
        const pen = held(colour, tip, n ? -28 : -14, 0.8);
        const [x, y] = [METER[0] + own.holes[n ? "VΩmA" : "COM"][0], METER[1] + 318];
        const way = cable(pen.tail, [pen.tail[0] + 60, pen.tail[1] + 120, x - 20, y + 190, x, y]);
        probes[colour].replaceChildren(svg("g", { class: `cable in ${colour}` }, svg("path", { d: way.d, pathLength: 1 })), pen.node);
      });
    },
  };
}

const staple = (x, y) => svg("path", { class: "staple", d: `M${x - 20} ${y}h40` });

/** The card with its strips. `of(ticks)` says what lies there, and where the probes are. */
function foil(names, of) {
  const meter = measuring();
  const strip = (x, y, wide, high) => rect("foil", x, y, wide, high, 3);
  const behind = said(names.behind, 260, 84, "middle", "note-word");
  const things = {
    A: svg("g", {}, strip(70, 166, 380, 68), said("A", 410, 210, "middle", "foil-letter")),
    B: svg("g", {}, rect("foil-behind", 226, 110, 72, 390), strip(226, 494, 72, 48), said("B", 262, 300, "middle", "foil-letter")),
    C: svg("g", {}, strip(70, 336, 380, 68), said("C", 410, 380, "middle", "foil-letter")),
    first: staple(262, 200), second: staple(262, 370),
  };
  return {
    node: [rect("card", 50, 110, 420, 430, 6), things.B, things.A, things.C, things.first, things.second, behind, meter.node],
    update({ ticks }) {
      const { lies, probes = null } = of(ticks);
      for (const [name, one] of Object.entries(things)) see(one, lies.includes(name) ? 1 : 0);
      see(behind, lies.includes("B") ? 1 : 0);
      const joined = probes && (probes[0] === probes[1] || (lies.includes("first") && !probes.includes("C")) || lies.includes("second"));
      meter.show(probes, joined);
    },
  };
}

/** The board of an old gadget, here our own: first its names, then a via, then a trace. */
function looking(names) {
  const own = board(DESIGN, { mm: 19, parts: true });
  const spots = [[17.8, 18.2, 34], [23, 23.4, 40]].map(([x, y, r]) => svg("circle", { class: "look-ring", cx: 20 + x * 19, cy: 40 + y * 19, r }));
  return {
    node: [svg("g", { transform: "translate(20 40)" }, own.node), spots, said(names.like_this, 400, 660, "middle", "note-word")],
    update({ ticks }) {
      own.show({ net: ticks >= 5 ? "V+" : null });
      spots.forEach((one, n) => see(one, ticks === n + 3 ? 1 : 0));
    },
  };
}

function foretelling() {
  const own = board(DESIGN, { mm: 13 });
  const meter = measuring();
  return {
    node: [svg("g", { transform: "translate(20 118)" }, own.node), meter.node],
    update({ ticks, tried }) {
      const touching = ticks >= 3;
      own.show({ net: tried ? "MOTOR-" : null });
      meter.show(touching ? ["two", "one"] : null, touching);
    },
  };
}

function things(kit) {
  const small = multimeter();
  const drawings = {
    card: svg("g", {}, rect("card", -70, -80, 140, 150, 4), line("card-fold-line", "M-70 -20H70")),
    foil: svg("g", {}, rect("foil", -70, -60, 100, 120, 4), svg("rect", { class: "foil-roll", x: 20, y: -74, width: 34, height: 148, rx: 16 }), rect("glue", 72, -34, 28, 90, 6), rect("glue-cap", 72, -58, 28, 30, 6)),
    stapler: svg("g", {}, line("stapler", "M-84 46H84V60H-84Z"), line("stapler", "M-78 28L70 -26Q86 -30 86 -12V6L-78 42Z"), svg("circle", { class: "part-metal", cx: -66, cy: 40, r: 8 }), svg("g", { transform: "translate(0 -46)" }, line("staple", "M-20 16V0H20V16"))),
    meter: svg("g", { transform: "translate(-46 -84) scale(0.46)", "aria-hidden": "true" }, small.node),
    torch: svg("g", {}, rect("stapler", -86, -20, 110, 40, 8), line("stapler", "M24 -20L62 -38V38L24 20Z"), line("torch-light", "M70 -34L108 -52M70 0H112M70 34L108 52")),
    gadget: svg("g", {}, line("mouse", "M-46 -26Q-46 -78 0 -78Q46 -78 46 -26V26Q46 76 0 76Q-46 76 -46 26Z"), line("mouse-line", "M0 -78V-14M-46 -14H46"), rect("mouse-wheel", -7, -58, 14, 30, 7)),
  };
  return { node: Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${134 + (n % 3) * 266} ${n < 3 ? 170 : 470})` }, drawings[name], text(0, 124, what, { class: "kit-name" }), text(0, 156, job, { class: "kit-job" }))), update: () => small.show({ dial: "OFF", hole: null, reading: { text: "" } }) };
}

const ONE = [["A"], ["A", "B"], ["A", "B"], ["A", "B"]]; // what lies there after so many ticks more
export class Bench {
  constructor({ names, kit }, state) {
    this.state = state;
    this.tables = [
      things(kit),
      foil(names, (ticks) => ({ lies: ticks ? ONE[ticks - 1] : [], probes: ticks === 3 ? ["together", "together"] : ticks === 4 ? ["B", "A"] : null })),
      foil(names, (ticks) => ({ lies: ["A", "B", ...(ticks ? ["first"] : [])], probes: ticks >= 2 ? ["B", "A"] : null })),
      foil(names, (ticks) => ({ lies: ["A", "B", "first", ...(ticks ? ["C"] : []), ...(ticks >= 3 ? ["second"] : [])], probes: ticks === 2 || ticks >= 4 ? ["C", "A"] : null })),
      looking(names), foretelling(),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.tables.map((one) => (one.group = svg("g", {}, one.node))));
  }

  open(index) {
    this.table = this.tables[index];
    for (const one of this.tables) one.group.style.display = one === this.table ? "" : "none";
  }

  update = () => this.table.update(this.state);
}
