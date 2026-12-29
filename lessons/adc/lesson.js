// Lesson 18 of electronics: how a chip makes a number of a voltage by asking “higher or lower?”, how fine and how true that number is, and how often one has to read.

import { Scenes } from "../drawing/papers.js";
import { play } from "../player/player.js";
import { DOTS, JOINT, MOVES, ROUNDS, SHUNT, TRY, back, believed, degrees, judgeBits, judgeHalf, judgeKnob, judgeNumber, judgeRuler, judgeVolts, milli, questions, read, ruler, show, stair, step, worst, worth } from "./adc.js";
import { Bench } from "./bench.js";
import { GRAPHS } from "./graphs.js";
import { SCALES } from "./scenes.js";
import { ENDS, FOURTH, GAME, HALF, VOLTS, asked } from "./table.js";
import { WORDS } from "./words.js";

const OPENS = { picked: null, tried: false, told: false, angle: 100, round: 0, answers: [], wrong: false, bits: 3, number: 1365, gain: 1, mv: 100, kind: "none", ohms: 1e4, cure: "none", readings: 10, high: false };
const CHOICES = { // what a word sets
  none: { kind: "none" }, can: { kind: "can" }, mean: { kind: "mean" }, k10: { ohms: 1e4, cure: "none" }, k100: { ohms: 1e5, cure: "none" }, k1000: { ohms: 1e6, cure: "none" }, bare: { ohms: 1e6, cure: "none" }, follower: { ohms: 1e6, cure: "follower" }, tank: { ohms: 1e6, cure: "can" },
};
const ANSWERS = { higher: 1, lower: 0 };
const ENOUGH = 10 * MOVES.cut; // readings a second

class Adc {
  static SLIDERS = {
    angle: { unit: "°", from: 0, to: JOINT.turn, step: 1 }, bits: { unit: "", from: 2, to: 12, step: 1 }, number: { unit: "", from: 0, to: 4095, step: 1 }, gain: { unit: "", from: 1, to: 30, step: 1 },
    mv: { unit: "mV", from: 50, to: 500, step: 50 }, readings: { unit: "", from: 10, to: 100, step: 10 },
  };
  now = { ...OPENS };
  top = Number(show(ruler())); // V of the learner's own ruler
  own = [null, null, null]; // and their three answers

  constructor(page) {
    this.page = page;
    const { words } = page;
    const mark = ({ picked, ohms, cure }) => `${picked} ${ohms} ${cure}`;
    this.pictures = { scenes: new Scenes(words, this.now, { ...SCALES, ...GRAPHS }, mark), bench: new Bench(words) };
    for (const [name, picture] of Object.entries(this.pictures)) page.add(picture.node, name);
  }

  open(key) {
    const { page, now, pictures } = this;
    const picked = page.replies[key]?.picked ?? null;
    Object.assign(now, OPENS, { picked, tried: picked !== null, told: page.solved });
    if (key === "learn-10") now.ohms = 1e6;
    const building = page.part === "build";
    this.view = building ? "bench" : "scenes";
    pictures[this.view].open(building ? page.index : key);
    if (!building) pictures.scenes.scene.open?.();
    page.show(this.view);
  }

  move(seconds) {
    if (this.view === "bench") this.pictures.bench.update(this.page.ticks, seconds, { answers: this.own, asked: stair(this.known) ?? stair(this.known.slice(0, 2)), number: this.mine, last: this.now.picked });
    else this.pictures.scenes.update(seconds);
  }

  // ---- what the learner does ----

  act(name) {
    const { now } = this;
    if (name in ANSWERS) this.decide(ANSWERS[name]);
    else if (/^[abc][01]$/.test(name)) this.note("abc".indexOf(name[0]), Number(name[1]));
    else if (name === "high") now.high = !now.high;
    else Object.assign(now, CHOICES[name]);
  }
  set = (name, value) => (this.now[name] = value);

  /** Learn 3: higher or lower. After the third answer the next press brings another voltage. */
  decide(bit) {
    const { now } = this;
    if (now.answers.length === TRY.bits) return Object.assign(now, { round: (now.round + 1) % ROUNDS.length, answers: [], wrong: false });
    const right = questions(ROUNDS[now.round])[now.answers.length].bit === bit;
    return Object.assign(now, { wrong: !right, answers: right ? [...now.answers, bit] : now.answers });
  }

  /** Build: what the LED did at one of the three stairs. The questions after it are asked anew. */
  note(n, bit) {
    if (n > this.known.length) return;
    this.own = this.own.map((old, k) => (k < n ? old : k === n ? bit : null));
  }
  get known() {
    return this.own.filter((one) => one !== null);
  }

  answer(n) {
    const { key, own } = this.page;
    Object.assign(this.now, { tried: true, picked: n, told: n === own.right });
    if (key === `build-${FOURTH}`) return { text: own.replies[n], right: true }; // both may be true, it depends on the knob
  }

  check(value) {
    const { part, index } = this.page;
    const kind = part === "build" ? { [ENDS]: judgeRuler, [HALF]: judgeHalf(this.top), [GAME]: judgeNumber(this.known), [VOLTS]: judgeKnob(this.top, this.mine) }[index](value) : [judgeVolts, judgeBits][index](value);
    if (part === "build" && index === ENDS && kind === "right") this.top = Number(value.toFixed(2));
    this.now.told = kind === "right";
    return kind;
  }
  /** The number of the three questions. Whoever has not asked them sees the page with a 5. */
  get mine() {
    return this.known.length === 3 ? worth(this.known) : 5;
  }

  guesses() {
    const { key } = this.page;
    const { answers, readings, round } = this.now;
    return (key === "learn-2" && !round && answers.length < 3) || (key === "learn-11" && readings < ENOUGH);
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, own } = this;
    if (name in ANSWERS) return false;
    if (/^[abc][01]$/.test(name)) return own["abc".indexOf(name[0])] === Number(name[1]);
    return name === "high" ? now.high : Object.entries(CHOICES[name]).every(([what, value]) => now[what] === value);
  }

  get numbers() {
    const { now, top, mine, known } = this;
    const { answers, bits, number, gain, mv, readings } = now;
    const done = answers.length === TRY.bits;
    const want = SHUNT.volts * gain;
    const volts = Math.min(JOINT.ref, want);
    const says = read(volts, JOINT.ref, JOINT.bits);
    const { number: dot } = DOTS[mv / 50 - 1];
    const { shakes, left } = worst(readings);
    const own = top / 8;
    const asks = [0, 1, 2].map((n) => (n <= known.length ? stair(known.slice(0, n)) : null));
    return {
      ...now,
      ...Object.fromEntries([0, 1, 2].flatMap((n) => [[`bit${n}`, answers[n] ?? "?"], [`stair${n}`, asks[n] ?? "?"], [`hole${n}`, asks[n] ? asked(asks[n]) : "?"]])),
      nudge: now.wrong ? this.page.words.names.again : "",
      found: done ? worth(answers) : "?", between: done ? `${show(back(worth(answers), TRY.ref, TRY.bits))}–${show(back(worth(answers) + 1, TRY.ref, TRY.bits))} V` : "?",
      steps: 2 ** bits, each: milli(step(TRY.ref, bits), bits > 8 ? 2 : 0),
      volts: show(back(number, JOINT.ref, JOINT.bits)), turned: show(degrees(number), 1),
      asked: show(want), says, fine: want > JOINT.ref ? "?" : `${show((SHUNT.amps * 1000) / says, 1)} mA`,
      dot, thinks: milli(believed(dot)),
      worst: shakes, left: show(100 * left, 0),
      mine, top: show(top), own: show(own, 3), from: show(mine * own), upto: show((mine + 1) * own), six: show(6 * own), mid: show(6.5 * own), seven: show(7 * own),
    };
  }
}

play(Adc, WORDS);
