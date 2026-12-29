// Build: how far a nut goes in ten turns, and two strips of card that a bolt holds by friction alone, until the water in a bottle is too heavy. In the end an insert that is melted in.

import { waves } from "../drawing/heat.js";
import { bottle } from "../drawing/bottle.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { heavyBook, kitchenScale } from "../drawing/parts.js";
import { thread, turned } from "../drawing/screw.js";

const [BOLT, SLOT, FLOOR] = [250, 46, 672]; // of the hanging strips: where the bolt sits, how long the slot is, and the floor, in units
const NEXT = { half: 1.8, night: 0.85 }; // how much of the first water it takes after half a turn, and after a night: guessed
const FULL = 2000; // g: a bottle of 2 l

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const flask = () => bottle({ cm: 5.6, high: 27, wideAt: (cm) => (cm < 20 ? 10 : Math.max(3, 10 - (cm - 20) * 2)) });

/** A loose bolt with its nut, for the kit. */
function set(size) {
  const [rod, head, nut] = [thread(30, 6), turned(52, 26, { round: 5 }), turned(52, 24, { sides: 6 })];
  rod.set(0, -60, 76);
  head.set(0, -84);
  nut.set(0, 26);
  return svg("g", { transform: `translate(-40 0) scale(${size})` }, rod.node, head.node, nut.node, [-10, 40].map((y) => svg("path", { class: "screw-body", "fill-rule": "evenodd", d: `M112 ${y}m-36 0a36 14 0 1 0 72 0a36 14 0 1 0 -72 0ZM112 ${y}m-13 0a13 5 0 1 0 26 0a13 5 0 1 0 -26 0Z` })));
}

/** Two strips of card in front of a table: the front one has a slot, and a bottle hangs on it. */
class Hanging {
  constructor() {
    this.bottle = flask();
    this.bottle.tape(false);
    this.nut = turned(34, 20, { sides: 6 });
    this.face = svg("g", {}, svg("circle", { class: "screw-body", r: 27 }), svg("path", { class: "screw-body", d: "M20 0L10 17H-10L-20 0L-10 -17H10Z" }), line("turn-mark", "M0 0V-17"));
    this.front = svg("g", {}, svg("path", { class: "card", "fill-rule": "evenodd", d: `M352 ${BOLT - 86}h96v216h-96ZM395 ${BOLT - SLOT - 5}h10v${SLOT + 10}h-10ZM394 ${BOLT + 112}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z` }));
    this.load = svg("g", {}, line("bag-string", `M400 ${BOLT + 112}L382 ${BOLT + 164}M400 ${BOLT + 112}L418 ${BOLT + 164}`), svg("g", { transform: `translate(400 ${BOLT + 316})` }, this.bottle.node));
    this.moving = svg("g", {}, this.load, this.front);
    this.back = rect("card back", 352, 80, 96, 214);
    this.cushion = svg("rect", { class: "cushion", x: 300, y: FLOOR - 42, width: 200, height: 42, rx: 20 });
    this.says = text(0, 0, "", { class: "sum-word on-stage" });
    this.under = text(0, 0, "", { class: "beside-word" });
    this.node = svg("g", {}, line("floor-line", `M120 ${FLOOR}H680`), this.cushion, rect("wood", 150, 80, 500, 26, 4), this.back, this.moving, this.face, svg("g", { transform: "translate(400 80) scale(1.5 1)" }, heavyBook()), this.says, this.under);
  }

  open() {
    Object.assign(this, { water: 0, slid: 0 });
  }

  /** `bolted`, `hung` and `pours` say how far the building has come; it slips when `grams` are in the bottle. */
  update({ bolted, hung, pours, grams, turn, words, under }, passed) {
    this.moving.style.opacity = bolted ? 1 : 0.35;
    this.face.style.opacity = bolted ? 1 : 0;
    this.load.style.opacity = hung ? 1 : 0;
    this.cushion.style.opacity = hung ? 1 : 0;
    this.face.setAttribute("transform", `translate(400 ${BOLT}) rotate(${turn * 360})`);
    this.water = pours ? Math.min(grams, this.water + passed * Math.max(500, grams * 0.55)) : 0;
    const slips = pours && this.water >= grams;
    this.slid = follow(this.slid, slips ? SLOT : 0, passed * 7);
    this.moving.setAttribute("transform", `translate(0 ${this.slid.toFixed(1)})`);
    this.bottle.fill((Math.min(FULL, this.water) / FULL) * 21);
    put(this.says, 490, BOLT + 250, words(slips), "start");
    put(this.under, 474, BOLT + 10, under, "start");
  }
}

/** The nut on its bolt, and how far it goes in ten turns. */
function tenTurns(names) {
  const [X, MM, TOP] = [330, 16, 70];
  const [rod, head, nut, way] = [thread(6 * MM, MM), turned(10 * MM, 4 * MM), turned(10 * MM, 5 * MM, { sides: 6 }), height()];
  rod.set(X, TOP, 600);
  head.set(X, 598);
  const says = text(0, 0, "", { class: "sum-word on-stage" });
  const marks = Array.from({ length: 31 }, (_, n) => `M520 ${TOP + n * MM}h${n % 5 ? 14 : 26}`).join("");
  let turns = 0;
  return {
    node: svg("g", {}, rod.node, head.node, nut.node, rect("ruler-body", 520, TOP - 10, 62, 30 * MM + 20, 4), line("ruler-marks", marks), way.node, says, text(551, TOP + 30 * MM + 48, names.mm, { class: "chart-word" })),
    update({ ticks, told }, passed) {
      const goal = ticks >= 3 ? 10 : 0;
      turns += Math.sign(goal - turns) * Math.min(Math.abs(goal - turns), passed * 4);
      const y = TOP + 40 + turns * MM;
      nut.set(X, y, -turns * 2 * Math.PI);
      way.set(TOP + 40, y, 470, "");
      put(says, 648, 220, told ? "10 mm" : "? mm");
    },
  };
}

/** A hot iron that presses a brass insert into its hole, cut open. */
function melting(names) {
  const [X, Y] = [400, 400];
  const heat = waves({ count: 2 });
  heat.node.setAttribute("transform", `translate(${X + 110} ${Y - 70})`);
  const [iron, insert] = [svg("g", {}, svg("path", { class: "iron-tip", d: "M-24 -30L-24 -120H24V-30L9 26H-9Z" }), rect("weight-block", -40, -270, 80, 152, 14)), svg("g", {}, rect("brass", -46, 0, 92, 114, 5), line("knurls", Array.from({ length: 7 }, (_, n) => `M-46 ${12 + n * 15}l14 9M46 ${12 + n * 15}l-14 9`).join("")), rect("insert-hole", -27, 0, 54, 114))];
  const says = text(X, 660, "", { class: "beside-word" });
  let [deep, away] = [0, 0];
  return {
    node: svg("g", {}, svg("path", { class: "bar-body", d: `M160 ${Y}H${X - 42}V${Y + 150}H${X + 42}V${Y}H640V${Y + 210}H160Z` }), insert, iron, heat.node, says),
    update({ ticks }, passed) {
      deep = follow(deep, ticks >= 3 ? 1 : ticks >= 2 ? 0.12 : 0, passed * 1.6);
      away = follow(away, ticks === 2 || ticks === 3 ? 0 : 1, passed * 4);
      const y = Y - 106 + 108 * deep;
      insert.setAttribute("transform", `translate(${X} ${y})`);
      iron.setAttribute("transform", `translate(${X} ${y + 4 - 40 * away})`);
      heat.node.style.opacity = ticks === 2 || ticks === 3 ? 1 : 0;
      heat.move(2, passed);
      put(says, X, 660, ticks >= 4 ? names.flat : "");
    },
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.turns = tenTurns(names);
    this.strips = new Hanging();
    this.insert = melting(names);
    this.kit = this.things(kit);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.turns.node, this.strips.node, this.insert.node);
  }

  things(names) {
    const flat = flask();
    flat.tape(false);
    flat.fill(13);
    const drawings = {
      bolt: set(0.9), card: svg("g", {}, svg("path", { class: "card", d: "M-84 -80H-24V70H-84Z" }), svg("path", { class: "card", "fill-rule": "evenodd", d: "M10 -80H70V70H10ZM36 -62h8v44h-8Z" })),
      bottle: svg("g", {}, svg("g", { transform: "translate(-50 76)" }, flat.node), rect("cushion", 0, 26, 130, 48, 22)), scale: svg("g", { transform: "translate(0 -30) scale(1.1)" }, kitchenScale().node),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    [[this.kit, [0]], [this.turns.node, [1]], [this.strips.node, [2, 3, 4]], [this.insert.node, [5]]].forEach(([one, all]) => (one.style.display = all.includes(index) ? "" : "none"));
    this.strips.open();
  }

  update(passed) {
    const { index, state, names, strips } = this;
    const { ticks, tried, slips } = state;
    if (index === 1) this.turns.update(state, passed);
    else if (index === 2) strips.update({ bolted: ticks >= 1, hung: ticks >= 3, pours: ticks >= 4, grams: slips, turn: ticks >= 2 ? 0.25 : 0, words: (done) => (done ? `${slips} g` : ""), under: ticks >= 2 ? names.quarter : "" }, passed);
    else if (index === 3) strips.update({ bolted: true, hung: true, pours: tried, grams: slips * NEXT.half, turn: 0.5, words: (done) => (done ? names.more : tried ? "" : "? g"), under: names.half }, passed);
    else if (index === 4) strips.update({ bolted: true, hung: true, pours: tried, grams: slips * NEXT.night, turn: 0.25, words: (done) => (done ? names.less : tried ? "" : "? g"), under: names.morning }, passed);
    else if (index === 5) this.insert.update(state, passed);
  }
}
