// Lesson 10 of mechanics: every arm is a spring with a beat of its own, a push in that beat makes it shake, and what one does against it.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { ARM, HANG, MOTOR, RUBBER, beatOf, judgeHeavier, judgePulled, judgeTen, own, show, stretch, ten, through, times, trembles } from "./springs.js";
import { WORDS } from "./words.js";

const OPENS = { newtons: 5, stiff: 400, mass: 1, damp: 0.05, pushes: 1, mount: 30, move: 0.2, ticks: 0, told: false, tried: false, picked: null };

class SpringsAndVibration {
  static SLIDERS = {
    newtons: { unit: "N", from: 0, to: 12, step: 1 }, stiff: { unit: "N/m", from: 100, to: 900, step: 100 }, mass: { unit: "kg", from: 0.5, to: 4, step: 0.5 }, damp: { unit: "", from: 0.05, to: 2, step: 0.05 },
    pushes: { unit: "Hz", from: 0.5, to: 6, step: 0.5 }, mount: { unit: "Hz", from: 5, to: 40, step: 5 }, move: { unit: "s", from: 0.1, to: 1.5, step: 0.1 }, sag: { unit: "cm", from: 0.5, to: 6, step: 0.5 },
  };
  now = { ...OPENS, found: new Set([1]), sag: 2.5 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, ({ tried, told, damp }) => `${tried}${told}${damp}`), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { damp: key === "learn-6" ? ARM.damp : OPENS.damp, found: new Set([1]), picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  set(name, value) {
    this.now[name] = value;
    if (name === "pushes") this.now.found.add(value);
  }
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeHeavier(value) : key === "practice-1" ? judgePulled(value) : judgeTen(value, this.now.sag);
    this.now.told = kind === "right";
    return kind;
  }

  guesses() {
    const { key } = this.page;
    return (key === "learn-5" && !this.now.found.has(ARM.hertz)) || (key === "learn-9" && Math.abs(this.now.move - 0.5) > 0.01);
  }

  // ---- what the page asks ----

  get numbers() {
    const { now } = this;
    const { newtons, stiff, mass, damp, pushes, mount, move, sag } = now;
    return {
      ...now, far: show(stretch(newtons, HANG.stiff), 3), beat: show(own(stiff, mass), 1), period: show(1 / own(stiff, mass)), share: show(stiff / mass, 0), times: show(times(pushes, ARM.hertz, ARM.damp), 1), top: show(times(3, 3, damp), 1),
      gets: show(100 * through(MOTOR, mount, RUBBER), 0), trembles: show(trembles(move), 1), hertz: show(beatOf(sag), 1), ten: show(ten(sag), 1),
    };
  }
}

play(SpringsAndVibration, WORDS);
