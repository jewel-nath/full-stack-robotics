// Lesson 28 of electronics: which number of a datasheet is a limit, which only a usual value, when it holds, and how to find the one for one's own case.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { TABLE } from "./bench.js";
import { CHOICES, WORST, inside, judgeCurve, judgeLeft, judgeLimit, judgeOwn, lost, show } from "./limits.js";
import { QUESTIONS, SCENES, search } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { headline: "", place: "name", which: "pwp", volts: 11, at: 5, warm: 25, amps: 1, choice: "l298", group: "logic", gap: "silent", asks: "twelve", row: null, picked: undefined, tried: false, told: false };
const each = (what, ...names) => Object.fromEntries(names.map((name) => [name, { [what]: name }]));
const OWN = { oBreaks: "breaks", oWorks: "works", oVolts: "volts", oAllDay: "allDay", oAmps: "amps", oOne: "one", oGives: "gives" };
const CHOOSE = { // what a word sets. Some stand for something else on another screen
  "learn-0": each("headline", "volts", "amps", "loss"), "learn-1": each("place", "name", "bounds", "rows", "curves", "pins"), "learn-2": each("which", "pwp", "pw"),
  "learn-4": { v5: { at: 5 }, v27: { at: 2.7 }, cool: { warm: 25 }, hot: { warm: 85 } }, "learn-7": each("choice", "l298", "pw", "pwp"), "learn-8": each("group", "logic", "sleep", "power", "motors", "caps"), "learn-9": each("gap", "silent", "revision", "errata", "fake"),
  "practice-0": Object.fromEntries(Object.keys(QUESTIONS).map((name) => [name, { asks: name }])), "build-2": each("wants", "breaks", "works", "allDay", "one", "loses"), "build-4": Object.fromEntries(Object.entries(OWN).map(([name, asks7]) => [name, { asks7 }])),
};
const NEAR = { twelve: "vm", six: "in-max", three: "one" }; // rows that nearly answer the question

class Datasheet {
  static SLIDERS = { volts: { unit: "V", from: 0, to: 13, step: 0.1 }, amps: { unit: "A", from: 0.5, to: 2.4, step: 0.1 } };
  now = { ...OPENS, wants: "breaks", asks7: "breaks", limits: {}, own: {}, other: false, ticks: new Set() }; // what was found and written stays while the page is open

  constructor(page) {
    this.page = page;
    const { names, kit, limits, owns } = page.words;
    this.pictures = new Scenes({ names: { ...names, kit, limits, owns } }, this.now, { ...SCENES, "practice-0": search((row) => this.press(row)), ...TABLE });
    this.pictures.node.classList.add("datasheet");
    page.add(this.pictures.node, "scenes");
  }

  open(key) {
    const { page, now, pictures } = this;
    const { picked, text } = page.replies[key] ?? {};
    Object.assign(now, OPENS, { picked, tried: Boolean(text) && picked !== undefined, told: page.solved, ticks: page.ticks });
    pictures.open(key);
    pictures.scene.open?.();
    page.show("scenes");
  }
  move = (seconds) => this.pictures.update(seconds);

  // ---- what the learner does ----

  /** A row of the drawn page was pressed. */
  press(row) {
    this.now.row = row;
    this.page.refresh();
  }
  act(name) {
    Object.assign(this.now, CHOOSE[this.page.key][name], this.page.key === "practice-0" && { row: null });
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    const { page, now } = this;
    Object.assign(now, { picked: n, tried: true, told: n === page.own.right });
    if (page.key !== "build-1") return null;
    now.other = n === 1;
    return { text: page.own.replies[n], right: true }; // both dates are good answers
  }

  check(value) {
    const { page, now } = this;
    const kind = this.judge(page.key, value);
    now.told = kind === "right";
    if (page.key === "build-2" && ["right", "yours"].includes(kind)) now.limits[now.wants] = value;
    if (page.key === "build-4" && kind === "right") now.own[now.asks7] = value;
    return kind;
  }
  judge(key, value) {
    const { now } = this;
    if (key === "practice-1") return judgeLeft(value);
    if (key === "practice-3") return judgeCurve(value);
    return key === "build-2" ? judgeLimit(now.wants, value, now.other) : judgeOwn(now.asks7, value, now.own);
  }

  // ---- what the page asks ----

  /** What is said to the row that was pressed in Practice. */
  state() {
    const { asks, row } = this.now;
    if (!row) return "none";
    return row === QUESTIONS[asks].row ? `${asks}Right` : row === NEAR[asks] ? `${asks}Near` : "other";
  }
  isOn = (name) => Object.entries(CHOOSE[this.page.key][name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now, page } = this;
    const unit = page.key === "build-2" ? page.words.limits[now.wants][1] : page.words.owns[now.asks7][1];
    if (page.key === "learn-4") {
      const { upper, lower, column } = inside(now.at, now.warm);
      return { upper, lower, both: upper + lower, column };
    }
    if (page.key === "learn-6") {
      const known = lost(now.amps);
      const [upper, lower] = known ? [known.upper, known.lower].map((one) => Number(one.toFixed(2))) : [];
      return { amps: show(now.amps, 1), upper: known ? upper.toFixed(2) : "?", lower: known ? lower.toFixed(2) : "?", lost: known ? (upper + lower).toFixed(2) : "?" };
    }
    if (page.key === "learn-7") {
      const { amps, keeps, watts, warms, degrees } = CHOICES[now.choice];
      const old = now.choice === "l298" && lost(amps); // its volts come from the graph, those of the others from their ohms
      const each = amps.toFixed(3);
      const volts = old ? keeps.toFixed(2) : (each * WORST).toFixed(3); // from what is shown, so that the sum can be done again
      return {
        each, keeps: volts, watts: watts.toFixed(2), warms, degrees: degrees.toFixed(0),
        first: old ? `(6 V − ${volts} V) ÷ 4 Ω = ${each} A` : `6 V ÷ (4 + ${WORST}) Ω = ${each} A`,
        second: old ? `${old.upper.toFixed(2)} V + ${old.lower.toFixed(2)} V = ${volts} V` : `${each} A × ${WORST} Ω = ${volts} V`,
      };
    }
    return { volts: show(now.volts, 1), unit };
  }
}

play(Datasheet, WORDS);
