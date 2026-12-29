// Lesson 9 of electronics: a coil works against every change of its current. So the current grows slowly, and the voltage jumps when somebody stops it.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Ends } from "./ends.js";
import { BENCH, COIL, FULL, SNAP, bench, judgeJump, judgeMilli, judgeTau, jump, show, tau } from "./jump.js";
import { Loop } from "./loop.js";
import { Pipe } from "./pipe.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { run: 0, source: "magnet", milli: COIL.henry * 1000, ohms: COIL.ohms, phase: "start", stop: 5, water: false, breaks: "contact", told: false, tried: false };
const VIEWS = { "learn-0": "loop", "learn-2": "loop", "learn-3": "pipe", "learn-6": "ends", "learn-8": "loop", "practice-1": "loop", "practice-3": "loop" }; // all others are scenes
const CHOICES = { magnet: { source: "magnet" }, coil: { source: "coil" }, start: { phase: "start" }, steady: { phase: "steady" }, snap: { stop: SNAP, water: false }, water: { stop: SNAP, water: true }, contact: { breaks: "contact" }, chip: { breaks: "chip" }, hand: { breaks: "hand" } }; // what a word sets

class Inductor {
  static SLIDERS = { milli: { unit: "mH", from: 50, to: 300, step: 50 }, ohms: { unit: "Ω", from: 5, to: 30, step: 5 }, stop: { unit: "ms", from: 1, to: 10, step: 1 }, own: { unit: "Ω", from: 5, to: 60, step: 1 } };
  now = { ...OPENS, own: BENCH.coil }; // the ohms of the reader's own coil stay

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { loop: new Loop(words, this.now), pipe: new Pipe(words, this.now), ends: new Ends(words, this.now), scenes: new Scenes(words, this.now, SCENES, ({ told, run }) => `${told}${run}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { tried: page.replies[key]?.picked !== undefined, told: page.solved });
    this.look(page.part === "build" ? "bench" : VIEWS[key] ?? "scenes");
  }
  look(view) {
    this.view = view;
    this.pictures[view].open(view === "bench" ? this.page.index : this.page.key);
    this.page.show(view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "on") now.run += 1;
    else Object.assign(now, CHOICES[name]);
    if (this.page.key === "learn-7") this.look(now.water ? "pipe" : "scenes");
  }
  set(name, value) {
    const { now } = this;
    now[name] = value;
    if (this.view === "pipe" && name === "milli") now.run += 1; // the tap is opened anew
    if (name !== "stop") return;
    now.water = false;
    if (this.view !== "scenes") this.look("scenes");
  }

  answer(n) {
    if (this.view === "loop") this.now.run += 1; // it is switched off once more
    Object.assign(this.now, { tried: true, told: this.page.key === "learn-6" || n === this.page.own.right }); // there the picture shows what really happens, whatever was said
  }
  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeTau(value) : key === "practice-2" ? judgeJump(value) : judgeMilli(value, this.now.own);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, page } = this;
    if (name === "on") return now.run > 0;

    if (page.key === "learn-6" && now.told) return false;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { now } = this;
    const long = tau(now.milli / 1000, now.ohms);

    const own = bench(now.own);
    return {
      ...now, henry: show(now.milli / 1000, 2), long: show(long, 4), ms: show(long * 1000, 1), most: show(FULL / now.ohms, 2), secs: show(now.stop / 1000, 4), volts: show(jump(COIL.henry, FULL / COIL.ohms, now.stop / 1000), 0),
      rests: show(own.rests, 2), amps: show(own.amps * 1000, 0), flash: show(own.flash * 1000, 2),
    };
  }
}

play(Inductor, WORDS);
