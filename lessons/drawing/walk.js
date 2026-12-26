// Once round a loop, and the same way rolled out into a line: to the right one sees how far one has walked, and upwards how high one is. Where the loop is
// cut, the line begins and ends. That is one place, so both ends are at the same height. Any loop can be given to it.

import { Fade, follow, pressable, put, svg, text, tint } from "./draw.js";
import { Way } from "./fork.js";
import { ladder } from "./ladder.js";
import { wheel } from "./robot.js";
import { stretched } from "./stretch.js";

const [FROM, TO] = [112, 736]; // x where the line begins and ends
const SPACE = 36; // units between two beads, as everywhere
const QUICK = 4.2; // of everything that goes to another place

/** The heights along the way: where it begins, and after each step of so many volts. */
export const levels = (start, steps) => steps.reduce((all, { volts }) => [...all, all.at(-1) + volts], [start]);

/**
 * What can stand on the way. Each kind gives { node, lay(x, from, to, look) }: `from` and `to` are the y where the way comes to it and where it leaves, `look`
 * holds the same two heights as parts of the full voltage. It gives back the corners of the way through it. `move(volts, seconds)` lets it work, `says` is
 * where its volts stand, measured from the middle of its right side, and null for none. A lesson may bring kinds of its own.
 */
export const KINDS = {
  /** A whole battery: so many cells on each other. */
  cells({ count, volts }, { unit, full }) {
    const step = (volts * unit) / count;
    const tower = ladder({ x: 0, foot: 0, step, count: Math.round((count * full) / volts) });
    tower.show(count, true);
    const node = svg("g", {}, tower.node);
    return { node, lay: (x, from, to) => (node.setAttribute("transform", `translate(${x} ${from})`), [[x, from], [x, to]]) };
  },
  /** One cell. Its + is always above, whichever way one passes it. */
  cell() {
    const fade = new Fade([0, 0], [0, 1]);
    const [nub, body, plus, minus, way] = [svg("rect", { x: -11, width: 22, height: 12, rx: 3 }), svg("rect", { x: -27, width: 54, rx: 8, fill: fade.paint }), text(-14, 0, "+"), text(-14, 0, "−"), svg("path", { class: "walk-cell-way" })];
    const hit = svg("rect", { class: "hit", x: -36, width: 72 });
    const node = svg("g", { class: "lift" }, fade.node, nub, body, plus, minus, way, hit);
    return {
      node, hit, says: null,
      lay(x, from, to, [a, b]) {
        const [top, foot, high] = [Math.min(from, to), Math.max(from, to), Math.max(a, b)];
        const tall = foot - top;
        node.setAttribute("transform", `translate(${x} ${top})`);
        for (const [name, value] of Object.entries({ y1: 0, y2: tall })) fade.node.setAttribute(name, value);
        fade.set(high, Math.min(a, b));
        nub.setAttribute("fill", tint(high));
        body.setAttribute("y", 8);
        body.setAttribute("height", Math.max(0, tall - 8));
        plus.setAttribute("y", 32);
        minus.setAttribute("y", tall - 9);
        hit.setAttribute("height", Math.max(40, tall));
        const up = from > to ? 1 : -1;
        way.setAttribute("d", `M13 ${tall / 2 + 4 + up * 18}v${-up * 36}m-9 ${up * 11}l9 ${-up * 11}l9 ${up * 11}`);
        for (const one of [plus, minus, way]) one.style.opacity = Math.max(0, Math.min(1, (tall - 44) / 14)); // the signs need room
        return [[x, from], [x, to]];
      },
    };
  },
  /** A resistor, as tall as the volts that fall in it. */
  fall({ ohms }) {
    const one = stretched();
    return { node: one.node, lay: (x, from, to, [a, b]) => (one.shade(a, b), one.lay([x, from], [x, to], ohms)) };
  },
  /** A motor: its wheel stands in the middle of the wire that comes down. */
  motor() {
    const [high, low, one] = [svg("path", { class: "wire" }), svg("path", { class: "wire" }), wheel(50)];
    const round = svg("g", {}, one.node);
    let angle = 0;
    return {
      says: [-40, 44, true],
      node: svg("g", {}, high, low, round),
      lay(x, from, to, [a, b]) {
        const middle = (from + to) / 2;
        for (const [wire, d, part] of [[high, `M${x} ${from}V${middle}`, a], [low, `M${x} ${middle}V${to}`, b]]) {
          wire.setAttribute("d", d);
          wire.style.stroke = tint(part);
        }
        round.setAttribute("transform", `translate(${x} ${middle})`);
        return [[x, from], [x, to]];
      },
      move: (volts, seconds) => one.turn((angle += Math.abs(volts) * seconds * 0.55)),
    };
  },
};

/**
 * `full` is the voltage that is orange, `foot` the y of 0 V and `unit` how many units one volt is high. `each` is the step of the scale on the left, in volts,
 * and `ends` the words for where one begins and ends.
 *
 *   lay(steps, { start, height, rolled })   the things on the way, in the order in which one meets them, each { kind, volts, name, x }: more than 0 V lift, less
 *                                let fall, and `x` is its place while it is a loop. One begins on the wire before thing `start`, which is `height` volts high
 *   roll(on)                     rolls the loop out, or together again
 *   from(start, height)          begins on another wire
 *   lift(n, volts)               thing n lifts so many volts from now on, or lets them fall
 *   update(seconds)
 *   at(n)                        the x where thing n is now, and the two y between which it stands
 */
export class Walk {
  speed = 1.4; // beads a second
  walks = true; // whether the yellow ring goes round

  constructor({ full = 6, foot = 604, unit = 488 / 6, each = 1.5, ends = { start: "", end: "" }, kinds = {}, press = null } = {}) {
    Object.assign(this, { full, foot, unit, each, ends, kinds: { ...KINDS, ...kinds }, press });
    this.scale = Array.from({ length: Math.round(full / each) + 1 }, (_, n) => text(84, this.y(n * each) + 9, `${n * each} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint((n * each) / full, true)}` }));
    this.same = svg("path", { class: "plumb" });
    this.wires = svg("g", {});
    this.things = svg("g", {});
    this.beads = svg("g", { class: "flow" });
    this.marks = ["start", "end"].map((name) => ({ dot: svg("circle", { class: "walk-end", r: 11 }), words: text(0, 0, ends[name], { class: "walk-end-words" }), high: text(0, 0, "", { class: `walk-end-high ${name === "start" ? "rung" : ""}` }) }));
    this.ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 19 }), svg("circle", { r: 19 }));
    this.words = svg("g", {});
    this.node = svg("g", { class: "walk" }, this.scale, this.same, this.wires, this.things, this.beads, this.marks.map(({ dot, words, high }) => [dot, words, high]), this.words, this.ring);
  }

  y(volts) {
    return this.foot - volts * this.unit;
  }

  lay(steps, { start = 0, height = 0, rolled = false } = {}) {
    Object.assign(this, { start, height, rolled, next: null, m: Number(rolled), gone: 0, walked: 0, rests: 0 });
    this.steps = steps.map((step, n) => {
      const one = this.kinds[step.kind](step, this);
      if (this.press && one.hit) pressable(one.node, () => this.press(n));
      return { ...step, one, goal: step.volts, label: says(), title: text(0, 0, step.name ?? "", { class: "walk-name" }), wire: svg("path", { class: "wire" }), rest: svg("path", { class: "wire" }) };
    });
    this.wires.replaceChildren(...this.steps.flatMap(({ wire, rest }) => [wire, rest]));
    this.things.replaceChildren(...this.steps.map(({ one }) => one.node));
    this.words.replaceChildren(...this.steps.flatMap(({ label, title }) => [label.node, title]));
    this.circles = [];
    this.beads.replaceChildren();
    this.places = null;
  }
  roll(on) {
    this.rolled = on;
  }
  from(start, height) {
    if (start !== (this.next?.start ?? this.start)) this.next = { start, height };
  }
  lift(n, volts) {
    this.steps[n].goal = volts;
  }

  /** The things in the order in which one meets them. */
  get order() {
    return this.steps.map((_, n) => (this.start + n) % this.steps.length);
  }
  /** Where everything is when it is rolled out: the middle of each thing. The wire that is cut has a half at each end. */
  goals() {
    const gap = (TO - FROM) / this.steps.length;
    return new Map(this.order.map((n, k) => [n, FROM + gap * (k + 0.5)]));
  }

  update(seconds) {
    const { steps, next } = this;
    this.m = follow(this.m, next ? 0 : Number(this.rolled), seconds * QUICK);
    if (next && this.m < 0.02) Object.assign(this, next, { next: null, walked: 0 }); // it is a loop again, and is cut somewhere else
    const goals = this.goals();
    const mix = (loop, line) => loop + (line - loop) * this.m;
    for (const step of steps) step.volts = follow(step.volts, step.goal, seconds * QUICK);
    this.places = steps.map((step, n) => mix(step.x ?? goals.get(n), goals.get(n)));
    const { order } = this;
    const high = levels(this.height, order.map((n) => steps[n]));
    const [first, last] = [order[0], order.at(-1)];
    const cut = this.places[last] + (this.places[first] - this.places[last]) * 0.5; // in the loop both ends are at one place, in the middle of the wire
    const ends = [mix(cut, FROM), mix(cut, TO)];

    const corners = [[ends[0], this.y(high[0])]];
    order.forEach((n, k) => {
      const [step, x, from, to] = [steps[n], this.places[n], this.y(high[k]), this.y(high[k + 1])];
      const look = [high[k] / this.full, high[k + 1] / this.full];
      const level = (wire, a, b, y, part) => {
        wire.setAttribute("d", `M${a} ${y}H${b}`);
        wire.style.stroke = tint(part);
      };
      level(step.wire, k ? this.places[order[k - 1]] : ends[0], x, from, look[0]);
      level(step.rest, x, k === order.length - 1 ? ends[1] : x, to, look[1]);
      corners.push(...step.one.lay(x, from, to, look));
      step.one.move?.(step.volts, seconds);
      const { says: spot = [0, 0] } = step.one; // [how far aside, how far below the middle, or below its upper end when a third one says so]
      const volts = Math.abs(step.goal - step.volts) < 0.01 ? step.goal : Math.round(step.volts * 10) / 10; // while it changes one digit is enough
      step.label.show(spot && [x + 54 + spot[0], (spot[2] ? Math.min(from, to) : (from + to) / 2) + spot[1]], volts);
      put(step.title, x, Math.min(from, to) - 22, step.name ?? "");
    });
    corners.push([ends[1], this.y(high.at(-1))]);
    this.ends = ends;
    this.high = high;
    this.walkOn(new Way(corners), seconds);
  }

  /** The beads, the yellow ring, and the two ends. */
  walkOn(way, seconds) {
    const many = Math.max(1, Math.round(way.long / SPACE));
    this.gone = (this.gone + this.speed * seconds) % many;
    while (this.circles.length < many) this.circles.push(this.beads.appendChild(svg("circle", { r: 5 })));
    this.circles.forEach((circle, n) => {
      circle.style.display = n < many ? "" : "none";
      if (n < many) circle.setAttribute("transform", `translate(${way.at((((n + this.gone) % many) / many) * way.long).map((one) => one.toFixed(1)).join(" ")})`);
    });
    this.walked += (seconds * 170) / way.long;
    if (this.walked > 1) { // it rests where it began, and sets out again
      this.walked = 1;
      this.rests += seconds;
      if (this.rests > 1.1) Object.assign(this, { walked: 0, rests: 0 });
    }
    this.ring.setAttribute("transform", `translate(${way.at(this.walked * way.long).map((one) => one.toFixed(1)).join(" ")})`);
    this.ring.classList.toggle("away", !this.walks);
    const [begins] = this.high;
    const y = this.y(begins);
    const between = Math.abs(begins / this.each - Math.round(begins / this.each)) > 0.01; // no line of the scale says how high that is
    this.marks.forEach(({ dot, words, high }, n) => {
      dot.setAttribute("cx", this.ends[n]);
      dot.setAttribute("cy", y);
      put(words, this.ends[n], y + 54, this.ends[n] === undefined ? "" : words.textContent);
      const [x, level, anchor] = n ? [this.ends[n], y - 26, "middle"] : [84, y + 9, "end"]; // that of the beginning stands in the scale
      put(high, x, level, between && this.m > 0.6 ? `${begins} V` : "", anchor);
      high.style.fill = tint(begins / this.full, true);
      if (n) for (const one of [dot, words]) one.style.opacity = Math.max(0, this.m * 2 - 1);
    });
    this.same.setAttribute("d", this.m > 0.1 ? `M${this.ends[0]} ${y}H${this.ends[1]}` : "");
  }

  at(n) {
    const k = this.order.indexOf(n);
    return { x: this.places[n], from: this.y(this.high[k]), to: this.y(this.high[k + 1]) };
  }
}

/** How many volts it goes up or down there: an arrow, and the number beside it. */
export function says() {
  const [way, words] = [svg("path", { class: "walk-way" }), text(0, 0, "", { class: "walk-volts" })];
  const node = svg("g", {}, way, words);
  return {
    node,
    show(place, volts) {
      const much = Math.round(Math.abs(volts) * 100) / 100;
      node.classList.toggle("away", !place || !much);
      if (!place || !much) return put(words, 0, 0, "");
      const [x, y] = place;
      const up = volts > 0 ? 1 : -1;
      way.setAttribute("d", `M${x + 9} ${y + up * 15}v${-up * 30}m-10 ${up * 11}l10 ${-up * 11}l10 ${up * 11}`);
      return put(words, x + 28, y + 12, `${much} V`, "start");
    },
  };
}
