// Lesson 14 of electronics: when the switch of a coil opens, a diode gives its current a way to go on, round and round, and the volts stay low.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Flash, Kit, Motor } from "./bench.js";
import { GRAPHS } from "./graphs.js";
import { LOOPS } from "./loops.js";
import { MOSFET, STEP, dies, drain, judgeDirection, judgeDrain, show, spike } from "./spike.js";
import { KIT, QUIET } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { guard: false, water: false, turned: false, zener: 0, stuck: false, often: false, sits: "board", bridge: "on", hits: 1, tried: false, told: false, picked: null };
const SWITCHES = { guard: "guard", water: "water", turned: "turned" }; // what a word turns on and off
const CHOICES = { free: { stuck: false }, stuck: { stuck: true }, once: { often: false }, often: { often: true }, board: { sits: "board" }, motor: { sits: "motor" }, both: { sits: "both" }, on: { bridge: "on" }, off: { bridge: "off" } }; // what a word sets
const FIRST = 4; // V of the zener when its screen opens

class FlybackDiode {
  static SLIDERS = { zener: { unit: "V", from: 0, to: 24, step: 4 }, hits: { unit: "×", from: 1, to: 10, step: 1 } };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...LOOPS, ...GRAPHS }, ({ tried }) => String(tried)), kit: new Kit(words), flash: new Flash(words), motor: new Motor(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-5") now.zener = FIRST;
    if (key === "learn-8") now.sits = "motor"; // first the place that leaves a small spike
    const building = page.part === "build";
    this.view = !building ? "scenes" : page.index === KIT ? "kit" : page.index <= QUIET ? "flash" : "motor";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "scenes") this.pictures.scenes.update(seconds);
    else this.pictures[this.view].update(this.page.ticks, seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in SWITCHES) now[SWITCHES[name]] = !now[SWITCHES[name]];
    else Object.assign(now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }
  check(value) {
    const kind = this.page.part === "build" ? judgeDirection(value) : judgeDrain(value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses = () => this.page.key === "learn-5" && this.now.zener === FIRST;

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    return name in SWITCHES ? now[SWITCHES[name]] : Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { zener, hits } = this.now;
    const milli = Number((spike() * 1000).toFixed(0)); // as the text says it
    const ms = dies(STEP + zener) * 1000;
    const watts = (milli * hits) / 1000;
    return { zener, hits, drain: show(drain(zener), 1), ms: show(ms, ms < 10 ? 1 : 0), milli, watts: show(watts, 3), warmer: show(watts * MOSFET.warms, 1) };
  }
}

play(FlybackDiode, WORDS);
