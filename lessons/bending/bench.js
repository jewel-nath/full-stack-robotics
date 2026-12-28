// Build: a ruler on the edge of a table with a bag of water. From how far it sinks at 10 cm one says how far at 20, then puts it on its edge, and folds a sheet of paper into a bridge.

import { bar, hanging } from "../drawing/bar.js";
import { put, say, svg, text } from "../drawing/draw.js";
import { height } from "../drawing/force.js";
import { heavyBook, ruler } from "../drawing/parts.js";

const [EDGE, TOP, CM] = [220, 260, 20]; // the edge of the table, its height, and a centimetre along the ruler
const DOWN = 4; // units: one mm that it sinks

const bag = (size = 1) => svg("g", { transform: `scale(${size})` }, svg("path", { class: "bag-string", d: "M0 0V34" }), svg("path", { class: "bag-water", d: "M-8 34Q-46 60 -42 100Q-38 128 0 128Q38 128 42 100Q46 60 8 34Z" }), svg("path", { class: "bag-tie", d: "M-10 34H10" }));
const coin = (x, y) => svg("rect", { class: "coin", x: x - 26, y: y - 10, width: 52, height: 10, rx: 4 });

export class Bench {
  now = { sink: 0, long: 200, high: 11 };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.stick = svg("path", { class: "bar-body wood" });
    this.bag = bag();
    this.level = svg("path", { class: "goal-line", d: `M${EDGE} ${TOP}H740` });
    this.down = height();
    this.says = [0, 1].map(() => text(0, 0, "", { class: "beside-word" }));
    this.table = svg("g", {}, svg("rect", { class: "wood", x: 30, y: TOP, width: EDGE - 30, height: 30, rx: 4 }), svg("rect", { class: "wood", x: 60, y: TOP + 30, width: 30, height: 330 }));
    this.book = svg("g", {}, heavyBook());
    this.ruled = svg("g", {}, this.table, this.level, this.bag, this.stick, this.book, this.down.node, this.says);
    this.paper = svg("path", { class: "paper-bridge" });
    this.coins = svg("g");
    this.bridge = svg("g", {}, [[70, 300], [530, 300]].map(([x, y]) => [svg("rect", { class: "book-cover", x, y, width: 200, height: 54, rx: 5 }), svg("rect", { class: "book-cover other", x: x + 8, y: y + 54, width: 184, height: 54, rx: 5 }), svg("rect", { class: "book-cover", x: x - 4, y: y + 108, width: 208, height: 54, rx: 5 })]), svg("path", { class: "floor-line", d: "M40 463H760" }), this.paper, this.coins, (this.ends = svg("g", {}, svg("path", { class: "zigzag", d: `M280 140${Array.from({ length: 12 }, (_, n) => `L${300 + n * 20} ${n % 2 ? 140 : 96}`).join("")}` }), text(400, 186, names.end, { class: "note-word" }))), text(400, 560, "", { class: "beside-word" }));
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.ruled, this.bridge);
  }

  things(names) {
    const drawings = {
      rule: svg("g", { transform: "translate(-120 20)" }, ruler(24, 10)), bag: svg("g", { transform: "translate(0 -76)" }, bag(1.2)),
      book: svg("g", { transform: "translate(0 40) scale(1.3)" }, heavyBook()), paper: svg("g", { transform: "translate(0 10)" }, svg("path", { class: "paper-bridge", d: "M-70 60V-70H70V60Z" }), [-20, 0, 20].map((x) => coin(x * 1.6, 40 - Math.abs(x)))),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.ruled.style.display = index > 0 && index < 4 ? "" : "none";
    this.bridge.style.display = index === 4 ? "" : "none";
  }

  update(seconds) {
    const { now, index, state, names } = this;
    if (!index) return;
    if (index === 4) return this.folds();
    const first = Number(state.first);
    const hung = index === 1 ? state.ticks >= 3 : index === 2 ? state.told : state.ticks >= 2;
    const goal = { long: index === 1 ? 200 : 400, high: index === 3 ? 60 : 11, sink: hung ? (index === 1 ? first : index === 2 ? first * 8 : (first * 8) / 144) * DOWN : 0 };
    for (const name of ["long", "high", "sink"]) now[name] += (goal[name] - now[name]) * Math.min(1, seconds * 6);
    const middle = TOP - now.high / 2;
    const link = bar({ high: now.high });
    const points = hanging(now.long, Math.min(300, now.sink), { x: EDGE, y: middle });
    link.set([[100, middle], ...points]);
    this.stick.setAttribute("d", link.body.getAttribute("d"));
    const [x, y] = points.at(-1);
    this.bag.setAttribute("transform", `translate(${(x - 8).toFixed(1)} ${(y + now.high / 2).toFixed(1)})`);
    this.bag.style.opacity = hung ? 1 : 0;
    this.book.setAttribute("transform", `translate(130 ${TOP - now.high})`);
    this.down.set(TOP, y + now.high / 2, x + 50, "");
    put(this.says[0], x + 68, Math.max(TOP + 40, (TOP + y) / 2 + 16), hung ? `${index === 3 ? "< 1" : index === 1 ? first : first * 8} mm` : index === 2 ? "? mm" : "", "start");
    put(this.says[1], EDGE + now.long / 2, TOP - now.high - 34, names.cm.replace("{n}", Math.round(now.long / CM)));
  }

  /** A sheet of paper between two piles of books, flat or folded to and fro. */
  folds() {
    const { state, names } = this;
    const folded = state.ticks >= 3;
    this.paper.setAttribute("d", folded ? `M180 300V268H620V300ZM180 279H620M180 290H620` : state.ticks >= 2 ? "M180 298H262Q400 520 538 298H620L618 303H540Q400 530 260 303H182Z" : "M180 297H620V301H180Z");
    const many = state.ticks >= 4 ? 10 : 0;
    const flat = state.ticks === 2 ? 1 : 0;
    this.ends.style.opacity = folded ? 1 : 0;
    this.coins.replaceChildren(...Array.from({ length: many }, (_, n) => coin(400 + ((n % 2) - 0.5) * 60, 268 - Math.floor(n / 2) * 11)), ...(flat ? [coin(400, 408)] : []));
    say(this.bridge.lastChild, folded ? names.folded : names.sheet);
  }
}

