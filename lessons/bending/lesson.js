// Lesson 12 of mechanics: what happens inside a bar that bends, and why its height counts three times over.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { MADE } from "../stress-and-strain/stress.js";
import { Bench } from "./bench.js";
import { ARM, SOLID, armSinks, holeOf, inertia, judgeLong, judgeSag, judgeThick, outer, plain, show, tube } from "./bend.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { bends: 4, long: 200, high: 10, wide: 20, side: 20, which: "pla", ends: "one", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { pla: { which: "pla" }, alu: { which: "alu" }, one: { ends: "one" }, both: { ends: "both" } }; // what a word sets

class Bending {
  static SLIDERS = {
    bends: { unit: "", from: 0, to: 10, step: 1 }, long: { unit: "mm", from: 100, to: 300, step: 50 }, high: { unit: "mm", from: 5, to: 20, step: 1 }, wide: { unit: "mm", from: 10, to: 40, step: 5 }, side: { unit: "mm", from: 10, to: 30, step: 1 }, first: { unit: "mm", from: 1, to: 8, step: 0.5 },
  };
  now = { ...OPENS, first: 5 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    const building = page.part === "build";
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = building ? "bench" : "scenes";
    this.pictures[this.view].open(building ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act = (name) => Object.assign(this.now, CHOICES[name]);
  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeLong(value) : key === "practice-1" ? judgeThick(value) : judgeSag(value, this.now.first);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { long, high, wide, side, which, first } = now;
    const { stiff } = MADE[which];
    const hole = side > SOLID ? holeOf(side) : 0;
    return {
      ...now, first: String(first), sink: plain(armSinks({ ...ARM, long, high, wide }, stiff)), top: plain(outer(ARM.newtons, ARM.long, ARM.wide, high)), second: plain(inertia(wide, high)), mega: String(stiff),
      times: show(tube(side, hole) / inertia(SOLID, SOLID), 1), wall: side > SOLID ? this.page.words.names.wall.replace("{n}", show((side - hole) / 2, 1)) : this.page.words.names.full_solid,
    };
  }
}

play(Bending, WORDS);
