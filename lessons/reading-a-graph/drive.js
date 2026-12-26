// The floor from above at the side of the sheet: robot and pencil are always equally high. Learn 2 stands the floor on end, in Learn 3 the learner
// drives, and in Learn 8 two pencils draw one trip.

import { follow, put, say, svg, text } from "../drawing/draw.js";
import { upright } from "../drawing/lane.js";
import { pulled } from "../drawing/pull.js";
import { pencil, sheet } from "../drawing/sheet.js";
import { CORRIDOR, EVEN, FAST, FLOOR, PALE, SHEET, SHOWN, SLOWLY, TOP_SPEED, TRIP, at, off, until } from "./graph.js";

const seconds = (last, by = 1) => Array.from({ length: Math.floor(last / by) + 1 }, (_, n) => n * by);
const path = (name) => svg("path", { class: name });
const PAPER = { left: 214, right: 752, top: 104, foot: 552 };
const METRE = (PAPER.foot - PAPER.top) / FLOOR;
const SIDE = { x: 98, foot: PAPER.foot, metre: METRE, most: FLOOR };
const LEVEL = (from, to, y) => `M${from} ${y.toFixed(1)}H${Math.max(from, to).toFixed(1)}`; // from the robot to the pencil

/** The sheet that has the floor for a scale. */
const beside = (words) => sheet({ ...PAPER, across: { to: SHEET, marks: seconds(SHEET, 2), squares: seconds(SHEET), name: words.time }, up: { to: FLOOR, marks: [], squares: [0, 1, 2, 3], name: words.far, at: 56 } });

/** Learn 2: the floor lies there, then it stands on end and is the scale. */
export class Stands {
  static WAITS = 3.4; // s until it does so by itself
  static TURNS = 1.8;
  static LYING = [66, -270];

  constructor(words, state, changed) {
    Object.assign(this, { state, changed });
    [this.sheet, this.floor] = [beside(words), upright(SIDE)];
    [this.done, this.level, this.pen] = [path("drawn"), path("level-with"), pencil()];
    this.node = svg("svg", { class: "stands-picture", viewBox: "0 0 800 700", role: "group" }, this.sheet.node, this.level, this.done, this.floor.node, this.pen.node);
  }

  open() {
    this.time = -Stands.WAITS; // it begins to stand up at 0
  }

  /** Lays it down and stands it up once more. */
  again() {
    this.time = 0;
  }

  update(passed) {
    const { WAITS, TURNS, LYING: [dx, dy] } = Stands;
    const { sheet: own, floor, pen } = this;
    const [begins, last] = [TURNS + 0.7, TRIP.at(-1)[0]];
    this.time += passed;
    if (this.time > begins + last + 2.4) this.time = begins; // then only the trip begins again
    const stood = this.time > 0;
    if (stood !== this.state.stood) {
      this.state.stood = stood;
      this.changed();
    }
    const share = Math.max(0, Math.min(1, this.time / TURNS));
    const up = share * share * (3 - 2 * share);
    floor.lie(1 - up, (1 - up) * dx, (1 - up) * dy);
    own.node.style.opacity = up < 1 ? up * 0.6 : 1;
    const time = Math.max(0, Math.min(last, this.time - begins));
    const drives = this.time > 0 && up === 1;
    const place = this.time < 0 ? Math.max(0, Math.min(1, (this.time + WAITS) / 1.2) - Math.max(0, (this.time + WAITS - 2) / 1.2)) : 0; // while it lies there, the robot goes out and back
    const way = drives ? at(TRIP, time) : place;
    floor.to(way);
    this.done.setAttribute("d", drives ? own.line(until(TRIP, time)) : "");
    this.level.setAttribute("d", drives ? LEVEL(floor.right, own.x(time), own.y(way)) : "");
    if (drives) pen.to(own.x(time), own.y(way));
    else pen.to();
    own.tell(drives ? [{ time, words: `${Math.floor(time + 0.001)} s` }] : []);
  }
}

/** Learn 3: whoever pulls the robot draws. By finger, mouse or keys, by a word, or it drives by itself. */
export class Drive {
  static CALM = 0.02; // m: a hand that is not quite still does not move it
  static ENOUGH = 0.5; // s of rising, lying and falling, and one has seen what the line does

  constructor(words, state, changed) {
    Object.assign(this, { words, state, changed });
    [this.sheet, this.floor] = [beside(words), upright(SIDE)];
    [this.wanted, this.done, this.level, this.pen] = [path("drawn to-follow"), path("drawn"), path("level-with"), pencil()];
    this.grip = svg("rect", { class: "pull-grip hit", x: 26, y: PAPER.top - 50, width: SIDE.x + 88 - 26 + 14, height: PAPER.foot - PAPER.top + 150, rx: 10, role: "slider", "aria-orientation": "vertical", "aria-valuemin": 0, "aria-valuemax": FLOOR, "aria-label": words.pull });
    this.ring = svg("g", {}, svg("circle", { class: "pull-ring pull-edge", cy: 33, r: 49 }), svg("circle", { class: "pull-ring", cy: 33, r: 49 }), svg("path", { class: "pull-arrows", d: "M0 -30V-66M-13 -52L0 -67L13 -52M0 96V124M-13 110L0 125L13 110" }));
    this.hint = text(0, 0, words.pull, { class: "pull-words", "text-anchor": "start" });
    this.says = text((PAPER.left + PAPER.right) / 2, 686, "", { class: "drive-says" });
    this.node = svg("svg", { class: "drive-picture", viewBox: "0 0 800 700", role: "group" }, this.sheet.node, this.wanted, this.level, this.done, this.floor.node, this.ring, this.hint, this.pen.node, this.says, this.grip);
    let taken = 0; // how far below the robot's nose the hand has hold of it, in m
    pulled({
      node: this.node, grip: this.grip,
      begin: (y) => {
        this.begin();
        const there = (PAPER.foot - y) / METRE;
        taken = there < this.place + 0.12 && there > this.place - 0.6 ? this.place - there : 0;
        this.goal = there + taken;
      },
      to: (y) => (this.goal = (PAPER.foot - y) / METRE + taken),
      end: () => (this.goal = null),
      key: (way) => {
        if (way) this.begin();
        this.turn(way * EVEN);
      },
    });
  }

  open() {
    this.found = false;
    Object.assign(this.state, { pale: false, shows: false });
    this.fresh();
  }

  /** A new sheet, with the robot at the start. */
  fresh() {
    Object.assign(this, { place: 0, time: 0, goal: null, runs: false, full: false, trace: [], seen: { up: 0, flat: 0, down: 0 } });
    Object.assign(this.state, { steady: null, shows: false });
  }

  /** Whatever makes it move begins here: the clock runs from now on. */
  begin() {
    if (this.full || this.state.shows) this.fresh();
    this.runs = true;
  }

  /** So fast it goes until something else is said. */
  turn(speed) {
    this.state.steady = speed;
    this.changed();
  }

  /** A word was pressed. */
  act(name) {
    if (name === "pale") {
      const pale = !this.state.pale;
      this.fresh();
      this.state.pale = pale;
    } else if (name === "show") {
      this.fresh();
      Object.assign(this.state, { shows: true });
      this.runs = true;
    } else {
      this.begin();
      this.turn({ go: EVEN, halt: 0, back: -EVEN }[name]);
    }
  }

  move(passed) {
    const { state } = this;
    const before = this.place;
    this.time = Math.min(SHEET, this.time + passed);
    if (state.shows) this.place = at(PALE, this.time);
    else {
      const wants = this.goal === null ? (state.steady ?? 0) : Math.abs(this.goal - this.place) < Drive.CALM ? 0 : (this.goal - this.place) / 0.08;
      this.place = Math.max(0, Math.min(FLOOR, before + Math.max(-TOP_SPEED, Math.min(TOP_SPEED, wants)) * passed));
      if (this.goal === null && state.steady && this.place === before) this.turn(0); // at the end of the floor it stands
    }
    this.trace.push([this.time, this.place]);
    const speed = (this.place - before) / passed;
    this.seen[speed > 0.1 ? "up" : speed < -0.1 ? "down" : "flat"] += passed;
    if (this.time >= SHEET) {
      Object.assign(this, { runs: false, full: true });
      this.turn(null);
    }
    if (!this.found && (this.full || Object.values(this.seen).every((one) => one > Drive.ENOUGH))) {
      this.found = true;
      this.changed();
    }
  }

  update(passed) {
    const { sheet: own, floor, state, words } = this;
    if (this.runs) for (let left = passed; left > 1e-6 && this.runs; left -= 0.02) this.move(Math.min(0.02, left));
    else if (this.full && this.goal === null) this.place = this.place < 0.005 ? 0 : follow(this.place, 0, passed * 3); // it drives home, and the sheet stays
    const y = own.y(this.place);
    floor.to(this.place);
    this.grip.setAttribute("aria-valuenow", this.place.toFixed(1));
    this.done.setAttribute("d", own.line(this.trace));
    this.wanted.setAttribute("d", state.pale ? own.line(PALE) : "");
    this.level.setAttribute("d", this.full ? "" : LEVEL(floor.right, own.x(this.time), y));
    if (this.full) this.pen.to();
    else this.pen.to(own.x(this.time), y);
    const waits = !this.runs && this.place === 0;
    this.ring.style.opacity = waits ? 1 : 0;
    this.ring.setAttribute("transform", `translate(${SIDE.x + 44} ${y.toFixed(1)})`);
    put(this.hint, PAPER.left + 76, own.y(0.5), words.pull, "start");
    this.hint.style.opacity = waits && !this.full ? 1 : 0;
    own.tell(this.runs ? [{ time: this.time, words: `${Math.floor(this.time + 0.001)} s` }] : []);
    say(this.says, state.shows && this.runs ? words.alone : !this.full ? "" : state.pale && !state.shows ? words.off.replace("{n}", Math.round(off(this.trace, PALE))) : words.again);
  }
}

/** Learn 8: one robot, one clock and two pencils. The learner chooses how fast it goes. Until then it shows a trip by itself. */
export class Pair {
  static REST = 2.6; // s
  static UPPER = { left: 214, right: 752, top: 70, foot: 340 };
  static LOWER = { left: 214, right: 752, top: 436, foot: 592 };

  constructor(words, state, changed) {
    Object.assign(this, { state, changed });
    const { UPPER, LOWER } = Pair;
    const metre = (UPPER.foot - UPPER.top) / CORRIDOR;
    const across = { to: SHEET, squares: seconds(SHEET) };
    this.upper = sheet({ ...UPPER, across: { ...across, marks: [] }, up: { to: CORRIDOR, marks: [], squares: seconds(CORRIDOR), name: words.far, at: 56 } });
    this.lower = sheet({ ...LOWER, across: { ...across, marks: seconds(SHEET, 2), name: words.time }, up: { to: 1.2, marks: [0, SLOWLY, FAST], name: words.speed } });
    this.floor = upright({ x: 104, wide: 70, foot: UPPER.foot, metre, most: CORRIDOR, size: 0.7 });
    this.lines = [path("drawn"), path("drawn")];
    this.pens = [pencil(0.86), pencil(0.86)];
    [this.level, this.clock] = [path("level-with"), path("same-time")];
    this.node = svg("svg", { class: "pair-picture", viewBox: "0 0 800 700", role: "group" }, this.upper.node, this.lower.node, this.clock, [...this.lower.node.querySelectorAll(".sheet-name")], this.level, this.lines, this.floor.node, this.pens.map((one) => one.node)); // the clock's line runs behind the names
  }

  open() {
    this.own = false;
    this.fresh();
  }

  fresh() {
    Object.assign(this, { time: 0, place: 0, over: 0, places: [[0, 0]], speeds: [] });
    this.go(this.own ? 0 : SHOWN[0][0]);
  }

  go(speed) {
    if (speed === this.state.pace) return;
    this.state.pace = speed;
    this.changed();
  }

  act(name) {
    if (!this.own || this.time >= SHEET) {
      this.own = true;
      this.fresh();
    }
    this.go({ slow: SLOWLY, quick: FAST, wait: 0 }[name]);
  }

  move(passed) {
    this.time = Math.min(SHEET, this.time + passed);
    if (!this.own) {
      let [left, now] = [this.time, 0];
      for (const [speed, long] of SHOWN) {
        if (left > 0) now = speed;
        left -= long;
      }
      this.go(left > 0 ? 0 : now);
    }
    if (this.place >= CORRIDOR && this.state.pace) this.go(0); // at the end of the floor it stands
    this.place = Math.min(CORRIDOR, this.place + this.state.pace * passed);
    this.places.push([this.time, this.place]);
    this.speeds.push([this.time - passed, this.state.pace], [this.time, this.state.pace]);
  }

  update(passed) {
    const { upper, lower, floor, pens, state } = this;
    if (this.time < SHEET) for (let left = passed; left > 1e-6 && this.time < SHEET; left -= 0.05) this.move(Math.min(0.05, left));
    else if (!this.own && (this.over += passed) > Pair.REST) this.fresh();
    floor.to(this.place);
    this.lines[0].setAttribute("d", upper.line(this.places));
    this.lines[1].setAttribute("d", lower.line(this.speeds));
    pens[0].to(upper.x(this.time), upper.y(this.place));
    pens[1].to(lower.x(this.time), lower.y(state.pace));
    this.level.setAttribute("d", LEVEL(floor.right, upper.x(this.time), upper.y(this.place)));
    this.clock.setAttribute("d", `M${upper.x(this.time).toFixed(1)} ${Pair.UPPER.top}V${Pair.LOWER.foot}`);
  }
}
