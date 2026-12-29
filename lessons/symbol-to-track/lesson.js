// Lesson 2 of PCB design: one circuit as a schematic and as a board, what ties the two together, and the last trace drawn by hand.

import { Scenes } from "../drawing/papers.js";
import { MOTOR_SCHEMATIC } from "../drawing/motor-schematic.js";
import { netsOf } from "../drawing/schematic.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { PRINT_SCENES } from "./prints.js";
import { Route } from "./route.js";
import { PULL, SIGN_SCENES } from "./signs.js";
import { judgeCount, judgeLegs, judgePads, legAt } from "./track.js";
import { WORDS } from "./words.js";

const NONE = new Set();
const OPENS = { part: "R1", net: null, read: "plus", way: "signal", leg: 0, named: false, off: NONE, face: "R1", order: "GDS", high: false, mistake: "mirror", fault: "loose", pressed: NONE, legs: NONE, last: null, tried: false, told: false, ticks: 0, ticked: NONE, step: 0 };
const CHOICES = { // what a word sets
  partR: { part: "R1", net: null }, partQ: { part: "Q1", net: null }, netGate: { net: "GATE", part: null }, netGround: { net: "GND", part: null },
  faceR: { face: "R1" }, faceD: { face: "D2" }, faceQ: { face: "Q1" }, faceJ: { face: "J1" },
  plus: { read: "plus", net: "V+", part: null }, ground: { read: "ground", net: "GND", part: null }, flow: { read: "flow", net: null, part: null },
  same: { named: true }, other: { named: false }, right: { order: "GSD" }, breadboard: { order: "GDS" }, third: { order: "SGD" },
  mirror: { mistake: "mirror" }, turned: { mistake: "turned" }, small: { mistake: "small" }, first: { mistake: "first" }, loose: { fault: "loose" }, near: { fault: "near" },
};
const BEGINS = { "learn-2": CHOICES.plus, "learn-9": { fault: "value" } };

class SymbolToTrack {
  static SLIDERS = { leg: { unit: "", from: 0, to: 10, step: 1 } };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...SIGN_SCENES, ...PRINT_SCENES }, ({ tried }) => tried), route: new Route(words), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
    this.pictures.route.changed = () => page.refresh();
    this.now.press = (what) => this.press(what);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    const { ticks } = page;
    Object.assign(now, OPENS, { off: new Set(), pressed: new Set(), legs: new Set() }, BEGINS[key], { tried: picked !== null || page.solved, told: page.solved, ticks: ticks.size, ticked: ticks, step: page.index });
    this.view = page.part === "build" ? "bench" : key === "learn-8" ? "route" : "scenes";
    pictures[this.view].open(this.view === "bench" ? page.index : key);
    page.show(this.view);
  }

  move(seconds) {
    this.pictures[this.view].update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, pictures: { route } } = this;
    if (name === "pull") this.press({ wire: PULL });
    else if (name === "back") now.off.clear();
    else if (name === "dive") route.dive();
    else if (name === "watch") route.play();
    else if (name === "again") route.again();
    else if (name === "signal") now.high = !now.high;
    else Object.assign(now, CHOICES[name]);
  }

  /** Something in the picture was pressed: a part, a net, a wire, a pad or a leg. */
  press({ part = null, net = null, wire, pad, leg }) {
    const { now, page } = this;
    const toggle = (set, one) => set[set.has(one) ? "delete" : "add"](one);
    if (wire !== undefined) toggle(now.off, wire);
    else if (pad) {
      toggle(now.pressed, pad);
      now.last = pad;
    } else if (leg) toggle(now.legs, leg);
    else Object.assign(now, { part, net, read: null });
    page.refresh();
  }

  set(name, value) {
    this.now[name] = value;
  }

  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right });
    if (this.page.key === "learn-9") this.now.fault = "value";
  }

  check(value) {
    const kind = judgeCount(value);
    this.now.told = kind === "right";
    return kind;
  }

  state = () => (this.page.key === "practice-0" ? judgePads(this.now.pressed, this.now.last) : judgeLegs(this.now.legs));

  // ---- what the page asks ----

  isOn(name) {
    const { now, pictures: { route } } = this;
    if (name === "pull") return now.off.has(PULL);
    if (name === "back") return !now.off.size;
    if (name === "dive") return route.pen?.head.side === "bottom";
    if (name === "watch") return Boolean(route.script);
    if (name === "again") return route.pen?.way.length === 1;
    if (name === "signal") return now.high;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  guesses() {
    const { page: { key }, now, pictures: { route } } = this;
    return { "learn-4": !now.off.size, "learn-7": now.leg < 10, "learn-8": !route.pen?.done }[key] ?? false;
  }

  get numbers() {
    const { now, page: { words } } = this;
    const nets = netsOf(MOTOR_SCHEMATIC, now.off);
    const pins = (name) => nets.find((one) => one.name === name)?.pins.join(" ") ?? "";
    const { tip, b, ahead, aside } = legAt(now.leg / 10);
    const two = (value) => value.toFixed(2);
    return {
      gate: pins("GATE"), signalNet: pins("SIGNAL"), count: nets.length, alone: nets.filter((one) => !one.name).map((one) => one.pins.join(" ")).join(", ") || "–",
      face: words.faces[now.face], mistake: words.mistakes[now.mistake], leg: now.leg,
      tip: two(tip), wide: two(b), ahead: ahead.toFixed(3), aside: aside.toFixed(3),
    };
  }
}

play(SymbolToTrack, WORDS);
