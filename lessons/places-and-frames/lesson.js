// Lesson 6 of mathematics and physics: two numbers say where a thing is only when one knows whose they are. From the robot's own numbers to the room's, and back.

import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BALL, CHARGER, COMING, SEEN, SLANTED, TURNER, along, goTo, high, judgePaper, judgeQuarter, judgeSlanted, judgeTurn, misses, show, toRobot, toRoom } from "./places.js";
import { Room } from "./room.js";
import { Round } from "./round.js";
import { Steps } from "./steps.js";
import { WORDS } from "./words.js";

const OPENS = { px: 3, py: 2, turn: 0, far: 2, aim: 30, rx: 1, ry: 0.5, looks: 30, step: "ahead", bend: 30, ahead: 2, left: 1, face: 60, way: "long", whose: "camera", off: 5, dist: 4, told: false, tried: false, picked: null };
const VIEWS = { "learn-6": "steps", "learn-9": "round", "practice-3": "round" }; // all others are the room
const CHOICES = { ahead: { step: "ahead" }, left: { step: "left" }, around: { way: "long" }, near: { way: "short" }, camera: { whose: "camera" }, robot: { whose: "robot" }, room: { whose: "room" } }; // what a word sets
const JUDGES = { "practice-0": judgeQuarter, "practice-1": judgeSlanted, "practice-3": judgeTurn, "build-2": judgePaper };

class PlacesAndFrames {
  static SLIDERS = {
    px: { unit: "m", from: 0.5, to: 5, step: 0.5 }, py: { unit: "m", from: 0.5, to: 4, step: 0.5 }, turn: { unit: "°", from: 0, to: 345, step: 15 }, far: { unit: "m", from: 0.5, to: 3, step: 0.5 }, aim: { unit: "°", from: -20, to: 60, step: 10 },
    rx: { unit: "m", from: 0.5, to: 3, step: 0.5 }, ry: { unit: "m", from: 0.5, to: 3, step: 0.5 }, looks: { unit: "°", from: 0, to: 360, step: 10 }, bend: { unit: "°", from: 0, to: 90, step: 10 }, ahead: { unit: "m", from: 0, to: 2.5, step: 0.5 }, left: { unit: "m", from: 0, to: 1, step: 0.5 },
    face: { unit: "°", from: 0, to: 90, step: 10 }, off: { unit: "°", from: 0, to: 20, step: 1 }, dist: { unit: "m", from: 1, to: 4, step: 1 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { room: new Room(words, this.now), steps: new Steps(words, this.now), round: new Round(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const own = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.view = own ? "bench" : VIEWS[key] ?? "room";
    this.pictures[this.view].open(own ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks);
    else this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { turn, far, aim, rx, ry, looks, bend, ahead, left, face, off, dist } = now;
    const pair = (place, digits = 1) => `(${place.map((one) => show(one, digits)).join(", ")})`;
    const straight = toRoom({ x: rx, y: ry, looks: 0 }, SEEN);
    const slanted = toRoom({ ...SLANTED, looks: bend }, [ahead, left]);
    const { lies, turn: todo } = goTo({ ...COMING, looks: face }, CHARGER);
    return {
      ...now,
      forRobot: pair(toRobot({ ...TURNER, looks: turn }, BALL)), aimed: show(aim), goes: show(along(far, aim)), beside: show(high(far, aim)),
      ballX: show(straight[0]), ballY: show(straight[1]), cos: show(along(1, looks), 2), sin: show(high(1, looks), 2), minus: show(-high(1, looks), 2),
      ahead1: pair([along(1, bend), high(1, bend)], 2), left1: pair([-high(1, bend), along(1, bend)], 2), aheadAll: pair([along(ahead, bend), high(ahead, bend)], 2), leftAll: pair([-high(left, bend), along(left, bend)], 2), slanted: pair(slanted, 2),
      lies: show(lies, 0), todo: show(Math.round(lies) - face, 0),
      miss: show(misses(dist, off) * 100, 0),
    };
  }
}

play(PlacesAndFrames, WORDS);
