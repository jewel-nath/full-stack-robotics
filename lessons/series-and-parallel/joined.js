// The main picture: the battery as a ladder, and resistors that stand on it one after the other or side by side.
// Height is voltage, so each of them is as tall as the volts that fall in it: in series all together are as tall as the battery, in parallel each one is.
// What a screen shows of all this stands in SCENES.

import { follow, put, say, svg, text, tint } from "../drawing/draw.js";
import { Fork } from "../drawing/fork.js";
import { ladder } from "../drawing/ladder.js";
import { stretched } from "../drawing/stretch.js";
import { BEADS, CELL, CELLS, FULL, parallel, series, shares, sum } from "./circuit.js";

export const SCENES = {
  "learn-1": { joined: "series", rings: "three" },
  "learn-2": { joined: "series", spans: true, levels: true },
  "learn-3": { joined: "series", spans: true, rings: "one" },
  "learn-4": { joined: "parallel", rings: "each" },
  "learn-5": { joined: "parallel", spans: true, levels: true, rings: "each" },
  "learn-6": { joined: "parallel", rings: "all" },
  "learn-7": { joined: "parallel", rings: "all" },
  "practice-1": { joined: "series", all: true }, // three of them, and how much they are together is asked
};

const [LEFT, TOP, BOTTOM, FOOT, STEP] = [132, 62, 648, 604, 122]; // the loop and the battery, as in the first lesson
const height = (volts) => FOOT - (volts * STEP) / CELL;
const STANDS = { 1: [502], 2: [392, 612], 3: [316, 462, 608] }; // x of the resistors, for one, two and three
const AWAY = 78; // how far one that was taken out lies to the side
const HALF = 42; // of a body
const GATE = 250; // x of the ring on the battery's wire
const WHOLE = [690, 250]; // where it stands how much all are together

export class Joined {
  now = null; // what is drawn, on its way to what holds

  constructor(state) {
    this.state = state;
    this.battery = ladder({ x: LEFT, foot: FOOT, step: STEP, count: CELLS, each: CELL });
    this.battery.show(CELLS, true);
    this.levels = svg("path", { class: "plumb" });
    this.wires = Object.fromEntries(["high", "over", "low", "under"].map((name) => [name, svg("path", { class: "wire" })])); // from the battery and back to it, and what joins the second one in parallel
    this.steps = [0, 1].map(() => svg("path", { class: "wire" })); // from one to the next in series
    this.all = [0, 1, 2].map(() => ({ ...upright() }));
    this.whole = text(0, 0, "", { class: "span-words" });
    this.flow = new Fork();
    this.rings = [0, 1, 2].map(() => ring());
    this.node = svg("svg", { class: "joined", viewBox: "0 0 800 700", role: "group" }, this.levels, Object.values(this.wires), this.steps, this.all.map((one) => one.node), this.battery.node, this.whole, this.flow.node, this.rings.map((one) => one.node));
  }

  open(key) {
    this.scene = SCENES[key];
    this.now = null;
  }

  /** The resistors that are there: those of the lesson, or one that does the same. */
  get ohms() {
    const { ohms, swapped } = this.state;
    if (!swapped) return ohms;
    return [(this.scene.joined === "series" ? series : parallel)(FULL, ohms).ohms];
  }

  /** What flows, and between which heights each resistor stands. */
  get goal() {
    const { ohms, scene } = this;
    const out = this.state.out ? 1 : null; // it is always the second one that is taken out
    if (scene.joined === "series" || ohms.length === 1) {
      const { amps, volts } = series(FULL, ohms);
      const ends = volts.map((_, n) => FULL - sum(volts.slice(0, n)));
      return { stands: volts.map((one, n) => [ends[n], ends[n] - one]), uses: volts, amps: out === null ? amps : 0, side: 0, parts: [Number(out === null)] };
    }
    const { each } = parallel(FULL, ohms);
    const own = each.map((one, n) => (n === out ? 0 : one));
    return { stands: ohms.map(() => [FULL, 0]), uses: ohms.map(() => FULL), amps: sum(own), own, side: 1, parts: out === null ? shares(ohms) : [1, 0] };
  }

  update(seconds) {
    const { goal, ohms, scene, state } = this;
    const places = STANDS[ohms.length];
    if (this.now?.stands.length !== places.length) this.now = { stands: goal.stands.map((one) => [...one]), off: ohms.map((_, n) => Number(state.out && n === 1)) };
    const { now } = this;
    const quick = seconds * 7;
    goal.stands.forEach((ends, n) => ends.forEach((volts, end) => (now.stands[n][end] = follow(now.stands[n][end], volts, quick))));
    now.off = now.off.map((one, n) => follow(one, state.out && n === 1 ? 1 : 0, quick));

    const row = !goal.side;
    const spots = places.map((x, n) => now.stands[n].map((volts) => [x, height(volts)])); // where each begins and ends
    this.lay(row, places, spots);
    this.levels.setAttribute("d", scene.levels ? [FULL, ...(row ? now.stands.slice(1).map(([high]) => high) : []), 0].map((volts) => `M${LEFT + 36} ${height(volts)}H${places.at(-1) + 74}`).join("") : "");
    const inner = this.all.map((one, n) => {
      one.node.classList.toggle("away", n >= places.length);
      if (n >= places.length) return [];
      const [from, to] = spots[n];
      const loose = Boolean(state.out && n === 1);
      const still = row && state.out; // nothing flows, so nothing falls: the first one is as high as the battery at both ends
      const corners = one.part.lay(from, to, ohms[n]);
      one.part.shade(...(loose ? [] : (still ? [FULL, FULL] : now.stands[n]).map((volts) => volts / FULL)));
      one.part.node.setAttribute("transform", `translate(${now.off[n] * AWAY} 0)`);
      put(one.ohms, places[n] + now.off[n] * AWAY, (n && row ? from[1] : TOP) - 22, `${Math.round(ohms[n])} Ω`);
      one.span.show(scene.spans && !state.out ? [places[n] - HALF - 20, from[1], to[1]] : null, `${short(goal.uses[n])} V`);
      return corners;
    });
    put(this.whole, ...WHOLE, scene.all ? `= ${state.told ? sum(ohms) : "?"} Ω` : "", "middle");
    this.run(row, places, inner, goal, seconds);
    this.count(row, places, spots, goal);
  }

  /** The wires, each in the colour of its voltage. */
  lay(row, places, spots) {
    const { now, state, wires, steps } = this;
    const cut = row && state.out;
    const set = (wire, d, volts) => {
      wire.setAttribute("d", d);
      wire.style.stroke = tint(volts / FULL);
    };
    const [first, last] = [places[0], places.at(-1)];
    set(wires.high, `M${LEFT} ${height(FULL)}V${TOP}H${first}V${spots[0][0][1]}`, FULL);
    set(wires.over, row ? "" : `M${first} ${TOP}H${last}V${spots.at(-1)[0][1]}`, FULL);
    set(wires.low, `M${row ? last : first} ${(row ? spots.at(-1) : spots[0])[1][1]}V${BOTTOM}H${LEFT}V${FOOT}`, 0);
    set(wires.under, row ? "" : `M${last} ${spots.at(-1)[1][1]}V${BOTTOM}H${first}`, 0);
    steps.forEach((wire, n) => set(wire, row && places[n + 1] ? `M${spots[n][1].join(" ")}H${places[n + 1]}` : "", cut ? FULL : now.stands[n]?.[1] ?? 0));
  }

  run(row, places, inner, { amps, parts }, seconds) {
    const [first, last] = [places[0], places.at(-1)];
    const battery = [[LEFT, BOTTOM], [LEFT, TOP], [first, TOP]];
    const missing = (before) => [before, before + (inner[1]?.length ?? 1) - 1]; // the corners of the second one, which may be taken out
    if (row) this.flow.lay([[last, BOTTOM], ...battery], [[[first, TOP], ...inner.flat(), [last, BOTTOM]]], parts, [missing(1 + inner[0].length)]);
    else this.flow.lay([[first, BOTTOM], ...battery], places.map((x, n) => [[first, TOP], [x, TOP], ...inner[n], [x, BOTTOM], [first, BOTTOM]]), parts, [undefined, missing(2)]);
    this.flow.move(amps * BEADS * seconds);
  }

  /** The rings on the wires, and how much passes there. */
  count(row, places, spots, { amps, own = [] }) {
    const { rings } = this.scene;
    const back = [GATE, BOTTOM, GATE, 600];
    const feet = places.map((x) => [x, 624, x + 28, 633]);
    const middle = row && places.length === 2 ? [(places[0] + places[1]) / 2, spots[1][0][1]] : null;
    const seen = {
      one: [[back, amps]],
      three: [[[GATE, TOP, GATE, 128], amps], [middle && [...middle, middle[0], middle[1] + 60], amps], [back, amps]],
      each: own.map((one, n) => [feet[n], one]),
      all: [[back, amps], ...(row ? [] : own.map((one, n) => [feet[n], one]))],
    }[rings] ?? [];
    this.rings.forEach((one, n) => {
      const [place = null, much = 0] = seen[n] ?? [];
      one.show(place, `${short(much * 1000)} mA`, place && place[0] !== place[2]);
    });
  }
}

const short = (value) => String(Math.round(value * 10) / 10);

/** A resistor with its ohms above it, and how many volts fall in it at its left side. */
function upright() {
  const [part, ohms, own] = [stretched(), text(0, 0, "", { class: "ohms" }), span()];
  return { part, ohms, span: own, node: svg("g", {}, part.node, own.node, ohms) };
}

/** A line from one height to another, and what it amounts to. */
function span() {
  const [line, words] = [svg("path", { class: "span" }), text(0, 0, "", { class: "span-words" })];
  return {
    node: svg("g", {}, line, words),
    show(place, what) {
      line.setAttribute("d", place ? `M${place[0] - 9} ${place[1]}h18M${place[0] - 9} ${place[2]}h18M${place[0]} ${place[1]}V${place[2]}` : "");
      if (place) put(words, place[0] - 14, (place[1] + place[2]) / 2 + 12, what, "end");
      else say(words, "");
    },
  };
}

/** A ring round a wire, and how much passes there: above or below it, or beside it. */
function ring() {
  const [round, words] = [svg("circle", { class: "tag-ring", r: 18 }), text(0, 0, "", { class: "amps" })];
  const node = svg("g", { class: "tag" }, round, words);
  return {
    node,
    show(place, what, beside) {
      node.classList.toggle("away", !place);
      if (!place) return say(words, "");
      round.setAttribute("cx", place[0]);
      round.setAttribute("cy", place[1]);
      return put(words, place[2], place[3], what, beside ? "start" : "middle");
    },
  };
}
