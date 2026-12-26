// The voltage of a battery, hour by hour. The same numbers on two scales (Learn 10), a ruler on four dots (Learn 11) and beyond the last of them
// (Learn 12), and two robots whose scales are not the same (Practice 4). The line has the colours of its voltage.

import { follow, put, svg, text, tint } from "../drawing/draw.js";
import { ruler as drawnRuler } from "../drawing/parts.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { BATTERIES, CELL, DOTS, FULL, LEAST, MORNING, at, ruler } from "./graph.js";

const range = (last) => Array.from({ length: last + 1 }, (_, n) => n);
const path = (name) => svg("path", { class: name });
const dot = (name = "") => svg("circle", { class: `chart-dot ${name}`, r: 11 });
const placed = (one, x, y) => {
  one.setAttribute("cx", x);
  one.setAttribute("cy", y);
};
const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);
const volts = (value) => `${value.toFixed(2)} V`;

/** A line of a voltage in many short pieces, each in the colour of its height. `show(x, y, until)` draws it as far as a time. */
function coloured(line, full) {
  const pieces = line.slice(1).map((to, n) => ({ from: line[n], to, node: svg("path", { class: "drawn", style: `stroke: ${tint((line[n][1] + to[1]) / 2 / full)}` }) }));
  return {
    node: pieces.map((one) => one.node),
    show: (x, y, until = Infinity) => pieces.forEach(({ from, to, node }) => {
      const end = Math.min(until, to[0]);
      node.setAttribute("d", end <= from[0] ? "" : `M${x(from[0]).toFixed(1)} ${y(from[1]).toFixed(1)}L${x(end).toFixed(1)} ${y(at([from, to], end)).toFixed(1)}`);
    }),
  };
}

/** A graph whose scale at the side can be stretched. `show(share)` stands between the two of `scales`, each with `from`, `to` and `marks`. */
function elastic({ left, right, top, foot, hours, name, title = "", line, full, scales }) {
  const own = sheet({ left, right, top, foot, across: { to: hours, marks: range(hours), name }, up: { to: 1, marks: [], name: title } });
  const drawn = coloured(line, full);
  const sides = scales.map(({ marks }) => marks.map((value) => ({ value, level: path("sheet-squares"), number: text(0, 0, Number.isInteger(value) && marks.every(Number.isInteger) ? String(value) : value.toFixed(1), { class: "chart-word" }) })));
  let limits = scales[0];
  const y = (value) => foot - ((value - limits.from) / (limits.to - limits.from)) * (foot - top);
  return {
    x: own.x, y,
    node: svg("g", { class: "sheet" }, own.node, sides.flat().map((one) => one.level), sides.flat().map((one) => one.number), drawn.node),
    show(share) {
      const between = (key) => scales[0][key] + share * (scales[1][key] - scales[0][key]);
      limits = { from: between("from"), to: between("to") };
      sides.forEach((all, n) => all.forEach(({ value, level, number }) => {
        const here = y(value);
        const seen = Math.round(share) === n && here > top - 2 && here < foot + 2;
        for (const one of [level, number]) one.style.opacity = seen ? Math.min(1, Math.abs(share - 0.5) * 4) : 0;
        level.setAttribute("d", `M${left} ${here.toFixed(1)}H${right}`);
        put(number, left - 22, here + 9, number.textContent, "end");
      }));
      drawn.show(own.x, y);
    },
  };
}

/** Learn 10: a strip of the scale is stretched until it fills the sheet, and a calm line becomes a cliff. */
export class Scale {
  static PAPER = { left: 130, right: 612, top: 104, foot: 572 };
  static SCALES = [{ from: 0, to: 4.5, marks: [0, 1, 2, 3, 4] }, { from: 3.4, to: 4.2, marks: [3.4, 3.6, 3.8, 4, 4.2] }];

  constructor(words, state) {
    this.state = state;
    const { PAPER, SCALES } = Scale;
    this.graph = elastic({ ...PAPER, hours: MORNING, name: words.hours, title: words.volts, line: CELL.filter(([hour]) => hour <= MORNING), full: FULL, scales: SCALES });
    this.cover = [0, 1].map(() => svg("rect", { class: "not-in-strip", x: PAPER.left, width: PAPER.right - PAPER.left }));
    [this.strip, this.dots, this.lost, this.says] = [path("strip-edge"), [dot(), dot()], path("lost-line"), [0, 1, 2].map(() => text(0, 0, "", { class: "volts" }))];
    this.node = picture("scale-picture", this.graph.node, this.cover, this.strip, this.lost, this.dots, this.says);
  }

  open() {
    this.share = this.state.cut ? 1 : 0;
  }

  update(seconds) {
    const { state: { cut }, graph } = this;
    const { left, right, top, foot } = Scale.PAPER;
    this.share = Math.max(0, Math.min(1, this.share + (cut ? 1 : -1) * seconds * 0.9));
    const share = this.share * this.share * (3 - 2 * this.share);
    graph.show(share);
    const [high, low] = [Math.max(top, graph.y(4.2)), Math.min(foot, graph.y(3.4))];
    this.cover.forEach((one, n) => {
      one.setAttribute("y", n ? low : top);
      one.setAttribute("height", Math.max(0, n ? foot - low : high - top));
    });
    this.strip.setAttribute("d", `M${left} ${high.toFixed(1)}H${right}V${low.toFixed(1)}H${left}Z`);
    const [first, last] = [CELL[0], [MORNING, at(CELL, MORNING)]].map(([hour, value]) => [graph.x(hour), graph.y(value)]);
    placed(this.dots[0], ...first);
    placed(this.dots[1], ...last);
    const between = (a, b) => a + share * (b - a);
    put(this.says[0], first[0] + between(16, 26), first[1] + between(50, 0), volts(CELL[0][1]), "start");
    put(this.says[1], last[0] - 8, last[1] + between(48, -98), volts(at(CELL, MORNING)), "end");
    this.lost.setAttribute("d", `M${right + 16} ${first[1].toFixed(1)}h18M${right + 16} ${last[1].toFixed(1)}h18M${right + 25} ${first[1].toFixed(1)}V${last[1].toFixed(1)}`);
    put(this.says[2], right + 44, (first[1] + last[1]) / 2 + 9, "−0.71 V", "start");
  }
}

/** Learn 11 and 12: four dots and a ruler, first between the dots and then `beyond` the last one, and the line that the cell really takes. */
export class Ahead {
  static PAPER = { left: 122, right: 748, top: 96, foot: 572 };
  static LAID = [0.55, 5.6]; // hours: where the ruler begins and ends
  static DRAWS = 1.9; // hours a second

  constructor(words, state, beyond) {
    Object.assign(this, { state, beyond, through: ruler(DOTS) });
    this.sheet = sheet({ ...Ahead.PAPER, across: { to: 7, marks: range(7), name: words.hours }, up: { from: 2.4, to: 4.2, marks: [2.5, 3, 3.5, 4], show: (value) => value.toFixed(1), name: words.volts } });
    const { x, y } = this.sheet;
    const [from, to] = Ahead.LAID.map((hour) => [x(hour), y(this.through.at(hour))]);
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const cm = 14;
    this.lies = `translate(${from[0]} ${from[1]}) rotate(${(Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI}) translate(12 18)`;
    this.ruler = svg("g", { class: "laid-ruler" }, drawnRuler(Math.floor((long - 24) / cm), cm));
    this.cell = coloured(CELL, FULL);
    [this.line, this.least, this.guide] = [path("ruler-line"), path("least-line"), path("read-way")];
    this.least.setAttribute("d", `M${Ahead.PAPER.left} ${y(LEAST)}H${Ahead.PAPER.right}`);
    this.dots = DOTS.map(([hour, value]) => {
      const one = dot();
      placed(one, x(hour), y(value));
      return one;
    });
    this.said = [dot("supposed-dot"), dot("supposed-dot"), dot(), dot("supposed-dot")]; // the ruler after 2.5 hours, after 5, the cell after 5, and where the ruler comes down to 3 V
    placed(this.said[0], x(2.5), y(this.through.at(2.5)));
    placed(this.said[1], x(5), y(this.through.at(5)));
    placed(this.said[2], x(5), y(at(CELL, 5)));
    this.ends = 1 + (LEAST - this.through.at(1)) / this.through.slope;
    placed(this.said[3], x(this.ends), y(LEAST));
    this.words = { by: words.ruler, really: words.really };
    this.says = [0, 1, 2, 3].map(() => text(0, 0, "", { class: "volts" }));
    this.pen = pencil();
    this.node = picture("ahead-picture", this.sheet.node, beyond ? [this.least, text(Ahead.PAPER.left + 14, y(LEAST) - 13, words.needs, { class: "least-words", "text-anchor": "start" })] : [], this.ruler, this.line, this.guide, this.cell.node, this.dots, this.said, this.says, this.pen.node);
  }

  open() {
    const lies = this.beyond; // there it has been laid down on the screen before
    Object.assign(this, { laid: lies ? 1 : 0, drawn: 0, long: lies ? 4.4 : 0 });
  }

  update(seconds) {
    const { state: { mid, five, real }, sheet: { x, y, tell }, through, words, said, says } = this;
    const rule = this.beyond || this.state.rule;
    this.laid = follow(this.laid, rule ? 1 : 0, seconds * 6);
    this.ruler.style.opacity = this.laid;
    this.ruler.setAttribute("transform", `translate(0 ${((1 - this.laid) * 90).toFixed(1)}) ${this.lies}`);
    this.long = follow(this.long, !rule ? 0 : five || real ? 7 : 4.4, seconds * 5);
    this.line.setAttribute("d", this.long < 0.4 ? "" : `M${x(0.3)} ${y(through.at(0.3))}L${x(Math.max(0.3, this.long))} ${y(through.at(Math.max(0.3, this.long)))}`);
    this.drawn = real ? Math.min(CELL.at(-1)[0], this.drawn + seconds * Ahead.DRAWS) : 0;
    this.cell.show(x, y, this.drawn);
    if (real && this.drawn < CELL.at(-1)[0]) this.pen.to(x(this.drawn), y(at(CELL, this.drawn)));
    else this.pen.to();
    const after = real && this.drawn >= 5;
    [mid, five, after, five].forEach((on, n) => (said[n].style.opacity = on ? 1 : 0));
    const { left, foot } = Ahead.PAPER;
    this.guide.setAttribute("d", `${mid ? `M${x(2.5)} ${foot}V${y(through.at(2.5))}` : ""}${five ? `M${x(5)} ${foot}V${y(through.at(5))}H${left}M${x(this.ends)} ${foot}V${y(LEAST)}` : ""}`);
    put(says[0], x(2.5) + 16, y(through.at(2.5)) - 58, mid ? words.by.replace("{n}", "3.64") : "", "start");
    put(says[1], x(2.5) + 16, y(through.at(2.5)) - 24, mid ? words.really.replace("{n}", "3.62") : "", "start");
    put(says[2], x(5) + 14, y(through.at(5)) - 22, five ? words.by.replace("{n}", "3.25") : "", "start");
    put(says[3], x(5) - 18, y(LEAST) + 40, after ? words.really.replace("{n}", "3.04") : "", "end");
    tell([mid && { time: 2.5, words: "2.5" }, five && { time: 5, words: "5" }, five && { time: this.ends, words: "6.7" }].filter(Boolean));
  }
}

/** Practice 4: two batteries, each on a scale of its own. After the answer both have the same one. */
export class Two {
  static SAME = Scale.SCALES[1];
  static PLACES = [{ left: 96, right: 360 }, { left: 492, right: 756 }];

  constructor(words, state) {
    this.state = state;
    this.graphs = BATTERIES.map(({ line, ...own }, n) => elastic({ ...Two.PLACES[n], top: 224, foot: 554, hours: 4, name: words.hours, title: words.volts, line, full: FULL, scales: [own, Two.SAME] }));
    const names = words.batteries.map((one, n) => text((Two.PLACES[n].left + Two.PLACES[n].right) / 2, 130, one, { class: "battery-name" }));
    this.dots = BATTERIES.map(({ line }) => line.map(() => dot()));
    this.rings = Two.PLACES.map(({ left, right }) => svg("rect", { class: "chosen-graph", x: left - 74, y: 90, width: right - left + 96, height: 570, rx: 16 }));
    this.node = picture("two-picture", this.rings, this.graphs.map((one) => one.node), this.dots, names);
  }

  open() {
    this.share = this.state.guess === null ? 0 : 1;
  }

  start() {
    this.share = 0;
  }

  update(seconds) {
    const { state: { guess } } = this;
    if (guess !== null) this.share = Math.min(1, this.share + seconds * 0.6);
    else this.share = 0;
    const share = Math.max(0, this.share * 1.5 - 0.5); // a moment to look before it moves
    this.graphs.forEach((one, n) => {
      one.show(share * share * (3 - 2 * share));
      BATTERIES[n].line.forEach(([hour, value], k) => placed(this.dots[n][k], one.x(hour), one.y(value)));
    });
    this.rings.forEach((one, n) => (one.style.opacity = guess === n ? 1 : 0));
  }
}
