// Build: three fields of foil on a card with strips of foil through it, a bag of warm water below and butter on top. Then the vias of a real board, and the reader's own chip.

import { follow, put, svg, text } from "../drawing/draw.js";
import { thermometer } from "../drawing/heat.js";
import { clock } from "../drawing/lane.js";
import { BIG, disc, heat, lay, line, overChip, rect, said, see } from "./pieces.js";
import { FIELDS, hot, MELTS, OFF, ownWay } from "./vias.js";

const X = [150, 400, 650]; // the middle of each field
const SLITS = { 0: [], 1: [[0, 0]], 4: [[-24, -34], [24, -34], [-24, 34], [24, 34]] }; // where the strips go through, seen from the middle of a field

/** The card from above. `ticks` lines are done: foil, strips folded, slits cut, strips pushed through. */
function making(names) {
  const [Y, HALF] = [280, 104];
  const foil = X.map((x) => rect("foil", x - HALF, Y - HALF, 2 * HALF, 2 * HALF, 3));
  const loose = Array.from({ length: 5 }, (_, n) => rect("foil-strip", 200 + n * 90, 500, 40, 130, 3));
  const each = (make) => FIELDS.flatMap((count, n) => SLITS[count].map(([a, b]) => make(X[n] + a, Y + b)));
  const slits = each((x, y) => line("slit", `M${x - 19} ${y}h38`));
  const strips = each((x, y) => svg("g", {}, rect("foil-strip", x - 19, y - 28, 38, 56, 3), line("slit thin", `M${x - 19} ${y}h38`)));
  return {
    node: [rect("card", 30, Y - 130, 740, 260, 6), foil, slits, strips, loose, FIELDS.map((_, n) => said(names.strips[n], X[n], Y + 176)), said(names.above, 400, 100, "middle", "note-word")],
    update({ ticks }) {
      for (const one of foil) see(one, ticks >= 1 ? 1 : 0);
      for (const one of loose) see(one, ticks === 2 || ticks === 3 ? 1 : 0);
      for (const one of slits) see(one, ticks === 3 ? 1 : 0);
      for (const one of strips) see(one, ticks >= 4 ? 1 : 0);
    },
  };
}

/** From the side: the bag, the card on it and the butter. `goes(state)` says what lies there and whether the clock runs. */
function melting(names, goes) {
  const [TOP, FOOT] = [330, 386];
  const butter = X.map((x) => ({ x, body: rect("butter"), pool: svg("ellipse", { class: "butter", cx: x, cy: TOP - 8, ry: 6 }) }));
  const ways = FIELDS.map((count, n) => heat(X[n], TOP - 40, { count: 4, gap: 26, turned: 0 }));
  const card = svg("g", {}, rect("card", 30, TOP, 740, FOOT - TOP), line("card-waves", `M30 ${(TOP + FOOT) / 2}${Array.from({ length: 37 }, (_, n) => `q10 ${n % 2 ? 40 : -40} 20 0`).join("")}`), X.map((x) => [rect("foil", x - 104, TOP - 7, 208, 7), rect("foil", x - 104, FOOT, 208, 7)]),
    FIELDS.map((count, n) => (count === 1 ? [0] : count === 4 ? [-54, -18, 18, 54] : []).map((a) => rect("foil-strip", X[n] + a - 5, TOP - 12, 10, FOOT - TOP + 24, 2))));
  const bag = svg("g", {}, line("bag", `M40 ${FOOT + 10}H760Q790 ${FOOT + 60} 760 ${FOOT + 108}H40Q10 ${FOOT + 60} 40 ${FOOT + 10}Z`), said(names.bag, 400, FOOT + 70, "middle", "bag-word"), line("dish", `M10 ${FOOT + 92}Q20 ${FOOT + 124} 60 ${FOOT + 124}H740Q780 ${FOOT + 124} 790 ${FOOT + 92}`));
  const watch = clock({ x: 480, y: 100, unit: names.minute });
  const says = X.map((x) => said("", x, TOP - 120, "middle", BIG));
  let time = 0;
  return {
    node: [bag, card, butter.map(({ pool, body }) => [pool, body]), ways.map((one) => one.node), says, FIELDS.map((_, n) => said(names.strips[n], X[n], 580)), watch.node, said(names.side_on, 400, 640, "middle", "note-word")],
    begin: () => (time = 0),
    update(state, passed) {
      const { card: lies, butter: on, runs } = goes(state);
      time = runs ? Math.min(26, time + passed * 2.6) : 0; // 2.6 minutes in a second
      see(card, lies ? 1 : 0);
      see(watch.node, runs ? 1 : 0);
      watch.show(Math.floor(time));
      FIELDS.forEach((count, n) => {
        const { x, body, pool } = butter[n];
        const left = Math.max(0, 1 - Math.max(0, time / MELTS[count] - 0.25) / 0.75); // it gets warm first
        const [wide, high] = [60 * (0.5 + left / 2), 44 * left];
        lay(body, x - wide / 2, TOP - 12 - high, on && left ? wide : 0, high);
        pool.setAttribute("rx", on ? 88 * Math.sqrt(1 - left) : 0);
        ways[n].move(runs && left ? { 0: 0.8, 1: 1.6, 4: 3.4 }[count] : 0, passed);
        put(says[n], x, TOP - 120, runs && !left ? `${MELTS[count]} ${names.minute}` : "");
      });
    },
  };
}

/** A board from below, with the field of vias that one looks for. */
function looking(names) {
  const spot = disc("look-ring", 400, 300, 96);
  const holes = Array.from({ length: 12 }, (_, n) => [352 + (n % 4) * 32, 268 + Math.floor(n / 4) * 32]).map(([x, y]) => [disc("via-ring", x, y, 9), disc("via-hole", x, y, 4.5)]);
  const legs = [130, 670].flatMap((x) => [170, 260, 350, 440].map((y) => [disc("leg-ring", x, y, 22), disc("via-hole", x, y, 10)]));
  return {
    node: [rect("board-below", 50, 80, 700, 460, 16), rect("copper-land plain", 200, 110, 400, 400, 10), line("board-gap", "M250 110V190H60M600 440H740"), legs, holes, [[96, 122], [704, 122], [96, 498], [704, 498]].map(([x, y]) => disc("via-hole", x, y, 15)), spot, said(names.underside, 400, 610, "middle", "note-word")],
    update: ({ ticks }) => see(spot, ticks >= 2 ? 1 : 0),
  };
}

/** The reader's own chip beside a thermometer. */
function owned(names) {
  const [chip, glass] = [overChip({ x: 230, y: 330, mm: 15 }), thermometer({ x: 600, foot: 610, tall: 440, low: 20, high: 200, limit: OFF })];
  const ground = rect("ground-edge");
  const value = glass.node.querySelector(".degrees");
  let warm = 25;
  return {
    node: [rect("map-board", 30, 130, 400, 400, 10), ground, chip.node, glass.node, said(names.larger, 230, 580, "middle", "note-word")],
    update({ watts, mine, wide }, passed) {
      const goal = hot(ownWay(mine, wide), watts);
      warm = follow(warm, goal, passed * 6);
      chip.show(mine);
      lay(ground, 230 - wide * 2.5, 330 - wide * 2.5, wide * 5, wide * 5);
      glass.show(Math.min(200, warm));
      value.textContent = goal > 200 ? "> 200 °C" : `${Math.round(goal / 5) * 5} °C`;
    },
  };
}

function things(kit) {
  const watch = clock({ x: 0, y: 0 });
  const drawings = {
    card: svg("g", {}, rect("card", -84, -30, 168, 40), line("card-waves", `M-84 -10${Array.from({ length: 8 }, (_, n) => `q10.5 ${n % 2 ? 36 : -36} 21 0`).join("")}`)),
    foil: svg("g", {}, rect("foil", -70, -60, 100, 120, 4), svg("rect", { class: "foil", x: 20, y: -74, width: 34, height: 148, rx: 16 }), rect("glue", 72, -34, 28, 90, 6), rect("glue-cap", 72, -58, 28, 30, 6)),
    knife: svg("g", {}, line("knife-blade", "M-88 8L-34 -14V20Z"), rect("glue-cap", -36, -18, 120, 40, 10), rect("ruler-body", -90, 40, 180, 28, 3), line("ruler-marks", Array.from({ length: 17 }, (_, n) => `M${-80 + n * 10} 40v${n % 5 ? 8 : 15}`).join(""))),
    bag: svg("g", {}, rect("bag", -70, -70, 140, 136, 12), line("zip", "M-70 -48H70")),
    butter: svg("g", {}, [-60, 0, 60].map((x) => rect("butter", x - 24, -22, 48, 42, 4))),
    clock: svg("g", {}, watch.node.firstChild),
  };
  return { node: Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${134 + (n % 3) * 266} ${n < 3 ? 190 : 490})` }, drawings[name], text(0, 124, what, { class: "kit-name" }), text(0, 156, job, { class: "kit-job" }))), update() {} };
}

export class Bench {
  constructor({ names, kit }, state) {
    this.state = state;
    this.tables = [
      things(kit), making(names),
      melting(names, () => ({ card: true, butter: true, runs: false })),
      melting(names, ({ ticks }) => ({ card: ticks >= 2, butter: ticks >= 3, runs: ticks >= 3 })),
      looking(names), owned(names),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.tables.map((one) => (one.group = svg("g", {}, one.node))));
  }

  open(index) {
    this.table = this.tables[index];
    this.table.begin?.();
    for (const one of this.tables) one.group.style.display = one === this.table ? "" : "none";
  }

  update = (seconds) => this.table.update(this.state, seconds);
}
