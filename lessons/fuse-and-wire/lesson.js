// Lesson 26 of electronics: volts and heat in a wire, how a fuse protects it, and in what order battery, fuse, switch and motors stand.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { PARTS, STEPS } from "./table.js";
import { ARM, LOADED, RUBBED, fuseFor, judgeCable, judgeForetold, judgeFuse, judgeLost, loadOhms, lost, ohmsOf, opens, show, wireFor } from "./wire.js";
import { WORDS } from "./words.js";

const OPENS = { long: ARM.long, size: ARM.size, place: "closed", bare: false, hit: 6, takes: ARM.amps, fit: "right", spot: 70, kind: "blade", way: "bare", item: "fuse", tried: false, told: false };
const OWN = { milli: 160, held: 1.38 }; // what the reader has measured stays: mV and V
const CHOICES = {
  free: { place: "free" }, closed: { place: "closed" }, bundle: { place: "bundle" }, fused: { bare: false }, bare: { bare: true }, right: { fit: "right" }, huge: { fit: "huge" },
  far: { spot: 70 }, near: { spot: 5 }, blade: { kind: "blade" }, glass: { kind: "glass" }, ptc: { kind: "ptc" }, breaker: { kind: "breaker" }, hard: { way: "bare" }, soft: { way: "soft" },
  fuse: { item: "fuse" }, guard: { item: "guard" }, switch: { item: "switch" }, branch: { item: "branch" }, stop: { item: "stop" }, spikes: { item: "spikes" },
}; // what a word sets
const JUDGES = { "practice-0": judgeLost, "practice-1": judgeFuse, "build-1": judgeForetold };

/** 230 s, 0.36 s or 10 ms, in the words of the reader. */
function lasts(seconds, { times }) {
  if (seconds > 36000) return times.always;
  const [unit, one] = seconds >= 3600 ? ["hours", 3600] : seconds >= 100 ? ["minutes", 60] : ["seconds", 1];
  return times[unit].replace("{n}", String(Number((seconds / one).toPrecision(seconds < 0.1 ? 1 : 2))));
}

class FuseAndWire {
  static SLIDERS = {
    long: { unit: "m", from: 0.5, to: 3, step: 0.25 }, size: { unit: "mm²", from: 0.5, to: 2.5, step: 0.25 }, hit: { unit: "A", from: 4, to: 50, step: 0.5 }, takes: { unit: "A", from: 0.5, to: 15, step: 0.5 }, spot: { unit: "cm", from: 5, to: 95, step: 5 },
    milli: { unit: "mV", from: 50, to: 400, step: 5 }, held: { unit: "V", from: 1, to: 1.5, step: 0.01 },
  };
  now = { ...OPENS, ...OWN };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, told, bare, way, spot }) => `${tried}${told}${bare}${way}${spot < RUBBED}`), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS, { tried: page.replies[key]?.picked !== undefined, told: page.solved });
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

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => Object.assign(this.now, { [name]: value }, name === "takes" && { fit: "right" });
  answer = (n) => Object.assign(this.now, { tried: true, told: n === this.page.own.right });

  check(value) {
    const { key } = this.page;
    const kind = JUDGES[key]?.(value) ?? judgeCable(value, this.now.milli, this.now.held);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  guesses = () => this.page.key === "learn-7" && this.now.spot >= RUBBED;

  get numbers() {
    const { now, page } = this;
    const fuse = fuseFor(now.takes);
    const wire = wireFor(fuse);
    return {
      ...now, ohm: show(ohmsOf(now.long, now.size), 3), gone: show(lost(ARM.amps, now.long, now.size)), times: show(now.hit / 5, 1), opens: lasts(opens(now.hit), page.words.names),
      need: show(now.takes / LOADED), next: String(fuse), thick: String(wire.size), can: String(wire.closed), ownAmps: show(now.held / loadOhms, 3), ownLost: show(now.milli / 1000, 3),
    };
  }
}

play(FuseAndWire, WORDS);
