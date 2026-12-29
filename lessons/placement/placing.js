// The motor switch on which parts can be moved and turned. The thin lines hang on their pads, each crossing has a red ring, and the quick loop is a red area. What it costs
// stands below the board, far from the finger.

import { sheetOf } from "../drawing/board.js";
import { outline } from "../drawing/copper.js";
import { follow, pressable, say, svg } from "../drawing/draw.js";
import { SCREWS, SIZE } from "../drawing/motor-switch.js";
import { GRID, LOOSE, MADE, MESS, OURS, PIECES, costs, moved, namesOf, padsOf, quarter } from "./layout.js";
import { disc, fill, line, movable, piece, rect, said, see } from "./parts.js";

const MOST = 40; // thin lines and rings that are ever needed
const ROOM = 0.8; // mm round a part where a hand still finds it
const LARGE = { J1: [0, 2.5], J2: [0, -2.5], J3: [0, 1.6] }; // mm from the first leg of a block, or the middle of the plug, to its name

/** What each screen lays out: how large, what is said below, and which parts belong to the quick loop. */
const SCREENS = {
  "learn-0": { mm: 18, left: 40, top: 30, start: MESS, live: true },
  "learn-4": { mm: 18, left: 40, top: 30, start: MADE, live: true, loop: true },
  "learn-9": { mm: 14.5, left: 110, top: 24, start: MESS, loop: true },
};
const STAGES = [[], ["J1", "J2", "J3"], ["C1", "D1", "Q1"], [], ["R1", "R2"], ["R3", "D2"]]; // which parts take their place in each step of the order

export class Placing {
  first = null; // what the learner's own first placement costs

  constructor({ names }, state) {
    Object.assign(this, { names, state });
    this.sheet = svg("path", { class: "board-mask", d: outline(sheetOf(SIZE)) });
    this.area = line("loop-area");
    this.lines = Array.from({ length: MOST }, () => line("thin-line"));
    this.rings = Array.from({ length: MOST }, () => disc("crossing-ring", 0, 0, 0.75));
    this.parts = Object.fromEntries(Object.keys(MADE).map((name) => [name, this.part(name)]));
    const parts = Object.values(this.parts);
    this.board = svg("g", { class: "board" }, this.sheet, SCREWS.map(({ points: [[x, y]], r }) => disc("board-hole", x, y, r)), this.area, parts.map((one) => one.node), svg("g", { class: "thin-lines" }, this.lines), svg("g", { class: "thin-lines" }, this.rings), parts.map((one) => one.word), parts.map((one) => one.grip));
    this.boxes = ["long", "crossed", "round"].map((name) => ({ name, value: said("", 0, 0, "cost-value"), note: said(this.names[name], 0, 40, "cost-name") }));
    this.button = svg("g", { class: "turn-button", role: "button" }, rect("hit turn-back", -112, -36, 224, 72, 12), (this.word = said("", 0, 10, "turn-word")));
    pressable(this.button, () => this.turn());
    this.rows = Array.from({ length: 4 }, () => [84, 440, 590, 740].map((x, n) => said("", x, 0, n ? "cost-cell" : "cost-cell first", n ? "end" : "start")));
    this.table = svg("g", {}, this.rows);
    this.node = svg("svg", { class: "placing-picture", viewBox: "0 0 800 700", role: "group" }, this.board, this.boxes.map((one) => (one.node = svg("g", {}, one.value, one.note))), this.button, this.table);
  }

  part(name) {
    const [left, right, top, foot] = PIECES[name].box;
    const loose = LOOSE.includes(name);
    const edge = rect("piece-edge", left - 0.25, top - 0.25, right - left + 0.5, foot - top + 0.5, 0.3);
    const own = { edge, node: svg("g", {}, piece(name), edge), word: said(name, 0, 0, name === "J3" ? "piece-name on-white" : "piece-name"), grip: rect(loose ? "pull-grip hit" : "away", left - ROOM, top - ROOM, right - left + 2 * ROOM, foot - top + 2 * ROOM) };
    if (!loose) return own;
    Object.entries({ role: "button", "aria-label": name }).forEach((pair) => own.grip.setAttribute(...pair));
    requestAnimationFrame(() => movable({
      node: this.node, grip: own.grip, take: () => this.choose(name),
      where: () => [0, 1].map((axis) => this.corner[axis] + this.placed[name].at[axis] * this.screen.mm),
      to: (x, y) => this.go(name, [(x - this.corner[0]) / this.screen.mm, (y - this.corner[1]) / this.screen.mm]),
      by: (right, down) => this.go(name, [this.placed[name].at[0] + right * GRID, this.placed[name].at[1] + down * GRID]),
    }));
    own.grip.addEventListener("keydown", ({ key }) => key.toLowerCase() === "r" && this.turn());
    return own;
  }

  changed = () => {};
  kept = {}; // where the learner left the parts, on each screen

  choose(name) {
    this.chosen = name;
    this.fresh = true;
  }

  open(key) {
    const screen = SCREENS[key];
    Object.assign(this, { key, screen, corner: [screen.left, screen.top], chosen: null });
    this.board.setAttribute("transform", `translate(${screen.left} ${screen.top}) scale(${screen.mm})`);
    this.node.classList.toggle("still", !screen.live);
    this.step = null;
    this.lay(this.kept[key] ?? screen.start, true);
  }

  /** Lays all parts as they stand in `placed`. `at_once`: without a way that one sees. */
  lay(placed, at_once = false) {
    this.placed = placed;
    this.costs = costs(placed);
    this.words = namesOf(placed);
    if (at_once) this.shown = Object.fromEntries(Object.entries(placed).map(([name, one]) => [name, { at: [...one.at], turn: one.turn }]));
    this.fresh = true;
  }

  go(name, goal) {
    if (!this.screen.live) return;
    const place = moved(name, goal, this.placed);
    if (place === this.placed[name]) return;
    this.lay({ ...this.placed, [name]: place });
    this.noticed();
  }

  turn() {
    if (!this.chosen || !this.screen.live) return;
    this.lay({ ...this.placed, [this.chosen]: quarter(this.chosen, this.placed) });
    this.noticed();
  }

  noticed() {
    this.kept[this.key] = this.placed;
    if (this.key === "learn-0") this.first = this.costs;
    this.changed();
  }

  back() {
    this.lay(this.screen.start);
    this.noticed();
    if (this.key === "learn-0") this.first = null;
  }
  /** Whether the parts lie as they did at first, or as in our own placement. */
  isAt = (name) => this.placed === (name === "ours" ? OURS : this.screen?.start);
  ours() {
    this.lay(OURS);
    this.noticed();
  }

  update(seconds) {
    const { state } = this;
    if (this.key === "learn-9" && this.step !== state.step) {
      this.step = state.step;
      const there = STAGES.slice(0, state.step + 1).flat();
      this.lay(Object.fromEntries(Object.keys(MESS).map((name) => [name, (there.includes(name) ? OURS : MESS)[name]])));
    }
    this.draw(seconds);
    if (!this.fresh) return;
    this.fresh = false;
    this.write();
  }

  /** Parts go to their places, and lines, rings and loop go with them. */
  draw(seconds) {
    const { placed, shown, chosen } = this;
    for (const [name, { node, word, grip, edge }] of Object.entries(this.parts)) {
      const [now, goal] = [shown[name], placed[name]];
      now.at = now.at.map((one, axis) => follow(one, goal.at[axis], seconds * 16));
      const way = ((((goal.turn - now.turn) % 360) + 540) % 360) - 180;
      now.turn += way * Math.min(1, seconds * 14);
      const place = `translate(${now.at.map((one) => one.toFixed(3)).join(" ")}) rotate(${now.turn.toFixed(1)})`;
      for (const one of [node, grip]) one.setAttribute("transform", place);
      see(edge, chosen === name || (this.key === "learn-9" && STAGES[this.step]?.includes(name)));
      const [x, y] = LOOSE.includes(name) ? [0, 1].map((axis) => this.words[name][axis] - goal.at[axis]) : LARGE[name];
      word.setAttribute("transform", `translate(${(now.at[0] + x).toFixed(3)} ${(now.at[1] + y + 0.48).toFixed(3)})`);
    }
    const pad = ({ part, n }) => {
      const { at: [x, y], turn } = shown[part];
      const [a, b] = PIECES[part].pads.find((one) => one.n === n).middle;
      const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
      return [x + a * cos - b * sin, y + a * sin + b * cos];
    };
    const { lines, crossed, loop } = this.costs;
    const nets = chosen ? padsOf(chosen, placed[chosen]).map((one) => one.net) : [];
    this.lines.forEach((one, n) => {
      see(one, lines[n]);
      if (!lines[n]) return;
      one.setAttribute("d", `M${pad(lines[n].from).join(" ")}L${pad(lines[n].to).join(" ")}`);
      one.classList.toggle("lit", nets.includes(lines[n].net));
    });
    this.rings.forEach((one, n) => {
      see(one, crossed[n]);
      if (crossed[n]) one.setAttribute("transform", `translate(${crossed[n].join(" ")})`);
    });
    see(this.area, this.screen.loop);
    if (this.screen.loop) this.area.setAttribute("d", `M${loop.pads.map((one) => pad(one).map((mm) => mm.toFixed(3)).join(" ")).join("L")}Z`);
  }

  write() {
    const { screen, names, chosen, costs: { long, crossed, loop }, first } = this;
    const table = this.key === "learn-9";
    const shows = { long: [fill(names.mm, { n: Math.round(long) }), "long"], crossed: [String(crossed.length), "crossed"], round: [fill(names.mm, { n: Math.round(loop.round) }), "round"] };
    const wanted = screen.loop ? ["round", "crossed"] : ["long", "crossed"];
    this.boxes.forEach((one) => {
      const n = wanted.indexOf(one.name);
      see(one.node, !table && n >= 0);
      if (n < 0) return;
      one.node.setAttribute("transform", `translate(${150 + n * 230} 632)`);
      say(one.value, shows[one.name][0]);
      say(one.note, one.name === "crossed" && crossed.length === 1 ? names.crossed_one : names[one.name]);
      one.value.classList.toggle("too-much", one.name === "round" || (one.name === "crossed" && crossed.length > 0));
    });
    see(this.button, !table);
    say(this.word, chosen ? fill(names.turn_one, { name: chosen }) : names.nothing);
    this.button.setAttribute("transform", "translate(642 640)");
    see(this.table, table);
    if (!table) return;
    const row = (name, { long: mm, crossed: rings, loop: quick }) => [name, fill(names.mm, { n: Math.round(mm) }), String(rings.length), fill(names.mm, { n: Math.round(quick.round) })];
    const all = [["", names.long, names.crossed, names.loop], row(first ? names.yours : names.untouched, first ?? costs(MESS)), row(names.order, this.costs)];
    this.rows.forEach((cells, n) => cells.forEach((one, column) => {
      say(one, all[n]?.[column] ?? "");
      one.setAttribute("y", 526 + n * 52);
      one.classList.toggle("head", n === 0);
    }));
  }
}
