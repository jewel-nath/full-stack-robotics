// Lesson 7 of microcontroller and sensors: how the number of a sensor becomes the truth, with a reference, a zero and a scale, and what that cannot mend.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { BENCH } from "./bench.js";
import { APPLE, BADLY, CELL, EXAMPLE, KITCHEN, POURED, READS, TABLES, judgeAxis, judgeGrams, judgeHeight, judgeNeck, judgeRise, judgeUnknown, judgeZero, larger, says, short, show, through, truly, usual, worst } from "./calibrate.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { times: 1, thing: "weight", ...BADLY, points: "one", way: "back", reading: says(CELL, APPLE), count: 5, turn: 0, does: "load", fault: "test", event: null, tried: false, told: false, picked: null, seen: false, met: false };
const CHOICES = { // what a word sets
  weight: { thing: "weight" }, length: { thing: "length" }, coin: { thing: "coin" }, push: { thing: "push" }, cold: { thing: "cold" }, hot: { thing: "hot" }, one: { points: "one" }, two: { points: "two" }, five: { points: "five" },
  there: { way: "there", reading: says(CELL, APPLE) }, back: { way: "back", reading: says(CELL, APPLE) }, p2: { count: 2 }, p3: { count: 3 }, p5: { count: 5 }, p7: { count: 7 }, load: { does: "load" }, unload: { does: "unload" }, wait: { does: "wait" }, warm: { does: "warm" },
  noise: { fault: "noise" }, screw: { fault: "screw" }, place: { fault: "place" }, jar: { way: "jar" }, chip: { way: "chip" },
};
const EVENTS = ["start", "warm", "hand", "fell", "cell", "year"];
const JUDGES = { "practice-0": judgeGrams, "practice-2": judgeZero, slant: judgeAxis };
const TWO_READINGS = { unknown: judgeUnknown, neck: judgeNeck };

class Calibration {
  static SLIDERS = {
    times: { unit: "×", from: 1, to: 10, step: 1 }, zero: { unit: "g", from: -60, to: 60, step: 10 }, scale: { unit: "", from: 0.7, to: 1.3, step: 0.05 }, reading: { unit: "", from: 120, to: 1370, step: 25 }, turn: { unit: "°", from: 0, to: 180, step: 5 },
  };
  typed = { heights: [], unknown: [], neck: [] }; // what the learner has measured, mm and g. It stays in here, and is gone when the page is loaded again
  lent = { unknown: false, neck: false }; // whether the example is shown there
  now = { ...OPENS, reached: new Set([0]) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.scenes = new Scenes(words, this.now, { ...SCENES, ...BENCH, kit: BENCH.kit(words.kit) }, ({ tried, fault, does, points }) => `${tried}${fault}${does}${points}`);
    page.add(this.scenes.node, "scenes");
  }

  get step() {
    return this.page.own.step ?? this.page.key;
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, reached: new Set([0]) });
    if (this.step === "kit") now.way = "jar";
    this.gather();
    this.scenes.open(this.step);
    page.show("scenes");
  }

  move(seconds) {
    this.scenes.update(seconds);
  }

  /** What the bench draws: the learner's own jar when both of its points are there, else the example. */
  gather() {
    const { typed, now, lent, step } = this;
    const own = typed.heights.length === POURED.length;
    const { heights } = own ? typed : EXAMPLE;
    const pair = (name) => (own && !lent[name] ? typed[name] : EXAMPLE[name]);
    const example = !own || Boolean(lent[step]);
    const line = through(...(example ? EXAMPLE : typed).heights.map((mm, n) => [POURED[n], mm]));
    now.data = { example, key: `${example}${heights}`, heights: example ? EXAMPLE.heights : heights, line, unknown: pair("unknown"), neck: pair("neck") };
    now.count = step === "two" ? typed.heights.length : now.count;
    if (TWO_READINGS[step]) Object.assign(now, { seen: Boolean(lent[step]) || typed[step].length > 0, met: Boolean(lent[step]) || typed[step].length > 1 });
  }

  // ---- what the learner does ----

  act(name) {
    const { now, typed, lent, step } = this;
    if (name === "again") Object.assign(typed, { heights: [], unknown: [], neck: [] });
    else if (name === "shows") lent[step] = !lent[step];
    else if (step === "learn-10") now.event = name;
    else Object.assign(now, CHOICES[name]);
    this.gather();
  }
  set(name, value) {
    this.now[name] = value;
    if (name === "turn" && value % 180 === 0) this.now.reached.add(value);
  }
  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { typed, lent, now, step } = this;
    if (JUDGES[step] || step === "line") {
      const kind = step === "line" ? judgeRise(value, now.data.heights) : JUDGES[step](value);
      now.told = kind === "right";
      return kind;
    }
    const list = step === "two" ? "heights" : step;
    const both = typed.heights.length === POURED.length;
    if (list !== "heights" && !both) return "alone";
    if (typed[list].length === 2) typed[list] = []; // both were there: it begins anew
    if (list === "heights") Object.assign(typed, { unknown: [], neck: [] });
    else lent[step] = false;
    this.gather();
    const kind = list === "heights" ? judgeHeight(value, typed.heights) : TWO_READINGS[step](value, { before: typed[step], heights: typed.heights, line: now.data.line });
    if (kind === "next" || kind === "right" || kind === "off" || kind === "straight") this.keep(list, value);
    return kind;
  }
  /** Keeps what can be true, and makes the field ready for the next one. */
  keep(list, value) {
    this.typed[list].push(value);
    this.gather();
    Object.assign(document.querySelector(".field input"), { value: "" }).focus();
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, typed, lent, step } = this;
    if (name === "again") return !typed.heights.length;
    if (name === "shows") return lent[step];
    if (step === "learn-10" && EVENTS.includes(name)) return now.event === name;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }
  /** What is to be remembered waits until the learner has tried it. */
  guesses() {
    const { now, step } = this;
    document.querySelector(".text").classList.toggle("unread", !now.seen); // the foretold g wait for the mm
    if (step === "learn-3") return Math.abs(now.zero) > 1e-9 || Math.abs(now.scale - 1) > 1e-9;
    if (step === "learn-7") return !now.reached.has(180);
    if (step === "line" || step === "slant") return !now.told;
    return Boolean(TWO_READINGS[step]) && !now.met;
  }

  get numbers() {
    const { now, step, page } = this;
    const { names } = page.words;
    const { times, reading, data, count } = now;
    const its = 8 / times;
    const { heights: [low, top], line } = data;
    const [mm, grams] = data[step === "neck" ? "neck" : "unknown"].length ? data[step === "neck" ? "neck" : "unknown"] : [low, POURED[0]];
    const foretold = truly(line, mm);
    const half = READS / line.scale;
    const share = (foretold - POURED[0]) / (POURED[1] - POURED[0]); // how near it is to the second known point
    return {
      ...now, its: short(its, 1), both: short(8 * larger(times), 2), more: short(100 * (larger(times) - 1), 1), worst: short(worst(TABLES[count] ? count : 5), 1), above: reading - CELL.zero, grams: show(truly(CELL, reading)),
      next: names.next[Math.min(this.typed.heights.length, 2)], whose: names.whose[data.example ? 0 : 1], low, top, rise: short(line.scale, 3), zero: page.part === "build" ? short(line.zero, 1) : now.zero, half: short(half, 1), better: short(half / KITCHEN, 1),
      seen: mm, foretold: show(foretold), one: short(Math.hypot(half, KITCHEN), 1), near: short(share, 2), far: short(1 - share, 2), usual: short(usual(line, foretold), 1), by: show(2 * usual(line, foretold)), weighed: grams === undefined ? "" : show(grams), off: grams === undefined ? "" : show(Math.abs(foretold - grams)),
    };
  }
}

play(Calibration, WORDS);
