// The op-amp as heights: voltage is a height between its two rails, the feelers + and − stand side by side at its left edge, and its output is a wire that
// it moves up and down. What is one wire is equally high, so the wire back to − runs level behind the op-amp. Few mV are seen through a magnifier.

import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { stretched } from "../drawing/stretch.js";
import { BRAIN, SHUNT, USB, amplify, amps, drive, gain, milli, show } from "./amp.js";

const [TOP, FOOT] = [120, 590]; // y of the two rails
const BOX = { x: 304, wide: 112 }; // the op-amp
const [PLUS, MINUS, STACK, END] = [246, 304, 566, 740]; // x of the two feelers, of the divider, and where the output's wire ends
const LENS = { x: 34, wide: 228, top: 150, foot: 560 }; // the magnifier
const BENDS = 100; // Ω of one bend in stretch.js: here a bend is 1 kΩ
const SLEW = 2; // V a second. In truth an MCP6002 makes 600,000
const EAGER = 10; // how soon it slows down near its goal

const volts = (value) => `${show(value)} V`;

/** A feeler of the op-amp: a small round sign at the end of its wire. */
export const feeler = (sign) => svg("g", { class: "feeler" }, svg("circle", { r: 19 }), text(0, 11, sign));

/** An op-amp between its rails. `kind` says what hangs at the output: "alone" nothing, "follower" − itself, "share" a divider with − at its middle. */
export class Levels {
  constructor(names, { supply = USB, kind = "alone", lens = null, named = false } = {}) {
    Object.assign(this, { names, supply, kind, lens, named, out: 0 });
    const wire = () => svg("path", { class: "wire" });
    this.wires = { plus: wire(), minus: wire(), behind: wire(), out: wire() };
    this.wires.behind.classList.add("behind");
    this.feelers = { plus: feeler("+"), minus: feeler("−") };
    this.words = Object.fromEntries(["plus", "out", "verdict", "upper", "upperVolts", "lower", "lowerVolts"].map((name) => [name, text(0, 0, "", { class: name === "verdict" ? "verdict" : "level-volts" })]));
    this.push = svg("path", { class: "push-sign" });
    this.parts = { upper: stretched(0.8), lower: stretched(0.8) };
    this.dot = svg("circle", { class: "contact", r: 10, cx: STACK });
    this.stack = svg("g", {}, this.parts.upper.node, this.parts.lower.node, this.dot);
    this.stack.style.display = kind === "share" ? "" : "none";
    this.zoom = lens && magnifier(lens);
    const rail = (y, part) => svg("path", { class: "wire rail", d: `M${lens ? BOX.x - 14 : 40} ${y}H${END + 20}`, style: `stroke:${tint(part)}` });
    this.node = svg("g", { class: "levels" }, rail(TOP, 1), rail(FOOT, 0), text(END + 20, TOP - 20, `${supply} V`, { class: "rail-word", "text-anchor": "end", style: `fill:${tint(1, true)}` }), text(END + 20, FOOT + 42, "0 V", { class: "rail-word", "text-anchor": "end", style: `fill:${tint(0, true)}` }),
      this.wires.minus, svg("rect", { class: "amp-box", x: BOX.x, y: TOP - 16, width: BOX.wide, height: FOOT - TOP + 66, rx: 14 }), text(BOX.x + BOX.wide / 2, FOOT + 38, "op-amp", { class: "amp-name" }), this.wires.behind, this.wires.out, this.stack, this.wires.plus, this.zoom?.node ?? [], lens ? [] : Object.values(this.feelers), this.push, Object.values(this.words));
  }

  y = (value) => FOOT - (value / this.supply) * (FOOT - TOP);
  tint = (value, words) => tint(value / this.supply, words);

  /** Lets the op-amp do its work for so many seconds: while + is above − it goes up, else down. */
  work(plus, share, seconds, roof = this.supply) {
    for (let left = seconds; left > 0; left -= 0.02) {
      const pull = (plus - this.out * share) * (EAGER / share);
      this.out = Math.max(0, Math.min(roof, this.out + Math.max(-SLEW, Math.min(SLEW, pull)) * Math.min(0.02, left)));
    }
  }

  /** `now` is { plus, minus, out, rf, rg, unknown, verdict, says }, in V and kΩ. What is unknown is grey. */
  show({ plus, minus, out, rf = 1, rg = 1, unknown = false, verdict = null, says = null }) {
    const { wires, feelers, words, kind, names } = this;
    const [high, low, own] = [this.y(plus), this.y(minus), this.y(out)];
    const colour = (value) => (unknown ? "var(--loose)" : this.tint(value));
    const set = (wire, d, stroke) => {
      wire.setAttribute("d", d);
      wire.style.stroke = stroke;
    };
    const [right, joined] = [BOX.x + BOX.wide, kind !== "alone"];
    if (this.zoom) this.zoom.show(plus, unknown ? null : minus);
    else {
      set(wires.plus, `M44 ${high}H${PLUS - 14}`, this.tint(plus));
      feelers.plus.setAttribute("transform", `translate(${PLUS} ${high})`);
      feelers.minus.setAttribute("transform", `translate(${MINUS} ${low})`);
      put(words.plus, 44, high - 24, volts(plus), "start");
    }
    set(wires.minus, joined ? `M${MINUS} ${low}H${kind === "share" ? STACK : right}` : "", colour(minus));
    set(wires.behind, joined ? `M${MINUS} ${low}H${right}` : "", colour(minus));
    set(wires.out, `M${right} ${own}H${kind === "share" ? STACK : END}`, colour(out));
    put(words.out, kind === "share" ? right + 14 : END, own + (own < TOP + 70 ? 50 : -24), `${kind === "share" ? "" : `${names.out} `}${says ?? (unknown ? "? V" : volts(out))}`, kind === "share" ? "start" : "end");
    words.out.style.fill = unknown ? "" : this.tint(out, true);
    say(words.verdict, unknown || verdict === null ? "" : names.verdict[verdict]);
    put(words.verdict, BOX.x + BOX.wide / 2, 62, words.verdict.textContent);
    const x = BOX.x + BOX.wide / 2;
    const ways = { up: [Math.max(own, TOP + 84), -1], down: [Math.min(own, FOOT - 84), 1] };
    const [from, way] = ways[verdict] ?? [];
    this.push.setAttribute("d", unknown || !way ? "" : `M${x} ${from + way * 20}v${way * 26}h-19l19 ${way * 26}l19 ${-way * 26}h-19`);
    if (kind === "share") this.divide(own, low, out, minus, rf, rg, unknown);
  }

  divide(own, low, out, minus, rf, rg, unknown) {
    const { parts, words, named } = this;
    const lay = (part, from, to, ohms, high, below) => {
      part.lay([STACK, from], [STACK, to], ohms * BENDS);
      if (unknown) part.shade();
      else part.shade(high / this.supply, below / this.supply);
    };
    lay(parts.upper, own, low, rf, out, minus);
    lay(parts.lower, low, FOOT, rg, minus, 0);
    this.dot.setAttribute("cy", low);
    for (const [name, from, to, ohms, falls, letter] of [["upper", own, low, rf, out - minus, "Rf "], ["lower", low, FOOT, rg, minus, "Rg "]]) {
      const middle = (from + to) / 2;
      const seen = Math.abs(to - from) > 62;
      put(words[name], STACK + 46, middle - 7, seen ? `${named ? letter : ""}${ohms} kΩ` : "", "start");
      put(words[`${name}Volts`], STACK + 46, middle + 33, seen && !unknown ? volts(falls) : "", "start");
    }
  }
}

/** A magnifier on the two feelers: a paper with so many mV from its foot to its top, and what each feeler has. */
function magnifier({ from, to, step, digits = 0, unit = "mV", names = ["+", "−"] }) {
  const y = (value) => LENS.foot - 24 - ((value * 1000 - from) / (to - from)) * (LENS.foot - LENS.top - 48);
  const lines = Array.from({ length: Math.round((to - from) / step) + 1 }, (_, n) => `M${LENS.x} ${y((from + n * step) / 1000)}h${LENS.wide}`).join("");
  const level = (sign, x) => ({ line: svg("path", { class: "wire" }), sign: feeler(sign), words: text(0, 0, "", { class: "lens-words" }), x });
  const both = [level(names[0], LENS.x + 34), level(names[1], LENS.x + LENS.wide - 34)];
  return {
    y,
    node: svg("g", { class: "magnifier" }, svg("rect", { class: "lens-paper", x: LENS.x, y: LENS.top, width: LENS.wide, height: LENS.foot - LENS.top, rx: 12 }), svg("path", { class: "lens-lines", d: lines }), svg("path", { class: "lens-handle", d: `M${LENS.x + LENS.wide / 2} ${LENS.foot}v56` }), both.map((one) => [one.line, one.sign, one.words])),
    show(plus, minus) {
      const apart = minus !== null && Math.abs(y(plus) - y(minus)) < 40 ? 1 : 0; // near each other their words go up and down
      [plus, minus].forEach((value, n) => {
        const { line, sign, words, x } = both[n];
        const seen = value !== null;
        for (const one of [line, sign, words]) one.style.display = seen ? "" : "none";
        if (!seen) return;
        const [here, left] = [y(value), n === 0];
        const above = apart ? (left ? plus >= minus : minus > plus) : true;
        line.setAttribute("d", left ? `M${LENS.x + 34} ${here}H${LENS.x + LENS.wide / 2 - 8}` : `M${LENS.x + LENS.wide / 2 + 8} ${here}H${LENS.x + LENS.wide - 34}`);
        line.style.stroke = tint(0.05);
        sign.setAttribute("transform", `translate(${x} ${here})`);
        put(words, left ? LENS.x + 14 : LENS.x + LENS.wide - 12, here + (above ? -28 : 46), unit === "V" ? `${value.toFixed(3)} V` : `${milli(value, digits)} mV`, left ? "start" : "end");
      });
    },
  };
}

// ---- the scenes ----

/** Learn 2: without a wire back the output is at the top or at the foot. The slider says how many mV + is above −. */
function alone(names) {
  const own = new Levels(names, { lens: { from: 996, to: 1004, step: 1, unit: "V" } });
  return {
    node: own.node,
    update(_, { diff }, passed) {
      const up = diff > 0;
      own.out = follow(own.out, up ? USB : 0, passed * 9);
      const near = Math.abs(own.out - (up ? USB : 0)) < 0.05;
      own.show({ plus: 1 + diff / 1000, minus: 1, out: near ? (up ? USB : 0) : own.out, verdict: up ? "plus" : "minus" });
    },
  };
}

const HOLDS = 0.75; // s that a push lasts, so that one can read what is wrong
/** Learn 3: the output is joined to −. It climbs until both are equal, and comes back whenever something pushes it away. */
function joined(names) {
  const own = new Levels(names, { kind: "follower" });
  const GOAL = 1;
  let [pushed, held, seen] = [null, 0, 0];
  const PUSHES = [[1.8, 1.9], [4.2, 0.3]]; // when, and to how many V
  return {
    node: own.node, long: 5.6,
    open: () => Object.assign(own, { out: 0 }),
    update(time, { picked, told, kicks, kick }, passed) {
      if (!told) {
        const at = { 0: USB, 1: 0 }[picked];
        const waits = at === undefined ? 2.4 + 0.25 * Math.sin(time * 1.5) : at;
        own.out = 0;
        own.show({ plus: GOAL, minus: waits, out: waits, unknown: at === undefined, verdict: at === undefined ? null : at ? "down" : "up", says: at === undefined ? "? V" : `${at} V?` });
        return;
      }
      if (time < 0.1 && !kicks) [own.out, pushed] = [0, null];
      const due = kicks ? null : PUSHES.find(([when]) => time >= when && time - passed < when);
      if (kicks !== seen) [seen, pushed, held] = [kicks, kick, HOLDS];
      else if (due) [pushed, held] = [due[1], HOLDS];
      if (pushed !== null && held > 0) {
        own.out = follow(own.out, pushed, passed * 14);
        held -= passed;
      } else own.work(GOAL, 1, passed);
      const off = own.out - GOAL;
      const rests = Math.abs(off) < 0.012;
      own.show({ plus: GOAL, minus: rests ? GOAL : own.out, out: rests ? GOAL : own.out, verdict: rests ? "rest" : off > 0 ? "down" : "up" });
    },
  };
}

/** Learn 5 and 6: only a share of the output goes back, so it has to climb higher. */
function shares(named) {
  return (names) => {
    const own = new Levels(names, { kind: "share", named });
    return {
      node: own.node,
      open: () => Object.assign(own, { out: named ? gain(4, 2) : 0 }), // the second time one need not watch it climb
      update(_, { rf, rg }, passed) {
        const share = rg / (rf + rg);
        own.work(1, share, passed);
        const goal = gain(rf, rg);
        const rests = Math.abs(own.out - goal) < 0.03;
        const out = rests ? goal : own.out;
        own.show({ plus: 1, minus: out * share, out, rf, rg, verdict: rests ? "rest" : out < goal ? "up" : "down" });
      },
    };
  };
}

/** Learn 8 and 9: 40 times 150 mV are asked for, and the rail is in the way. One chip gets nearer to it than another. */
function roof(names) {
  const own = new Levels(names, { kind: "share", supply: BRAIN, lens: { from: 0, to: 200, step: 50 } });
  const asks = text(BOX.x + BOX.wide + 20, 62, "", { class: "verdict", "text-anchor": "start" });
  const [plus, times] = [drive(true).volts, 40];
  return {
    node: [own.node, asks],
    open: () => Object.assign(own, { out: 0 }),
    update(_, { tried, compares, which }, passed) {
      const known = tried || compares;
      const { asked, out } = amplify(plus, times, BRAIN, which);
      if (known) own.out = follow(own.out, out, passed * 5);
      const now = Math.abs(own.out - out) < 0.02 ? out : own.out;
      own.show({ plus, minus: now / times, out: known ? now : 1.6, rf: times - 1, rg: 1, unknown: !known, verdict: null });
      say(asks, names.asks.replace("{v}", volts(asked)));
      if (!known) say(own.words.upper, "");
    },
  };
}

/** Learn 10: the op-amp rests although + and − are a few mV apart, and the program believes it. */
function offset(names) {
  const own = new Levels(names, { lens: { from: -5, to: 25, step: 5, digits: 1 } });
  const facts = table({ x: 330, y: 190, wide: 430, columns: [[0, "start"], [430, "end"]], line: 66, most: 4 });
  return {
    node: [own.zoom.node, facts.node],
    update(_, { off, still }) {
      const plus = still ? 0 : drive(false).volts;
      const minus = Math.max(0, plus + off / 1000);
      own.zoom.show(plus, minus);
      facts.show([[names.facts[0], `${milli(plus / SHUNT)} mA`], [names.facts[1], `${milli(minus, 1)} mV`], [names.facts[2], `${show(minus * 16, 3)} V`], [names.facts[3], `${milli(amps(minus * 16))} mA`]], 3);
    },
  };
}

export const LEVELS = { "learn-1": alone, "learn-2": joined, "learn-4": shares(false), "learn-5": shares(true), "learn-7": roof, "learn-8": roof, "learn-9": offset };
