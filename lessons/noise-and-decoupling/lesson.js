// Lesson 27 of electronics: a chip takes its current in gulps, and a small capacitor right beside it gives them. And the other ways in which noise comes.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { boards } from "./boards.js";
import { CANS, GULPS, PER_CM, judgeDip, judgeQuiet, judgeSize, keepsBack, long, show, sinks, throughAir } from "./decouple.js";
import { NOISE } from "./noise.js";
import { WATER, supplies } from "./water.js";
import { ways } from "./ways.js";
import { WORDS } from "./words.js";

const OPENS = { has: true, tool: "meter", part: "grows", reach: 10, close: false, place: 9, sip: "fast", can: "small", who: "large", gap: 0.4, twist: false, calm: false, lead: "long", fault: "supply", tried: false, told: false, size: null };
const CHOICES = { // what a word sets
  grows: { part: "grows" }, holds: { part: "holds" }, ends: { part: "ends" }, with: { has: true }, without: { has: false }, meter: { tool: "meter" }, scope: { tool: "scope" }, wide: { close: false }, close: { close: true }, fast: { sip: "fast" }, slow: { sip: "slow" }, small: { can: "small" }, large: { can: "large" },
  only: { who: "large" }, both: { who: "both" }, straight: { twist: false }, twist: { twist: true }, wild: { calm: false }, calm: { calm: true }, clip: { lead: "long" }, spring: { lead: "spring" },
  supply: { fault: "supply" }, ground: { fault: "ground" }, air: { fault: "air" }, brush: { fault: "brush" },
};
const LIMITS = { from: 0.5, to: 9.5 }; // cm between which the capacitor can be pulled

class Decoupling {
  static SLIDERS = { reach: { unit: "cm", from: 1, to: 10, step: 1 }, place: { unit: "cm", ...LIMITS, step: 0.5 }, gap: { unit: "cm", from: 0.4, to: 5, step: 0.2 } };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.now.pull = (cm) => {
      this.now.place = Math.max(LIMITS.from, Math.min(LIMITS.to, Math.round(cm * 2) / 2));
      page.refresh();
    };
    this.pictures = { scenes: new Scenes(words, this.now, { ...boards(this.now), ...WATER, ...NOISE, "learn-12": ways, "practice-1": supplies }, ({ fault }) => fault), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]), told: page.solved });
    if (key === "learn-4" || (key === "learn-0" && now.tried)) now.has = false;
    this.view = page.part === "build" ? "bench" : "scenes";
    pictures[this.view].open(this.view === "bench" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    const { page, now, pictures } = this;
    if (this.view === "bench") pictures.bench.update(page.ticks, seconds, Boolean(page.own.options ?? page.own.unit) && !now.tried);
    else pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
  }
  set(name, value) {
    this.now[name] = value;
  }
  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right });
    if (this.page.key === "learn-0") this.now.has = false; // the reply speaks of what one sees then
  }
  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? judgeQuiet(value) : index === 0 ? judgeDip(value) : judgeSize(value);
    Object.assign(this.now, { tried: true, told: kind === "right", size: value });
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { now, page } = this;
    const { reach, close, place, gap, twist, sip, can, tried } = now;
    const henry = page.key === "learn-5" ? place * PER_CM.wide : reach * PER_CM[close ? "close" : "wide"];
    const { amps, seconds } = GULPS[sip];
    return {
      reach, place, gap, each: show(PER_CM[close ? "close" : "wide"] * 1e9), nano: show(henry * 1e9), volts: page.key === "learn-5" && !tried ? "?" : show(keepsBack(henry)), spike: twist ? "0" : show(throughAir(gap)),
      amps, seconds: long(seconds), farads: long(CANS[can]), charge: long(amps * seconds), drop: long(sinks(amps, seconds, CANS[can])),
    };
  }
}

play(Decoupling, WORDS);
