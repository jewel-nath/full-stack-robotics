// Lesson 5 of electronics: as much flows out of a junction as flows in, and once round a loop as much goes up as comes down. With these two one finds what
// nobody has measured, and the place where something is wrong.

import { Crossing } from "../drawing/crossing.js";
import { svg } from "../drawing/draw.js";
import { flows } from "../drawing/middle.js";
import { Walk } from "../drawing/walk.js";
import { play } from "../player/player.js";
import { Bench } from "./bench.js";
import { FIELD, FULL, LED, MIXED, PULL, STATION, WORN, fine, ledOnPaper, missing, mixed, onPaper, short, sum } from "./circuit.js";
import { Crowd } from "./crowd.js";
import { Joint } from "./joint.js";
import { Leak } from "./leak.js";
import { Nodes } from "./nodes.js";
import { Pair } from "./pair.js";
import { Rounds } from "./rounds.js";
import { Stairs } from "./stairs.js";
import { BOTH, LAMP, VOLTS, WAY, WIRE } from "./table.js";
import { WORDS } from "./words.js";

const VIEWS = ["leak", "crowd", "station", "nodes", "loop", "pair", "stairs", "rounds", "joint", "pair", "pair", "pair"]; // of Learn, screen by screen
const TRIES = ["field", "stairs", "pair", "rounds"]; // of Practice
const PAIRS = { "learn-5": "ways", "learn-9": "pull", "learn-10": "swap", "learn-11": "paper", "practice-2": "worn" }; // what the picture of the middle wire shows where
const STARTS = { from0: [0, 0], from1: [2, 4] }; // the thing on the loop before which one begins, and how high that wire is
const LOOP = [{ kind: "cells", count: 4, volts: FULL, x: 176 }, { kind: "fall", volts: -2, ohms: 200, name: "200 Ω", x: 408 }, { kind: "fall", volts: -4, ohms: 400, name: "400 Ω", x: 618 }]; // that of "Series and parallel"
const TOUCHES = ["battery", "switch", "fuse", "plug", "motor", "wire"];
const WAYS = ["lower", "load", "round"];
const ASKS = { volt: "V", beep: "beep" }; // the meter at the loose plug
const HELD = 5; // V at which the middle wire is held when its screen opens
const REST = mixed(FULL, MIXED).pair; // V where it settles
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= Math.abs(goal) * off;

class Laws {
  static SLIDERS = { motor: { unit: "A", from: STATION.motor[0], to: STATION.motor[1], step: STATION.motor[2] }, height: { unit: "V", from: PULL[0], to: PULL[1], step: PULL[2] } };
  motor = 0.5; // A that the motor takes on the charger
  seen = new Set(); // whether somebody has seen the battery fill, and empty
  height = HELD;
  free = false; // whether somebody has let go of the middle wire
  settled = false; // and whether it has been at rest since then
  mine = FULL; // V: what the learner's own battery gives
  first = null; // V: what the learner has measured across the first resistor, beside the LED

  constructor(page) {
    this.page = page;
    const { words } = page;
    const { names } = words;
    const sides = (left, name) => ({ left: { thing: left, name }, up: { thing: "computer", name: names.computer }, right: { thing: "motor", name: names.motor }, down: { thing: "battery", name: names.battery } });
    this.leak = new Leak(names);
    this.crowd = new Crowd(words);
    this.station = new Crossing(sides("charger", names.charger), "down");
    this.field = new Crossing(sides("panel", names.panel), "down");
    this.nodes = new Nodes();
    this.walk = new Walk({ ends: words.ends });
    this.loop = { node: svg("svg", { class: "loop", viewBox: "0 0 800 700", role: "group" }, this.walk.node), update: (seconds) => this.walk.update(seconds) };
    this.pair = new Pair(words);
    this.stairs = new Stairs(words, (n) => this.turn(n));
    this.rounds = new Rounds(words);
    this.joint = new Joint(words.joint);
    this.bench = new Bench(words);
    for (const name of new Set([...VIEWS, ...TRIES, "bench"])) page.add(this[name].node, name);
  }

  open(key) {
    const { page } = this;
    const { part, index, solved } = page;
    const view = part === "learn" ? VIEWS[index] : part === "practice" ? TRIES[index] : "bench";
    const answered = (page.replies[key]?.picked ?? null) !== null;
    if (view === "leak") this.leak.open(answered);
    if (view === "crowd") this.crowd.open();
    if (view === "station") this.set("motor", this.motor);
    if (view === "field") this.showField(answered);
    if (view === "nodes") this.nodes.open(answered);
    if (view === "loop") {
      this.start = "from0";
      this.walk.lay(LOOP);
    }
    if (view === "pair") {
      Object.assign(this, { free: false, height: HELD });
      this.pair.open(PAIRS[key], solved);
      if (key === "learn-9") this.set("height", HELD);
      this.pair.plain.jump(); // nobody is to see where it settles before they let go
    }
    if (view === "stairs") this.stairs.open(key, answered);
    if (view === "rounds") this.rounds.open(key, solved);
    if (view === "joint") this.joint.open();
    if (view === "bench") this.bench.open(index);
    page.show(view);
  }

  move(seconds) {
    const { page, rounds, joint, pair } = this;
    if (page.view === "bench") return this.bench.update(page.ticks, this.mine, seconds);
    const measured = () => rounds.known.size + joint.tried.size;
    const before = measured();
    this[page.view].update(seconds);
    if (measured() !== before) page.refresh(); // the probes have just arrived
    if (page.key === "learn-9" && this.free && !this.still) { // the numbers in the text follow the wire
      this.still = pair.plain.now.still && Math.abs(pair.plain.height - REST) < 0.01;
      this.settled ||= this.still;
      page.refresh();
    }
    return undefined;
  }

  // ---- what the learner does ----

  turn(n) {
    if (this.page.key !== "learn-6") return;
    this.stairs.turn(n);
    this.page.refresh();
  }

  act(name) {
    const { leak, crowd, walk, pair, rounds, stairs, joint, page } = this;
    if (name === "mend") {
      if (page.view === "leak") leak.mended = !leak.mended;
      else rounds.mend();
    } else if (name === "shut") crowd.shut = !crowd.shut;
    else if (name === "roll") walk.roll(!walk.rolled);
    else if (name in STARTS) {
      this.start = name;
      walk.from(...STARTS[name]);
      walk.roll(true); // there one sees the order in which it goes up and down
    } else if (WAYS.includes(name)) pair.go(name);
    else if (name === "swap") pair.swap();
    else if (name in ASKS) joint.ask(ASKS[name]);
    else if (name === "push") joint.push();
    else if (name === "turn") this.turn(stairs.turned ?? 2);
    else if (TOUCHES.includes(name)) rounds.touch(name);
    else if (name === "free") {
      if (this.free) return this.set("height", this.height);
      Object.assign(this, { free: true, still: false });
      pair.plain.hold(null);
    } else if (/^s\d$/.test(name)) pair.line = pair.line === Number(name[1]) ? null : Number(name[1]);
    return undefined;
  }

  set(name, value) {
    if (name === "motor") {
      this.motor = value;
      const battery = this.battery;
      if (battery) this.seen.add(battery < 0 ? "fills" : "drains");
      this.station.show({ left: STATION.charger, up: -STATION.computer, right: -value, down: battery });
    } else {
      Object.assign(this, { height: value, free: false });
      if (near(value, REST)) this.settled = true;
      this.pair.plain.hold(value);
    }
  }

  /** What the battery on the charger brings to the junction. Less than 0: it is being filled. */
  get battery() {
    return missing([STATION.charger], [STATION.computer, this.motor]);
  }

  showField(known) {
    this.field.show({ left: FIELD.panel, up: -FIELD.computer, right: -FIELD.motor, down: missing([FIELD.panel], [FIELD.motor, FIELD.computer]) }, known);
  }

  answer(n) {
    const { key } = this.page;
    if (key === "learn-0") this.leak.open(true);
    if (key === "learn-3") this.nodes.open(true);
    if (key === "practice-0") this.showField(true);
    if (key === "practice-1") this.stairs.open(key, true);
    if (key === "practice-3") this.rounds.touch(["battery", "switch", "light", "wire"][n]);
  }

  // ---- what somebody writes ----

  check(value) {
    const { index, part } = this.page;
    if (part === "practice") {
      const kind = this.worn(value);
      this.pair.told = kind === "right";
      return kind;
    }
    return { [WIRE]: this.whole, [VOLTS]: this.besides, [WAY]: this.oneWay, [BOTH]: this.bothWays, [LAMP]: this.beforeLed }[index].call(this, Math.abs(value));
  }

  worn(value) {
    const left = FULL - WORN;
    const kinds = { right: left, all: FULL, half: left / 2, above: WORN, added: FULL + WORN };
    return Object.keys(kinds).find((one) => near(value, kinds[one], 0.01)) ?? "wrong";
  }

  whole(value) {
    const kind = value <= 0.2 ? "none" : value < 5.2 ? "low" : value > 6.8 ? "high" : "right";
    if (kind === "right" || (kind === "low" && value > 2.2)) this.mine = value;
    return kind;
  }

  besides(value) {
    const { first, pair } = onPaper(this.mine);
    if (value < 0.1) return "none";
    return near(value, pair, 0.09) ? "right" : near(value, first, 0.09) ? "first" : near(value, this.mine, 0.05) ? "all" : "off";
  }

  /** In mA. `goals` names the replies for what the paper says, each with what one may be off: the meter holds back a little too, and a resistor may be 5% off. */
  milli(value, goals) {
    if (value === 0) return "none";
    if (value < 0.05) return "amps";
    return Object.keys(goals).find((one) => near(value, goals[one], 0.11)) ?? "off";
  }
  oneWay(value) {
    const [one, two] = onPaper(this.mine).milli.map(Number);
    return this.milli(value, { right: one, two, both: one + two });
  }
  bothWays(value) {
    const [one, two] = onPaper(this.mine).milli.map(Number);
    const kind = this.milli(value, { right: one + two, one, other: two });
    return kind === "other" ? "one" : kind;
  }

  beforeLed(value) {
    if (value < 0.1) return "none";
    const led = this.mine - value; // V that are left for the LED
    if (near(value, this.mine, 0.04)) return "all";
    if (value > 1.4 && value < 2.3) return "beside";
    if (led < 1.4 || led > 2.4) return "off";
    this.first = value;
    return "right";
  }

  // ---- what the page asks ----

  isOn(name) {
    const { leak, crowd, walk, pair, rounds, stairs, joint, page } = this;
    if (name === "mend") return page.view === "leak" ? leak.mended : rounds.mended;
    if (name === "shut") return crowd.shut;
    if (name === "roll") return walk.rolled;
    if (name in STARTS) return this.start === name;
    if (WAYS.includes(name)) return pair.way === name;
    if (name === "swap") return pair.swapped;
    if (name in ASKS) return joint.dial === ASKS[name];
    if (name === "push") return joint.pushed;
    if (name === "turn") return stairs.turned !== null;
    if (name === "free") return this.free;
    if (TOUCHES.includes(name)) return rounds.at === name;
    return pair.line === Number(name[1]);
  }

  guesses() {
    const { key } = this.page;
    if (key === "learn-2") return this.seen.size < 2;
    if (key === "learn-7") return !this.rounds.found;
    if (key === "learn-8") return this.joint.tried.size < 2;
    if (key === "learn-9") return !this.settled;
    return false;
  }

  get numbers() {
    const { words } = this.page;
    const { battery, motor, mine, pair, rounds } = this;
    const out = short(STATION.computer + motor);
    const story = words.story[battery < 0 ? "fills" : battery > 0 ? "drains" : "still"].replace("{motor}", short(motor)).replace("{out}", out).replace("{rest}", short(Math.abs(battery)));
    const { comes, goes } = this.free ? pair.plain.now : flows(FULL, MIXED, this.height); // a hand is there at once
    const whole = (one) => Math.round(one * 1000); // mA, as at the rings
    const [came, went] = [whole(comes), sum(goes.map(whole))];
    const byHand = (one) => ` + ${words.hand} ${one}`; // what it brings, or takes
    const held = !this.free && came !== went;
    const { waits, falls, rises, stays, rests } = words.settles;
    const way = this.height > REST ? falls : this.height < REST ? rises : stays;
    const paper = onPaper(mine);
    const led = ledOnPaper(mine, this.first ?? mine - LED.keeps);
    return {
      motor, story, found: words.found[rounds.mended ? "mended" : rounds.all ? "all" : rounds.found ? "one" : "not"],
      settles: !this.free ? waits : this.still && way !== stays ? `${way} ${rests}` : way, height: this.free ? short(pair.plain.height) : this.height, comes: `${came}${held && went > came ? byHand(went - came) : ""}`, goes: `${went}${held && came > went ? byHand(came - went) : ""}`, sign: held || came === went ? "=" : "≠",
      mineVolts: fine(mine), mineAmps: paper.amps, first: paper.first, pair: paper.pair, oneAmps: paper.each[0], twoAmps: paper.each[1], oneMilli: paper.milli[0], twoMilli: paper.milli[1],
      front: led.front, beside: led.beside, frontAmps: led.comes, besideAmps: led.goes, ledAmps: led.led,
    };
  }
}

play(Laws, WORDS);
