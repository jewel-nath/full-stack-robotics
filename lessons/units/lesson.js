// Lesson 1 of mathematics: what a unit is, what stands in front of it, and how a number changes when the unit does and the thing does not.

import { turned } from "../drawing/thousands.js";
import { play } from "../player/player.js";
import { Climb, THINGS } from "./climb.js";
import { Cut } from "./cut.js";
import { Drive } from "./drive.js";
import { Drivers } from "./drivers.js";
import { Mars } from "./mars.js";
import { Reach } from "./reach.js";
import { Rows, goal } from "./rows.js";
import { Sticks } from "./sticks.js";
import { Table } from "./table.js";
import { ORDERED, SHEETS, WHEEL, believed, sheet, speed } from "./units.js";
import { WORDS } from "./words.js";

const VIEWS = {
  drivers: ["learn-0"], sticks: ["learn-1"], cut: ["learn-2", "learn-3"], climb: ["learn-4", "learn-5"], rows: ["learn-6", "practice-0", "practice-1", "practice-2"],
  reach: ["learn-7"], mars: ["learn-8"], drive: ["learn-9", "learn-10", "practice-3"], table: ["build-0", "build-1", "build-2", "build-3", "build-4"],
};
const START = { pick: null, stick: "m", cut: "cm", thing: "arm", step: "", look: "", added: null, way: "goal", far: 2, time: 4, times: false, typed: null, solved: false, order: [], slip: null, sheets: 1 };
const BEGIN = { "learn-3": { cut: "kg" }, "learn-5": { thing: "photo", step: "M" } }; // where that is not as above
const STICKS = { sm: "m", scm: "cm", smm: "mm" };
const STEP = { l1: "", lm: "m" }; // the unit that a word looks with
const PILES = { p1: 1, p10: 10, p100: 100 };
const near = (value, goal, off = 0.02) => Math.abs(value - goal) <= Math.abs(goal) * off;
/** Whether a number is the right one with its point in a wrong place. */
const slipped = (value, goal) => [-2, -1, 1, 2, 3, 4].some((places) => near(value, goal * 10 ** places, 0.001));

class Units {
  static SLIDERS = { far: { unit: "m", from: 1, to: 4, step: 1 }, time: { unit: "s", from: 2, to: 8, step: 2 } };
  now = { ...START, mine: 10.5 }; // the last one is what the learner has measured, in mm for 100 sheets
  answers = {}; // what was answered on each screen: whoever comes back finds the picture as the reply beside it says

  constructor(page) {
    this.page = page;
    const { words } = page;
    this.pictures = {
      drivers: new Drivers(words.drivers, this.now), sticks: new Sticks(this.now), cut: new Cut(words.cut, this.now), climb: new Climb(words, this.now, (step) => this.look(step)), rows: new Rows(words.rows, this.now),
      reach: new Reach(words.reach, this.now), mars: new Mars(words.mars, this.now), drive: new Drive(words.drive, this.now), table: new Table(words, this.now),
    };
    for (const [view, picture] of Object.entries(this.pictures)) page.add(picture.node, view);
  }

  open(key) {
    Object.assign(this.now, START, { order: [] }, BEGIN[key], this.answers[key]);
    const view = Object.keys(VIEWS).find((one) => VIEWS[one].includes(key));
    this.pictures[view].open(view === "climb" ? (key === "learn-4" ? "short" : "long") : key);
    this.page.show(view);
  }

  move(seconds) {
    const { page, pictures } = this;
    if (page.view === "table") pictures.table.update(page.ticks, seconds);
    else pictures[page.view].update(seconds);
  }

  // ---- what the learner does ----

  /** A step of the stairs was pressed. */
  look(step) {
    const { used } = THINGS[this.now.thing];
    if (!used || used.includes(step)) this.now.step = step;
    this.page.refresh();
  }

  act(name) {
    const { now } = this;
    if (name in STICKS) now.stick = STICKS[name];
    else if (name in STEP) this.see(STEP[name]);
    else if (name in THINGS) Object.assign(now, { thing: name, step: THINGS[name].first });
    else if (name in PILES) now.sheets = PILES[name];
    else if (ORDERED.includes(name)) this.put(name);
    else if (name === "plain" || name === "same") now.added = name;
    else if (name === "goal" || name === "real") now.way = name;
    else if (name === "times") now.times = !now.times;
    else {
      now.cut = name;
      this.pictures.cut.open();
    }
  }

  /** Looks with another unit: at the arm, or at all rows. */
  see(step) {
    const { now, page } = this;
    if (page.view === "climb") now.thing = "arm";
    now.step = now.look = step;
  }

  /** The next one of the four. Only the smallest that is left gets its place. */
  put(name) {
    const { now } = this;
    if (now.order.includes(name)) return;
    const next = ORDERED[now.order.length];
    now.slip = name === next ? null : { name, why: name === "a005" ? "number" : "early" };
    if (name === next) now.order.push(name);
  }

  set(name, value) {
    this.now[name] = value;
  }

  /** Whoever has taken the 100 sheets sees them in the picture too. */
  tick(n, on) {
    if (this.page.key === "build-2" && on) this.now.sheets = SHEETS;
  }

  // ---- what the page asks ----

  isOn(name) {
    const { now, page } = this;
    if (name in STICKS) return now.stick === STICKS[name];
    if (name in STEP) return page.view === "climb" ? now.thing === "arm" && now.step === STEP[name] : now.look === STEP[name];
    if (name in THINGS) return now.thing === name;
    if (name in PILES) return now.sheets === PILES[name];
    if (ORDERED.includes(name)) return now.order.includes(name) || now.slip?.name === name;
    if (name === "plain" || name === "same") return now.added === name;
    if (name === "goal" || name === "real") return now.way === name;
    return name === "times" ? now.times : now.cut === name;
  }

  get numbers() {
    const { far, time, mine } = this.now;
    return { far, time, speed: speed(far, time), product: far * time, pile: mine, sheet: Number(sheet(mine).toPrecision(4)) };
  }

  /** The four in their order: right so far, all of them, or the reason why this one was too early. */
  state() {
    const { order, slip } = this.now;
    return slip?.why ?? (order.length === ORDERED.length ? "right" : order.length ? "going" : "start");
  }

  answer(n) {
    Object.assign(this.now, (this.answers[this.page.key] = { pick: n }));
  }

  check(value) {
    const { key, part } = this.page;
    if (key === "build-2") return this.checkPile(value);
    const kind = key === "practice-3" ? this.checkWay(value) : part === "practice" ? this.checkUnit(key, value) : this.checkSheet(key, value);
    Object.assign(this.now, (this.answers[key] = { typed: Math.max(0, value), solved: kind === "right" }));
    return kind;
  }

  /** The same thing in another unit. */
  checkUnit(key, value) {
    const { asked, wanted } = goal(key);
    if (near(value, wanted, 0.001)) return "right";
    if (near(value, asked, 0.001)) return "same";
    if (near(value, asked ** 2 / wanted, 0.001)) return "back"; // multiplied in place of divided, or the other way round
    if (key === "practice-0" && value === 2000) return "lost";
    return slipped(value, wanted) ? "places" : "wrong";
  }

  /** How far does the robot believe it has gone? */
  checkWay(value) {
    if (near(value, believed(WHEEL))) return "right";
    if (value === WHEEL.rolled) return "truth";
    if (near(value, WHEEL.rolled * WHEEL.typed) || value === WHEEL.typed) return "number";
    return value > 0 && value < WHEEL.rolled ? "back" : "wrong";
  }

  /** 100 sheets: 5 to 15 mm, because the paper of a book may be thinner than that of an office. */
  checkPile(value) {
    if (value >= 5 && value <= 15) this.now.mine = value;
    return value >= 5 && value <= 15 ? "right" : value >= 0.5 && value <= 1.5 ? "centi" : value < 5 ? "low" : "high";
  }

  /** One sheet, in mm and then in µm. */
  checkSheet(key, value) {
    const { mine } = this.now;
    const [from, wanted] = key === "build-3" ? [mine, sheet(mine)] : [sheet(mine), turned(sheet(mine), "m", "µ")];
    if (near(value, wanted)) return "right";
    if (near(value, key === "build-3" ? mine * SHEETS : from / 1000)) return "back";
    return slipped(value, wanted) ? "places" : "wrong";
  }
}

play(Units, WORDS);
