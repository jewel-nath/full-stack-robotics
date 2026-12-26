// The wire in the middle of two resistors that stand on each other, and perhaps a load beside the lower one. Height is voltage. What comes in through the
// upper one and what leaves below decide how high that wire is: comes more than goes, then charge crowds on it and pushes it up. So less comes and more
// goes, until both are equal. Here one can watch that. In a real circuit it takes less than a ten-millionth of a second.

import { lined, put, say, svg, text, tint } from "./draw.js";
import { Way } from "./fork.js";
import { ladder, tower } from "./ladder.js";
import { BEND, stretched } from "./stretch.js";

// ---- the calculation: volts, Ω and A. `ohms` is { upper, lower, load }, and a load of null is none ----

const pass = (ohms) => (ohms ? 1 / ohms : 0);

/** How high the wire is when it has come to rest. */
export const settled = (volts, { upper, lower, load = null }) => (volts * pass(upper)) / (pass(upper) + pass(lower) + pass(load));

/** What comes to the wire from above, and what leaves it through the lower one and through the load, while it is so high. */
export const flows = (volts, { upper, lower, load = null }, height) => ({ comes: (volts - height) * pass(upper), goes: [height * pass(lower), height * pass(load)] });

// ---- the picture, for a viewBox of 800 × 700 ----

const [LEFT, TOP, BOTTOM, FOOT, TALL] = [132, 62, 648, 604, 488]; // the loop and the battery, as in the other lessons, and how high its full voltage is
export const [STACK, SIDE] = [420, 624]; // x of the two resistors, and of the load
const TAIL = 202; // x where the wire in the middle ends on the left: there one sees how crowded it is
const SPACE = 36; // units between two beads, as everywhere
const CROWD = { least: 22, most: 74 }; // the same on the tail while far more comes than goes, and far less
const SETTLES = 1.1; // s in which it takes two thirds of its way

/** Beads at even spaces on a way whose shape may change at every moment. They come out at its beginning and are gone at its end. */
export class Stream {
  node = svg("g", { class: "flow" });
  gone = 0;
  beads = [];

  /** `corners` is the way now, and `units` how far they have run since the last time. */
  run(corners, units, space = SPACE) {
    this.gone = (((this.gone + units) % space) + space) % space; // they may run backwards too
    const way = new Way(corners);
    const all = Array.from({ length: Math.max(0, Math.floor((way.long - this.gone) / space) + 1) }, (_, n) => way.at(this.gone + n * space));
    while (this.beads.length < all.length) this.beads.push(this.node.appendChild(svg("circle", { r: 5 })));
    this.beads.forEach((bead, n) => {
      bead.style.display = n < all.length ? "" : "none";
      if (n < all.length) bead.setAttribute("transform", `translate(${all[n][0].toFixed(1)} ${all[n][1].toFixed(1)})`);
    });
  }
}

/**
 * `volts` is the battery's, with so many `cells`, or a source in one piece when `cells` is 0. `bend` is how many Ω one bend of a resistor stands for,
 * `apart` how many units a resistor stays away from the middle wire, so that one sees where one ends and the next begins, `beads` how many beads a second make 1 A, `named(ohms)` how a resistor is written, `digits` how many follow the point of a number, and `name` what the wire is called.
 *
 *   set({ upper, lower, load })   its Ω. The wire goes to its new height by itself. `load: null` takes the load away
 *   hold(volts)                   somebody holds the wire at this height, best between a fifth and four fifths of the battery, and brings what is missing
 *                                 or takes what is too much: beads run along the tail, from the hand or to it. hold(null) lets go
 *   jump()                        no way there: it is at rest at once
 *   update(seconds)
 *   now                           { height, comes, goes: [lower, load], still }: V and A at this moment, and whether it is at rest
 *   show({ rings, spans, height })   rings with what comes and goes, how many volts fall in each, and how high the wire is
 *   y(volts)                      where a height lies in the picture. STACK and SIDE are its columns
 */
export class Middle {
  ohms = { upper: 200, lower: 300, load: null };
  held = null;
  seen = { rings: true, spans: false, height: true };

  constructor({ volts = 6, cells = 4, bend = BEND, apart = 0, beads = 100, named = (ohms) => `${ohms} Ω`, digits = 1, name = "" } = {}) {
    Object.assign(this, { volts, bend, apart, beads, named, digits });
    this.battery = cells ? ladder({ x: LEFT, foot: FOOT, step: TALL / cells, count: cells, each: volts / cells }) : tower({ x: LEFT, foot: FOOT, volt: TALL / volts, full: volts });
    this.battery.show(cells || volts, true);
    const ends = cells ? [] : [volts, 0].map((one) => text(LEFT - 44, this.y(one) + (one ? 14 : 4), `${one} V`, { class: "rung", "text-anchor": "end", style: `fill:${tint(one / volts, true)}` }));
    const wire = (name) => svg("path", { class: `wire ${name}` });
    this.wires = { high: wire("high"), low: wire("low"), side: wire("side"), middle: wire("middle") };
    this.level = svg("path", { class: "plumb" });
    this.parts = Object.fromEntries(["upper", "lower", "load"].map((part) => [part, { ...stretched(), ohms: text(0, 0, "", { class: "middle-ohms" }), span: span() }]));
    this.streams = Object.fromEntries(["high", "lower", "load", "low"].map((name) => [name, new Stream()]));
    this.crowd = new Stream();
    this.dot = svg("circle", { class: "middle-dot", cx: STACK, r: 11 }); // the junction
    this.name = text(0, 0, name, { class: "middle-name" });
    this.high = text(0, 0, "", { class: "middle-height" });
    this.rings = [ring(), ring(), ring()];
    this.hand = holding();
    const { upper, lower, load } = this.parts;
    this.beside = svg("g", { class: "middle-load" }, this.wires.side, load.node, load.ohms, load.span.node, this.streams.load.node, this.rings[2].node);
    this.node = svg("g", { class: "middle" }, this.level, this.wires.high, this.wires.low, upper.node, lower.node, this.wires.middle, this.beside, this.dot, this.battery.node, ends, upper.ohms, lower.ohms, upper.span.node, lower.span.node,
      this.streams.high.node, this.streams.low.node, this.streams.lower.node, this.crowd.node, this.rings[0].node, this.rings[1].node, this.hand, this.name, this.high);
    this.height = settled(volts, this.ohms);
    this.packed = SPACE;
  }

  y(volts) {
    return FOOT - (volts / this.volts) * TALL;
  }
  set(ohms) {
    Object.assign(this.ohms, ohms);
  }
  hold(volts) {
    this.held = volts;
  }
  jump() {
    this.height = this.held ?? settled(this.volts, this.ohms);
    this.packed = this.space;
  }
  show(what) {
    Object.assign(this.seen, what);
  }

  get now() {
    const { comes, goes } = flows(this.volts, this.ohms, this.height);
    return { height: this.height, comes, goes, still: Math.abs(comes - goes[0] - goes[1]) < 0.01 * comes };
  }

  /** How far apart the beads on the tail are: close together while more comes than goes, and as everywhere while a hand makes up for it. */
  get space() {
    if (this.held !== null) return SPACE;
    const { comes, goes: [a, b] } = this.now;
    const more = (comes - a - b) / Math.max(comes, a + b, 1e-9); // from −1 to 1
    return SPACE + (more > 0 ? more * (CROWD.least - SPACE) : -more * (CROWD.most - SPACE));
  }

  update(seconds) {
    const goal = this.held ?? settled(this.volts, this.ohms);
    const share = 1 - Math.exp(-seconds / (this.held === null ? SETTLES : 0.12)); // it slows down as it comes near, as in a real one
    this.height += (goal - this.height) * share;
    this.packed += (this.space - this.packed) * Math.min(1, seconds * 5);
    this.draw(seconds);
  }

  draw(seconds) {
    const { ohms, parts, wires, streams, volts, seen, rings, bend, apart, named } = this;
    const short = (value) => String(Number(value.toFixed(this.digits)));
    const { height, comes, goes: [first, second] } = this.now;
    const [y, top, part] = [this.y(height), this.y(volts), height / volts];
    const loaded = ohms.load !== null;
    this.beside.classList.toggle("away", !loaded);
    const lay = (name, x, from, to, own, high, low) => {
      const one = parts[name];
      const inside = one.lay([x, from], [x, to], (own * BEND) / bend);
      one.shade(high, low);
      return inside;
    };
    const inside = (this.inside = { // the corners of the way through each, from the middle wire or to it
      upper: [...lay("upper", STACK, top, y - apart, ohms.upper, 1, part), [STACK, y]],
      lower: [[STACK, y], ...lay("lower", STACK, y + apart, FOOT, ohms.lower, part, 0)],
      load: loaded ? [[STACK, y], [SIDE, y], ...lay("load", SIDE, y + apart, FOOT, ohms.load, part, 0)] : [],
    });
    const set = (wire, d, share) => {
      wire.setAttribute("d", d);
      wire.style.stroke = tint(share);
    };
    set(wires.high, `M${LEFT} ${top}V${TOP}H${STACK}V${top}`, 1);
    set(wires.low, `M${STACK} ${FOOT}V${BOTTOM}H${LEFT}V${FOOT}`, 0);
    set(wires.side, `M${SIDE} ${FOOT}V${BOTTOM}H${STACK}`, 0);
    const stub = (x, from) => (apart ? `M${x} ${from}V${y + apart}` : "");
    set(wires.middle, `M${TAIL} ${y}H${loaded ? SIDE : STACK}${stub(STACK, y - apart)}${loaded ? stub(SIDE, y) : ""}`, part);
    this.dot.setAttribute("cy", y);
    this.dot.classList.toggle("away", !apart || !loaded);
    this.level.setAttribute("d", `M${LEFT + 40} ${y}H${TAIL - 12}`);
    this.hand.setAttribute("transform", `translate(${TAIL} ${y})`);
    this.hand.classList.toggle("away", this.held === null);

    put(parts.upper.ohms, STACK, TOP - 22, named(ohms.upper));
    put(parts.lower.ohms, STACK + 56, (y + FOOT) / 2 + 9, named(ohms.lower), "start");
    if (loaded) put(parts.load.ohms, SIDE, y - 22, named(ohms.load));
    const falls = (from, to, much) => [seen.spans ? [from, to] : null, `${short(much)} V`];
    parts.upper.span.show(STACK - 62, -1, ...falls(top, y, volts - height));
    parts.lower.span.show(STACK - 62, -1, ...falls(y, FOOT, height));
    parts.load.span.show(SIDE + 62, 1, ...falls(y, FOOT, height));
    const free = (TAIL + STACK - 86) / 2; // the middle of the tail, as far as nothing else stands there
    put(this.name, free, y - (this.held === null ? 22 : 34), this.name.textContent); // above a hand
    put(this.high, free + (this.held === null ? 0 : 18), y + 46, seen.height ? `${short(height)} V` : "");
    this.high.style.fill = tint(part, true);
    [[STACK, 90, comes], [STACK, 626, first], [SIDE, 626, second]].forEach(([x, at, much], n) => rings[n].show(seen.rings && (n < 2 || loaded) ? [x, at] : null, `${short(much * 1000)} mA`));

    const run = (much) => much * this.beads * SPACE * seconds;
    streams.high.run([[LEFT, FOOT], [LEFT, TOP], [STACK, TOP], ...inside.upper], run(comes));
    streams.lower.run([...inside.lower, [STACK, BOTTOM]], run(first));
    if (loaded) streams.load.run([...inside.load, [SIDE, BOTTOM], [STACK, BOTTOM]], run(second));
    streams.low.run([[STACK, BOTTOM], [LEFT, BOTTOM], [LEFT, FOOT]], run(first + second));
    this.crowd.run([[TAIL + 14, y], [STACK - 20, y]], this.held === null ? 0 : run(first + second - comes), this.packed);
  }
}

/** A line from one height to another at x, and what it amounts to on its left side (−1) or right one (1). */
function span() {
  const [line, words] = [svg("path", { class: "middle-span" }), text(0, 0, "", { class: "middle-volts" })];
  return {
    node: svg("g", {}, line, words),
    show(x, side, ends, what) {
      line.setAttribute("d", ends ? `M${x - 9} ${ends[0]}h18M${x - 9} ${ends[1]}h18M${x} ${ends[0]}V${ends[1]}` : "");
      if (ends) put(words, x + side * 14, (ends[0] + ends[1]) / 2 + 12, what, side < 0 ? "end" : "start");
      else say(words, "");
    },
  };
}

/** A ring round an upright wire, and beside it how much passes there. */
function ring() {
  const [round, words] = [svg("circle", { class: "tag-ring", r: 18 }), text(0, 0, "", { class: "amps" })];
  const node = svg("g", { class: "tag" }, round, words);
  return {
    node,
    show(place, what) {
      node.classList.toggle("away", !place);
      if (!place) return say(words, "");
      round.setAttribute("cx", place[0]);
      round.setAttribute("cy", place[1]);
      return put(words, place[0] + 28, place[1] + 9, what, "start");
    },
  };
}

/** A person's hand that has got hold of a level wire's end at (0, 0). Its arm comes from below. */
function holding() {
  const round = (x, y, width, height, rx) => svg("rect", { x, y, width, height, rx });
  return svg("g", { class: "person" }, lined("hand", round(-19, 18, 30, 66, 10), round(-27, -21, 46, 48, 15), round(4, -13, 30, 17, 8)), svg("path", { class: "hand-line", d: "M-26 -9H-4M-26 3H-4M-26 15H-4" }));
}
