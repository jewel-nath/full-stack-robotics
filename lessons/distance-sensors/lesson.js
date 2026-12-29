// Lesson 6 of microcontroller and sensors: four distance sensors in the same room, when each of them lies, and what a robot makes of an answer that is none.

import { Scenes } from "../drawing/papers.js";
import { Table } from "../drawing/shelf.js";
import { play } from "../player/player.js";
import { BENCH, REAL, example } from "./bench.js";
import { asked, crosstalk, halt, oneMissing, otherGap, pairs, planes, three, unknown } from "./deeds.js";
import { LASER, LIDAR, SONAR, STEP, covered, judgeGap, judgeHalt, judgeX, show, stops, wide } from "./sensors.js";
import { aslant, bent, doorway, flat, gaps, pane, reaches, tooNear } from "./sights.js";
import { WORDS } from "./words.js";

const SCENES = {
  "learn-0": flat, "learn-1": doorway, "learn-2": aslant, "learn-3": pane, "learn-4": reaches, "learn-5": tooNear, "learn-6": gaps, "learn-7": bent, "learn-8": planes, "learn-9": unknown, "learn-10": three, "learn-11": halt, "learn-12": pairs,
  "practice-0": otherGap, "practice-1": crosstalk, "practice-2": oneMissing, "practice-3": asked,
};
const OPENS = { drive: 0, turn: 0, who: "sonar", away: 1, look: "sound", tilt: 0, soft: false, stuff: "glass", hand: 2, reach: 4, drives: 0.5, turns: 90, stands: "shoe", looks: false, code: "big", series: "wild", speed: 0.5, pair: ["laser", "sharp"], dir: 0, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  sonar: { who: "sonar" }, laser: { who: "laser" }, sharp: { who: "sharp" }, lidar: { who: "lidar" }, bySound: { look: "sound" }, byLight: { look: "light" }, wall: { soft: false }, curtain: { soft: true },
  glass: { stuff: "glass" }, mirror: { stuff: "mirror" }, shoe: { stands: "shoe", looks: false }, table: { stands: "table", looks: false }, step: { stands: "step", looks: false }, cliff: { stands: "step", looks: true },
  zero: { code: "zero" }, big: { code: "big" }, late: { code: "late" }, none: { code: "none" }, wild: { series: "wild" }, gap: { series: "gap" }, both: { series: "both" }, true: { series: "true" },
  sound: { way: "sound" }, light: { way: "light" }, nothing: { way: "none" },
};
const PAIR = /^take(\w+)$/; // a word that puts a sensor into the pair, or takes it out
const WAY = /^d(\d+)$/; // a word that chooses a direction
const MOST = 2; // sensors in a pair

class DistanceSensors {
  static SLIDERS = {
    drive: { unit: "m", from: 0, to: 2.5, step: 0.5 }, turn: { unit: "°", from: -60, to: 60, step: 10 }, away: { unit: "m", from: 0.5, to: 3.5, step: 0.5 }, tilt: { unit: "°", from: 0, to: 60, step: 5 }, hand: { unit: "cm", from: 1, to: 80, step: 1 }, reach: { unit: "m", from: 1, to: 8, step: 1 },
    drives: { unit: "m/s", from: 0, to: 1, step: 0.25 }, turns: { unit: "°/s", from: 0, to: 90, step: 30 }, speed: { unit: "m/s", from: 0.1, to: 0.8, step: 0.1 }, tape: { unit: "m", from: 0.3, to: 6, step: 0.05 },
  };
  now = { ...OPENS, way: "sound", tapes: example(), taped: new Set() };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const scenes = { ...SCENES, ...BENCH, "build-0": (names) => BENCH["build-0"](names, words.kit, (name) => this.table.open(REAL[name])) };
    this.scenes = new Scenes(words, this.now, scenes, ({ tilt, soft, stuff, drives, turns, series, speed, told, tried }) => [tilt, soft, stuff, drives, turns, series, speed, told, tried].join());
    page.add(this.scenes.node, "scenes");
    this.table = new Table(page, () => page.show("scenes"));
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, steps: page.ticks });
    this.scenes.open(key);
    this.scenes.scene.open?.();
    page.show("scenes");
  }

  move = (seconds) => (this.page.view === "real" ? this.table : this.scenes).update(seconds);

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    const [, own] = PAIR.exec(name) ?? [];
    if (own) now.pair = now.pair.includes(own) ? now.pair.filter((one) => one !== own) : [...now.pair, own].slice(-MOST);
    else if (WAY.test(name)) now.dir = Number(WAY.exec(name)[1]);
    else Object.assign(now, CHOICES[name]);
    if (name === "mirror" || name === "glass") this.scenes.scene.open?.();
  }
  set(name, value) {
    const { now } = this;
    if (name === "tape") {
      now.tapes[now.dir] = value;
      now.taped.add(now.dir);
    } else now[name] = value;
    if (name === "tilt") now.soft = false;
  }
  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }
  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeGap(value) : key === "practice-3" ? judgeHalt(value) : judgeX(value, this.now.tapes[135], 135);
    this.now.told = kind === "right";
    return kind;
  }

  /** The sentence to keep waits until the door is lost, the wall has thrown the sound away, two sensors cover all, or the mirror was turned. */
  guesses() {
    const { away, tilt, soft, pair, steps } = this.now;
    return { "learn-1": away < 3.5, "learn-2": !soft && tilt <= SONAR.cone / 2, "learn-12": covered(pair).includes(false), "build-4": !steps.has(3) }[this.page.key] ?? false;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    const [, own] = PAIR.exec(name) ?? [];
    if (own) return now.pair.includes(own);
    if (WAY.test(name)) return now.dir === Number(WAY.exec(name)[1]);
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { now } = this;
    const { away, look, reach, drives, turns, speed } = now;
    const degrees = look === "sound" ? SONAR.cone : LASER.cone;
    const { knows, brakes, time, all } = stops(speed);
    const swing = turns / LIDAR.turns;
    return {
      ...now, degrees, width: show(wide(away, degrees)), reachCm: String(reach * 100), gapCm: show(wide(reach * 100, STEP), 1), moved: show((drives * 100) / LIDAR.turns, 1), swing: show(swing), off: show(wide(400, swing), 0), knows: show(knows * 100, 1), brakes: show(brakes * 100, 1), time: show(time), half: show(speed / 2), all: show(all * 100, 0), tape: now.tapes[now.dir],
    };
  }
}

play(DistanceSensors, WORDS);
