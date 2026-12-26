// The large meter, and beside it the one thing that it looks at: a battery, a resistor, a wire, two old and new cells. In Learn one sees what each step
// does and what the numbers round the dial mean, in Practice one sets the meter, and in Build it follows what is ticked off.

import { say, svg, text } from "../drawing/draw.js";
import { ladder } from "../drawing/ladder.js";
import { beep, fuse, multimeter } from "../drawing/multimeter.js";
import { table } from "../drawing/notes.js";
import { place, resistor } from "../drawing/parts.js";
import { BATTERY, digits, nearest } from "./circuit.js";
import { Hands } from "./hands.js";

export const SCENES = { // the face of the meter, whether it can be worked, what lies beside it, and how the meter stands at first
  "learn-1": { face: "letters", works: true, begin: { dial: "V", hole: "VΩmA" } },
  "learn-8": { face: "ranges", begin: { thing: "battery", ohms: 1000, dial: "V", range: 20, hole: "VΩmA", hold: "ends" } },
  "learn-9": { face: "shop", steps: true, begin: { dial: "V", range: 20, hole: "VΩmA", hold: "low" } },
  "practice-1": { face: "letters", works: true, steps: true, begin: { dial: "OFF", hole: "VΩmA", hold: "low" } },
  "build-0": { kit: true },
  "build-1": { face: "shop", begin: { dial: "OFF", hole: null } },
  "build-2": { face: "shop", begin: { thing: "cells", dial: "OFF", hole: "VΩmA", hold: "beside" } },
  "build-3": { face: "shop", begin: { thing: "resistor", ohms: 470, dial: "OFF", hole: "VΩmA", hold: "beside", unknown: true } },
  "build-4": { face: "letters", cheat: true, begin: { dial: "10A", hole: "10A", hold: "away" } },
};

/** What each line of a list changes, and where in the picture it is done. */
const DOES = {
  "build-1": [
    [{ hole: "VΩmA" }, "hole COM", "hole VΩmA"], [{ dial: "beep" }, "mark beep"], [{ hold: "together", thing: "wire" }, "tip"],
    [{ hold: "wire" }, "wire 1", "wire 2"], [{ dial: "Ω", range: 200, hold: "together", thing: null }, "mark Ω 200"],
  ],
  "build-2": [[{}, "hole VΩmA"], [{ dial: "V", range: 20 }, "mark V 20"], [{ hold: "new" }, "new +", "new −"]],
  "build-3": [[{}, "hole VΩmA"], [{ dial: "Ω", range: 200000 }, "mark Ω 200000"], [{ hold: "ends" }, "end 1", "end 2"], [{ walks: true }, "knob"]],
  "build-4": [[{ hole: "VΩmA" }, "hole VΩmA"], [{ dial: "OFF" }, "mark OFF"]],
};
const WALK = [[200000, 1], [20000, 1], [2000, 1], [200, 1.4], [2000, Infinity]]; // down through the ranges until it does not fit, and one back: Ω and s

const LARGE = [50, 34, 1.8]; // where the meter stands, and how large
const SMALL = [104, 340, 0.98]; // under the table
const POLES = [640, 200, 560]; // x of what is measured, and y of its two ends
const CELLS = { new: 540, old: 724 }; // x
const [CELL_TOP, CELL_FOOT] = [250, 500];
const HOLDS = { // where the red probe is, and the black one: the tip, and how far it leans
  free: [[566, 330, 0], [676, 330, 0]],
  low: [[566, 470, 0], [676, 470, 0]],
  beside: [[466, 552, 0], [504, 566, 0]],
  away: [[560, 470, 90], [600, 560, 90]],
  ends: [[624, 206, 90], [622, 564, 90]],
  together: [[618, 292, 42], [618, 292, -42]],
  wire: [[508, 316, 0], [728, 316, 0]],
  new: [[540, 236, 180], [526, 510, 60]], // from above, so that its lead passes neither the dial nor, in the next line, the new cell
  old: [[712, 240, 130], [708, 506, 90]],
};
const LOOSE = { red: [452, 676], black: [492, 690] }; // where the leads end before they are plugged in

export class Close {
  state = {};
  lit = []; // names of places that shine
  rows = null; // of the three steps
  ticked = 0;
  clock = 0; // s since the walk through the ranges began

  constructor(words, { turn, plug }) {
    Object.assign(this, { words, turn, plug });
    this.home = svg("g", {});
    this.things = {
      battery: svg("g", {}, svg("rect", { class: "steel", x: POLES[0] - 20, y: POLES[2] - 4, width: 40, height: 10, rx: 3 }), ladder({ x: POLES[0], foot: POLES[2] - 2, step: 90, count: 4 }).node),
      resistor: svg("g", {}, (this.bare = svg("g", {})), svg("g", { class: "sleeve" }, svg("rect", { x: POLES[0] - 48, y: 286, width: 96, height: 188, rx: 12 }), text(POLES[0], 400, "?"))), // a sleeve hides the rings of the one that nobody has measured
      wire: svg("g", { class: "test-wire" }, svg("path", { class: "pin", d: "M508 282V318M728 282V318" }), svg("path", { d: "M508 284C500 90 736 90 728 284" })),
      cells: svg("g", {}, Object.entries(CELLS).map(([name, x]) => [svg("rect", { class: "steel", x: x - 16, y: CELL_FOOT - 2, width: 32, height: 10, rx: 3 }), ladder({ x, foot: CELL_FOOT, step: CELL_FOOT - CELL_TOP, count: 1 }).node, text(x, 566, words[name === "new" ? "fresh" : "old"])])),
    };
    this.label = [text(664, 648, "", { class: "ohms" }), text(664, 612, "", { class: "should" })];
    this.table = table({ x: 452, y: 60, wide: 322, columns: [[0, "start"], [322, "end"]], line: 62, most: 3 });
    this.cheat = table({ x: 40, y: 0, wide: 720, columns: [[0, "start"], [252, "start"], [390, "start"], [720, "end"]], line: 52, most: 5, head: words.cheat.head });
    this.cheat.show(words.cheat.rows);
    this.rings = Array.from({ length: 3 }, () => svg("circle", { class: "next-spot" }));
    this.waves = svg("g", { class: "sound" }, [0, 1, 2].map((n) => svg("path", { d: `M${424 + n * 18} ${68 - n * 11}a${42 + n * 15} ${42 + n * 15} 0 0 1 0 ${54 + n * 22}` })));
    this.hands = new Hands({ size: 0.95, hole: (colour) => this.hole(colour), route: (from, tail, lean) => this.route(from, tail, lean) });
    this.kit = kit(words.kit);
    this.node = svg("svg", { class: "circuit close-up", viewBox: "0 0 800 700", role: "group" },
      svg("g", { class: "with-cheat" }, this.cheat.node), svg("g", { class: "with-steps" }, this.table.node), svg("g", { class: "with-meter" }, this.home, this.waves), this.label,
      Object.entries(this.things).map(([name, one]) => (one.classList.add("one-thing", `a-${name}`), one)), svg("g", { class: "with-meter" }, this.hands.node), this.rings, this.kit);
  }

  open(key) {
    this.key = key;
    this.scene = SCENES[key];
    Object.assign(this, { state: { hold: "free", thing: null, ...this.scene.begin }, lit: [], rows: null, ticked: 0, clock: 0 });
    for (const name of ["kit", "steps", "cheat"]) this.node.classList.toggle(`has-${name}`, Boolean(this.scene[name]));
    if (this.scene.kit) return;
    this.look(this.scene.face);
    this.aim(true);
  }

  /** Lays another meter there. */
  look(face) {
    const { works } = this.scene;
    this.meter = multimeter({ face, large: !this.scene.cheat, turn: works ? this.turn : null, plug: works ? this.plug : null });
    const [x, y, size] = (this.at = this.scene.cheat ? SMALL : LARGE);
    this.home.replaceChildren(svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, this.meter.node));
  }

  set(change) {
    Object.assign(this.state, change);
    this.aim();
  }

  aim(atOnce = false) {
    const [red, black] = HOLDS[this.state.hold];
    this.hands.aim("red", red, atOnce);
    this.hands.aim("black", black, atOnce);
  }

  /** What is ticked off is done in the picture too. */
  follow(ticks) {
    const lines = DOES[this.key];
    if (!lines || ticks.size === this.ticked) return;
    this.ticked = ticks.size;
    this.clock = 0;
    this.state = { hold: "free", thing: null, ...this.scene.begin };
    lines.forEach(([change], n) => ticks.has(n) && Object.assign(this.state, change));
    this.aim();
  }

  // ---- where things are ----

  on([x, y]) {
    const [left, top, size] = this.at;
    return [left + x * size, top + y * size];
  }

  hole(colour) {
    const { hole } = this.state;
    if (!hole) return LOOSE[colour];
    return this.on(this.meter.holes[colour === "black" ? "COM" : hole]);
  }

  spot(name) {
    const [kind, ...rest] = name.split(" ");
    const which = rest.join(" ");
    if (kind === "hole") return [...this.on(this.meter.holes[which]), 21 * this.at[2]];
    if (kind === "mark") return [...this.on(this.meter.marks[which]), this.meter.marks[which][2] * this.at[2]];
    if (kind === "dial" || kind === "knob") return [...this.on(this.meter.middle), kind === "dial" ? 172 : 84];
    const [red, black] = HOLDS[{ tip: "together", wire: "wire", new: "new", end: "ends", red: this.state.hold, black: this.state.hold }[kind]];
    return [...((which === "2" || which === "−" || kind === "black" ? black : red).slice(0, 2)), 26];
  }

  /** A lead leaves the meter downwards, below its holes, and goes round its right side to whatever is held up there. It reaches a pen from behind. */
  route([fromX, fromY], [x, y], lean) {
    const behind = (far) => [x - far * Math.sin((lean * Math.PI) / 180), Math.min(740, y + far * Math.cos((lean * Math.PI) / 180))];
    if (this.scene.cheat) return [[fromX + 20, fromY + 52, 326, fromY + 40, 326, fromY - 24], [326, y + 40, x - 90, y, x, y]];
    if (lean < 90) return [[fromX + 20, Math.min(740, fromY + 100), ...behind(150), x, y]];
    if (y > 420) return [[fromX + 30, fromY + 124, x - 130, y + (x < 560 ? 60 : 0), x, y]];
    return [[fromX + 20, fromY + 96, 440, fromY + 70, 440, fromY - 60], [440, y + (lean > 90 ? 40 : 130), ...behind(lean > 90 ? 120 : 90), x, y]];
  }

  // ---- every moment ----

  /** What the large meter shows of the one thing between its probes. */
  get reading() {
    const { dial, range, hole, hold, thing } = this.state;
    const blank = { text: "", over: false, beeps: false, lost: false };
    const joined = hold === "together" || hold === "wire";
    const there = this.arrived && hole !== "10A" && hole !== null;
    if (dial === "OFF") return blank;
    if (dial === "beep" || (dial === "Ω" && !range)) return there && joined ? { ...blank, text: "000", beeps: dial === "beep" } : { ...blank, over: true, text: "1" };
    if (dial === "Ω") {
      const ohms = there && joined ? 0.3 : there && hold === "ends" && thing === "resistor" ? this.state.ohms : Infinity;
      return ohms === Infinity ? { ...blank, over: true, text: "1" } : { ...blank, ...digits(ohms, this.range) };
    }
    const volts = !there ? 0 : hold === "ends" && thing === "battery" ? BATTERY : hold === "new" ? 1.58 : hold === "old" ? this.state.old : 0;
    return { ...blank, ...digits(dial === "V" ? volts : 0, range ?? { V: 20, mA: 200, "10A": 20 }[dial]) };
  }

  /** Where the dial stands now: after the last tick of "compare a resistor" it goes down through the ranges. */
  get range() {
    if (!this.state.walks) return this.state.range;
    let left = this.clock;
    return WALK.find(([, seconds]) => (left -= seconds) < 0)[0];
  }

  update(seconds, ticks) {
    if (this.scene.kit) return;
    this.follow(ticks);
    this.clock += seconds;
    this.arrived = this.hands.update(seconds);
    const { reading, state, scene } = this;
    this.meter.show({ dial: state.dial, range: this.range, hole: state.hole, reading });
    if (reading.beeps && !this.beeping) beep();
    this.beeping = reading.beeps;
    this.node.classList.toggle("beeping", reading.beeps);
    for (const [name, one] of Object.entries(this.things)) one.classList.toggle("shown-thing", name === state.thing);
    this.node.classList.toggle("unknown", Boolean(state.unknown));
    this.node.classList.toggle("wants-button", this.lit.includes("button"));
    if (state.thing === "resistor") this.draw(nearest(state.ohms));
    say(this.label[0], state.known ? `${nearest(state.ohms)} Ω` : "");
    say(this.label[1], state.known ? this.words.should : "");
    if (scene.steps && this.rows) this.table.show(this.rows);
    const lines = DOES[this.key];
    const next = lines?.findIndex((_, n) => !ticks.has(n));
    const spots = lines ? (lines[next]?.slice(1) ?? []) : this.lit.filter((one) => one !== "button");
    this.rings.forEach((ring, n) => {
      ring.classList.toggle("away", !spots[n]);
      if (spots[n]) this.spot(spots[n]).forEach((one, axis) => ring.setAttribute(["cx", "cy", "r"][axis], one));
    });
  }

  /** The resistor with the rings of so many ohms. */
  draw(ohms) {
    if (this.drawn === ohms) return;
    this.drawn = ohms;
    this.bare.replaceChildren(place(resistor(ohms, 214, 74).node, POLES[0], POLES[1], 90));
  }
}

/** The meter from behind with its lid off, and what else one needs. */
function kit(words) {
  const cell = (x) => ladder({ x, foot: 230, step: 144, count: 1 }).node;
  const name = (x, y, [what, why]) => [text(x, y, what, { class: "thing-name" }), text(x, y + 32, why, { class: "thing-use" })];
  return svg("g", { class: "with-kit" },
    svg("rect", { class: "meter-body", x: 44, y: 56, width: 320, height: 560, rx: 36 }), svg("rect", { class: "behind", x: 64, y: 76, width: 280, height: 520, rx: 20 }),
    text(204, 38, words.back, { class: "thing-name" }),
    place(fuse(130, 40), 139, 190), text(204, 150, words.fuse),
    svg("rect", { class: "block-snap", x: 150, y: 296, width: 34, height: 18, rx: 5 }), svg("rect", { class: "block-snap", x: 224, y: 296, width: 34, height: 18, rx: 5 }),
    svg("rect", { class: "block", x: 124, y: 310, width: 160, height: 230, rx: 12 }), text(204, 436, "9 V", { class: "block-volts" }),
    cell(470), cell(552), name(511, 272, words.cells),
    svg("g", { class: "test-wire" }, svg("path", { class: "pin", d: "M664 206V236M756 206V236" }), svg("path", { d: "M664 208C656 60 764 60 756 208" })), name(708, 272, words.wire),
    place(resistor(1000, 150, 46).node, 490, 440), name(611, 512, words.resistor));
}
