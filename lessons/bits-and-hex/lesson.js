// Lesson 2 of programming: a byte as eight switches, hex, two bytes, minus, masks on a real sensor's registers, and why one never asks whether 0.1 + 0.2 is 0.3.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { CLEAR, PAIR, POWER, RANGE, READ, both, field, halves, hex, judgeClear, judgeFingers, judgeHex, judgePair, judgePitch, placesOf, say, signed } from "./bits.js";
import { broken, byHand, code, hand, python, slips } from "./desk.js";
import { COPIES } from "./programs.js";
import { circle, clearing, hexes, look, range, readHex, readPair, shift, switches, twoBytes, wake } from "./rows.js";
import { balance, headings, near, order } from "./stories.js";
import { WORDS } from "./words.js";

const SCREENS = {
  "learn-0": switches, "learn-1": hexes, "learn-2": twoBytes, "learn-3": order, "learn-4": circle, "learn-5": balance, "learn-6": look, "learn-7": wake, "learn-8": shift, "learn-9": range, "learn-10": near,
  "practice-0": (names, act) => readHex(names, act, READ), "practice-1": (names, act) => readPair(names, act, both(...PAIR)), "practice-2": (names, act) => clearing(names, act, CLEAR), "practice-3": headings,
  "build-0": hand, "build-1": slips, "build-2": python, "build-3": byHand, "build-4": code, "build-5": broken,
};
const JUDGES = { "practice-0": judgeHex, "practice-1": judgePair, "practice-2": judgeClear, "build-0": judgeFingers, "build-3": judgePitch };
const OPENS = { byte: 5, whole: 254, at: 122, by: 0, mine: false, hole: 0, write: "nothing", choice: 2, fingers: 5, two: false, copied: null, block: null, flipped: false, found: false };
const MOVES = { "learn-4": { what: "at", until: 130, pace: 4 }, "learn-8": { what: "by", until: 6, pace: 3 } }; // what goes on by itself, so many numbers a second, until somebody takes it
const CHOICES = { // what a word sets
  none: { byte: 0 }, all: { byte: 255 }, ff: { byte: 0xff }, ten: { byte: 0x10 }, big: { whole: 1000 }, full: { whole: 65535 }, plain: { write: "plain" }, wake: { write: "wake" }, sleep: { write: "sleep" },
  r0: { choice: 0 }, r1: { choice: 1 }, r2: { choice: 2 }, r3: { choice: 3 }, joins: { block: 1 }, minus: { block: 2 }, sums: { block: 12 },
};

/** Puts words where people paste from. Where the browser does not allow it, it is done as of old. */
async function copy(words) {
  try {
    await navigator.clipboard.writeText(words);
  } catch {
    const field = Object.assign(document.createElement("textarea"), { value: words });
    document.body.append(field);
    field.select();
    document.execCommand("copy");
    field.remove();
  }
}

class Bits {
  static SLIDERS = { at: { unit: "/ 255", from: 0, to: 255, step: 1 }, by: { unit: "", from: 0, to: 7, step: 1 }, hole: { unit: "", from: 0, to: 7, step: 1 } };
  now = { ...OPENS };

  constructor(page) {
    this.page = page;
    const { now } = this;
    const change = (what) => {
      Object.assign(now, what);
      page.refresh();
    };
    const hands = { // what somebody does in the picture itself
      flip: (n) => change({ byte: now.byte ^ (128 >> n), flipped: true }), turn: (to) => change({ at: (to(Math.floor(now.at)) + 256) % 256, mine: true }), hole: (n) => this.set("hole", n) ?? page.refresh(), finger: (worth) => change({ fingers: now.fingers ^ worth }),
    };
    const scenes = Object.fromEntries(Object.entries(SCREENS).map(([key, make]) => [key, (names) => make(names, hands)]));
    this.picture = new Scenes(page.words, now, scenes, ({ choice, tried }) => `${choice} ${tried}`);
    page.add(this.picture.node, "scenes");
  }

  open(key) {
    const { page, now } = this;
    const tried = Boolean(page.replies[key]?.text);
    Object.assign(now, OPENS, { tried, told: page.solved, ticks: page.ticks });
    if (key === "learn-1") now.byte = 0x4b;
    if (key === "build-5") now.two = tried;
    this.picture.open(key);
    this.picture.scene.open?.();
    page.show("scenes");
  }

  move(seconds) {
    const { now, page } = this;
    const { what, until, pace } = MOVES[page.key] ?? {};
    if (what && !now.mine && now[what] < until) {
      const before = Math.floor(now[what]);
      now[what] = Math.min(until, now[what] + seconds * pace);
      if (Math.floor(now[what]) !== before) page.refresh();
    }
    this.picture.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name === "more") now.whole = Math.min(65535, now.whole + 1);
    else if (COPIES[name]) {
      copy(COPIES[name]);
      Object.assign(now, { copied: name, two: name === "two" });
    } else Object.assign(now, CHOICES[name], "byte" in CHOICES[name] && { flipped: true });
  }

  set(name, value) {
    const { now } = this;
    now[name] = value;
    now.mine = true;
    if (name === "hole" && 1 << value === POWER.sleep) now.found = true;
  }

  answer(n) {
    Object.assign(this.now, { tried: true, told: n === this.page.own.right, two: true });
  }

  check(value) {
    const kind = JUDGES[this.page.key](value);
    Object.assign(this.now, { tried: true, told: kind === "right" });
    return kind;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now } = this;
    if (name === "more") return false;
    if (COPIES[name]) return now.copied === name;
    return Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  guesses() {
    const { key, ticks } = this.page;
    return (key === "learn-0" && !this.now.flipped) || (key === "learn-6" && !this.now.found) || (key === "build-4" && !ticks.has(2));
  }

  get numbers() {
    const { byte, whole, at, by, hole, choice } = this.now;
    const [high, low] = halves(whole);
    const turned = Math.floor(at);
    const mask = 1 << hole;
    const { shifted, whole: together } = field(choice);
    const negative = turned > 127;
    const rest = turned % 128;
    return {
      left: byte >> 4, right: byte & 15, byte, code: hex(byte), high, low, whole: say(whole), at: turned, by: Math.floor(by), hole,
      places: negative ? `−128 + ${rest}` : placesOf(turned), minus: say(signed(turned)), mask: hex(mask), result: hex(POWER.first & mask),
      choice, shifted: hex(shifted), together: hex(together), degrees: RANGE.degrees[choice],
    };
  }
}

play(Bits, WORDS);
