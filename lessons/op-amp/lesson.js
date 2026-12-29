// Lesson 15 of electronics: an op-amp makes a few mV larger. It moves its output until its two inputs are equal, and two resistors say how far that is.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { KIT, SHUNT, gain, judgeAmps, judgeCeiling, judgeFor, judgeMotor, judgeOut, judgeRf, judgeTiny, show, spare, tiny } from "./amp.js";
import { Bench } from "./bench.js";
import { CIRCUITS } from "./circuits.js";
import { LEVELS } from "./levels.js";
import { CEILING, LARGER, LESS, RUN, TINY } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { held: false, size: SHUNT, diff: -1, kicks: 0, kick: 0, hang: "none", rf: 1, rg: 1, compares: false, times: 2, sign: false, which: "mcp", off: 4.5, still: false, short: false, both: false, tried: false, told: false, picked: null };
const SWITCHES = { hold: "held", sign: "sign", still: "still", second: "both" }; // what a word turns on and off
const CHOICES = { // what a word sets
  straight: { hang: "straight" }, through: { hang: "through" }, one: { rf: 1, rg: 1 }, two: { rf: 2, rg: 1 }, three: { rf: 3, rg: 1 },
  mcp: { which: "mcp" }, lm: { which: "lm" }, far: { short: false }, near: { short: true },
};
const PUSHES = { up: 1.9, down: 0.3 }; // V to which a push takes the output
const FITS = [10, 16]; // the gains that fit the brain

class OpAmp {
  static SLIDERS = {
    size: { unit: "Ω", from: 0.1, to: 1, step: 0.1 }, diff: { unit: "mV", from: -3, to: 3, step: 2 }, rf: { unit: "kΩ", from: 1, to: 4, step: 1 }, rg: { unit: "kΩ", from: 1, to: 4, step: 1 },
    times: { unit: "", from: 2, to: 30, step: 1 }, off: { unit: "mV", from: -4.5, to: 4.5, step: 0.5 },
  };
  now = { ...OPENS };
  mine = 0.19; // V of the learner's own small voltage

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...CIRCUITS, ...LEVELS }, ({ picked }) => String(picked)), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-5") Object.assign(now, { rf: 4, rg: 2 }); // three different numbers
    now.compares = key === "learn-8";
    const building = page.part === "build";
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in PUSHES) Object.assign(now, { kicks: now.kicks + 1, kick: PUSHES[name] });
    else if (name in SWITCHES) now[SWITCHES[name]] = !now[SWITCHES[name]];
    else Object.assign(now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? this.judge(index)(value) : [judgeOut, judgeAmps, judgeRf][index](value);
    if (part === "build" && index === TINY && kind === "right") this.mine = tiny(value);
    this.now.told = kind === "right";
    return kind;
  }

  judge(step) {
    return { [TINY]: judgeTiny, [LARGER]: judgeFor(this.mine, gain(KIT.rf, KIT.rg)), [LESS]: judgeFor(this.mine, gain(KIT.rf / 2, KIT.rg)), [CEILING]: judgeCeiling, [RUN]: judgeMotor }[step];
  }

  guesses() {
    const { key } = this.page;
    const { diff, times } = this.now;
    return (key === "learn-1" && diff < 0) || (key === "learn-6" && (times < FITS[0] || times > FITS[1]));
  }

  // ---- what the page asks ----

  isOn = (name) => (name in PUSHES ? this.now.kick === PUSHES[name] : name in SWITCHES ? this.now[SWITCHES[name]] : Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value));

  get numbers() {
    const { now, mine } = this;
    const { rf, rg, times } = now;
    const made = (count) => ({ out: show(mine * count), spare: show(spare(mine, count), 1) });
    return {
      ...now, size: show(now.size, 1), gain: show(gain(rf, rg)), each: show(1 / rg), upper: show(rf / rg), above: String(times - 1),
      mine: show(mine), eleven: made(11).out, elevenOff: made(11).spare, six: made(6).out, sixOff: made(6).spare, thirty: show(mine * gain(KIT.rf, KIT.small), 1),
    };
  }
}

play(OpAmp, WORDS);
