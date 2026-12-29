// Lesson 9 of the microcontroller: every moment has one state, silence stops the robot, and a watchdog restarts a program that hangs.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "../two-jobs/bench.js";
import { BUILD as JOBS } from "../two-jobs/programs.js";
import { BUILD, DOG, EACH, LIMIT, SHORT } from "./programs.js";
import { STEPS, makeScenes, mark } from "./scenes.js";
import { FLAGS, OPEN, SPEED, STATES, filled, hung, judgeBite, judgeDog, judgeFar, judgeShort, judgeStop, sensible, show, way } from "./states.js";
import { WORDS } from "./words.js";

const PACE = 0.75; // s for a step of the change of state, while it goes by itself
const STANDS = { moving: false, stopped: true, error: false };
const OPENS = () => ({
  flags: { ...STANDS }, called: null, mixed: false, step: 0, byHand: false, boxes: { silence: null, forward: null }, plays: "silence", speed: SPEED, limit: LIMIT / 1000, moved: false, beat: false, alone: false, safe: "off", held: false,
  dog: false, hangs: false, left: DOG / 1000, fed: 0, bitten: false, bites: 0, since: 0, place: "first", trouble: "hang", dogTime: 20, begins: "LOCKED", copied: null,
});
const CHOICES = { // what a word sets
  mute: { beat: false }, beat: { beat: true }, alone: { alone: true }, latched: { alone: false }, off: { safe: "off" }, brake: { safe: "brake" }, hold: { safe: "hold" },
  first: { place: "first" }, timer: { place: "timer" }, end: { place: "end" }, hangs: { trouble: "hang" }, skips: { trouble: "skip" }, ready: { begins: "READY" }, locked: { begins: "LOCKED" },
};
const PLACES = ["first", "timer", "end"]; // the options of "Where do you feed it?"
const JUDGES = { "practice-1": judgeFar, "build-2": (value) => judgeStop(value, LIMIT, EACH), "build-4": judgeBite, "build-5": (value) => judgeShort(value, LIMIT, SHORT, EACH) };

class StateMachine {
  static SLIDERS = { speed: { unit: "m/s", from: 0.2, to: 1, step: 0.1 }, limit: { unit: "s", from: 0.1, to: 1, step: 0.1 }, dogTime: { unit: "ms", from: 20, to: 800, step: 20 } };
  now = OPENS();

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.scenes = new Scenes(words, this.now, makeScenes((event) => this.fill(event)), mark);
    this.bench = new Bench(words);
    page.add(this.scenes.node, "scenes");
    page.add(this.bench.node, "bench");
  }

  open(key) {
    const { page, now } = this;
    Object.assign(now, OPENS(), { key, told: page.solved, tried: Boolean(page.replies[key]?.text), waited: 0 });
    this.view = key === "build-0" || key === "build-1" ? "bench" : "scenes";
    if (this.view === "scenes") this.scenes.open(key);
    else this.bench.open(page.index);
    page.show(this.view);
  }

  move(seconds) {
    const { now, page } = this;
    if (this.view === "bench") return this.bench.update(page.ticks);
    now.waited += seconds;
    if (now.key === "learn-1" && !now.byHand && now.waited >= PACE) {
      Object.assign(now, { step: (now.step + 1) % STEPS.length, waited: 0 });
      page.refresh();
    }
    const { bites } = now;
    this.scenes.update(seconds);
    if (now.bites !== bites) page.refresh();
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (FLAGS[name]) {
      Object.assign(now.flags, FLAGS[name]);
      Object.assign(now, { called: name, mixed: now.mixed || !sensible(now.flags) });
    } else if (name === "again") Object.assign(now, { flags: { ...STANDS }, called: null });
    else if (name === "step") Object.assign(now, { byHand: true, step: (now.step + 1) % STEPS.length });
    else if (OPEN[name]) this.fill(name);
    else if (name === "hang") Object.assign(now, { hangs: !now.hangs, dog: false });
    else if (name === "dog") Object.assign(now, { dog: !now.dog, hangs: false, left: DOG / 1000, fed: 0, bitten: false });
    else if (name === "feed") Object.assign(now, { fed: now.dog && !now.bitten ? now.fed + 1 : 0, dog: true, hangs: false, left: DOG / 1000, bitten: false });
    else if (CHOICES[name]) Object.assign(now, CHOICES[name], { held: now.held || name === "hold" });
    else this.copy(name);
  }

  /** The next state in one of the two open boxes, and the robot shows what comes of it. */
  fill(event) {
    const { now, page } = this;
    now.boxes[event] = STATES[(STATES.indexOf(now.boxes[event]) + 1) % STATES.length];
    now.plays = event;
    page.refresh();
  }

  /** A browser may forbid it. Then the program still stands in the fold. */
  copy(name) {
    const { now, page } = this;
    now.copied = name;
    navigator.clipboard?.writeText(name === "parts" ? JOBS.parts : BUILD[name]).catch(() => {
      now.copied = null;
      page.refresh();
    });
  }

  set(name, value) {
    Object.assign(this.now, { [name]: value, moved: true });
  }

  /** To each answer the picture shows what comes of it. */
  answer(n) {
    const { now, page } = this;
    Object.assign(now, { tried: true, told: n === page.own.right });
    if (now.key === "learn-5") now.alone = n !== page.own.right;
    if (now.key === "learn-8") now.place = PLACES[n];
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  /** The sentence to keep waits until the learner has seen what it says. */
  guesses() {
    const { mixed, beat, held, bites, dogTime } = this.now;
    return { "learn-0": !mixed, "learn-4": !beat, "learn-6": !held, "learn-7": !bites, "learn-9": judgeDog(dogTime) !== "good" }[this.page.key] ?? false;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "hang") return now.hangs;
    if (name === "dog") return now.dog;
    if (FLAGS[name]) return now.called === name;
    if (CHOICES[name]) return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
    return now.copied !== null && now.copied === name;
  }

  get numbers() {
    const { now } = this;
    const { names } = this.page.words;
    const { speed, limit, dogTime, boxes, plays } = now;
    const own = way(speed, limit);
    const cm = (metres) => show(metres * 100, 1);
    const { on, all } = hung(dogTime);
    return {
      ...now, knows: cm(own.knows), half: show(speed / 2, 2), time: show(own.time, 1), slows: cm(own.slows), all: cm(own.all), stands: show(own.stands, 1),
      did: names.did[now.step], box: plays === "silence" ? "DRIVE, silence" : "LOCKED, forward", judged: names.judged[plays][filled(plays, boxes[plays])], on: cm(on), far: cm(all), verdict: names.verdicts[judgeDog(dogTime)],
    };
  }
}

play(StateMachine, WORDS);
