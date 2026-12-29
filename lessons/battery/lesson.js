// Lesson 25 of electronics: how long a battery lasts, how much current it gives, how far its volts sink, and how to live with lithium.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { CELL, FOUR, MEAN, PACK, POUCH, STARTS, hoursOf, inner, judgeFull, judgeHours, judgeInner, judgeLasts, judgeUnder, loadOhms, pack, show, under, warms } from "./cell.js";
import { SCENES } from "./scenes.js";
import { STEPS, PARTS } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { mean: MEAN.first, kind: "alkaline", used: 40, age: "fresh", amps: 0.5, hard: false, cell: "pouch", pull: 1, rows: 1, aside: 1, trouble: "fine", danger: "run", tried: false, told: false };
const STARTED = { age: "old", amps: STARTS.amps }; // the robot of the first screen
const OWN = { fell: 45, held: 1.55, oldFell: 100, oldHeld: 1.25 }; // what the reader has measured stays: mV and V
const CHOICES = {
  alkaline: { kind: "alkaline" }, nimh: { kind: "nimh" }, liion: { kind: "liion" }, lfp: { kind: "lfp" }, fresh: { age: "fresh", hard: false }, old: { age: "old", hard: false }, hard: { hard: true }, pouch: { cell: "pouch" }, power: { cell: "power" },
  fine: { trouble: "fine" }, empty: { trouble: "empty" }, full: { trouble: "full" }, much: { trouble: "much" }, ahead: { trouble: "ahead" }, run: { danger: "run" }, plane: { danger: "plane" }, swollen: { danger: "swollen" }, fire: { danger: "fire" },
}; // what a word sets
const JUDGES = { "practice-0": judgeHours, "practice-1": judgeFull, "practice-2": judgeUnder, "build-4": judgeLasts };

class Battery {
  static SLIDERS = {
    mean: { unit: "mA", from: MEAN.from, to: MEAN.to, step: 50 }, used: { unit: "%", from: 0, to: 100, step: 5 }, amps: { unit: "A", from: 0, to: 2, step: 0.1 }, pull: { unit: "C", from: 0.5, to: 15, step: 0.5 }, rows: { unit: "", from: 1, to: 4, step: 1 }, aside: { unit: "", from: 1, to: 3, step: 1 },
    fell: { unit: "mV", from: 5, to: 300, step: 5 }, held: { unit: "V", from: 1, to: 1.65, step: 0.01 }, oldFell: { unit: "mV", from: 5, to: 600, step: 5 }, oldHeld: { unit: "V", from: 0.5, to: 1.5, step: 0.01 },
  };
  now = { ...OPENS, ...OWN, seen: new Set() }; // `seen` are the lines that were drawn already

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, told, kind, hard }) => `${tried}${told}${kind}${hard}`), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { tried: page.replies[key]?.picked !== undefined, told: page.solved, seen: new Set(["alkaline"]) }, key === "learn-4" && STARTED);
    const table = page.part === "build" && (page.index === PARTS || page.index in STEPS);
    this.view = table ? "bench" : "scenes";
    this.pictures[this.view].open(table ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
    this.now.seen.add(this.now.kind);
  }
  set = (name, value) => Object.assign(this.now, { [name]: value }, name === "amps" && { hard: false });
  answer = (n) => Object.assign(this.now, { tried: true, told: n === this.page.own.right });

  check(value) {
    const { key } = this.page;
    const kind = JUDGES[key]?.(value) ?? judgeInner(value, this.now.fell, this.now.held);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value) && !(this.now.hard && CHOICES[name].hard === false);

  get numbers() {
    const { now, page } = this;
    const four = FOUR[now.age];
    const own = pack(now.rows, now.aside);
    const each = page.key === "learn-6" ? own.hours : now.cell === "power" ? CELL.hours : POUCH.hours;
    return {
      ...now, hours: show(hoursOf(PACK.label, PACK.share, now.mean), 1), open: String(four.open), ohms: String(four.ohms), left: show(under(four, now.amps), 1), warm: show(warms(now.amps, four.ohms), 1),
      ah: show(each, 1), pulls: show(now.pull * each, 1), min: show(60 / now.pull, 0), packs: show(own.volts, 1), wh: show(own.watts, 0), oldOhms: show(inner(now.oldFell, now.oldHeld)), oldLost: show(now.oldFell / 1000, 3), oldAmps: show(now.oldHeld / loadOhms), lost: show(now.amps * four.ohms, 1),
    };
  }
}

play(Battery, WORDS);
