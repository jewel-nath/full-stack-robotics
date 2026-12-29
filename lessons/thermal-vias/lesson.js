// The sixth lesson on circuit boards: how the heat of a chip gets down through the board, how many vias that takes, and why they need copper to lead to.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { about, BY_VIAS, cutWarm, hot, judgeVias, ownWay, REGULATOR, sideWay, STEP, TAKEN } from "./vias.js";
import { WORDS } from "./words.js";

const OPENS = { counts: "blanket", vias: 1, many: "none", side: 20, copper: 3, way: "across", far: 3, joint: "holes", tried: false, told: false, picked: undefined, ticks: 0 };
const OWN = { watts: 1.5, mine: 0, wide: 30 }; // the reader's own chip stays as it was set
const CHOICES = {
  blanket: { counts: "blanket" }, one: { counts: "one" }, none: { many: "none" }, six: { many: "six" }, twelve: { many: "twelve" },
  whole: { way: "whole" }, across: { way: "across" }, along: { way: "along" }, second: { way: "second" }, holes: { joint: "holes" }, beside: { joint: "beside" }, filled: { joint: "filled" }, loose: { joint: "loose" },
}; // what a word sets
const PACE = 0.22; // s for each via

class ThermalVias {
  static SLIDERS = {
    vias: { unit: "", from: 0, to: 12, step: 1 }, side: { unit: "mm", from: 20, to: 80, step: STEP }, copper: { unit: "/ 6", from: 1, to: REGULATOR.length, step: 1 }, far: { unit: "mm", from: 3, to: 20, step: 1 },
    watts: { unit: "W", from: 0.1, to: 3, step: 0.1 }, mine: { unit: "", from: 0, to: 12, step: 1 }, wide: { unit: "mm", from: 20, to: 80, step: STEP },
  };
  now = { ...OPENS, ...OWN, chosen: new Set(), set: (name, value) => this.pull(name, value), press: (name) => this.press(name) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried }) => `${tried}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked;
    Object.assign(now, OPENS, { tried: picked !== undefined, told: page.solved, picked, ticks: page.ticks.size });
    if (key === "learn-2" && now.tried) now.vias = 12;
    this.setting = 0; // s that the vias are still being set one after another
    this.view = page.part === "build" ? "bench" : "scenes";
    this.pictures[this.view].open(this.view === "bench" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.setting > 0) this.goOn(seconds);
    this.pictures[this.view].update(seconds);
  }
  /** After the guess the vias are set one after another, until all are there or the learner takes over. */
  goOn(seconds) {
    this.setting = Math.max(0, this.setting - seconds);
    const vias = 12 - Math.ceil(this.setting / PACE);
    if (vias > this.now.vias) this.pull("vias", vias);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set(name, value) {
    this.setting = 0;
    this.now[name] = value;
    if (name === "far" && !["across", "along"].includes(this.now.way)) this.now.way = "across"; // who pulls the cut wants to see one
  }
  pull(name, value) {
    this.now[name] = value;
    this.page.refresh();
  }
  press(name) {
    const { chosen } = this.now;
    if (!chosen.delete(name)) chosen.add(name);
    this.page.refresh();
  }
  answer(n) {
    if (this.page.key === "learn-2" && !this.now.tried) Object.assign(this, { setting: 11 * PACE }).now.vias = 1;
    Object.assign(this.now, { tried: true, told: n === this.page.own.right, picked: n });
  }
  tick = () => (this.now.ticks = this.page.ticks.size);
  check(value) {
    const kind = judgeVias(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  /** Practice 4: what was pressed there. */
  state() {
    const { chosen } = this.now;
    if (!chosen.size) return "none";
    return ["chip", "via"].find((one) => chosen.has(one)) ?? (chosen.size === 2 ? "both" : "some");
  }
  guesses() {
    const { key } = this.page;
    return key === "learn-4" && this.now.side < 50; // that a large ground helps is found by pulling it
  }

  get numbers() {
    const { now } = this;
    const says = (warm, step) => this.page.words.names.about.replace("{n}", about(warm, step));
    const [cm, measured, ours] = REGULATOR[now.copper - 1];
    const [mine, warm] = [ownWay(now.mine, now.wide), hot(ownWay(now.mine, now.wide), now.watts)];
    return {
      ...now, viasWarm: now.vias > 1 && !now.tried ? "? °C" : says(hot(BY_VIAS[now.vias])), sideWarm: says(hot(sideWay(now.side))), takenWarm: says(now.way === "across" ? cutWarm(now.far) : TAKEN[now.way], 10),
      cm: String(cm), measured: String(measured), ours: `${ours} °C/W`, mineWay: String(about(mine)), mineWarm: warm > 200 ? this.page.words.names.over.replace("{n}", 200) : says(warm),
    };
  }
}

play(ThermalVias, WORDS);
