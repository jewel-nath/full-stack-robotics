// Lesson 24 of electronics: a brain wants 5 V, the battery has 12. One way turns the rest into heat, the other switches it down.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { BUCKS } from "./buck.js";
import { GRAPHS } from "./graphs.js";
import { HEIGHTS } from "./heights.js";
import { BATTERY, BRAIN, BUCK, CELLS, DROPOUT, KIT, NEEDS, ROOM, SMALL, after, breaks, duty, heat, judgeFirst, judgeHeat, judgeOhms, judgeTaken, judgeTwo, holdsTo, lifted, ripple, show, swing, taken } from "./regulator.js";
import { ANY, COMES, DROPS, FIRST, TWICE } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { mode: "works", load: BRAIN.sleeps, battery: BATTERY, amps: 1, chip: "lm317", low: 6, parts: 0, half: "both", micro: BUCK.henry * 1e6, khz: BUCK.hertz / 1000, task: null, second: KIT.ohms, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  works: { mode: "works" }, sleeps: { mode: "sleeps" }, idle: { load: BRAIN.sleeps }, busy: { load: BRAIN.works }, lm317: { chip: "lm317" }, ams1117: { chip: "ams1117" }, mcp1700: { chip: "mcp1700" },
  alone: { parts: 0 }, coiled: { parts: 1 }, tank: { parts: 2 }, on: { half: "on" }, off: { half: "off" }, both: { half: "both" }, sensor: { task: "sensor" }, computer: { task: "computer" }, quiet: { task: "quiet" }, up: { task: "up" },
};
const JUDGES = { [FIRST]: judgeFirst, [TWICE]: judgeTwo, [ANY]: judgeOhms, [COMES]: judgeTaken };

class LdoAndBuck {
  static SLIDERS = {
    load: { unit: "A", from: 0.1, to: 1, step: 0.05 }, battery: { unit: "V", from: 7, to: 15, step: 0.5 }, amps: { unit: "A", from: 0.02, to: 1, step: 0.02 }, low: { unit: "V", from: 3, to: 6, step: 0.05 }, micro: { unit: "µH", from: 15, to: 100, step: 1 }, khz: { unit: "kHz", from: 100, to: 500, step: 10 },
    second: { unit: "Ω", from: 0, to: 800, step: 10 }, own: { unit: "V", from: 5, to: 6.5, step: 0.05 }, enters: { unit: "V", from: 2, to: 6.5, step: 0.05 }, leaves: { unit: "V", from: 0.5, to: 3, step: 0.05 },
  };
  now = { ...OPENS };
  own = { own: CELLS, enters: 4, leaves: 2 }; // what the learner has measured; until then something near it
  measured = new Set(); // which of these the learner has set

  constructor(page) {
    this.page = page;
    this.pictures = { scenes: new Scenes(page.words, this.now, { ...HEIGHTS, ...BUCKS, ...GRAPHS }), bench: new Bench(page.words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-0" && now.tried) now.mode = "sleeps";
    if (key === "learn-2" || key === "learn-6") now.told = now.tried;
    this.view = page.part === "build" && page.index !== ANY ? "bench" : "scenes";
    pictures[this.view].open(this.view === "bench" ? page.index : key);
    if (this.view === "scenes") pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    const { page, pictures } = this;
    if (this.view === "scenes") pictures.scenes.update(seconds);
    else pictures.bench.update(page.ticks, page.index >= DROPS ? this.own.own : CELLS, seconds);
  }

  // ---- what the learner does ----

  act(name) {
    Object.assign(this.now, CHOICES[name]);
  }

  set(name, value) {
    this.measured.add(name);
    this[name in this.own ? "own" : "now"][name] = value;
  }

  answer(n) {
    const { page, now } = this;
    Object.assign(now, { picked: n, tried: true, told: n === page.own.right });
    if (page.part === "learn") now.told = true;
    if (page.key === "learn-0") now.mode = "sleeps";
    if (page.key === "learn-6") now.battery = 10;
    if (page.key === `build-${DROPS}`) return this.foretold(n + 1);
    return undefined;
  }

  /** Which diode is one too many depends on the learner's own battery. */
  foretold(count) {
    const { own } = this.own;
    const first = breaks(own);
    const words = this.page.words.foretold;
    const left = { own, n: first, before: after(own, first - 1), left: after(own, first || 3), needs: NEEDS };
    const fill = (text) => text.replace(/\{(\w+)\}/g, (_, name) => show(left[name], name === "needs" ? 1 : 2));
    return { text: fill(first === 0 ? words.never : (first === count ? words.right : words.wrong)), right: first === 0 || first === count };
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "practice" ? judgeHeat(value) : JUDGES[index](value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  /** The sentence to keep would tell what the learner is to guess first. */
  guesses() {
    const { key } = this.page;
    return (key === "learn-9" && !this.now.task) || ([`build-${TWICE}`, `build-${ANY}`].includes(key) && !this.now.told);
  }

  isOn(name) {
    return Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);
  }

  get numbers() {
    const { now, own } = this;
    const seen = (name) => this.measured.has(name);
    if (this.page.part === "build") return { ...own, drop: seen("enters") && seen("leaves") ? show(own.enters - own.leaves) : "?", entered: seen("enters") ? show(own.enters) : "?", left: seen("leaves") ? show(own.leaves) : "?", second: now.second, made: show(KIT.hold + lifted(now.second)) };
    const { battery, amps, told, chip, micro, khz } = now;
    const watts = heat(battery, BRAIN.volts, amps);
    const set = { henry: micro * 1e-6, hertz: khz * 1000 };
    return {
      ...now, ohms: show((BATTERY - BRAIN.volts) / now.load, 1), watts: show(watts), warmer: told ? show(watts * SMALL.warms, 0) : "?", inside: told ? show(ROOM + watts * SMALL.warms, 0) : "?",
      drop: show(DROPOUT[chip]), least: show(holdsTo(DROPOUT[chip])), share: told || battery === BATTERY ? show(duty(battery) * 100, 0) : "?", swings: show(swing(BATTERY, set)), tremble: show(ripple(swing(BATTERY, set)), 3), trembles: show(ripple(swing(BATTERY, set)) * 1000, 0),
      why: this.page.words.why[now.task] ?? "", taken: now.tried ? show(taken(battery)) : "?", power: now.tried ? show((BRAIN.volts * BRAIN.works) / BUCK.efficiency) : "?",
    };
  }
}

play(LdoAndBuck, WORDS);
