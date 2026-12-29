// Lesson 1 of PCB design: a circuit board taken apart, layer by layer, and a current that is followed through it.

import { LAYERS } from "../drawing/board.js";
import { DESIGN } from "../drawing/motor-switch.js";
import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { Flat } from "./flat.js";
import { NEAREST, judgeVias } from "./inside.js";
import { SCENES } from "./plans.js";
import { Walk } from "./walk.js";
import { WORDS } from "./words.js";

const OPENS = { off: 0, layer: null, below: false, near: 0, net: "SIGNAL", make: 0, pad: "leg", room: 0.2, mask: true, layers: "two", ticks: 0, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  signal: { net: "SIGNAL" }, plus: { net: "V+" }, motor: { net: "MOTOR-" }, ground: { net: "GND" },
  leg: { pad: "leg" }, chip: { pad: "chip" }, bare: { mask: false }, coat: { mask: true }, two: { layers: "two" }, four: { layers: "four" },
};
const SOLID = { "learn-0": "whole", "learn-1": "apart" }; // the screens in 3D
const NAMES = { "V+": "V+", GND: "GND", "MOTOR-": "MOTOR−", SIGNAL: "SIGNAL" };
const BARE = 2; // layers that are off after the first question, so that the copper is seen

class InsideABoard {
  static SLIDERS = {
    off: { unit: "", from: 0, to: 6, step: 1 }, near: { unit: "", from: 0, to: NEAREST, step: 1 }, make: { unit: "", from: 0, to: 5, step: 1 }, room: { unit: "mm", from: 0.05, to: 0.3, step: 0.05 },
  };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES), walk: new Walk(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
    this.pictures.walk.press = (net) => {
      if (net in NAMES) this.now.net = net;
      page.refresh();
    };
    this.flat = new Flat();
    this.solids = {};
    this.stages = Object.fromEntries(["whole", "apart"].map((name) => [name, Object.assign(document.createElement("div"), { className: "solid-stage" })]));
    for (const [name, stage] of Object.entries(this.stages)) page.add(stage, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0 });
    this.view = SOLID[key] ?? (key === "learn-3" ? "walk" : page.part === "build" ? "bench" : "scenes");
    if (key in SOLID) this.load(SOLID[key]);
    else this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }

  /** The 3D picture is loaded when it is first needed. Until then, and where the browser cannot show it, the flat one is there. */
  async load(name) {
    if (!this.solids[name]) this.stages[name].append(this.flat.node);
    if (this.solids[name] || this.loading) return;
    this.loading = true;
    try {
      const { Layers } = await import("../drawing/layers.js");
      const { words } = this.page;
      for (const [one, stage] of Object.entries(this.stages)) {
        const whole = one === "whole";
        this.solids[one] = new Layers(DESIGN, { names: whole ? {} : words.layers, hint: words.turn, parts: whole, choose: (piece) => !whole && this.choose(piece) });
        stage.replaceChildren(this.solids[one].node);
      }
    } catch (error) {
      console.info(error.message);
    }
  }

  move(seconds) {
    const { view, now } = this;
    if (view in this.stages) {
      const whole = view === "whole";
      const off = whole ? (now.tried ? BARE : 0) : now.off;
      if (this.solids[view]) this.solids[view].update({ off, picked: now.layer, below: now.below }, seconds);
      else this.flat.show(whole && !off ? "parts" : LAYERS[off]);
    } else this.pictures[view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "below") now.below = !now.below;
    else Object.assign(now, CHOICES[name]);
  }

  choose(piece) {
    this.now.layer = piece;
    this.page.refresh();
  }

  set(name, value) {
    this.now[name] = value;
    if (name === "off") this.now.layer = null; // the slider speaks of the next one again
  }

  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const kind = judgeVias(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn = (name) => (name === "below" ? this.now.below : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));

  guesses = () => ({ "learn-1": this.now.off < 4, "learn-2": this.now.near < 8, "learn-5": this.now.make < 5 })[this.page.key] ?? false;

  get numbers() {
    const { now, page: { words } } = this;
    const layer = now.layer ?? LAYERS[now.off];
    return { ...now, room: now.room.toFixed(2), layer: words.layers[layer], job: words.jobs[layer], step: words.steps[now.make], net: NAMES[now.net], joins: words.joins[now.net] };
  }
}

play(InsideABoard, WORDS);
