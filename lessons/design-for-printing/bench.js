// Build: two bars of carton, one of them with a seam, and the water that tears it. A strip of card as a bridge and as an overhang. A cube in layers, and three pieces to print.

import { bar, hanging } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { heavyBook } from "../drawing/parts.js";
import { CUBE, layers } from "./print.js";
import { printed } from "./scenes.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const word = (x, y, words, anchor = "middle") => text(x, y, words, { class: "beside-word", "text-anchor": anchor });
const block = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}Z`;
const see = (node, on) => (node.style.opacity = on ? 1 : 0);
const bag = (size) => svg("g", { transform: `scale(${size})` }, line("bag-string", "M0 0V34"), line("bag-water", "M-8 34Q-46 60 -42 100Q-38 128 0 128Q38 128 42 100Q46 60 8 34Z"), line("bag-tie", "M-10 34H10"));
const coin = () => svg("ellipse", { class: "coin", rx: 22, ry: 7 });
const MM = 3; // units for a mm

/** Five strips of carton on top of each other, lying with their left end at (0, 0). */
const strips = (long, count = 5, high = 9) => svg("g", {}, Array.from({ length: count }, (_, n) => svg("g", {}, rect("carton", 0, n * high, long, high), line("carton-waves", `M3 ${n * high + high / 2}` + "q4 -6 8 0t8 0".repeat(Math.floor((long - 6) / 16))))));

/** One bar on the table with books on its end, and the bag on its tip. */
function tested(y, seam) {
  const [EDGE, LONG] = [200, 120 * MM];
  const [whole, near, far] = [strips(LONG), strips(LONG / 2), strips(LONG / 2)];
  const [hung, says] = [svg("g", {}, bag(0.7)), text(0, 0, "", { class: "sum-word on-stage", "text-anchor": "start" })];
  const book = svg("g", { transform: `translate(120 ${y}) scale(0.9)` }, heavyBook(), svg("g", { transform: "translate(-6 -46)" }, heavyBook()));
  const left = EDGE - 40 * MM;
  for (const one of [whole, near]) one.setAttribute("transform", `translate(${left} ${y})`);
  let open = 0;
  return {
    node: svg("g", {}, rect("wood", 30, y + 45, EDGE - 30, 24, 3), hung, ...(seam ? [near, far] : [whole]), book, says),
    set({ loaded, torn, grams }, passed) {
      open = follow(open, torn ? 1 : 0, passed * 4);
      far.setAttribute("transform", `translate(${left + LONG / 2 + 3 + open * 14} ${y + open * 40}) rotate(${open * 38} 0 45)`);
      see(hung, loaded);
      hung.setAttribute("transform", `translate(${left + LONG - 30 - open * 40} ${y + 45 + open * 150})`);
      put(says, 590, y + 40, loaded ? grams : "", "start");
    },
  };
}

/** A strip of card over a gap, or held at one end, with a coin on it. */
function strip(y, both) {
  const [A, LONG, DEEP] = [250, 80 * MM, both ? 7 : 112];
  const link = bar({ high: 6, kind: "wood" });
  const [money, level] = [coin(), line("goal-line", `M${A} ${y}h${LONG}`)];
  const pile = (x) => svg("g", { transform: `translate(${x} ${y + 100})` }, heavyBook(), svg("g", { transform: "translate(0 -46)" }, heavyBook()));
  const top = svg("g", { transform: `translate(${A - 80} ${y - 3})` }, heavyBook());
  let sunk = 0;
  return {
    node: svg("g", {}, level, pile(A - 80), both ? pile(A + LONG + 80) : [], link.node, both ? [] : top, money),
    set(on, loaded, passed) {
      sunk = follow(sunk, loaded ? DEEP : 0, passed * 5);
      const span = Array.from({ length: 25 }, (_, n) => [A + (n / 24) * LONG, y + sunk * Math.sin((n / 24) * Math.PI)]);
      const points = both ? [[A - 60, y], ...span, [A + LONG + 60, y]] : [[A - 120, y], ...hanging(LONG, sunk, { x: A, y })];
      link.set(points);
      const [x, end] = both ? span[12] : points.at(-1);
      money.setAttribute("transform", `translate(${(x - (both ? 0 : 18)).toFixed(1)} ${(end - 9).toFixed(1)})`);
      see(link.node, on);
      see(money, loaded);
    },
  };
}

export class Bench {
  constructor({ names, kit }, state) {
    Object.assign(this, { state, names });
    this.whole = svg("g", { transform: "translate(210 190)" }, strips(120 * MM, 5, 13));
    this.halves = [0, 1].map(() => svg("g", {}, strips(60 * MM, 5, 13)));
    this.loose = svg("g", {}, Array.from({ length: 5 }, (_, n) => rect("carton", 60, 110 + n * 30, 360, 22)), Array.from({ length: 10 }, (_, n) => rect("carton", 480, 110 + n * 30, 180, 22)));
    this.dab = svg("circle", { class: "glue-dab", cx: 400, cy: 462, r: 11 });
    this.bars = [tested(110, false), tested(420, true)];
    this.strips = [strip(170, true), strip(450, false)];
    this.layers = Array.from({ length: 24 }, (_, n) => rect("print-face", 270, 530 - (n + 1) * 12, 260, 10.5, 4));
    this.count = text(400, 628, "", { class: "sum-word on-stage" });
    this.views = [
      this.things(kit),
      svg("g", {}, this.loose, this.whole, this.halves, this.dab, this.first = word(400, 170, names.whole), this.second = word(400, 404, names.seam)),
      svg("g", {}, this.bars.map((one) => one.node), word(200, 60, names.whole, "start"), word(200, 370, names.seam, "start")),
      svg("g", {}, this.strips.map((one) => one.node), word(400, 70, names.held_both), word(400, 360, names.held_one)),
      svg("g", {}, rect("bed-side", 130, 530, 540, 16, 3), this.layers, word(400, 200, names.cube), this.count, this.fewer = text(400, 660, names.fewer, { class: "note-word" })),
      this.pieces(names),
    ];
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.views);
  }

  things(names) {
    const drawings = {
      carton: svg("g", { transform: "translate(-120 -50) scale(1.3)" }, strips(186, 5, 15)),
      glue: svg("g", {}, rect("glue-stick", -96, -60, 46, 112, 6), rect("glue-cap", -92, -84, 38, 26, 5), svg("g", { class: "scissors", transform: "translate(40 0) rotate(-24) scale(2.2)" }, line("", "M0 -40L5 4L-1 4Z"), line("", "M4 -40L-3 4L3 4Z"), svg("circle", { cx: -8, cy: 14, r: 9 }), svg("circle", { cx: 10, cy: 14, r: 9 }))),
      bag: svg("g", { transform: "translate(0 -84)" }, bag(1.2)),
      books: svg("g", {}, svg("g", { transform: "translate(-14 40)" }, heavyBook(), svg("g", { transform: "translate(0 -46)" }, heavyBook())), svg("g", { transform: "translate(100 34) scale(1.3)" }, coin())),
    };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  /** Three things to print, from their side: leaning walls, roofs over gaps, and two bars. */
  pieces(names) {
    const lean = [30, 40, 50, 60, 70].map((degrees, n) => {
      const [x, far, high] = [170 + n * 88, 74 * Math.tan((degrees * Math.PI) / 180), 74];
      const [dx, dy] = degrees > 45 ? [74, 74 / Math.tan((degrees * Math.PI) / 180)] : [far, high];
      return [line("print-face", `M${x} 176l${dx} ${-dy}h16l${-dx} ${dy}Z`), text(x + 8, 224, `${degrees}°`, { class: "chart-word" })];
    });
    let x = 130;
    const roofs = [5, 10, 20, 30].map((gap) => {
      const wide = gap * 4.6;
      const own = [line("print-face", `M${x} 410V322H${x + wide + 48}V410h-24V338H${x + 24}V410Z`), text(x + 24 + wide / 2, 452, `${gap}`, { class: "chart-word" })];
      x += wide + 68;
      return own;
    });
    const bars = [printed(block(170, 580, 240, 26), { each: 9 }), printed(block(520, 500, 26, 106), { each: 9 })];
    return svg("g", {}, word(400, 60, names.fan), rect("bed-side", 110, 176, 580, 12, 3), lean, word(400, 292, names.spans_piece), rect("bed-side", 110, 410, 580, 12, 3), roofs, word(300, 536, names.bars_piece), rect("bed-side", 110, 606, 580, 12, 3), bars.map((one) => one.node));
  }

  open(index) {
    this.index = index;
    this.views.forEach((view, n) => (view.style.display = n === index ? "" : "none"));
  }

  update(passed) {
    const { index, state, names } = this;
    const { ticks } = state;
    if (index === 1) {
      const joined = ticks > 3;
      see(this.loose, ticks < 2);
      see(this.whole, ticks > 1);
      see(this.first, ticks > 1);
      see(this.second, joined);
      see(this.dab, ticks === 3);
      this.halves.forEach((one, n) => {
        see(one, ticks > 2);
        one.setAttribute("transform", `translate(${n ? 400 + (joined ? 2 : 40) : 220 - (joined ? 2 : 40)} 430)`);
      });
    } else if (index === 2) {
      this.bars[0].set({ loaded: ticks > 1, torn: false, grams: "500 g" }, passed);
      this.bars[1].set({ loaded: ticks > 2, torn: ticks > 2, grams: `${state.seam} g` }, passed);
    } else if (index === 3) {
      this.strips[0].set(ticks > 0, ticks > 1, passed);
      this.strips[1].set(state.tried, state.tried, passed);
    } else if (index === 4) {
      for (const one of this.layers) see(one, ticks > 1);
      put(this.count, 400, 610, state.told ? names.count.replace("{n}", layers(CUBE)) : "");
      see(this.fewer, ticks > 1);
    }
  }
}
