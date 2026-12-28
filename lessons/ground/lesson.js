// Lesson 7 of electronics: volts are always between two places, ground is the place that we call 0 V, why a signal needs a second wire, and why a sensor is wrong when the motors start.

import { play } from "../player/player.js";
import { Back } from "./back.js";
import { Bench } from "./bench.js";
import { Face } from "./face.js";
import { LEFT, WIRES, plain } from "./ground.js";
import { Heights } from "./heights.js";
import { Signs } from "./signs.js";
import { JOIN, TWO } from "./table.js";
import { Two } from "./two.js";
import { WORDS } from "./words.js";

const FULL = LEFT.cells * LEFT.each;
const BLACK = { low: 0, mid: FULL / 2, high: FULL }; // V above the battery's foot: where a word puts the black probe
const ZERO = { zlow: 0, zmid: FULL / 2 }; // and where another puts the 0
const VIEWS = { face: ["learn-0", "practice-1"], heights: ["learn-1", "learn-2", "practice-0"], signs: ["learn-3"], two: ["learn-4", "learn-5", "learn-6", "learn-7"], back: ["learn-8", "learn-9", "learn-10", "practice-2", "practice-3"] };
const near = (value, goal, off) => Math.abs(value - goal) <= off;

class Grounding {
  static SLIDERS = { amps: { unit: "A", from: 0, to: 3, step: 0.5 } };

  constructor(page) {
    this.page = page;
    Object.assign(this, { face: new Face(page.words), heights: new Heights(page.words), signs: new Signs(page.words), two: new Two(page.words), back: new Back(page.words), bench: new Bench(page.words) });
    for (const name of [...Object.keys(VIEWS), "bench"]) page.add(this[name].node, name);
    this.back.told = () => page.solved;
  }

  open(key) {
    const { page } = this;
    const picked = page.replies[key]?.picked ?? null;
    const view = page.part === "build" ? "bench" : Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    if (view === "face" || view === "back") this[view].open(key, picked);
    if (view === "two") this.two.open(key);
    if (view === "heights") this.heights.open(key, () => page.solved);
    if (view === "signs") this.signs.wires = true;
    if (view === "bench") this.bench.open(page.index);
    page.show(view);
  }

  move(seconds) {
    const { view, ticks } = this.page;
    if (view === "bench") this.bench.update(ticks, seconds);
    else this[view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { heights, signs, two, back } = this;
    if (name in BLACK) heights.black = BLACK[name];
    else if (name in ZERO) heights.zero = ZERO[name];
    else if (name === "swap") {
      heights.swapped = !heights.swapped;
      if (heights.black === FULL) heights.black = 0; // both at one place: there would be nothing to swap
    }
    else if (name === "wires" || name === "signs") signs.wires = name === "wires";
    else if (name === "minus" || name === "stack") two.join = two.join === name ? null : name;
    else if (name === "zero" || name === "one") two.says = Number(name === "one");
    else if (name === "ground") two.ground = !two.ground;
    else if (name === "start") back.start();
    else if (name === "own") back.way = back.way === "own" ? "shared" : "own";
    else if (name === "thick") back.thick = !back.thick;
  }

  set(name, value) {
    this.back.amps = value;
  }

  answer(n) {
    const { key } = this.page;
    if (key === "learn-0" || key === "practice-1") this.face.picked = n;
    if (key === "practice-3") this.back.choose(n);
  }

  check(value) {
    const { index, part } = this.page;
    if (part === "practice") return near(value, 0.4, 0.001) ? "right" : near(value, 160, 0.5) || near(value, 0.00625, 0.0003) ? "divided" : near(value, 4, 0.001) || near(value, 0.04, 0.0001) || near(value, 40, 0.01) ? "point" : "wrong";
    const volts = Math.abs(value);
    if (index === TWO) return volts <= 0.5 ? "right" : volts >= 4 ? "joined" : volts >= 2 ? "second" : "off";
    if (index === JOIN) return volts <= 0.5 ? "none" : volts >= 4.4 && volts <= 6.8 ? "right" : "off";
    return volts === 0 ? "none" : volts < 1 ? "volts" : volts <= 200 ? "right" : volts < 3000 ? "loose" : "whole"; // mV in the ground wire
  }

  // ---- what the page asks ----

  isOn(name) {
    const { heights, signs, two, back } = this;
    if (name in BLACK) return heights.black === BLACK[name];
    if (name in ZERO) return heights.zero === ZERO[name];
    if (name === "swap") return heights.swapped;
    if (name === "wires" || name === "signs") return signs.wires === (name === "wires");
    if (name === "minus" || name === "stack") return two.join === name;
    if (name === "zero" || name === "one") return two.says === Number(name === "one");
    if (name === "ground") return two.ground;
    if (name === "start") return back.running !== null;
    if (name === "own") return back.way === "own";
    return name === "thick" && back.thick;
  }

  get numbers() {
    const { amps } = this.back;
    return { amps, lift: plain(amps * WIRES.thin) };
  }
}

play(Grounding, WORDS);
