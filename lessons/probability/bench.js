// Build: two bags that look alike with twenty beans, the hundred games behind one draw, and the learner's own games with the belief in each bag.

import { percent } from "../drawing/corridor.js";
import { follow, pressable, put, say, svg, text } from "../drawing/draw.js";
import { BAG, EXAMPLE } from "./belief.js";

const BAGS = [230, 570]; // where they stand
const DARK = [BAG.dark, BAG.beans - BAG.dark];
const [LOW, HIGH] = [436, 312]; // the foot of the belief bars and how high 100% is

const bean = (x, y, dark, r = 13) => svg("ellipse", { class: `bean ${dark ? "dark" : ""}`, cx: x, cy: y, rx: r, ry: r * 0.72 });
/** A bag with a string round its neck. It stands on (0, 0), and is 190 units high. */
const bag = () => svg("g", { class: "bag" }, svg("path", { class: "bag-body", d: "M-34 -150C-60 -128 -88 -84 -84 -34Q-82 0 -44 0H44Q82 0 84 -34C88 -84 60 -128 34 -150L46 -186H-46Z" }), svg("path", { class: "bag-string", d: "M-38 -150H38M20 -150L34 -128M20 -150L10 -124" }));
const show = (node, on) => (node.style.display = on ? "" : "none");
const fill = (words, n) => words.replace("{n}", n);

export class Bench {
  /** `hands` are what the learner does here: draw(dark), undo() and end(right). */
  constructor({ names, kit }, state, hands) {
    Object.assign(this, { names, state, hands });
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, (this.kit = this.things(kit)), (this.filling = this.fill()), (this.hand = this.counted()), (this.table = this.game()), (this.many = this.hundred()));
  }

  things(names) {
    const drawings = {
      bags: svg("g", { transform: "translate(0 54) scale(0.78)" }, svg("g", { transform: "translate(-74 0)" }, bag()), svg("g", { transform: "translate(104 0)" }, bag())),
      beans: svg("g", {}, Array.from({ length: BAG.beans * 2 }, (_, n) => bean(-84 + (n % 5) * 42, -76 + Math.floor(n / 5) * 38, false, 16))),
      pen: svg("g", { transform: "rotate(-32 0 -20)" }, svg("rect", { class: "pen-body", x: -88, y: -38, width: 128, height: 34, rx: 8 }), svg("path", { class: "pen-tip", d: "M40 -34L62 -26V-16L40 -8Z" })),
      page: svg("g", {}, svg("rect", { class: "device", x: -74, y: -96, width: 148, height: 150, rx: 14 }), [[-30, 70], [30, 34]].map(([x, high]) => svg("rect", { class: "hall-bar", x: x - 20, y: 30 - high, width: 40, height: high }))),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 108, what, { class: "kit-name" }), text(0, 142, job, { class: "kit-job" }))));
  }

  /** The beans on the table and in their bags. Afterwards the bags are closed, and one is put aside. */
  fill() {
    const { names } = this;
    this.beans = Array.from({ length: BAG.beans * 2 }, () => bean(0, 0, false, 15));
    this.bags = BAGS.map((x) => svg("g", { transform: `translate(${x} 470) scale(1.5)` }, bag()));
    this.asks = BAGS.map((x) => text(x, 380, "?", { class: "guess-word" }));
    this.away = text(BAGS[1], 530, names.aside, { class: "note-word" });
    this.signs = BAGS.map((x, n) => text(x, 530, names[n ? "less" : "more"], { class: "beside-word" }));
    return svg("g", {}, this.bags, this.asks, this.beans, this.signs, this.away);
  }
  /** `ticks` are the steps that are done. */
  filled(ticks) {
    const [coloured, first, second, mixed, aside] = [0, 1, 2, 3, 4].map((n) => ticks.has(n));
    this.beans.forEach((one, n) => {
      const dark = n < BAG.beans; // 7 dark and 3 plain ones go into the first bag, the others into the second
      const inFirst = dark ? n < BAG.dark : n - BAG.beans < BAG.beans - BAG.dark;
      const inside = inFirst ? first : second;
      const at = inFirst ? (dark ? n : BAG.dark + n - BAG.beans) : dark ? n - BAG.dark : n - BAG.dark; // from 0 to 9 in its bag
      one.setAttribute("cx", inside ? BAGS[inFirst ? 0 : 1] - 54 + (at % 4) * 36 : 220 + (n % 10) * 40);
      one.setAttribute("cy", inside ? 330 + Math.floor(at / 4) * 44 : 590 + Math.floor(n / 10) * 44);
      one.classList.toggle("dark", dark && coloured);
      show(one, !mixed);
    });
    this.signs.forEach((one, n) => show(one, !mixed && (n ? second : first)));
    this.asks.forEach((one) => show(one, mixed));
    this.bags.forEach((one) => one.classList.toggle("closed", mixed));
    this.bags[1].style.opacity = this.asks[1].style.opacity = aside ? 0.35 : 1;
    show(this.away, aside);
  }

  /** Fifty imagined games with each bag. Each dot is the first bean of one of them. */
  counted() {
    this.first = BAGS.map((x, bag) => Array.from({ length: 50 }, (_, n) => {
      const dark = n < DARK[bag] * 5;
      const [cx, cy] = [x - 108 + (n % 5) * 54, 120 + Math.floor(n / 5) * 38];
      return { dark, node: svg("g", {}, bean(cx, cy, dark, 15), svg("path", { class: "struck-line", d: `M${cx - 17} ${cy + 12}L${cx + 17} ${cy - 12}` })) };
    }));
    this.stay = BAGS.map((x) => text(x, 556, "", { class: "sum-word on-stage" }));
    return svg("g", {}, BAGS.map((x, n) => [text(x, 40, this.names[n ? "less" : "more"], { class: "beside-word" }), text(x, 78, this.names.games, { class: "note-word" })]), this.first.flat().map((one) => one.node), this.stay, (this.sum = text(400, 640, "", { class: "sum-word on-stage" })));
  }

  game() {
    const { names, hands } = this;
    this.bars = BAGS.map((x) => svg("rect", { class: "hall-bar", x: x - 62, width: 124 }));
    this.sure = BAGS.map((x) => text(x, 0, "", { class: "sum-word on-stage" }));
    const line = LOW - HIGH * BAG.sure;
    this.drawn = Array.from({ length: 24 }, (_, n) => bean(54 + n * 30, 70, false, 13));
    this.head = text(400, 30, "", { class: "note-word" });
    const button = (x, kind, words, press, sign = "") => pressable(svg("g", { class: `draw-button ${kind}`, role: "button", transform: `translate(${x} 590)` }, svg("rect", { class: "hit", x: -118, y: -36, width: 236, height: 72, rx: 14 }), sign, text(sign ? 22 : 0, 10, words, { class: "box-word" })), press);
    this.choices = svg("g", {}, button(150, "dark-one", names.dark, () => hands.draw(true), bean(-62, 0, true, 17)), button(410, "plain-one", names.plain, () => hands.draw(false), bean(-62, 0, false, 17)), pressable(svg("g", { class: "undo", role: "button" }, svg("rect", { class: "hit", x: 572, y: 562, width: 180, height: 56, rx: 10 }), text(662, 600, names.undo, { class: "note-word" })), () => hands.undo()));
    this.verdict = svg("g", {}, button(262, "was-right", names.yes, () => hands.end(true)), button(538, "was-wrong", names.no, () => hands.end(false)));
    this.says = text(400, 530, "", { class: "stop-word" });
    this.slots = Array.from({ length: BAG.games }, (_, n) => {
      const x = 400 + (n - (BAG.games - 1) / 2) * 52;
      return { node: svg("g", {}, svg("circle", { class: "game-slot", cx: x, cy: 664, r: 17 }), svg("path", { class: "game-sign" })), x };
    });
    return svg("g", {}, svg("path", { class: "goal-line", d: `M90 ${line}H710` }), text(716, line + 8, "90%", { class: "chart-word", "text-anchor": "start" }), this.bars, svg("path", { class: "bar-foot", d: `M90 ${LOW}H710` }), this.sure, BAGS.map((x, n) => text(x, LOW + 34, names[n ? "less" : "more"], { class: "beside-word" })), this.head, this.drawn, this.says, this.choices, this.verdict, this.slots.map((one) => one.node));
  }

  playing(seconds) {
    const { names, state: { games } } = this;
    const { belief, draws } = games;
    this.seen = follow(this.seen ?? 0.5, belief, seconds * 6);
    [this.seen, 1 - this.seen].forEach((share, n) => {
      this.bars[n].setAttribute("y", (LOW - share * HIGH).toFixed(1));
      this.bars[n].setAttribute("height", (share * HIGH).toFixed(1));
      put(this.sure[n], BAGS[n], Number((LOW - share * HIGH - 12).toFixed(1)), percent(n ? 1 - belief : belief));
    });
    const from = Math.max(0, draws.length - this.drawn.length); // the last ones, where they have no room
    this.drawn.forEach((one, n) => {
      show(one, n < draws.length);
      one.classList.toggle("dark", Boolean(draws[from + n]));
    });
    say(this.head, games.full ? names.full : fill(names.row, games.done.length + 1));
    say(this.says, games.over ? fill(names.stop, DARK[belief > 0.5 ? 0 : 1]) : "");
    show(this.choices, !games.over && !games.full);
    this.choices.lastChild.style.visibility = draws.length ? "" : "hidden";
    show(this.verdict, games.over);
    this.slots.forEach(({ node, x }, n) => {
      const one = games.done[n];
      node.setAttribute("class", one ? (one.right ? "went-right" : "went-wrong") : "");
      node.lastChild.setAttribute("d", !one ? "" : one.right ? `M${x - 8} 664l6 7l11 -14` : `M${x - 7} 657l14 14m0 -14l-14 14`);
    });
  }

  /** A hundred games that the page has played. */
  hundred() {
    return svg("g", {}, EXAMPLE.map(({ right }, n) => {
      const [x, y] = [175 + (n % 10) * 50, 110 + Math.floor(n / 10) * 50];
      return svg("g", { class: right ? "went-right" : "went-wrong" }, svg("circle", { class: "game-slot", cx: x, cy: y, r: 17 }), svg("path", { class: "game-sign", d: right ? `M${x - 8} ${y}l6 7l11 -14` : `M${x - 7} ${y - 7}l14 14m0 -14l-14 14` }));
    }), text(400, 50, fill(this.names.hundred, EXAMPLE.filter((one) => one.right).length), { class: "sum-word on-stage" }));
  }

  open(index) {
    this.index = index;
    [this.kit, this.filling, this.hand].forEach((one, n) => show(one, index === n));
  }

  update(seconds) {
    const { index, state } = this;
    show(this.table, index > 2 && !state.hundred);
    show(this.many, index > 2 && state.hundred);
    if (index === 1) this.filled(state.ticks());
    else if (index === 2) {
      this.first.flat().forEach(({ dark, node }) => node.classList.toggle("struck", state.told && !dark));
      this.stay.forEach((one, n) => say(one, state.told ? String(DARK[n] * 5) : ""));
      say(this.sum, state.told ? "35 ÷ (35 + 15) = 70%" : "");
    } else if (index > 2 && !state.hundred) this.playing(seconds);
  }
}
