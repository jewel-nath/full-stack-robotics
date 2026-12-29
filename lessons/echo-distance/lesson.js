// Lesson 13 of mathematics and physics: how far something is, from the time of an echo, with sound and with light.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { EYE, SONAR, WALL, believed, blind, byShift, echo, found, judgeFar, judgeSide, judgeWait, plain, shift, show, sound, spot } from "./echo.js";
import { SCENES, mark } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { wall: 2, storm: false, warm: 40, call: 5.7, gap: 25, tilt: 0, soft: false, near: 5, thing: 5, room: 1, stand: "left", ticks: 0, told: false, tried: false, picked: null };
const CHOICES = { echo: { storm: false }, thunder: { storm: true }, smooth: { soft: false }, curtain: { soft: true }, left: { stand: "left" }, right: { stand: "right" } }; // what a word sets

class EchoDistance {
  static SLIDERS = {
    wall: { unit: "m", from: 0.5, to: 5, step: 0.5 }, warm: { unit: "°C", from: 0, to: 40, step: 10 }, call: { unit: "ms", from: 0.3, to: 6, step: 0.3 }, gap: { unit: "ms", from: 20, to: 60, step: 5 }, tilt: { unit: "°", from: 0, to: 40, step: 5 },
    near: { unit: "m", from: 1, to: 14, step: 1 }, thing: { unit: "m", from: 1, to: 20, step: 1 }, room: { unit: "m", from: 0.5, to: 4, step: 0.5 }, long: { unit: "cm", from: 20, to: 80, step: 1 }, five: { unit: "s", from: 3, to: 25, step: 0.1 }, other: { unit: "s", from: 2, to: 20, step: 0.1 },
  };
  now = { ...OPENS, long: 40, five: 9, other: 6.3 };

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, SCENES, mark), bench: new Bench(words, this.now) };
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
  tick = () => (this.now.ticks = this.page.ticks.size);
  set(name, value) {
    this.now[name] = value;
    if (name === "wall") this.now.storm = false;
    if (name === "tilt") this.now.soft = false;
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
  }

  check(value) {
    const { key } = this.page;
    const kind = key === "practice-0" ? judgeFar(value) : key === "practice-1" ? judgeWait(value) : judgeSide(value, found(this.now.long, this.now.five), this.now.other);
    this.now.told = kind === "right";
    return kind;
  }

  /** The sentence to keep waits until the bat hears its echo alone, the old echo has come in time, the wall has thrown the echo away, or the hand has gone round once. */
  guesses() {
    const { call, gap, tilt, soft, thing } = this.now;
    return { "learn-4": blind(call) > 0.6, "learn-5": gap < echo(WALL) * 1000, "learn-6": !soft && tilt <= SONAR.cone / 2, "learn-8": thing < 16 }[this.page.key] ?? false;
  }

  // ---- what the page asks ----

  isOn = (name) => Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value);

  get numbers() {
    const { now } = this;
    const { wall, warm, call, gap, tilt, soft, near, thing, room, long, five, other } = now;
    const needs = echo(WALL) * 1000;
    const more = (sound(warm) / sound() - 1) * 100;
    const { names } = this.page.words;
    return {
      ...now, time: plain(echo(wall), 4), speed: show(sound(warm), 0), percent: names[more ? (more > 0 ? "faster" : "slower") : "even"].replace("{n}", show(Math.abs(more), 1)), called: plain(call / 1000), blind: show(blind(call)), late: show(shift(near) / 360, 2), since: gap < needs ? `${show(needs, 0)} − ${gap} = ${show(needs % gap, 0)}` : show(needs, 0), seconds: ((needs % gap) / 1000).toFixed(3), ghost: show(believed(WALL, gap), 1), heard: !soft && tilt <= SONAR.cone / 2 ? `${show(Math.cos((tilt * Math.PI) / 180), 1)} m` : names.nothing,
      shift: show(shift(thing), 0), reads: show(byShift(shift(thing)), 1), spot: plain(spot(room), 3), centi: String(room * 100), ratio: String((room * 1000) / EYE.base), long: String(long), five: String(five), other: String(other), runs: show(found(long, five), 1),
    };
  }
}

play(EchoDistance, WORDS);
