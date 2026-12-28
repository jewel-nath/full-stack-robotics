// Lesson 5 of mathematics and physics: a motor knows its angle, and the robot has to know where its hand is. The two shadows of an arm are the cosine and the sine.

import { play } from "../player/player.js";
import { Arm } from "./arm.js";
import { Face } from "./face.js";
import { Paper } from "./paper.js";
import { ARM, PARTS, RADIAN, along, degrees, high, judgeAngle, judgeDrawn, judgeHigh, judgeTorque, show, towards } from "./turn.js";
import { Two } from "./two.js";
import { Wave } from "./wave.js";
import { WORDS } from "./words.js";

const START = { angle: 30, long: ARM, lamp: "above", third: 0, cosine: false, tool: "atan2", ahead: 30, left: 20, first: 60, second: 0, guess: null, told: false };
const BEGIN = { // how a screen opens, where that is not as above
  "learn-0": { angle: 0 }, "learn-1": { angle: 40 }, "learn-6": { angle: 150 }, "learn-8": { tool: "atan" }, "learn-10": { angle: RADIAN },
  "practice-0": { angle: 60 }, "practice-1": { long: 30 }, "practice-2": { angle: 90 }, "practice-3": { angle: 60 },
};
const VIEWS = { "learn-7": "wave", "learn-8": "face", "learn-9": "face", "learn-11": "two" };
const ANGLES = { flat: 0, up: 90, quarter: 90, half: 180, whole: 360, a0: 0, a30: 30, a60: 60, a90: 90, a150: 150, a210: 210, a330: 330, one: RADIAN, three: degrees(3), pi: 180 };
const LONGS = { l20: 20, l40: 40 };
const LAMPS = { above: "above", side: "side" };
const PARTS_OF_TURN = { t1: 0, t2: 30, t3: 60 };
const BALLS = { front: [30, 20], behind: [-30, -20] };
const JUDGES = { "practice-1": judgeHigh, "practice-3": judgeTorque, "build-2": judgeDrawn, "build-3": judgeDrawn, "build-4": judgeAngle };

class Angle {
  static SLIDERS = {
    angle: { unit: "°", from: 0, to: 90, step: 5 }, round: { unit: "°", from: 0, to: 360, step: 10 }, long: { unit: "cm", from: 20, to: 40, step: 5 },
    ahead: { unit: "cm", from: -30, to: 30, step: 10 }, left: { unit: "cm", from: -30, to: 30, step: 10 }, first: { unit: "°", from: 0, to: 90, step: 10 }, second: { unit: "°", from: 0, to: 90, step: 10 },
  };
  now = { ...START };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { arm: new Arm(words, this.now), wave: new Wave(words, this.now), face: new Face(words, this.now), two: new Two(words, this.now), paper: new Paper(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, START, BEGIN[key], { told: page.solved, guess: page.replies[key]?.picked ?? null });
    if (now.guess !== null) this.answer(now.guess);
    this.view = page.part === "build" ? "paper" : VIEWS[key] ?? "arm";
    this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    this.pictures[this.view].update(this.view === "paper" ? this.page.ticks : seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in ANGLES) now.angle = ANGLES[name];
    else if (name in LONGS) now.long = LONGS[name];
    else if (name in LAMPS) now.lamp = name;
    else if (name in PARTS_OF_TURN) {
      now.third = PARTS_OF_TURN[name];
      this.pictures.arm.time = 0;
    } else if (name in BALLS) [now.ahead, now.left] = BALLS[name];
    else if (name === "cosine") now.cosine = !now.cosine;
  }

  set(name, value) {
    this.now[name === "round" ? "angle" : name] = value;
  }

  answer(n) {
    const { now, page: { key } } = this;
    now.guess = n;
    if (key === "learn-0") now.angle = 45;
    if (key === "practice-0") now.told = true;
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in ANGLES) return now.angle === ANGLES[name];
    if (name in LONGS) return now.long === LONGS[name];
    if (name in LAMPS) return now.lamp === name;
    if (name in PARTS_OF_TURN) return now.third === PARTS_OF_TURN[name];
    if (name in BALLS) return now.ahead === BALLS[name][0] && now.left === BALLS[name][1];
    return name === "cosine" && now.cosine;
  }

  get numbers() {
    const { angle, long, ahead, left, first, second } = this.now;
    return {
      angle, round: angle, long, ahead, left, first, second, cos: show(along(1, angle), 2), sin: show(high(1, angle), 2), along: show(along(long, angle)), high: show(high(long, angle)),
      side: show(left), front: show(ahead), towards: ahead || left ? `${show(towards(ahead, left))}°` : "–",
      x: show(along(PARTS[0], first) + along(PARTS[1], second)), y: show(high(PARTS[0], first) + high(PARTS[1], second)),
    };
  }
}

play(Angle, WORDS);
