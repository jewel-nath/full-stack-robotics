// Lesson 17 of electronics: a MOSFET that is only on or off stays cool, and switched quickly it gives a motor any mean that one wants.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { CIRCUITS } from "./circuits.js";
import { GRAPHS, PERIOD } from "./graphs.js";
import { BATTERY, FAST, changes, clock, inWatts, jerks, judgeForetold, judgeMean, judgeMeter, mean, percent, show, written } from "./pwm.js";
import { HOW, RUN, TIME, TURN } from "./table.js";
import { TIMERS } from "./timer.js";
import { Tone } from "./tone.js";
import { WORDS } from "./words.js";

const OPENS = { way: "on", held: true, beats: 0, duty: 25, quarter: 1, hertz: 100, slowly: 2, flicker: 40, sounds: 500, plays: 0, khz: 20, value: 128, turned: 25, phase: null, servo: false, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  on: { way: "on" }, half: { way: "half" }, one: { beats: 1 }, two: { beats: 2 }, q25: { quarter: 1 }, q50: { quarter: 2 }, q75: { quarter: 3 },
  hz100: { hertz: 100 }, khz1: { hertz: 1000 }, khz5: { hertz: 5000 }, khz20: { hertz: FAST }, slow2: { slowly: 2 }, slow10: { slowly: 10 }, slow100: { slowly: 100 },
  fills: { phase: "fills" }, empties: { phase: "empties" }, both: { phase: null },
};
const TONES = { tone500: 500, tone4000: 4000, tone20000: 20000 }; // Hz
const FINE = 2; // of the last answers of Build, so many say that all is well
const LASTS = 2; // s that the picture shows a tone as loud

class Pwm {
  static SLIDERS = {
    duty: { unit: "%", from: 0, to: 100, step: 5 }, flicker: { unit: "Hz", from: 20, to: 400, step: 20 }, khz: { unit: "kHz", from: 1, to: 200, step: 1 }, value: { unit: "", from: 0, to: 255, step: 1 }, turned: { unit: "%", from: 0, to: 100, step: 5 },
    on: { unit: "s", from: 0.5, to: 15, step: 0.1 }, round: { unit: "s", from: 5, to: 20, step: 0.1 }, high: { unit: "V", from: 3, to: 6, step: 0.05 },
  };
  now = { ...OPENS };
  own = { on: 3.4, round: 10.3, high: 4.6 }; // what the learner has timed and measured; until then what is computed
  tone = new Tone();

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...CIRCUITS, ...GRAPHS, ...TIMERS }, ({ slowly }) => String(slowly)), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    this.tone.stop();
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-0" && now.tried) now.way = "half";
    if (key === "learn-4") now.hertz = 5000;
    if (key === "learn-6") now.duty = 50;
    const building = page.part === "build" && page.index !== HOW && page.index !== TURN;
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    this.now.plays = Math.max(0, this.now.plays - seconds);
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds);
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, tone } = this;
    if (name === "tap") Object.assign(now, { held: now.beats ? true : !now.held, beats: 0 });
    else if (name === "servo") now.servo = !now.servo;
    else if (name in TONES) {
      Object.assign(now, { sounds: TONES[name], plays: LASTS });
      if (TONES[name] < FAST) tone.play(TONES[name]);
      else tone.stop();
    } else Object.assign(now, CHOICES[name]);
  }

  set(name, value) {
    if (name in this.own) this.own[name] = value;
    else this.now[name] = value;
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "learn-0") this.now.way = "half";
    return this.page.part === "build" && this.page.index === RUN ? { text: this.page.own.replies[n], right: n < FINE } : undefined;
  }

  check(value) {
    const { part, index } = this.page;
    const { on, round, high } = this.own;
    const kind = part === "practice" ? judgeMean(value) : index === TIME ? judgeForetold(this.own)(value) : judgeMeter((high * on) / round)(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "tap") return now.held && !now.beats;
    if (name === "servo") return now.servo;
    if (name in TONES) return now.sounds === TONES[name];
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { now, own } = this;
    const timed = clock(now.turned / 100); // the pause is what the rounded numbers leave, so that they add up
    if (this.page.part === "build") return { ...own, turned: now.turned, timed: percent(show(timed.on, 1) / show(timed.round, 1)), filled: show(timed.on, 1), emptied: show(show(timed.round, 1) - show(timed.on, 1), 1), lasts: show(timed.round, 1), on: show(own.on, 1), round: show(own.round, 1), high: show(own.high), foretold: show((own.high * own.on) / own.round) };
    const { duty, khz, value, slowly } = now;
    const { share, watts, warmer } = changes(khz * 1000);
    const speeds = jerks(slowly, 2).map(([, rpm]) => rpm);
    return {
      ...now, wide: show((PERIOD * duty) / 100), share: show(duty / 100), each: show(1000 / khz, khz < 30 ? 0 : 1), busy: percent(share), watts: inWatts(watts), warmer: show(warmer, warmer < 9.5 ? 1 : 0),
      part: show(written(value) * 100, 1), volts: show(mean(written(value), BATTERY)), low: show(Math.min(...speeds), 0), top: show(Math.max(...speeds), 0),
    };
  }
}

play(Pwm, WORDS);
