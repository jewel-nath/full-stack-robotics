// Lesson 25 of mechanics: a print is a stack of layers. Which way they run decides where it tears, and what lies below a line decides whether it can be printed at all.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { judgeLayers, judgeWall, lies, lines, show } from "./print.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { doing: "print", way: "stand", lean: 30, held: "both", gap: 20, change: "edge", wall: 1, start: "foot", post: "one", screw: "insert", layer: 129, ticks: 0, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  print: { doing: "print" }, pull: { doing: "pull" }, stand: { way: "stand" }, flat: { way: "flat" }, side: { way: "side" },
  both: { held: "both" }, one: { held: "one" }, props: { held: "props" }, edge: { change: "edge" }, hole: { change: "hole" }, shelf: { change: "shelf" },
  foot: { start: "foot" }, chamfer: { start: "chamfer" }, lift: { start: "lift" }, brim: { start: "brim" },
  split: { post: "split" }, bolt: { post: "bolt" }, insert: { screw: "insert" }, between: { screw: "between" }, through: { screw: "through" },
};
const POST_OF_ONE = "learn-8"; // here "one" is the post in one piece
const WAYS = ["stand", "flat", "side"];
const BEGINS = ["doing", "way", "held", "gap", "change", "post", "screw", "picked"]; // when one of these changes, the scene begins again

class DesignForPrinting {
  static SLIDERS = {
    lean: { unit: "°", from: 0, to: 75, step: 5 }, gap: { unit: "mm", from: 2, to: 40, step: 1 }, wall: { unit: "mm", from: 0.4, to: 2.7, step: 0.05 },
    layer: { unit: "", from: 1, to: 180, step: 1 }, seam: { unit: "g", from: 10, to: 500, step: 10 },
  };
  now = { ...OPENS, seam: 100 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, (now) => BEGINS.map((one) => now[one]).join()), bench: new Bench(words, this.now) };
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

  choice = (name) => (name === "one" && this.page.key === POST_OF_ONE ? { post: "one" } : CHOICES[name]);
  act = (name) => Object.assign(this.now, this.choice(name));
  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "learn-1") this.now.way = WAYS[n];
  }

  check(value) {
    const kind = this.page.key === "practice-1" ? judgeWall(value) : judgeLayers(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(this.choice(name)).every(([what, value]) => this.now[what] === value);

  /** Whether whole lines fill the wall. */
  state() {
    const { count, left } = lines(this.now.wall);
    return !count ? "thin" : left > 0.005 ? "gap" : "right";
  }
  guesses = () => this.page.key === "learn-5" && this.state() !== "right";

  get numbers() {
    const { now } = this;
    return { ...now, wall: show(now.wall), share: show(lies(now.lean) * 100, 0), times: show(500 / now.seam, 1) };
  }
}

play(DesignForPrinting, WORDS);
