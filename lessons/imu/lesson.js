// Lesson 5 of microcontroller and sensors: a chip that feels how hard it is pushed and how fast it turns, why neither alone knows the angle, and how the two are joined.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { BENCH } from "./bench.js";
import { LSM, RAMP, SHARE, SHOVED, SWAY, drift, feels, joined, judgeDrift, judgeMinute, judgeRamp, memory, miss, record, show, slope, worst } from "./chip.js";
import { hearing } from "./phone.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { half: "push", ride: "lie", lean: 15, speeds: 2, shakes: false, pace: "calm", which: "lsm", warm: 5, share: 0.5, ms: 10, kind: "roll", taken: false, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  push: { half: "push" }, turn: { half: "turn" }, lie: { ride: "lie" }, lift: { ride: "lift" }, drop: { ride: "drop" }, calm: { pace: "calm" }, quick: { pace: "quick" }, lsm: { which: "lsm" }, mpu: { which: "mpu" },
  roll: { kind: "roll" }, pitch: { kind: "pitch" }, yaw: { kind: "yaw" }, compass: { kind: "compass" }, board: { way: "board" }, example: { way: "example" }, raw: { taken: false }, taken: { taken: true },
};
const JUDGES = { "practice-1": judgeDrift, zero: judgeRamp, minute: judgeMinute };

class Imu {
  static SLIDERS = {
    lean: { unit: "°", from: 0, to: 100, step: 1 }, speeds: { unit: "m/s²", from: 0, to: 2.5, step: 0.5 }, warm: { unit: "°C", from: 0, to: 10, step: 1 }, share: { unit: "", from: 0, to: 1, step: 0.01 }, ms: { unit: "ms", from: 2, to: 50, step: 2 },
    high: { unit: "cm", from: 1, to: 15, step: 0.1 }, far: { unit: "cm", from: 10, to: 30, step: 0.5 },
  };
  now = { ...OPENS, ...RAMP, way: "board" };
  moved = { "learn-7": record(SWAY), "learn-9": record(SHOVED) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const bench = { ...BENCH, kit: (names) => BENCH.kit(names, words.kit) };
    this.scenes = new Scenes(words, this.now, { ...SCENES, ...bench }, ({ tried, told, pace, which, taken }) => `${tried}${told}${pace}${which}${taken}`);
    page.add(this.scenes.node, "scenes");
  }

  get step() {
    return this.page.own.step ?? this.page.key;
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks });
    this.scenes.open(this.step);
    page.show("scenes");
  }

  move(seconds) {
    this.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    if (name === "shake") this.now.shakes = !this.now.shakes;
    else Object.assign(this.now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }
  check(value) {
    const kind = JUDGES[this.step](value);
    this.now.told = kind === "right";
    return kind;
  }

  guesses() {
    if (this.step === "learn-7") return this.off.usual > 0.85;
    return ["zero", "minute"].includes(this.step) && !this.now.told;
  }

  // ---- what the page asks ----

  isOn(name) {
    if (name === "shake") return this.now.shakes;
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  /** How far the filter is from the truth with the share that is set, usually and at the worst moment. */
  get off() {
    const { step, now: { share } } = this;
    const all = this.moved[step];
    if (!all) return {};
    if (this.last?.share !== share || this.last.step !== step) {
      const run = joined(all, share);
      this.last = { step, share, usual: miss(all, run), worst: worst(all, run) };
    }
    return this.last;
  }

  get numbers() {
    const { now, page } = this;
    const { lean, warm, ms, high, far } = now;
    const { along, up } = feels(lean);
    const [dt, left] = [ms / 1000, LSM.warm * warm];
    return {
      ...now, along: show(along), high: page.part === "build" ? high : show(up), angle: lean, degrees: warm, minute: show(drift(left, 60)), miss: show(this.off.usual ?? 0), worst: show(this.off.worst ?? 0), tau: show(memory(SHARE, dt), 2), held: show(memory(SHARE, dt)),
      slope: show(slope(high, far)),
    };
  }
}

play(hearing(Imu), WORDS);
