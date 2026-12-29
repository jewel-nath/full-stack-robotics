// Build: the board of paper. First in true size, then its cards 4 times as large, then threads between their dots, and in the end the lines of a pencil.

import { follow, svg } from "../drawing/draw.js";
import { CARDS, DOWN, DRAWN, FLIPPED, PAPER, PARKED, UP, lies, threads } from "./paper.js";
import { at, disc, fill, line, rect, said, see } from "./parts.js";

const LETTERS = { "V+": "V", "MOTOR-": "M", SIGNAL: "S", GATE: "G", LED: "L", GND: "" };
const [EACH, X, Y] = [23.5, 24, 70]; // units for a square of the large board, and its corner
const squares = (x, y, wide, high, each) => line("sheet-squares", `${Array.from({ length: wide + 1 }, (_, n) => `M${x + n * each} ${y}v${high * each}`).join("")}${Array.from({ length: high + 1 }, (_, n) => `M${x} ${y + n * each}h${wide * each}`).join("")}`);
const row = (places) => `M${places.map(([x, y]) => `${X + x * EACH} ${Y + y * EACH}`).join("L")}`;

/** A card with its dots and letters, its middle at (0, 0). It is drawn for the way it lies, so that all words stay upright. */
function card(name, turn, each = EACH) {
  const { box: [, , wide, high], dots } = lies(name, [0, 0, turn]);
  const big = CARDS[name].wide > 5;
  const shift = [-wide / 2, -high / 2];
  const letter = ({ net, at: [x, y] }) => {
    const inner = big || CARDS[name].high > 1;
    const flat = turn % 180 === 0;
    const [dx, dy] = inner ? [Math.sign(wide / 2 - x) * (x === 0 || x === wide ? 0.62 : 0), y === 0 ? 0.85 : y === high ? -0.3 : name === "Q1" ? -0.15 : 0.35] : flat ? [0, -0.75] : [turn === 90 ? 0.95 : -0.95, y === 0 ? 0.85 : 0.1];
    return said(LETTERS[net], (x + dx + shift[0]) * each, (y + dy + shift[1]) * each, "dot-letter");
  };
  const title = { Q1: [0.1, 1], C1: [0, 0.75], D1: [0, 0.35] }[name] ?? [0, 0.36];
  return svg("g", {}, rect("paper-card", shift[0] * each, shift[1] * each, wide * each, high * each, 2),
    dots.map((one) => disc(one.net === "GND" ? "paper-dot empty" : "paper-dot", (one.at[0] + shift[0]) * each, (one.at[1] + shift[1]) * each, 5.5)),
    dots.filter((one) => one.net !== "GND").map(letter), said(name, title[0] * each, title[1] * each, "card-name"));
}

/** The large board. `of(state)` says how the cards lie, and whether threads and pencil lines are seen. */
function large(names, of) {
  const cards = Object.fromEntries(Object.keys(CARDS).map((name) => [name, Object.fromEntries([0, 90, 180, 270].map((turn) => [turn, card(name, turn)]))]));
  const strings = Array.from({ length: 12 }, () => line("paper-thread"));
  const rings = Array.from({ length: 6 }, () => disc("crossing-ring paper", 0, 0, 15));
  const drawn = svg("g", {}, Object.values(DRAWN).flat().map((places) => line("pencil-line", row(places))));
  let now = null;
  return {
    node: [rect("sheet-paper", X, Y, PAPER.wide * EACH, PAPER.high * EACH), squares(X, Y, PAPER.wide, PAPER.high, EACH), rect("board-frame", X, Y, PAPER.wide * EACH, PAPER.high * EACH), Object.values(cards).map((one) => Object.values(one)), strings, drawn, rings],
    update(state, passed) {
      const { placed, threaded, pencilled } = of(state);
      const goal = Object.fromEntries(Object.entries(placed).map(([name, place]) => {
        const [a, b, c, d] = lies(name, place).box;
        return [name, [X + ((a + c) / 2) * EACH, Y + ((b + d) / 2) * EACH]];
      }));
      now ??= goal;
      now = Object.fromEntries(Object.entries(goal).map(([name, there]) => [name, now[name].map((one, axis) => follow(one, there[axis], passed * 6))]));
      for (const [name, ways] of Object.entries(cards)) for (const [turn, node] of Object.entries(ways)) {
        see(node, Number(turn) === placed[name][2]);
        at(node, ...now[name]);
      }
      const { lines, crossed } = threads(placed);
      strings.forEach((one, n) => {
        see(one, threaded && lines[n]);
        if (lines[n]) one.setAttribute("d", row([lines[n].from.at, lines[n].to.at]));
      });
      rings.forEach((one, n) => {
        see(one, threaded && crossed[n]);
        if (crossed[n]) at(one, X + crossed[n][0] * EACH, Y + crossed[n][1] * EACH);
      });
      see(drawn, pencilled);
    },
  };
}

/** The board in true size, 8 × 6 squares, and what is laid on it. */
function true_size(names) {
  const [each, x, y] = [62, 152, 250];
  const box = (kind, a, b, wide, high) => rect(kind, x + a * each, y + b * each, wide * each, high * each, 3);
  const steps = [
    svg("g", {}, box("board-frame", 0, 0, 8, 6), [[0.64, 0.64], [7.36, 0.64], [0.64, 5.36], [7.36, 5.36]].map(([a, b]) => disc("paper-hole", x + a * each, y + b * each, 0.32 * each))),
    svg("g", {}, box("paper-card", 0, 2, 2, 2), box("paper-card", 6, 2, 2, 2), said("J1", x + each, y + 3.8 * each, "card-name"), said("J2", x + 7 * each, y + 3.8 * each, "card-name")),
    svg("g", {}, box("paper-card", 3.2, 0, 1.6, 1.6), said("J3", x + 4 * each, y + 0.95 * each, "card-name")),
    svg("g", {}, svg("g", { transform: `translate(${x + 4 * each} ${y})` }, line("cable-line thick", "M0 -120V-236"), rect("plug-body", -46, -128, 92, 126, 10)), [1, 7].map((a) => svg("g", { transform: `translate(${x + a * each} ${y + 2.6 * each})` }, disc("driver-handle", 0, 0, 1.35 * each), disc("driver-tip", 0, 0, 12)))),
  ];
  return {
    node: [rect("sheet-paper", x - 2 * each, y - 4 * each, 12 * each, 11 * each), squares(x - 2 * each, y - 4 * each, 12, 11, each), steps],
    update: ({ ticks }) => steps.forEach((one, n) => see(one, ticks > n)),
  };
}

/** The ten cards with their sizes. */
function ten(names) {
  const rows = [[["J1", 150], ["J2", 400], ["J3", 640]], [["D1", 140], ["C1", 330], ["Q1", 500]], [["R1", 120], ["R2", 300], ["R3", 480], ["D2", 660]]];
  const [each, middles] = [24, [150, 380, 560]];
  return {
    node: rows.map((all, n) => all.map(([name, x]) => {
      const { wide, high } = CARDS[name];
      return [svg("g", { transform: `translate(${x} ${middles[n]})` }, card(name, 0, each)), said(`${wide} × ${high}`, x, middles[n] + (high / 2) * each + 38, "cost-name")];
    })),
    update() {},
  };
}

function things(kit) {
  const drawings = {
    paper: svg("g", {}, rect("sheet-paper", -66, -76, 132, 150), squares(-66, -76, 7, 8, 18.8)),
    card: svg("g", {}, rect("paper-card", -76, -58, 100, 120, 4), line("scissor-blade", "M34 -66L70 30M74 -66L38 30"), disc("scissor-ring", 34, 46, 17), disc("scissor-ring", 76, 46, 17)),
    thread: svg("g", {}, rect("spool", -62, -56, 64, 14, 4), rect("spool", -62, 44, 64, 14, 4), rect("spool-thread", -54, -42, 48, 86), line("paper-thread", "M-6 20Q40 60 78 34"), disc("tape-roll", 50, -26, 32), disc("tape-hole", 50, -26, 16)),
    pencil: svg("g", {}, rect("ruler-wood", -84, 24, 168, 34, 3), line("ruler-marks", Array.from({ length: 15 }, (_, n) => `M${-76 + n * 11} 24v${n % 5 ? 9 : 15}`).join("")), line("pencil-wood", "M-78 -8L-52 -20H62V4H-52Z"), line("pencil-tip", "M-78 -8L-66 -13.5V-2.5Z"), rect("rubber", 20, -66, 56, 28, 5)),
    plug: svg("g", {}, line("cable-line thick", "M0 74V20"), rect("plug-body", -30, -36, 60, 66, 8), rect("plug-metal", -20, -72, 40, 36, 3)),
    driver: svg("g", { transform: "rotate(35)" }, rect("driver-handle", -15, -82, 30, 74, 10), rect("plug-metal", -4, -8, 8, 78)),
  };
  return {
    node: Object.entries(kit).map(([name, [what, job]], n) => svg("g", { transform: `translate(${134 + (n % 3) * 266} ${n < 3 ? 170 : 470})` }, drawings[name], said(what, 0, 124, "kit-name"), said(job, 0, 156, "kit-job"))),
    update() {},
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    this.state = state;
    this.tables = [
      things(kit), true_size(names), ten(names),
      large(names, ({ tried }) => ({ placed: FLIPPED, threaded: tried })),
      large(names, ({ told }) => ({ placed: told ? DOWN : UP, threaded: !told, pencilled: told })),
      large(names, ({ told }) => ({ placed: told ? DOWN : PARKED, threaded: told })),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.tables.map((one) => (one.group = svg("g", {}, one.node))));
  }

  open(index) {
    this.table = this.tables[index];
    for (const one of this.tables) see(one.group, one === this.table);
  }

  update = (seconds) => this.table.update(this.state, seconds);
}
