// Lesson 4 of mathematics and physics: what a line says. How high it is, how steep, how much lies below it, and what comes next.

import { Beat } from "../drawing/beat.js";
import { play } from "../player/player.js";
import { Ahead, Scale, Two } from "./cell.js";
import { Drive, Pair, Stands } from "./drive.js";
import { EVEN, FAST, MARKS, SLOWLY, TICK, TIMES, judgeForecast, judgeMark, judgeSpeed, judgeWay, short } from "./graph.js";
import { Pour } from "./pour.js";
import { Back, Reading, Stairs, Steep } from "./read.js";
import { Guess, Sides, Stage } from "./trip.js";
import { Under } from "./under.js";
import { WORDS } from "./words.js";

const START = { guess: null, typed: null, told: false, time: 3, place: null, far: 2, side: "place", turn: false, cut: false, rule: false, mid: false, five: false, real: false }; // how each screen opens
const PLACES = { p1: 1, p2: 2 }; // m
const FAR = { f1: 1, f2: 2, f3: 3 }; // m
const SIDES = { asPlace: "place", asSpeed: "speed" };
const PACES = { slow: SLOWLY, quick: FAST, wait: 0 }; // m/s
const STEADY = { go: EVEN, halt: 0, back: -EVEN }; // m/s
const TYPED = { "practice-1": judgeSpeed, "practice-2": judgeWay };

class ReadingAGraph {
  static SLIDERS = { time: { unit: "s", from: 0, to: 9, step: 0.5 } };
  now = { ...START, stood: false, steady: null, pale: false, shows: false, pace: 0, mine: { marks: [] } }; // `mine` is what the learner has measured, in cm
  beat = new Beat(TICK);
  guessed = {}; // what was answered on each screen: whoever comes back finds the picture as they left it

  constructor(page) {
    this.page = page;
    const { words } = page;
    const { now } = this;
    const changed = () => page.lesson && page.refresh(); // the picture has done something by itself
    this.pour = new Pour(words, now, this.beat);
    this.pictures = { // the screen, and what stands beside it
      "learn-0": new Guess(words, now), "learn-1": new Stands(words, now, changed), "learn-2": new Drive(words, now, changed), "learn-3": new Reading(words, now), "learn-4": new Stairs(words, now), "learn-5": new Back(words, now),
      "learn-6": new Sides(words, now), "learn-7": new Pair(words, now, changed), "learn-8": new Under(words, now, Under.LEARN), "learn-9": new Scale(words, now), "learn-10": new Ahead(words, now, false), "learn-11": new Ahead(words, now, true),
      "practice-0": new Stage(words, now), "practice-1": new Steep(words, now), "practice-2": new Under(words, now, Under.COUNT), "practice-3": new Two(words, now),
    };
    for (const [key, picture] of Object.entries(this.pictures)) page.add(picture.node, key);
    page.add(this.pour.node, "pour");
  }

  open(key) {
    const { page, now } = this;
    this.beat.stop();
    Object.assign(now, START);
    this.recall(key);
    if (page.part === "build") {
      this.pour.ticks = page.ticks;
      this.pour.open(page.index);
    } else this.pictures[key].open();
    page.show(page.part === "build" ? "pour" : key);
  }

  /** What was answered on this screen. A number that one has to find is told only when it is right. */
  recall(key) {
    const { now, page } = this;
    if (key in TYPED) Object.assign(now, { typed: this.guessed[key] ?? null, told: TYPED[key](this.guessed[key] ?? NaN) === "right" });
    else Object.assign(now, { guess: this.guessed[key] ?? null, told: key === "build-5" && page.solved });
  }

  move(seconds) {
    if (this.page.part === "build") this.pour.update(this.page.ticks, seconds);
    else this.pictures[this.page.key].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, pictures } = this;
    if (name === "stand") pictures["learn-1"].again();
    else if (name in STEADY || name === "show" || name === "pale") pictures["learn-2"].act(name);
    else if (name in PACES) pictures["learn-7"].act(name);
    else if (name === "t3") Object.assign(now, { time: 3, place: null });
    else if (name in PLACES) now.place = PLACES[name];
    else if (name in FAR) now.far = FAR[name];
    else if (name in SIDES) now.side = SIDES[name];
    else if (name === "zero") now.cut = false;
    else if (name === "cut") now.cut = true;
    else if (name === "beat") this.beat[this.beat.on ? "stop" : "start"]();
    else if (name === "again") now.mine.marks.length = 0;
    else now[name] = !now[name]; // turn, rule, mid, five, real
    if (now.mid) now.rule = true; // it is the ruler that says it
  }

  set(name, value) {
    Object.assign(this.now, { [name]: value, place: null });
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "stand") return now.stood;
    if (name in STEADY) return now.steady === STEADY[name];
    if (name === "show") return now.shows;
    if (name in PACES) return now.pace === PACES[name];
    if (name === "t3") return now.place === null && now.time === 3;
    if (name in PLACES) return now.place === PLACES[name];
    if (name in FAR) return now.far === FAR[name];
    if (name in SIDES) return now.side === SIDES[name];
    if (name === "zero") return !now.cut;
    if (name === "beat") return this.beat.on;
    if (name === "again") return !now.mine.marks.length; // at the beginning
    return now[name];
  }

  /** In the third screen one finds out what the line does by driving. */
  guesses() {
    return this.page.key === "learn-2" && !this.pictures["learn-2"].found;
  }

  get numbers() {
    const { now } = this;
    return { time: now.time, far: now.far, speed: short(now.far / TIMES), when: MARKS[Math.min(now.mine.marks.length, MARKS.length - 1)] };
  }

  /** The picture shows what the answer means. */
  answer(n) {
    const { now, page: { key, part } } = this;
    now.guess = this.guessed[key] = n;
    if (part === "build") this.pour.time = 0;
    else this.pictures[key].start?.();
  }

  check(value) {
    const { now, page: { key } } = this;
    if (key in TYPED) {
      this.guessed[key] = value;
      this.recall(key);
      this.pictures[key].start?.();
      return TYPED[key](value);
    }
    if (key === "build-5") {
      const kind = judgeForecast(value, now.mine.marks);
      now.told = kind === "right";
      return kind;
    }
    if (now.mine.marks.length === MARKS.length) now.mine.marks.length = 0; // all were there: it begins anew
    const kind = judgeMark(value, now.mine.marks);
    if (kind === "next" || kind === "right") {
      now.mine.marks.push(value);
      Object.assign(document.querySelector(".field input"), { value: "" }).focus(); // ready for the next one
    }
    return kind;
  }
}

play(ReadingAGraph, WORDS);
