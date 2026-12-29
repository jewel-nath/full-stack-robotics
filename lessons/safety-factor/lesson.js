// Lesson 15 of mechanics: how much more a part has to bear than is asked of it, once and every day, and what that room costs.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { ARM, BLUNT, BORNE, FALL, GRIPPER, PRINT, SHARP, asked, broken, forgot, judgeFactor, judgeHeld, judgeLoad, knock, motors, needs, show, stress, weighs } from "./safety.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { way: "slow", kilo: 1, fall: 0, push: 42, grams: 0, radius: SHARP, high: ARM.high, factor: 1, ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { slow: { way: "slow" }, drop: { way: "drop", fall: 0 }, sharp: { radius: SHARP }, round: { radius: BLUNT } }; // what a word sets

class SafetyFactor {
  static SLIDERS = {
    kilo: { unit: "kg", from: 0.5, to: 4, step: 0.5 }, fall: { unit: "mm", from: 0, to: 30, step: 5 }, push: { unit: "MPa", from: 42, to: 60, step: 3 }, grams: { unit: "g", from: 0, to: 500, step: 100 }, high: { unit: "mm", from: 10, to: 20, step: 2 }, factor: { unit: "", from: 1, to: 3, step: 0.5 },
    first: { unit: "g", from: 20, to: 200, step: 5 }, weakest: { unit: "g", from: 20, to: 200, step: 1 }, average: { unit: "g", from: 20, to: 200, step: 1 },
  };
  now = { ...OPENS, first: 70, weakest: 58, average: 70 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, way, fall }) => `${tried}${way}${fall}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, key === "learn-4" ? { fall: FALL, grams: GRIPPER } : {}, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0, half: this.half });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set(name, value) {
    const { now, page: { key } } = this;
    now[name] = value;
    if (key === "learn-2") now.way = "drop"; // a height to fall from says that it falls
    if (name === "weakest") now.average = Math.max(value, now.average);
    now.weakest = Math.min(now.weakest, now.average);
    now.half = this.half;
  }
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeFactor(value) : key === "practice-1" ? judgeLoad(value) : judgeHeld(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => what === "fall" || this.now[what] === value);

  get half() {
    return Math.round(this.now.average / 2);
  }

  get numbers() {
    const { now } = this;
    const { kilo, fall, push, grams, high, factor, tried, average, weakest, way } = now;
    const own = asked(high);
    const load = stress({ radius: SHARP, kilo });
    const { elbow, shoulder } = motors(factor);
    const hidden = this.page.key === "learn-5" && !tried;
    return {
      ...now, asked: show(load), fits: show(BORNE.worst / load), times: way === "slow" ? "1" : show(knock(fall)), broken: broken(push), knock: show(knock(fall)), forgot: show(forgot(grams)), need: show(needs({ fall, grams }).worst), print: PRINT,
      worst: show(own.worst, 0), daily: hidden ? "?" : show(own.daily), weight: show(weighs(high), 0), elbow: show(elbow, 0), shoulder: show(shoulder, 0), scatter: show(average / weakest, 2),
    };
  }
}

play(SafetyFactor, WORDS);
