// Lesson 3 of PCB design: where the parts of a board go, first by feeling and then by an order, and what a bad place costs.

import { play } from "../player/player.js";
import { Scenes } from "../drawing/papers.js";
import { Bench } from "./bench.js";
import { FOUND, INSIDE, MADE, costs } from "./layout.js";
import { PER_MM, dip, judgeCrossings } from "./near.js";
import { BESIDE, CALM, HOT, LOUD, apartFrom, over } from "./neighbours.js";
import { judgeCount, judgeThread } from "./paper.js";
import { Placing } from "./placing.js";
import { isFault, judgeFaults } from "./quiz.js";
import { reach, scenes } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { turns: 0, way: "on", reach: 20, spots: BESIDE, out: 0, cut: false, needs: "driver", step: 0, ticks: 0, tried: false, told: false, picked: null };
const CHOICES = { on: { way: "on" }, off: { way: "off" }, both: { way: "both" }, driver: { needs: "driver" }, plug: { needs: "plug" }, machine: { needs: "machine" }, names: { needs: "names" } }; // what a word sets
const PLACES = ["learn-0", "learn-4", "learn-9"]; // the screens with the board whose parts move
const EASED = 4; // crossings at which somebody has seen on the first screen what placement does
const SMALL = 28; // mm round at which the quick loop has become small
const mm = (value) => String(Math.round(value));
const [A, B, SHORT] = [costs(INSIDE), costs(MADE), costs(FOUND.short)];

class Placement {
  static SLIDERS = { reach: { unit: "mm", from: 2, to: 30, step: 1 }, out: { unit: "mm", from: 0, to: 14, step: 1 }, step: { unit: "", from: 0, to: 5, step: 1 } };
  now = { ...OPENS, found: [], last: null, inside: mm(A.long), made: mm(B.long) };

  constructor(page) {
    this.page = page;
    const { words } = page;
    const noticed = (change) => {
      Object.assign(this.now, change);
      page.refresh();
    };
    Object.assign(this.now, {
      turned: () => noticed({ turns: this.now.turns + 1 }),
      reached: (value) => noticed({ reach: reach(value) }),
      put: (name, place) => noticed({ spots: { ...this.now.spots, [name]: place } }),
      pressed: (name) => noticed({ last: name, found: isFault(name) ? [...new Set([...this.now.found, name])] : this.now.found }),
    });
    this.pictures = { scenes: new Scenes(words, this.now, scenes(this.now)), placing: new Placing(words, this.now), bench: new Bench(words, this.now) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
    this.pictures.placing.changed = () => page.refresh();
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved, ticks: page.ticks?.size ?? 0, last: null });
    this.view = PLACES.includes(key) ? "placing" : page.part === "build" ? "bench" : "scenes";
    this.pictures[this.view].open(page.part === "build" ? page.index : key);
    page.show(this.view);
  }

  move = (seconds) => this.pictures[this.view].update(seconds);

  // ---- what the learner does ----

  act(name) {
    const { now, pictures: { placing } } = this;
    if (name === "cut") Object.assign(now, { cut: !now.cut, out: now.cut ? now.out : 8 });
    else if (name === "mess" || name === "made") placing.back();
    else if (name === "ours") placing.ours();
    else Object.assign(now, CHOICES[name]);
  }

  set = (name, value) => (this.now[name] = value);
  tick = () => (this.now.ticks = this.page.ticks.size);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right, turns: 0 });
  }

  check(value) {
    const kind = { "practice-2": judgeCrossings, "build-3": judgeCount, "build-5": judgeThread }[this.page.key](value);
    Object.assign(this.now, { tried: kind !== "wrong", told: kind === "right" });
    return kind;
  }

  state = () => judgeFaults(this.now.found, this.now.last);

  // ---- what the page asks ----

  isOn(name) {
    if (name === "cut") return this.now.cut;
    if (["mess", "made", "ours"].includes(name)) return this.pictures.placing.isAt(name);
    return name in CHOICES && Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  guesses() {
    const { now, distances: { sensor, can, loud }, pictures: { placing } } = this;
    return {
      "learn-0": () => placing.costs.crossed.length > EASED, "learn-3": () => now.way !== "both", "learn-4": () => placing.costs.loop.round > SMALL, "learn-5": () => now.reach > 5,
      "learn-6": () => sensor < CALM.sensor || can < CALM.can || loud < CALM.loud, "learn-7": () => over(now.out, now.cut) > 0, "learn-9": () => now.step < 5,
    }[this.page.key]?.() ?? false;
  }

  get distances() {
    const { spots } = this.now;
    return { sensor: apartFrom("sensor", spots.sensor, HOT).mm, can: apartFrom("can", spots.can, HOT).mm, loud: apartFrom("sensor", spots.sensor, LOUD).mm };
  }

  get numbers() {
    const { now, distances, page: { words }, pictures: { placing } } = this;
    const [step_name, step_words] = words.steps[now.step];
    return {
      ...now, round: placing.costs ? mm(placing.costs.loop.round) : "", nano: String(now.reach * PER_MM), volts: dip(now.reach).toFixed(2), ...Object.fromEntries(Object.entries(distances).map(([name, value]) => [name, mm(value)])),
      under: String(over(now.out, now.cut)), step_name, step_words, tries: FOUND.tries.toLocaleString("en"), inside_tries: FOUND.inside.toLocaleString("en"), short: mm(SHORT.long), short_round: mm(SHORT.loop.round),
    };
  }
}

play(Placement, WORDS);
