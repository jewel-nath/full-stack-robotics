// The formula of the way to stop. It grows out of the calculation, name by name with the numbers below, and then one reads it.

import { say, svg, text } from "../drawing/draw.js";
import { lane, rider } from "../drawing/lane.js";
import { BRAKE, FASTER, braking, rough, stop } from "./proportion.js";

const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);
const soft = (part) => part ** 2 * (3 - 2 * part); // of a way from 0 to 1: it starts and ends slowly

/**
 * A calculation becomes a formula in three rows, and each makes the same way. First the average speed and the time give way to how they were
 * found. Then all of it comes down into one box, and "× speed" hops over "÷ 2": nothing but the order changes. Under the names stand the
 * numbers. They are those of a robot with 3 m/s, so that the only 2 is the one that halves.
 */
export class Origin {
  static ROWS = [46, 226, 406]; // y, each `HIGH`
  static HIGH = 96;
  static BOXES = [[14, 264], [328, 282]]; // the average speed and the time: where each begins, and how wide it is
  static DOWN = 0.6; // s that the parts come down
  static OVER = 0.9; // and then s that two of them change places
  static HOP = 74; // how high the one goes over the other
  moved = 0; // s

  constructor(words, state) {
    this.state = state;
    const { ROWS, HIGH, BOXES } = Origin;
    const { names } = words;
    const { mean, time, way } = stop(FASTER);
    const word = (x, y, said, kind = "words") => text(x, y, said, { class: `formula-${kind}` });
    const pair = (row, x, name, number) => svg("g", {}, word(x, ROWS[row] + 42, name), word(x, ROWS[row] + 82, number, "numbers"));
    const box = (row, x, wide) => svg("rect", { class: "part", x, y: ROWS[row], width: wide, height: HIGH, rx: 12 });
    const boxes = (row) => BOXES.map(([x, wide]) => box(row, x, wide));
    const links = (row) => svg("path", { class: "link", d: BOXES.map(([x, wide]) => `M${x + wide / 2} ${ROWS[row - 1] + HIGH + 10}V${ROWS[row] - 10}`).join("") });
    const between = (row) => word(303, ROWS[row] + 60, "×");
    const result = (row) => text(784, ROWS[row] + 60, `= ${way} m`, { class: "formula-words", "text-anchor": "end" });
    const parts = [[names.speed, FASTER, 86, 92], ["÷ 2", "÷ 2", 206, 366], ["×", "×", 303, 174, true], [names.speed, FASTER, 396, 256, true], [`÷ ${names.brake}`, `÷ ${BRAKE}`, 532, 512]]; // name, number, x in the second row and in the third, and whether it hops
    const [[start], [second, wide]] = BOXES;
    this.steps = [
      svg("g", {}, links(1), boxes(1), parts.filter(([name]) => name !== "×").map(([name, number, x]) => pair(1, x, name, number)), between(1), result(1)),
      svg("g", {}, links(2), box(2, start, second + wide - start), result(2)),
    ];
    this.moving = parts.map(([name, number, from, to, hops = false]) => ({ node: pair(2, 0, name, number), from, to, hops }));
    this.node = picture("origin-picture", boxes(0), pair(0, 146, names.mean, `${mean} m/s`), between(0), pair(0, 469, names.time, `${time} s`), result(0), this.steps, this.moving.map((one) => one.node));
  }

  open() {
    this.moved = 0;
  }

  update(seconds) {
    const { state: { step }, steps, moving } = this;
    const { ROWS, DOWN, OVER, HOP } = Origin;
    this.moved = step > 1 ? this.moved + seconds : 0;
    const [down, over] = [this.moved / DOWN, (this.moved - DOWN) / OVER].map((part) => soft(Math.max(0, Math.min(1, part))));
    steps[0].style.opacity = step > 0 ? 1 : 0;
    steps[1].style.opacity = step > 1 ? down : 0;
    for (const { node, from, to, hops } of moving) {
      node.style.opacity = step > 1 ? 1 : 0;
      const y = (1 - down) * (ROWS[1] - ROWS[2]) - (hops ? HOP * Math.sin(Math.PI * over) : 0);
      node.setAttribute("transform", `translate(${(from + (to - from) * over).toFixed(1)} ${y.toFixed(1)})`);
    }
  }
}

/** The finished formula with a robot above it: twice the speed, twice the brake, or both. A mark lies on what has doubled, and each number stands under its name. */
export class Reading {
  static AT = { y: 196, from: 178, metre: 130 };
  static LINES = [418, 506]; // y of the names, and of the numbers
  static PLACES = { way: 234, equals: 256, speed: 351, two: 456, brake: 575, result: 660 }; // x: `way` is where its name ends, one word above the other
  time = -1.1;

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { AT, LINES: [named, numbered], PLACES: at } = Reading;
    this.road = lane(AT);
    this.rider = rider({ ...AT, size: 0.62 });
    this.hold = text(AT.from - 60, 50, "", { class: "brake-word", "text-anchor": "start" });
    this.first = text(14, AT.y + 32, "", { class: "driven-words", "text-anchor": "start" });
    this.before = text(AT.from + AT.metre, AT.y + 72, words.first.replace("{n}", "1 m"), { class: "box-word", "text-anchor": "start" });
    const mark = (x, wide) => svg("rect", { class: "mark", x: x - wide / 2, y: named - 47, width: wide, height: 64, rx: 12 });
    this.marks = { speed: mark(at.speed, 144), brake: mark(at.brake + 19, 126) };
    const word = (x, y, said = "", anchor = "middle") => text(x, y, said, { class: "formula-words", "text-anchor": anchor });
    const { names } = words;
    this.numbers = { speed: word(at.speed, numbered), brake: word(at.brake, numbered), way: word(at.result, numbered, "", "start") };
    this.node = picture("reading-picture", svg("path", { class: "brake-line", d: `M${AT.from} 72V${AT.y + 44}` }), this.hold, this.road.node, this.rider.node, this.first, this.before, Object.values(this.marks),
      names.way.split(" ").map((one, n) => word(at.way, named - 46 * (1 - n), one, "end")), word(at.equals, named, "="), word(at.speed, named, `${names.speed}²`), word(at.two, named, "÷ 2"), word(at.brake, named, `÷ ${names.brake}`),
      word(at.equals, numbered, "="), word(at.two, numbered, "÷ 2"), Object.values(this.numbers));
  }

  open() {
    this.time = -1.1;
  }

  update(seconds) {
    const { state: { speed, brake }, numbers } = this;
    if (speed !== this.was?.speed || brake !== this.was?.brake) this.time = -1.1;
    this.was = { speed, brake };
    const { time, way } = stop(speed, brake);
    this.time += seconds;
    if (this.time > time + 2.6) this.time = -1.1;
    const now = braking(speed, this.time, brake);
    this.rider.to(now.way, `${rough(now.speed)} m/s`);
    this.road.strip(now.way, this.time >= time ? `${rough(way)} m` : "");
    say(this.first, `${speed} m/s`);
    say(this.hold, this.words.hold.replace("{n}", brake));
    this.marks.speed.style.opacity = speed > 1 ? 1 : 0;
    this.marks.brake.style.opacity = brake > BRAKE ? 1 : 0;
    this.before.style.opacity = this.time >= time && way !== 1 ? 1 : 0;
    say(numbers.speed, `${speed}²`);
    say(numbers.brake, `÷ ${brake}`);
    say(numbers.way, `= ${rough(way)} m`);
  }
}
