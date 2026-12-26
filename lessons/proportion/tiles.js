// What one counts in squares: the way through a corridor, a floor, the line round it, and the three kinds of relation side by side.

import { put, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { clock, lane, rider } from "../drawing/lane.js";
import { wheel } from "../drawing/robot.js";
import { columns, squares } from "../drawing/squares.js";
import { CORRIDOR, KINDS, rough } from "./proportion.js";

const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);

/** A robot seen from above: it wipes a floor, or follows a line. */
const above = (radius) => svg("g", { class: "from-above" }, svg("circle", { class: "robot-body", r: radius }), svg("circle", { class: "robot-band", r: radius * 0.72 }), svg("circle", { class: "robot-top", r: radius * 0.34 }));

/** A robot drives through a corridor beside a clock. Each metre is a square, and each second sets up a column of them. */
export class Corridor {
  static AT = { y: 196, from: 100, metre: 100 };
  static SQUARES = { x: 160, foot: 610, size: 88 };
  static REST = 2.2; // s that it stands at the end
  time = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.road = lane({ ...Corridor.AT, marks: CORRIDOR, walls: true });
    this.rider = rider({ ...Corridor.AT, size: 0.5 });
    this.clock = clock({ x: 730, y: 400 });
    this.squares = squares("driven", CORRIDOR, "1 m");
    this.ghost = svg("rect", { class: "ghost" });
    this.wide = distance();
    this.high = text(0, 0, "", { class: "side-word" });
    this.long = text(0, 0, "", { class: "side-word" });
    this.node = picture("corridor-picture", this.road.node, this.rider.node, this.clock.node, this.ghost, this.squares.node, this.wide.node, this.high, this.long);
  }

  open() {
    this.time = 0;
  }

  update(seconds) {
    const { state: { speed }, words } = this;
    const { x, foot, size } = Corridor.SQUARES;
    if (speed !== this.was) this.time = 0;
    this.was = speed;
    this.time += seconds;
    const all = CORRIDOR / speed;
    if (this.time > all + Corridor.REST) this.time = 0;
    const gone = Math.min(all, this.time) * speed;
    this.rider.to(gone);
    this.clock.show(Math.min(all, this.time));
    this.squares.set(columns(Math.floor(gone + 0.001), speed, x, foot, size), size);
    for (const [name, value] of Object.entries({ x, y: foot - speed * size, width: all * size, height: speed * size })) this.ghost.setAttribute(name, value);
    this.wide.set(x, x + all * size, foot + 24, "");
    put(this.long, x + (all * size) / 2, foot + 64, `${words.time}: ${rough(all)} s`);
    put(this.high, x - 16, foot - (speed * size) / 2 + 10, `${speed} m/s`, "end");
  }
}

/** A square floor from above that a robot wipes, back and forth. Thick lines show how often the first floor fits into it. */
export class Floor {
  static AT = { x: 90, foot: 636, size: 88 };
  static FIRST = 2; // tiles on a side of the first floor
  static PACE = 3.4; // tiles a second
  static DUST = [[18, 22], [52, 14], [34, 48], [68, 58], [20, 70], [62, 34]];
  done = 0;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.tiles = squares("tile", 36);
    [this.dust, this.copies] = [svg("path", { class: "dust" }), svg("path", { class: "thick" })];
    this.robot = above(36);
    this.wide = distance();
    [this.side, this.count] = [text(0, 0, "", { class: "side-word" }), text(0, 0, "", { class: "count-words" })];
    this.node = picture("floor-picture", this.tiles.node, this.dust, this.copies, this.robot, this.wide.node, this.side, this.count);
  }

  open() {
    this.done = 0;
  }

  update(seconds) {
    const { words, state: { side } } = this;
    const { x, foot, size } = Floor.AT;
    if (side !== this.was) this.done = 0;
    this.was = side;
    this.done += seconds * Floor.PACE;
    const all = side ** 2;
    if (this.done > all + 3 * Floor.PACE) this.done = 0;
    const place = (n) => {
      const [row, along] = [Math.floor(n / side), n % side];
      return [x + (row % 2 ? side - 1 - along : along) * size, foot - (row + 1) * size];
    };
    const every = Array.from({ length: all }, (_, n) => place(n));
    this.tiles.set(every, size);
    const wiped = Math.min(all, Math.floor(this.done));
    this.dust.setAttribute("d", every.slice(wiped).flatMap(([a, b]) => Floor.DUST.map(([dx, dy]) => `M${a + dx} ${b + dy}h.1`)).join(""));
    const [here, next] = [every[Math.min(all - 1, wiped)], every[Math.min(all - 1, wiped + 1)]];
    const part = wiped < all ? this.done % 1 : 0;
    this.robot.setAttribute("transform", `translate(${here[0] + (next[0] - here[0]) * part + size / 2} ${here[1] + (next[1] - here[1]) * part + size / 2})`);
    const long = side * size;
    this.copies.setAttribute("d", Array.from({ length: side / Floor.FIRST + 1 }, (_, n) => n * Floor.FIRST * size).map((at) => `M${x} ${foot - at}h${long}M${x + at} ${foot}v${-long}`).join(""));
    this.wide.set(x, x + long, foot + 24, "");
    put(this.side, x + long + 14, foot + 34, words.side.replace("{n}", side), "start");
    put(this.count, x + long + 20, foot - long + 38, words.total.replace("{n}", wiped), "start");
  }
}

/** The three kinds side by side: what one makes larger stands on top, and what the other does about it below. */
export class Kinds {
  static X = [40, 300, 560]; // where each column begins
  static FOOT = 420;
  static SIZE = 66; // of a square in the first and the last, and of one in the middle:
  static SMALL = 36;

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.wheels = Array.from({ length: 3 }, () => wheel(24).node);
    [this.strip, this.block, this.floor] = [squares("driven", 3), squares("driven", 6), squares("tile", 9)];
    this.lines = [distance(), distance()];
    const beside = (name, y) => Kinds.X.map((x) => text(x + 100, y, "", { class: name }));
    [this.heads, this.results] = [beside("kind-head", 96), beside("kind-result", 556)];
    this.node = picture("kinds-picture", this.wheels, this.strip.node, this.block.node, this.floor.node, this.lines.map((one) => one.node), this.heads, this.results, svg("path", { class: "between-kinds", d: "M268 56V600M528 56V600" }));
  }

  open() {}

  update() {
    const { words, state: { times } } = this;
    const { X: [a, b, c], FOOT, SIZE, SMALL } = Kinds;
    this.wheels.forEach((one, n) => {
      one.style.opacity = n < times ? 1 : 0;
      one.setAttribute("transform", `translate(${a + (n + 0.5) * SIZE} ${FOOT - SIZE - 28})`);
    });
    this.strip.set(columns(times, 1, a, FOOT, SIZE), SIZE);
    this.block.set(columns(6, times, b, FOOT, SMALL), SMALL);
    this.floor.set(columns(times ** 2, times, c, FOOT, SIZE), SIZE);
    this.lines[0].set(a, a + times * SIZE, FOOT + 26, "");
    this.lines[1].set(b, b + (6 / times) * SMALL, FOOT + 26, "");
    const said = (value) => (value < 1 ? { 2: "½", 3: "⅓" }[Math.round(1 / value)] : String(value));
    words.kinds.forEach(([upper, lower], n) => {
      say(this.heads[n], `${upper} × ${times}`);
      say(this.results[n], `${lower} × ${said(KINDS[n](times))}`);
    });
  }
}

/** Two squares drawn on the floor, one with twice the side, and a robot that follows each once round. Below, the way of each laid out straight. */
export class Edge {
  static METRE = 140;
  static FOOT = 338;
  static ROWS = [{ x: 90, side: 1, y: 448 }, { x: 420, side: 2, y: 552 }];
  static STRIP = { x: 90, metre: 74 };
  static PACE = 1.8; // m a second
  time = 0;

  constructor(words, state) {
    this.state = state;
    const { METRE, FOOT, ROWS, STRIP } = Edge;
    this.robots = ROWS.map(() => above(21));
    this.roads = ROWS.map(({ y }) => lane({ y, from: STRIP.x, metre: STRIP.metre }));
    this.node = picture("edge-picture", ROWS.map(({ x, side }) => {
      const tiles = squares("tile", side ** 2);
      tiles.set(columns(side ** 2, side, x, FOOT, METRE), METRE);
      return [tiles.node, svg("path", { class: "thick", d: `M${x} ${FOOT}v${-side * METRE}h${side * METRE}v${side * METRE}Z` }), text(x + (side * METRE) / 2, FOOT + 48, words.side.replace("{n}", `${side} m`), { class: "side-word" })];
    }), this.robots, this.roads.map((one) => one.node));
  }

  open() {
    this.time = 0;
  }

  /** Both drive once more. Resolves when the one on the large square is round. */
  start() {
    this.time = 0;
    return new Promise((done) => (this.done = done));
  }

  update(seconds) {
    const { METRE, FOOT, ROWS, PACE } = Edge;
    const guessing = this.state.guess === null;
    this.time += seconds;
    const last = (guessing ? 4 : 8) / PACE;
    if (this.time > last) {
      this.done?.();
      this.done = null;
    }
    if (this.time > last + 2.4) this.time = 0;
    ROWS.forEach(({ x, side }, n) => {
      const waits = n === 1 && guessing;
      const [all, gone] = [4 * side, waits ? 0 : Math.min(4 * side, this.time * PACE)];
      const [corner, along] = [Math.floor(gone / side) % 4, gone % side];
      const [right, up] = [[0, along], [along, side], [side, side - along], [side - along, 0]][corner];
      this.robots[n].setAttribute("transform", `translate(${x + right * METRE} ${FOOT - up * METRE})`);
      this.roads[n].strip(gone, waits ? "?" : gone >= all ? `${all} m` : "");
    });
  }
}
