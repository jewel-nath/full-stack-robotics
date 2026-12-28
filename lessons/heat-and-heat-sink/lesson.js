// Lesson 9 of mechanics: where the heat of a motor and of a chip goes, what lies in its way, and how long it takes until something is too hot.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bars } from "./bars.js";
import { Bench } from "./bench.js";
import { CHIP, MOTOR, ROOM, bears, chip, judgeChip, judgeIce, judgeWatts, show, through, warm } from "./heat.js";
import { Mounts } from "./motor.js";
import { SCENES } from "./scenes.js";
import { Sink, Slab } from "./sink.js";
import { WORDS } from "./words.js";

const OPENS = { watts: 5, mount: "air", kind: "aluminium", fins: 0, blown: false, load: 8, times: 2, heated: 25, told: false, tried: false, picked: null };
const VIEWS = { "learn-0": "mounts", "learn-4": "slab", "learn-5": "sink", "learn-6": "scenes", "learn-7": "scenes", "learn-9": "scenes", "practice-3": "scenes" }; // all others are bars
const CHOICES = { air: { mount: "air" }, plate: { mount: "plate" }, box: { mount: "box" }, aluminium: { kind: "aluminium" }, steel: { kind: "steel" }, plastic: { kind: "plastic" }, gap: { kind: "gap" }, still: { blown: false }, fan: { blown: true } }; // what a word sets

class HeatAndHeatSink {
  static SLIDERS = {
    watts: { unit: "W", from: 1, to: 9, step: 1 }, fins: { unit: "", from: 0, to: 8, step: 1 }, load: { unit: "W", from: 1, to: 9, step: 1 }, times: { unit: "×", from: 1, to: 4, step: 0.5 }, heated: { unit: "°C", from: 25, to: 170, step: 5 },
    grams: { unit: "g", from: 5, to: 60, step: 1 }, minutes: { unit: "minutes", from: 1, to: 40, step: 0.5 },
  };
  now = { ...OPENS, grams: 20, minutes: 4 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { mounts: new Mounts(words, this.now), bars: new Bars(words, this.now), slab: new Slab(words, this.now), sink: new Sink(words, this.now), scenes: new Scenes(words, this.now, SCENES, ({ tried }) => `${tried}`), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key] ?? "bars";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeChip(value) : key === "practice-2" ? judgeWatts(value) : judgeIce(value, this.now.grams, this.now.minutes);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { watts, kind, fins, blown, times, minutes } = now;
    const long = bears(times);
    return {
      ...now, rises: show(watts * MOTOR.outside), housing: show(warm(watts, MOTOR.outside)), inner: show(watts * MOTOR.inside), winding: show(warm(watts, MOTOR.inside, MOTOR.outside)),
      way: show(through(kind), 2), lost: show(5 * through(kind), 1), sinks: show((chip(fins, blown) - ROOM) / CHIP.watts), chip: show(chip(fins, blown), 0), heat: show(times ** 2, 2), long: long === Infinity ? "∞" : show(long), seconds: minutes * 60,
    };
  }
}

play(HeatAndHeatSink, WORDS);
