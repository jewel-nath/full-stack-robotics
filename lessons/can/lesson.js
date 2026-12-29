// Lesson 20 of electronics: why two wires are better than one beside a motor, who goes first when several speak at once, what stands in a message, and why a bus is silent.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench as Buttons } from "../bus/bench.js";
import { JOIN as AGAIN } from "../bus/table.js";
import { Bench } from "./bench.js";
import { CABLE, CARD, CARDS, EIGHT, PLACES, RATES, ROUNDS, ZERO, judgeApart, judgeLifted, judgeLoad, judgeThree, load, mostBits, plainBits, race, show } from "./can.js";
import { VOLTS } from "./pair.js";
import { ROOM } from "./room.js";
import { JOIN, PLAY, SIXTY } from "./table.js";
import { TALK } from "./talk.js";
import { WORDS } from "./words.js";

const OPENS = { noise: 2.4, twisted: true, says: [1, 1, 1], ohms: 400, open: true, message: "stop", bit: 0, fate: null, warned: null, bytes: EIGHT, part: "id", hit: false, motors: 7, rounds: 200, metres: 30, pace: "fast", fault: "sixty", step: -1 };
const CHOICES = { // what a word sets
  open: { open: true }, stop: { message: "stop" }, wheel: { message: "wheel" }, charge: { message: "charge" }, id: { part: "id" }, len: { part: "len" }, data: { part: "data" }, crc: { part: "crc" }, ack: { part: "ack" },
  fast: { pace: "fast" }, middle: { pace: "middle" }, slow: { pace: "slow" }, sixty: { fault: "sixty" }, single: { fault: "single" }, forty: { fault: "forty" }, alone: { fault: "alone" }, mad: { fault: "mad" },
};
const SPEAKERS = { sayA: 0, sayB: 1, sayC: 2 };
const JUDGES = { "practice-0": judgeApart, "practice-2": judgeLoad, [`build-${SIXTY}`]: judgeThree };
const mark = ({ message, tried, fault, pace, open }) => [message, tried, fault, pace, open].join();

class Can {
  static SLIDERS = {
    noise: { unit: "V", from: 0, to: 3.5, step: 0.1 }, ohms: { unit: "Ω", from: 20, to: 600, step: 10 }, bytes: { unit: "", from: 0, to: EIGHT, step: 1 },
    motors: { unit: "", from: 1, to: 14, step: 1 }, rounds: { unit: "/ s", from: 50, to: 1000, step: 50 }, metres: { unit: "m", from: 5, to: 250, step: 5 },
  };
  now = { ...OPENS };
  round = 0; // how often the learner has begun again
  deal = 0; // which two cards lie there
  found = false; // the resistor that leaves no echo
  played = false; // one round of three to its end

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = { scenes: new Scenes(words, this.now, { ...VOLTS, ...TALK, ...ROOM }, mark), bench: new Bench(words), buttons: new Buttons(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]?.text), told: page.solved, ids: ROUNDS[this.round % ROUNDS.length], cards: CARDS[this.deal % CARDS.length] });
    this.view = page.part !== "build" || page.index === PLAY ? "scenes" : page.index === JOIN ? "buttons" : "bench";
    pictures[this.view].open({ scenes: key, buttons: AGAIN, bench: page.index }[this.view]);
    if (this.view === "scenes") pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "scenes") this.pictures.scenes.update(seconds);
    else this.pictures[this.view].update(this.page.ticks, seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, page } = this;
    if (name in SPEAKERS) now.says = now.says.map((bit, n) => (n === SPEAKERS[name] ? 1 - bit : bit));
    else if (name === "loose") now.twisted = !now.twisted;
    else if (name === "hit") now.hit = !now.hit;
    else if (name === "go" || name === "off") this.speak(name === "go");
    else if (name === "again") {
      this.round += 1;
      Object.assign(now, { ids: ROUNDS[this.round % ROUNDS.length], bit: 0, fate: null, warned: null });
    } else if (name === "next") now.step = Math.min(CARD, now.step + 1);
    else if (name === "others") {
      this.deal += 1;
      Object.assign(now, { cards: CARDS[this.deal % CARDS.length], step: -1, tried: false });
      delete page.replies[page.key];
    } else Object.assign(now, CHOICES[name]);
  }

  /** One bit further, or out: whoever says 1 and hears 0 has to let go, and nobody before that. */
  speak(goes) {
    const { now } = this;
    if (now.fate) return;
    const { all, wire } = race(now.ids);
    const same = all[1][now.bit] === wire[now.bit];
    now.warned = same === goes ? null : same ? "early" : "late";
    if (now.warned) return;
    if (!goes) now.fate = "lost";
    else if (now.bit === PLACES - 1) now.fate = "won";
    else now.bit += 1;
    this.played ||= Boolean(now.fate);
  }

  set(name, value) {
    this.now[name] = value;
    if (name !== "ohms") return;
    this.now.open = false;
    this.found ||= value === CABLE;
  }

  answer(n) {
    const { now, page } = this;
    const { right, wrong } = page.words.names.verdict;
    const playing = page.key === `build-${PLAY}`;
    const good = playing ? n === race(now.cards, CARD).wins : n === page.own.right;
    Object.assign(now, { tried: true, told: good });
    return playing ? { text: good ? right : wrong, right: good } : null;
  }

  check(value) {
    const kind = (JUDGES[this.page.key] ?? judgeLifted)(value);
    this.now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name in SPEAKERS) return now.says[SPEAKERS[name]] === 0;
    if (name === "loose") return !now.twisted;
    if (name === "hit") return now.hit;
    if (name === "off") return now.fate === "lost" || now.warned === "early";
    if (name === "go") return now.warned === "late";
    if (!(name in CHOICES)) return false;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  guesses() {
    return { "learn-3": !this.found, "learn-6": !this.played }[this.page.key];
  }

  get numbers() {
    const { noise, ohms, bytes, motors, rounds, metres, pace, bit, step } = this.now;
    const perRound = 2 * motors * mostBits(EIGHT);
    return {
      noise, upper: show(ZERO[0] + noise), lower: show(ZERO[1] + noise), ohms, bytes, bits: plainBits(bytes), most: mostBits(bytes), motors, rounds, metres, kilo: RATES[pace].kilo,
      perRound, second: (perRound * rounds).toLocaleString("en"), million: (1e6).toLocaleString("en"), used: show(load(motors, rounds), 1),
      game: this.round + 1, nth: bit + 1, step: Math.min(CARD, step + 1), deal: (this.deal % CARDS.length) + 1,
    };
  }
}

play(Can, WORDS);
