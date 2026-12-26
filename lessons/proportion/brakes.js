// Robots that brake at a line, at the pace of the real thing. First one guesses how far the fast one goes, then one sees why.

import { parcel } from "../drawing/arm.js";
import { put, say, svg, text } from "../drawing/draw.js";
import { distance } from "../drawing/force.js";
import { clock, lane, rider } from "../drawing/lane.js";
import { columns, squares } from "../drawing/squares.js";
import { BRAKE, FAST, SLOW, braking, rough, still, stop, whole } from "./proportion.js";

const [BEFORE, REST] = [1.1, 2.6]; // s: how long they drive before the line, and how long they then stand
const picture = (name, ...inside) => svg("svg", { class: name, viewBox: "0 0 800 700", role: "group" }, inside);
const speedOf = (number) => `${rough(number)} m/s`;
/** The line where something happens, such as the brake that takes hold, from `top` down to `low`. Its name stands below, or where `at` says. */
const line = (x, top, low, name, [across, down, anchor] = [x, low + 30, "middle"]) => svg("g", {}, svg("path", { class: "brake-line", d: `M${x} ${top}V${low}` }), text(across, down, name, { class: "brake-word", "text-anchor": anchor }));

/** Runs over and over: before the line, braking, standing. `time` counts from the line, and `all` is how long the last one brakes. */
class Run {
  time = -BEFORE;

  start() {
    this.time = -BEFORE;
    return new Promise((done) => (this.done = done));
  }

  pass(seconds, all) {
    this.time += seconds;
    if (this.time >= all) {
      this.done?.();
      this.done = null;
    }
    if (this.time > all + REST) this.time = -BEFORE;
  }
}

/**
 * A slow robot shows how far it goes. How far does the fast one go? An empty box stands where one says, and gets hit if that was too short.
 * With a `delay` they see something at the line, and drive on for so many seconds until the brake is on: that part of the way is dark.
 */
export class Guess {
  static FLOORS = [236, 510];
  static FROM = 178;
  run = new Run();

  constructor(words, state, { speeds, brake = BRAKE, metre, cell, delay = 0 }) {
    Object.assign(this, { words, state, speeds, brake, metre, delay });
    const { FLOORS, FROM: from } = Guess;
    const holds = speeds.map((speed) => from + whole(speed, brake, delay).before * metre); // where each brake takes hold
    this.lanes = FLOORS.map((y, n) => lane({ y, from: holds[n], metre, cell }));
    this.befores = FLOORS.map((y) => svg("rect", { class: "driven before", x: from, y: y + 2, width: 0, height: 34 }));
    this.sums = speeds.map((speed, n) => {
      const { before, way } = whole(speed, brake, delay);
      const [left, right] = [(from + holds[n]) / 2, (holds[n] + from + way * metre) / 2]; // the middle of both parts
      return svg("g", {}, [[before, left], ["+", Math.max(holds[n] + 30, (left + right) / 2)], [way - before, right]].map(([one, x]) => text(x, FLOORS[n] + 72, typeof one === "number" ? rough(one) : one, { class: "driven-words" })));
    });
    this.riders = FLOORS.map((y) => rider({ y, from, metre, size: 0.62 }));
    this.name = text(22, 66, words.box, { class: "box-word" });
    this.box = svg("g", {}, svg("g", { transform: "translate(22 -22) scale(1.3)" }, parcel()), this.name);
    [this.flag, this.stem] = [text(0, 0, "", { class: "box-word" }), svg("path", { class: "upright" })];
    const lines = delay ? FLOORS.map((y, n) => [line(from, y - 156, y + 36, words.sees, [from - 10, y - 134, "end"]), line(holds[n], y - 156, y, words.brake, [holds[n] + 10, y - 134, "start"])]) : line(from, 130, 560, words.brake);
    this.node = picture("guess-picture", lines, this.lanes.map((one) => one.node), this.befores, delay ? this.sums : [], this.box, this.riders.map((one) => one.node), this.stem, this.flag,
      FLOORS.map((y, n) => text(14, y + 32, speedOf(speeds[n]), { class: "driven-words", "text-anchor": "start" })));
  }

  open() {
    this.run.start();
  }

  update(seconds) {
    const { lanes, riders, run, speeds, brake, delay, metre, state: { guess, told } } = this;
    run.pass(seconds, whole(speeds[guess === null ? 0 : 1], brake, delay).time);
    speeds.forEach((speed, n) => {
      const waits = n === 1 && guess === null;
      const now = waits ? { way: -0.1, speed } : braking(speed, run.time, brake, delay);
      const { before, time, way } = whole(speed, brake, delay);
      const asked = n === 1 && !told; // it shows how far it goes, but the number is still to be found
      const stands = !waits && run.time >= time;
      riders[n].to(now.way, speedOf(now.speed));
      lanes[n].strip(waits ? 0 : now.way - before, waits || asked ? "?" : stands ? `${rough(way)} m` : "");
      this.befores[n].setAttribute("width", Math.max(0, Math.min(now.way, before) * metre).toFixed(1));
      this.sums[n].style.opacity = stands && !asked ? 1 : 0;
      if (n) this.place(now.way);
    });
  }

  /** The box stands where one said, until the robot pushes it along. */
  place(front) {
    const { speeds: [, speed], brake, delay, state: { guess }, metre } = this;
    this.box.style.opacity = guess === null ? 0 : 1;
    say(this.flag, "");
    this.stem.setAttribute("d", "");
    if (guess === null) return;
    const { FLOORS: [, y], FROM } = Guess;
    const said = Math.min(Math.max(guess, 0), 660 / metre - 0.9); // so that it stays in the picture
    const left = FROM + Math.max(said, front) * metre + (front < said ? 6 : 1);
    this.box.setAttribute("transform", `translate(${left.toFixed(1)} ${y})`);
    this.name.setAttribute("x", Math.min(22, 728 - left).toFixed(1)); // its name stays in the picture too
    const fast = still(speed, Math.max(0, said - whole(speed, brake, delay).before), brake);
    if (front < said + 0.05 || fast < 0.05) return;
    const x = FROM + said * metre;
    this.stem.setAttribute("d", `M${x} ${y + 40}V${y + 82}`);
    put(this.flag, x, y + 110, this.words.still.replace("{n}", speedOf(fast)));
  }
}

/** Why the average speed is enough: a pale robot keeps it, and arrives together with the one that brakes. */
export class Average {
  static AT = { y: 208, from: 132, metre: 142 };
  static SQUARES = { x: 190, foot: 560, size: 112 };
  run = new Run();

  constructor(words, state) {
    Object.assign(this, { words, state });
    const { AT, SQUARES: { x, foot, size } } = Average;
    const { time, mean, way } = stop(FAST);
    this.road = lane({ ...AT, marks: way });
    [this.rider, this.pale] = [rider({ ...AT, size: 0.62 }), rider({ ...AT, size: 0.62, pale: true })];
    this.clock = clock({ x: 744, y: 380 });
    this.squares = squares("driven", way, "1 m");
    this.wide = distance();
    this.wide.set(x, x + time * size, foot + 28, "");
    this.below = svg("g", {}, svg("rect", { class: "ghost", x, y: foot - mean * size, width: time * size, height: mean * size }), this.squares.node, this.wide.node,
      text(x + (time * size) / 2, foot + 70, `${words.time}: ${time} s`, { class: "side-word" }), text(x - 16, foot - (mean * size) / 2 + 10, speedOf(mean), { class: "side-word", "text-anchor": "end" }));
    this.node = picture("average-picture", svg("path", { class: "brake-line", d: `M${AT.from} 66V${AT.y}` }), text(AT.from, 50, words.brake, { class: "brake-word" }), this.road.node, this.pale.node, this.rider.node, this.clock.node, this.below);
  }

  open() {
    this.run.start();
  }

  update(seconds) {
    const { run, state: { pale } } = this;
    const { time, mean } = stop(FAST);
    if (pale !== this.was) run.start();
    this.was = pale;
    run.pass(seconds, time);
    const now = braking(FAST, run.time);
    this.rider.to(now.way, speedOf(now.speed), pale ? 30 : 0);
    const passed = Math.max(0, Math.min(time, run.time));
    this.pale.node.style.opacity = pale && run.time >= 0 ? 1 : 0;
    this.pale.to(mean * passed, passed < time ? speedOf(mean) : "");
    this.clock.show(passed);
    this.below.style.opacity = pale ? 1 : 0;
    const { x, foot, size } = Average.SQUARES;
    this.squares.set(columns(Math.floor(mean * passed + 0.001), mean, x, foot, size), size);
  }
}

/** Both robots, and the way of each as an area: as wide as the time, as high as the average speed. One presses the two and what they make. */
export class Reasons {
  static FLOORS = [118, 252];
  static STEPS = { time: 1, mean: 2, way: 3 };
  static AREA = { foot: 604, size: 112 }; // units for 1 s and for 1 m/s, as on the screen before
  run = new Run();

  constructor(words, state) {
    Object.assign(this, { words, state });
    const at = { from: 178, metre: 130 };
    this.lanes = Reasons.FLOORS.map((y) => lane({ y, ...at }));
    this.riders = Reasons.FLOORS.map((y) => rider({ y, ...at, size: 0.5 }));
    this.areas = [[SLOW, 40], [FAST, 328]].map(([speed, x]) => this.area(stop(speed), x));
    this.node = picture("reasons-picture", line(at.from, 34, 292, words.brake), this.lanes.map((one) => one.node), this.riders.map((one) => one.node),
      Reasons.FLOORS.map((y, n) => text(14, y + 32, speedOf([SLOW, FAST][n]), { class: "driven-words", "text-anchor": "start" })), this.areas);
  }

  /** The way of one robot, cut into pieces as large as that of the slow one. What belongs to a step is seen once it was pressed. */
  area({ time, mean, way }, x) {
    const { foot, size } = Reasons.AREA;
    const [wide, high, side] = [time * size, mean * size, Math.sqrt(way)];
    const below = distance();
    below.set(x, x + wide, foot + 26, "");
    const only = (step, ...inside) => svg("g", { class: `in-${step}` }, inside);
    const [w, h] = [wide / side, high / side];
    const each = Array.from({ length: way }, (_, n) => text(x + ((n % side) + 0.5) * w, foot - (Math.floor(n / side) + 0.5) * h + 10, "1 m", { class: "square-words" }));
    return svg("g", {}, svg("rect", { class: "ghost", x, y: foot - high, width: wide, height: high }),
      only("way", svg("rect", { class: "driven", x, y: foot - high, width: wide, height: high }), svg("path", { class: "driven-cuts", d: side > 1 ? `M${x + w} ${foot}v${-high}M${x} ${foot - h}h${wide}` : "" }), each),
      only("time", below.node, text(x + wide / 2, foot + 66, `${rough(time)} s`, { class: "side-word" })),
      only("mean", svg("path", { class: "upright", d: `M${x - 24} ${foot}v${-high}M${x - 33} ${foot}h18M${x - 33} ${foot - high}h18` }), text(x - 34, foot - high - 18, this.words.mean.replace("{n}", speedOf(mean)), { class: "side-word", "text-anchor": "start" })));
  }

  open() {
    this.run.start();
  }

  update(seconds) {
    const { run, lanes, riders, state } = this;
    run.pass(seconds, stop(FAST).time);
    [SLOW, FAST].forEach((speed, n) => {
      const now = braking(speed, run.time);
      riders[n].to(now.way, speedOf(now.speed));
      const { time, way } = stop(speed);
      lanes[n].strip(now.way, run.time >= time ? `${way} m` : "");
    });
    for (const [name, step] of Object.entries(Reasons.STEPS)) this.node.classList.toggle(`has-${name}`, state.step >= step);
  }
}
