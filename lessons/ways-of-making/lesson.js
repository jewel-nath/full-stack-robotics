// Lesson 26 of mechanics: one holder made in five ways. A cutter is round, a laser goes right through, a sheet has to be bent, a mould has to open, and each has its price.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { SCENES } from "./scenes.js";
import { SHEETS, STRIP, cut, grows, joint, judgeCross, judgeFlat, judgeTall, leans, needs, show, starts } from "./ways.js";
import { WORDS } from "./words.js";

const OPENS = { way: null, cutter: 8, box: false, ear: false, lie: "side", kerf: 0.2, larger: false, sheet: 3, fold: 90, piece: null, opens: "along", wants: "lean", draft: 2, pieces: 100, dear: false, ticks: 0, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  print: { way: "print" }, mill: { way: "mill" }, laser: { way: "laser" }, bend: { way: "bend" }, mould: { way: "mould" },
  side: { lie: "side" }, lay: { lie: "lay" }, grip: { lie: "grip" }, drawn: { larger: false }, larger: { larger: true }, straight: { piece: "straight" }, curve: { piece: "curve" },
  along: { opens: "along" }, upward: { opens: "upward" }, slots: { opens: "slots" }, lean: { wants: "lean" }, thick: { wants: "thick" }, rib: { wants: "rib" },
};
const SWITCHES = ["box", "ear", "dear"]; // words that are pressed again to take them back
const BEGINS = ["way", "sheet", "wants", "draft", "dear", "picked", "told"]; // when one of these changes, the scene begins again
const JUDGES = { "practice-1": judgeFlat, "practice-3": judgeCross, "build-2": judgeTall };

class WaysOfMaking {
  static SLIDERS = {
    cutter: { unit: "mm", from: 3, to: 16, step: 1 }, kerf: { unit: "mm", from: 0.1, to: 0.3, step: 0.05 }, sheet: { unit: "mm", from: 2, to: 3, step: 1 },
    fold: { unit: "°", from: 0, to: 90, step: 5 }, draft: { unit: "°", from: 0, to: 4, step: 0.5 }, pieces: { unit: "", from: 10, to: 1000, step: 10 },
    carton: { unit: "mm", from: 2, to: 7, step: 0.5 }, outer: { unit: "mm", from: 100, to: 110, step: 0.5 },
  };
  now = { ...OPENS, carton: 3, outer: 104 };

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

  act = (name) => Object.assign(this.now, SWITCHES.includes(name) ? { [name]: !this.now[name] } : CHOICES[name]);
  tick = () => (this.now.ticks = this.page.ticks.size);

  set(name, value) {
    this.now[name] = value;
    if (name === "pieces") this.now.dear = false;
    if (name === "draft") this.now.wants = "lean";
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "learn-5") this.now.fold = 0;
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => (SWITCHES.includes(name) ? this.now[name] : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));

  /** Whether the holes keep away from the bend. */
  state() {
    const sheet = SHEETS[this.now.sheet];
    return Object.values(starts(sheet)).every((edge) => edge >= needs(sheet)) ? "right" : "near";
  }
  guesses = () => this.page.key === "learn-4" && this.state() !== "right";

  get numbers() {
    const { now } = this;
    const sheet = SHEETS[now.sheet];
    const { more, flat, fold } = cut(now.outer);
    return {
      ...now, kerf: show(now.kerf), loose: show(joint(now.kerf, now.larger).loose), thick: show(sheet.thick), radius: show(sheet.radius), free: show(2 * sheet.thick), need: show(needs(sheet), 1),
      lean: show(leans(now.draft)), expected: show(STRIP + grows(now.carton), 1), more: show(more, 1), flat: show(flat, 1), half: show(more / 2), at: show(fold),
    };
  }
}

play(WaysOfMaking, WORDS);
