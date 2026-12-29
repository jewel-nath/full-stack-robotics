// Lesson 19 of electronics: what each bit looks like on the wire. A letter by UART, a clock and an address by I2C, a select wire by SPI, and how one finds out which of them is silent.

import { Beat } from "../drawing/beat.js";
import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { ASKED, BAUD, MOTION, NOBODY, SECOND, SECRET, WRONG, codeOf, judgeTime, judgeTrace, judgeTwice, lasts, rise, show, tau } from "./bus.js";
import { HANDS, ROUND } from "./hands.js";
import { SHARING } from "./shared.js";
import { HEAR, JOIN, PARTS } from "./table.js";
import { UART } from "./uart.js";
import { WORDS } from "./words.js";

const CLOCK = { key: "learn-5", steps: 22, pace: 7 }; // half steps of the clock that one turns by hand, and how many a second it goes by itself until somebody takes it
const REST = 2; // beats before the picture's own letter begins
const OPENS = { byte: codeOf("A"), baud: BAUD, reader: WRONG, join: null, ground: true, clock: 0, mine: false, mark: null, address: MOTION, kilo: 4.7, speed: "slow", part: 0, fault: "well", there: false, beat: 0, time: 0 };
const CHOICES = { // what a word sets
  a: { byte: codeOf("A") }, b: { byte: codeOf("B") }, r: { byte: codeOf("R") }, c: { byte: codeOf("C") }, ones: { byte: 255 }, zeros: { byte: 0 }, slow96: { baud: 9600 }, slow192: { baud: 19200 }, quick115: { baud: 115200 },
  begin: { mark: "start" }, end: { mark: "stop" }, first: { address: MOTION }, second: { address: SECOND }, nobody: { address: NOBODY }, k100: { speed: "slow" }, k400: { speed: "fast" }, motion: { part: 0 }, card: { part: 1 }, display: { part: 2 },
  well: { fault: "well" }, rubbish: { fault: "rubbish" }, flat: { fault: "flat" }, missed: { fault: "missed" }, swapped: { fault: "swapped" }, sendH: { letter: "H" }, sendM: { letter: "M" }, sendW: { letter: "W" },
};
const SWITCHES = { off: "ground", there: "there", quick: "quick" }; // what a word turns round
const JUDGES = { "practice-0": judgeTrace(ASKED), "practice-1": judgeTime, "build-4": judgeTwice };

class Bus {
  static SLIDERS = { reader: { unit: "baud", from: 8600, to: 19600, step: 50 }, clock: { unit: "/ 22", from: 0, to: CLOCK.steps, step: 1 }, kilo: { unit: "kΩ", from: 1, to: 47, step: 0.1 } };
  now = { ...OPENS, letter: "H", quick: false };
  secrets = 0; // how many letters the picture has sent and changed

  constructor(page) {
    this.page = page;
    this.knocks = { false: new Beat(ROUND), true: new Beat(ROUND, 0.5) };
    this.pictures = { scenes: new Scenes(page.words, this.now, { ...UART, ...SHARING, ...HANDS }, ({ byte, baud, address, part }) => [byte, baud, address, part].join()), bench: new Bench(page.words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  get beat() {
    return this.knocks[this.now.quick];
  }

  open(key) {
    const { page, now, pictures } = this;
    this.beat.stop();
    Object.assign(now, OPENS, { tried: Boolean(page.replies[key]?.text), told: page.solved, written: page.ticks.has(0), secret: SECRET[this.secrets % SECRET.length] });
    if (key === "learn-1") now.byte = codeOf("C");
    if (key === "learn-4" && now.tried) now.join = ["straight", "crossed"][page.replies[key].picked];
    const table = page.part === "build" && [PARTS, JOIN].includes(page.index);
    this.view = table ? "bench" : "scenes";
    pictures[this.view].open(table ? page.index : key);
    if (!table) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    const { now, page } = this;
    if (this.view === "bench") return this.pictures.bench.update(page.ticks, seconds);
    if (page.key === CLOCK.key && !now.mine && now.clock < CLOCK.steps) {
      const before = Math.floor(now.clock);
      now.clock = Math.min(CLOCK.steps, now.clock + seconds * CLOCK.pace);
      if (Math.floor(now.clock) !== before) page.refresh();
    }
    now.time += seconds;
    const since = this.beat.on ? (this.beat.time ?? now.time) : now.time; // the sound has a clock of its own
    const ahead = !this.beat.on && page.key === `build-${HEAR}` ? ROUND - REST : 0;
    now.beat = (Math.floor(since / this.beat.each) + ahead) % ROUND;
    this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now, page } = this;
    if (name === "knock") {
      now.time = 0;
      this.beat[this.beat.on ? "stop" : "start"]();
    } else if (name === "quick") {
      const on = this.beat.on;
      this.beat.stop();
      Object.assign(now, { quick: !now.quick, time: 0 });
      if (on) this.beat.start();
    } else if (name === "another") {
      this.secrets += 1;
      Object.assign(now, { secret: SECRET[this.secrets % SECRET.length], told: false, time: 0 });
      delete page.replies[page.key];
    } else if (SWITCHES[name]) now[SWITCHES[name]] = !now[SWITCHES[name]];
    else if (CHOICES[name].mark) now.mark = now.mark === CHOICES[name].mark ? null : CHOICES[name].mark;
    else Object.assign(now, CHOICES[name], { time: 0 });
  }

  set(name, value) {
    this.now[name] = value;
    if (name === "clock") this.now.mine = true;
  }

  tick(n, on) {
    if (n === 0) Object.assign(this.now, { written: on, time: 0 });
  }

  answer(n) {
    const { now, page } = this;
    Object.assign(now, { tried: true, told: n === page.own.right });
    if (page.key === "learn-4") now.join = ["straight", "crossed"][n];
  }

  check(value) {
    const { now, page } = this;
    const kind = (JUDGES[page.key] ?? judgeTrace(codeOf(now.secret)))(value);
    now.told = kind === "right";
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "knock") return this.beat.on;
    if (name === "another") return false;
    if (name === "off") return !now.ground;
    if (SWITCHES[name]) return now[SWITCHES[name]];
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { baud, reader, clock, kilo } = this.now;
    return { baud, ...lasts(baud), reader, clock: Math.floor(clock), kilo, tau: show(tau(kilo), 0), micro: show(rise(kilo) / 1000), nth: (this.secrets % SECRET.length) + 1 };
  }
}

play(Bus, WORDS);
