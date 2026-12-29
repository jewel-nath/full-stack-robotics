// Lesson 15 of mathematics: a robot does not know where it is, only how sure it may be of each place. A measurement and a move change that, and one can count how much.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { BAG, EVEN, MOVES, STEPS, alarms, fits, judgeBean, judgeFleet, judgeHall, times } from "./belief.js";
import { Bench } from "./bench.js";
import { Games } from "./games.js";
import { SCENES } from "./scenes.js";
import { WORDS } from "./words.js";

const OPENS = { here: 10, before: "door", reading: "door", share: false, moves: 0, step: 1, broken: 1, second: false, count: 1, news: true, hit: 80, slip: 10, miss: 0.01, hundred: false, tried: false, told: false, picked: null };
const CHOICES = { // what a word sets
  door: { before: "door" }, wall: { before: "wall" }, share: { share: true }, saysDoor: { reading: "door", share: false }, saysWall: { reading: "wall", share: false },
  news: { news: true }, once: { news: false }, small: { miss: 0.01 }, zero: { miss: 0 }, hundred: { hundred: true }, mine: { hundred: false },
};

class Probability {
  static SLIDERS = {
    here: { unit: "%", from: 1, to: 37, step: 9 }, // steps at which all have whole robots
    broken: { unit: "", from: 1, to: 50, step: 1 }, hit: { unit: "%", from: 10, to: 100, step: 10 }, slip: { unit: "%", from: 0, to: 100, step: 10 },
    guess: { unit: "", from: 1, to: 20, step: 1 }, bet: { unit: "", from: 0, to: 10, step: 1 },
  };
  now = { ...OPENS, guess: 10, bet: 5, games: new Games(), ticks: () => this.page.ticks };

  constructor(page) {
    this.page = page;
    const { games } = this.now;
    const settled = (does) => (value) => {
      does(value);
      page.refresh();
    };
    const hands = { draw: settled((dark) => games.draw(dark)), undo: settled(() => games.undo()), end: settled((right) => games.end(right)) };
    this.pictures = { scenes: new Scenes(page.words, this.now, SCENES, ({ tried, told, before, reading, miss }) => `${tried}${told}${before}${reading}${miss}`), bench: new Bench(page.words, this.now, hands) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    this.shown = page.part === "build" ? "bench" : "scenes";
    this.pictures[this.shown].open(page.part === "build" ? page.index : key);
    page.show(this.shown);
  }

  move = (passed) => this.pictures[this.shown].update(passed);

  act(name) {
    const { now, page: { key } } = this;
    if (key === "learn-4") now.moves = name === "anew" ? 0 : Math.min(MOVES.length - 1, now.moves + 1);
    else if (name === "on") now.step = Math.min(STEPS.length, now.step + 1);
    else if (name === "back") now.step = Math.max(0, now.step - 1);
    else if (name === "again") now.count = now.count === 5 ? 1 : now.count + 1;
    else if (name === "second") Object.assign(now, { second: !now.second, broken: 1 });
    else Object.assign(now, CHOICES[name]);
  }
  set(name, value) {
    this.now[name] = value;
    if (name === "broken") this.now.second = false;
  }

  answer(n) {
    Object.assign(this.now, { tried: true, picked: n, told: n === this.page.own.right });
    if (this.page.key === "learn-5") this.now.step = 2; // it has driven, and the learner presses on to the reading
  }
  check(value) {
    const kind = { "practice-0": judgeHall, "practice-1": judgeFleet, "build-2": judgeBean }[this.page.key](value);
    this.now.told = kind === "right";
    return kind;
  }

  isOn = (name) => (CHOICES[name] ? Object.entries(CHOICES[name]).every(([what, value]) => this.now[what] === value) : name === "second" && this.now.second);
  /** In Build the result waits until the learner has played. */
  guesses = () => (this.page.key === "build-3" ? !this.now.games.done.length : this.page.key === "build-4" && this.now.games.done.length < BAG.enough);

  get numbers() {
    const { now, page: { words } } = this;
    const { here, moves, step, broken, hit, slip, guess, bet, games } = now;
    const place = MOVES[moves].indexOf(Math.max(...MOVES[moves]));
    const fit = fits("door", { door: hit / 100, wall: slip / 100 });
    const stay = times(EVEN, fit).map((one) => Math.round(one * 100));
    const all = 3 * stay[1] + 7 * stay[0];
    return {
      here, others: (100 - here) / 9, place: place + 1, most: Math.round(100 * MOVES[moves][place]), told: words.names.steps[step], broken, ...alarms(broken), hit, slip, guess, bet, draws: games.done[0]?.draws,
      fitDoor: hit / 100, fitWall: slip / 100, stayDoor: stay[1], stayWall: stay[0], stayAll: all, newDoor: Math.round((100 * stay[1]) / all), right: games.right, games: games.done.length, count: now.count, inDark: games.dark, inPlain: games.draws.length - games.dark,
    };
  }
}

play(Probability, WORDS);
