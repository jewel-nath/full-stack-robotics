// Voltage as a height: a battery on the left, a brain on the right, and between them what takes the volts that are too much. A resistor takes them, a MOSFET that turns
// itself, or a regulator as a closed box. White beads are the current, and the colour of a wire is its voltage.

import { Flow, follow, pace, put, say, svg, text, tint } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { tower } from "../drawing/ladder.js";
import { mosfet } from "../drawing/mosfet.js";
import { stretched } from "../drawing/stretch.js";
import { ASKED, BATTERY, BIG, BRAIN, BUCK, CELLS, DROPOUT, KIT, WEAK, behind, heat, lifted, needed, regulated, show, taken } from "./regulator.js";

const [TOP, FOOT] = [104, 600]; // y of the full voltage and of 0 V
const [LEFT, X, SIDE, WIDE] = [84, 330, 620, 142]; // x of the battery, of what takes the volts, and of the brain, and how wide that is
const said = (kind = "level-volts", anchor = "middle", x = 0, y = 0, words = "") => text(x, y, words, { class: kind, "text-anchor": anchor });
const wire = () => svg("path", { class: "wire" });
const volts = (value) => `${show(value)} V`;

/** `kind` is what takes the volts: "resistor", "fet" or "box", and `full` the volts that reach up to the top. */
export class Heights {
  constructor(names, { full = BATTERY, kind = "box", bears = null } = {}) {
    Object.assign(this, { full, kind, bears, flow: new Flow(), steam: waves({ count: 5, gap: 26 }) });
    this.battery = tower({ x: LEFT, foot: FOOT, volt: (FOOT - TOP) / full, full });
    this.wires = { high: wire(), low: wire(), zero: wire() };
    this.part = { resistor: () => stretched(1), fet: () => mosfet(), box: () => ({ node: svg("rect", { class: "amp-box", rx: 12 }) }) }[kind]();
    this.words = { battery: said("level-volts", "start"), out: said("big-volts", "end"), takes: said("level-volts", "start"), more: said("plain-word", "start"), amps: said("level-volts", "middle"), name: said("amp-name") };
    this.brain = svg("rect", { class: "chip-body", x: SIDE, y: TOP - 30, width: WIDE, height: FOOT - TOP + 60, rx: 14 });
    const limit = bears === null ? [] : [svg("path", { class: "bears-line", d: `M${SIDE + 6} ${this.y(bears)}H${SIDE + WIDE - 6}` }), said("amp-name", "middle", SIDE + WIDE / 2, this.y(bears) - 14, names.bears)];
    this.holder = svg("g", {}, this.part.node);
    const closed = kind === "box"; // the beads go under it, and through the others
    this.node = svg("g", { class: "heights" }, Object.values(this.wires), this.battery.node, closed ? [] : this.holder, this.flow.node, closed ? this.holder : [], this.brain, limit, said("amp-name", "middle", SIDE + WIDE / 2, FOOT - 8, names.brain), this.steam.node, Object.values(this.words));
  }

  y = (value) => FOOT - (value / this.full) * (FOOT - TOP);

  /** `now` is { from, out, amps, takes, more, name, hot, unknown, below }: V of the battery and of the brain, A, what stands beside the part, how many waves rise from it, and the words over the lowest wire. */
  show({ from, out, amps, takes = "", more = "", name = "", hot = 0, unknown = false, below = `${show(amps)} A` }, passed) {
    const { wires, words, part, holder, kind, flow, steam, full } = this;
    const [high, low] = [this.y(from), this.y(out)];
    const middle = (high + low) / 2;
    const set = (one, d, part) => {
      one.setAttribute("d", d);
      one.style.stroke = part === null ? "var(--loose)" : tint(part);
    };
    this.battery.show(from);
    const tall = low - high;
    const half = kind === "fet" ? 90 * Math.min(1.25, tall / 200) : 0;
    set(wires.high, `M${LEFT} ${high}H${X}V${kind === "fet" ? middle - half : high + 6}`, from / full);
    set(wires.low, `M${X} ${kind === "fet" ? middle + half : low - 6}V${low}H${SIDE}`, unknown ? null : out / full);
    set(wires.zero, `M${LEFT} ${FOOT}V${FOOT + 26}H${SIDE + WIDE / 2}V${FOOT + 20}`, 0);
    if (kind === "resistor") {
      part.lay([X, high], [X, low], 700);
      part.shade(from / full, out / full);
    } else if (kind === "fet") holder.setAttribute("transform", `translate(${X} ${middle}) scale(${(-half / 90).toFixed(3)} ${(half / 90).toFixed(3)})`); // turned over, so that its gate looks to the op-amp
    else for (const [key, value] of Object.entries({ x: X - 74, y: high + 14, width: 148, height: Math.max(20, tall - 28) })) part.node.setAttribute(key, value);
    put(words.name, X, middle + 9, name);
    put(words.battery, LEFT + 46, high - 22, volts(from), "start");
    put(words.out, kind === "fet" ? AMP.x + 56 : SIDE - 20, low - 20, unknown ? "? V" : `${show(out, kind === "fet" ? 1 : 2)} V`, "end"); // left of the wire that feels it
    const [aside, up] = [X + (kind === "box" ? 92 : 62), kind === "resistor" ? Math.min(middle, low - 52) : middle];
    put(words.takes, aside, up + (more ? -6 : 9), takes, "start");
    put(words.more, aside, up + 30, more, "start");
    put(words.amps, (LEFT + SIDE) / 2, FOOT - 6, below);
    this.brain.classList.toggle("too-much", !unknown && this.bears !== null && out > this.bears);
    steam.node.setAttribute("transform", `translate(${X - (kind === "box" ? 0 : 84)} ${high - (kind === "box" ? 12 : -tall / 2 - 20)})`);
    steam.move(hot, passed);
    flow.along(`M${LEFT} ${FOOT}V${high.toFixed(0)}H${X}V${low.toFixed(0)}H${SIDE + WIDE / 2}V${FOOT + 26}H${LEFT}V${FOOT}`);
    flow.move(unknown ? 0 : pace(amps) * passed);
  }
}

/** Learn 1: 7 Ω are right while the brain works. When it sleeps they take too little. */
function resistor(names) {
  const own = new Heights(names, { kind: "resistor", bears: BRAIN.bears });
  let amps = BRAIN.works;
  return {
    node: own.node,
    open: () => (amps = BRAIN.works),
    update(_, { mode, tried }, passed) {
      const goal = mode === "sleeps" && tried ? BRAIN.sleeps : BRAIN.works;
      amps = Math.abs(amps - goal) < 0.004 ? goal : follow(amps, goal, passed * 3);
      own.show({ from: BATTERY, out: behind(amps), amps, takes: volts(amps * needed(BRAIN.works)), more: `${needed(BRAIN.works)} Ω` }, passed);
    },
  };
}

const LOOP = { holds: 0.12, now: 0.7, soon: 0.8 }; // how the regulator in the picture follows, so slowly that one sees it. A real one takes some µs
const [AMP, REFERENCE] = [{ x: 500, y: 250 }, 158]; // the middle of the op-amp, and y of the 5 V that it compares with

/** Learn 2: an op-amp compares the output with 5 V and turns the MOSFET until both are equal. */
function itself(names) {
  const own = new Heights(names, { kind: "fet", bears: BRAIN.bears });
  const sign = svg("g", { class: "op-amp-sign" }, svg("path", { class: "amp-sign", d: `M${AMP.x + 44} ${AMP.y - 54}V${AMP.y + 54}L${AMP.x - 50} ${AMP.y}Z` }), said("amp-letter", "middle", AMP.x + 26, AMP.y - 17, "+"), said("amp-letter", "middle", AMP.x + 26, AMP.y + 39, "−"));
  const [gate, looks, keeps] = [wire(), wire(), wire()];
  const plate = svg("g", {}, svg("rect", { class: "keeps-plate", x: AMP.x - 74, y: REFERENCE - 60, width: 178, height: 44, rx: 9 }), said("plain-word", "middle", AMP.x + 15, REFERENCE - 29, names.keeps));
  const verdict = said("verdict", "middle", 350, 58);
  let [out, turned, before] = [BRAIN.volts, 0, null];
  return {
    node: [gate, looks, keeps, own.node, sign, plate, verdict],
    open: () => ([out, turned, before] = [BRAIN.volts, 0, null]),
    update(_, { load }, passed) {
      if (before === null) [before, turned] = [load, load];
      for (let left = Math.min(passed, 0.1); left > 0; left -= 0.005) {
        const off = BRAIN.volts - out;
        turned += LOOP.soon * off * 0.005;
        out += ((turned + LOOP.now * off - load) / LOOP.holds) * 0.005;
      }
      const off = out - BRAIN.volts;
      const rests = Math.abs(off) < 0.02;
      const amps = load;
      const middle = own.y((BATTERY + out) / 2);
      own.show({ from: BATTERY, out: rests ? BRAIN.volts : out, amps, takes: "" }, passed);
      put(own.words.takes, X - 128, middle - 4, `${show(BATTERY - (rests ? BRAIN.volts : out), 1)} V`, "end");
      put(own.words.more, X - 128, middle + 32, `${show(needed(amps), 1)} Ω`, "end");
      own.part.show({ drain: 1, source: out / BATTERY, gate: (out + 2 + turned) / BATTERY, open: 0.1 + 0.75 * Math.max(0, turned) }, passed);
      gate.setAttribute("d", `M${AMP.x - 50} ${AMP.y}H${X + 118}V${middle}H${X + 100}`);
      gate.style.stroke = tint((out + 2 + turned) / BATTERY);
      looks.setAttribute("d", `M${AMP.x + 44} ${AMP.y + 28}H${AMP.x + 74}V${own.y(out)}`);
      looks.style.stroke = tint(out / BATTERY);
      keeps.setAttribute("d", `M${AMP.x + 44} ${AMP.y - 28}H${AMP.x + 74}V${REFERENCE - 20}`);
      keeps.style.stroke = tint(BRAIN.volts / BATTERY);
      say(verdict, rests ? names.rests : off < 0 ? names.opens : names.closes);
    },
  };
}

const [SIXTH, COLUMN, LEVEL] = [(FOOT - TOP) / CELLS, 520, 640]; // units for a volt of four cells, x of the two resistors, and where their words begin

/** Build 4: the first resistor always has 1.25 V. The second stands below it and lifts it, the more ohms the higher. */
function stacked(names) {
  const y = (volts) => FOOT - volts * SIXTH;
  const battery = tower({ x: LEFT, foot: FOOT, volt: SIXTH, full: CELLS });
  const [high, low, zero, first, lift] = [wire(), wire(), wire(), stretched(0.8), stretched(0.8)];
  const chip = svg("rect", { class: "amp-box", x: X - 66, width: 132, rx: 12 });
  const [flow, adj] = [new Flow(), svg("circle", { class: "contact", cx: COLUMN, r: 10 })];
  const words = { chip: said("amp-name"), out: said("big-volts"), adj: said("level-volts"), first: said("level-volts"), lift: said("level-volts") };
  for (const [one, d, part] of [[high, `M${LEFT} ${TOP}H${X}V${TOP + 20}`, 1], [zero, `M${LEFT} ${FOOT}V${FOOT + 20}H${COLUMN}V${FOOT}`, 0]]) {
    one.setAttribute("d", d);
    one.style.stroke = tint(part);
  }
  battery.show(CELLS);
  let now = KIT.ohms;
  return {
    node: [high, low, zero, battery.node, first.node, lift.node, flow.node, chip, adj, Object.values(words)],
    update(_, { second }, passed) {
      now = Math.abs(now - second) < 1 ? second : follow(now, second, passed * 6);
      const middle = lifted(now);
      const out = middle + KIT.hold;
      const [top, joint] = [y(out), y(middle)];
      low.setAttribute("d", `M${X} ${top - 10}V${top}H${COLUMN}`);
      low.style.stroke = tint(out / CELLS);
      chip.setAttribute("y", TOP + 14);
      chip.setAttribute("height", top - TOP - 28);
      first.lay([COLUMN, top], [COLUMN, joint], KIT.ohms);
      first.shade(out / CELLS, middle / CELLS);
      lift.node.style.display = now > 20 ? "" : "none";
      lift.lay([COLUMN, joint], [COLUMN, FOOT], now);
      lift.shade(middle / CELLS, 0);
      adj.setAttribute("cy", joint);
      put(words.chip, X, (TOP + top) / 2 + 9, "LM317");
      put(words.out, LEVEL - 60, top - 14, `OUT ${show(out)} V`, "start");
      put(words.adj, COLUMN - 50, Math.min(joint + 10, FOOT - 6), `ADJ ${show(middle)} V`, "end");
      put(words.first, LEVEL - 60, (top + joint) / 2 + 10, `${KIT.ohms} Ω: ${show(KIT.hold)} V`, "start");
      put(words.lift, LEVEL - 60, (joint + FOOT) / 2 + 10, now > 100 ? `${show(now, 0)} Ω: ${show(middle)} V` : "", "start");
      flow.along(`M${LEFT} ${FOOT}V${TOP}H${X}V${top.toFixed(0)}H${COLUMN}V${FOOT + 20}H${LEFT}V${FOOT}`);
      flow.move(pace(0.05) * passed); // the same few mA whatever the second one is
    },
  };
}

/** Practice 1: a closed regulator, whose heat is asked for. */
function asked(names) {
  const own = new Heights(names, {});
  return {
    node: own.node,
    update(_, { told }, passed) {
      own.show({ from: ASKED.from, out: ASKED.to, amps: ASKED.amps, name: "LDO", takes: told ? `${show(heat(ASKED.from, ASKED.to, ASKED.amps))} W` : "? W", hot: 2 }, passed);
    },
  };
}

/** Practice 3: the battery has 4 V, and the regulator keeps 1.1 V of them. */
function weak(names) {
  const own = new Heights(names, { full: 6 });
  return {
    node: own.node,
    update(_, { told }, passed) {
      own.show({ from: WEAK.from, out: told ? regulated(WEAK.from, DROPOUT.ams1117) : 2.6, amps: BRAIN.sleeps, name: "AMS1117", takes: told ? volts(DROPOUT.ams1117) : "", unknown: !told }, passed);
    },
  };
}

/** Practice 4: 24 V come in, and a computer wants 5 V and 2 A. Each answer shows what it would do. */
function big(names) {
  const own = new Heights(names, { full: BIG.from });
  const [burns, buck] = [heat(BIG.from, BIG.to, BIG.amps), taken(BIG.from, BUCK, BIG.to, BIG.amps)];
  const lost = [burns, burns, BIG.from * buck - BIG.to * BIG.amps, burns];
  return {
    node: own.node,
    update(_, { picked }, passed) {
      own.show({ from: BIG.from, out: BIG.to, amps: BIG.amps, name: picked === null ? "?" : names.kinds[picked], takes: picked === null ? "" : `${show(lost[picked], 1)} W`, hot: picked === null ? 0 : picked === 2 ? 1 : 5, below: picked === null ? "" : names.gives.replace("{a}", show(picked === 2 ? buck : BIG.amps)) }, passed);
    },
  };
}

export const HEIGHTS = { "learn-0": resistor, "learn-1": itself, "build-3": stacked, "practice-0": asked, "practice-2": weak, "practice-3": big };
