// Sticks with weights that turn, seen from above: which one gains speed, what a twist does, how fast each place moves, and why the distance counts twice.

import { force } from "../drawing/cut.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { turning } from "../drawing/force.js";
import { table } from "../drawing/notes.js";
import { sheet } from "../drawing/sheet.js";
import { BAR, PLACES, TWIST, WEIGHT, inertia, show, spins } from "./inertia.js";

const CM = 8.6; // units for 1 cm
const SLOW = 0.25; // the pictures of the first screen run so much slower
const FAR = 2 * inertia(WEIGHT, PLACES[1] / 100); // kg·m²: the stick with the weights far out

/** A stick round (0, 0), `half` units to each side, with a weight at each place in cm. `to(degrees)` turns it, `move(n, cm)` shifts a weight. */
function stick(half, places, r = 24) {
  const weights = places.map((cm) => svg("circle", { class: "weight-disc", cx: cm * CM, r }));
  const own = svg("g", {}, svg("rect", { class: "wood", x: -half, y: -6, width: 2 * half, height: 12, rx: 4 }), weights);
  return {
    node: svg("g", {}, own, svg("circle", { class: "axle-case", r: 22 }), svg("circle", { class: "axle-pin", r: 8 })),
    own,
    to: (radians) => own.setAttribute("transform", `rotate(${((-radians * 180) / Math.PI).toFixed(2)})`),
    move: (n, cm) => weights[n].setAttribute("cx", cm * CM),
  };
}
const at = (node, x, y) => svg("g", { transform: `translate(${x} ${y})` }, node);

/** Two sticks side by side with the same torque. */
export class Two {
  now = { time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.sticks = PLACES.map((cm) => stick(196, [-cm, cm]));
    this.twists = PLACES.map(() => turning("hold", 48));
    this.says = [0, 1].map((n) => text(200 + n * 400, 590, "", { class: "pull-name" }));
    this.speeds = [0, 1].map((n) => text(200 + n * 400, 640, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "two-picture", viewBox: "0 0 800 700", role: "group" }, this.sticks.map((one, n) => at(one.node, 200 + n * 400, 330)), this.twists.map((one, n) => at(one.node, 200 + n * 400, 330)), this.says, this.speeds);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state, words } = this;
    now.time = state.tried ? now.time + seconds * SLOW : 0;
    if (now.time > 1.7) now.time = 0;
    const t = Math.min(1, now.time);
    PLACES.forEach((cm, n) => {
      const gain = spins(TWIST, 2 * inertia(WEIGHT, cm / 100));
      const more = Math.max(0, now.time - 1); // then it goes on evenly
      this.sticks[n].to((gain * t * t) / 2 + gain * more);
      this.twists[n].set(100, state.tried && now.time < 1 ? 350 : 100);
      put(this.says[n], 200 + n * 400, 590, n ? words.far : words.near);
      put(this.speeds[n], 200 + n * 400, 640, state.tried ? words.rounds.replace("{n}", (((gain * t * t) / 2 + gain * more) / (2 * Math.PI)).toFixed(1)) : "");
    });
  }
}

/** One stick with a motor that can be switched on, off and round. Below it stand the pairs of words that belong together. */
export class Twist {
  now = { speed: 0, angle: 0 };

  constructor(words, state) {
    const { pairs } = words.names;
    Object.assign(this, { state });
    this.stick = stick(150, [-14, 14]);
    this.arrow = turning("hold", 50);
    this.table = table({ x: 90, y: 424, wide: 620, columns: [[0, "start"], [300, "start"]], line: 56, head: pairs.head, most: 3 });
    this.table.show(pairs.rows);
    this.speed = text(640, 90, "", { class: "speed-words" });
    this.node = svg("svg", { class: "twist-picture", viewBox: "0 0 800 700", role: "group" }, at(this.stick.node, 330, 210), at(this.arrow.node, 330, 210), this.table.node, this.speed);
  }

  open() {
    Object.assign(this.now, { speed: 0, angle: 0 });
  }

  update(seconds) {
    const { now, state } = this;
    const torque = { on: 1, off: 0, back: -1 }[state.motor];
    const before = now.speed;
    now.speed = Math.max(state.motor === "back" ? -6 : 0, Math.min(6, now.speed + torque * 1.6 * seconds));
    now.angle += now.speed * seconds;
    this.stick.to(now.angle);
    const works = torque && now.speed !== before;
    this.arrow.set(100, works ? 100 + torque * 250 : 100);
    put(this.speed, 640, 90, `${show(now.speed, 1)} rad/s`);
  }
}

/** Two dots on one stick, and how fast each of them moves. */
export class Dots {
  now = { angle: 0.5, turns: 2 };

  constructor(words, state) {
    Object.assign(this, { state });
    this.ways = PLACES.map((cm) => svg("circle", { class: "round-way", r: cm * CM * 1.35 }));
    this.dots = PLACES.map((cm) => svg("circle", { class: "chart-dot", cx: cm * CM * 1.35, r: 13 }));
    this.own = svg("g", {}, svg("rect", { class: "wood", x: -30, y: -7, width: 296, height: 14, rx: 4 }), this.dots);
    this.arrows = PLACES.map(() => force("hold"));
    this.node = svg("svg", { class: "dots-picture", viewBox: "0 0 800 700", role: "group" }, at(svg("g", {}, this.ways, this.own, svg("circle", { class: "axle-case", r: 22 }), svg("circle", { class: "axle-pin", r: 8 }), this.arrows.map((one) => one.node)), 400, 350));
  }

  open() {
    this.now.turns = this.state.turns;
  }

  update(seconds) {
    const { now, state } = this;
    now.turns = follow(now.turns, state.turns, seconds * 6);
    now.angle += now.turns * 0.35 * seconds; // slower, so that the eye can follow
    this.own.setAttribute("transform", `rotate(${((-now.angle * 180) / Math.PI).toFixed(2)})`);
    PLACES.forEach((cm, n) => {
      const far = cm * CM * 1.35;
      const [ux, uy] = [Math.cos(now.angle), -Math.sin(now.angle)];
      const long = now.turns * (cm / 100) * 130;
      const [x, y] = [ux * far + uy * 17, uy * far - ux * 17]; // beside the dot, on the way ahead
      this.arrows[n].set(x, y, uy * long, -ux * long, `${show((state.turns * cm) / 100)} m/s`, [x + uy * (long + 40) + ux * 14, y - ux * (long + 34) + 10]);
    });
  }
}

/** One weight that can be moved out. It starts again and again, and an arrow says how hard it has to be pushed. A pale one stays at 10 cm. */
export class Out {
  now = { out: 10, time: 0 };

  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    this.ways = [10, 20, 30].map((cm) => [svg("circle", { class: "round-way", r: cm * CM }), text(cm * CM * 0.71 + 12, cm * CM * 0.71 + 24, `${cm} cm`, { class: "way-word", "text-anchor": "start" })]);
    this.stick = stick(280, [10]);
    this.arrow = force("own");
    this.node = svg("svg", { class: "out-picture", viewBox: "0 0 800 700", role: "group" }, at(svg("g", {}, this.ways, this.stick.node, this.arrow.node), 400, 340));
  }

  open() {
    Object.assign(this.now, { out: this.state.out, time: 0 });
  }

  update(seconds) {
    const { now, state } = this;
    now.out = follow(now.out, state.out, seconds * 7);
    now.time += seconds * 0.5;
    if (now.time > 1.5) now.time = 0;
    const t = Math.min(1.1, now.time);
    const angle = 0.35 + (BAR.gain * t * t) / 2;
    this.stick.move(0, now.out);
    this.stick.to(angle);
    const far = now.out * CM;
    const [ux, uy] = [Math.cos(angle), -Math.sin(angle)];
    const long = BAR.mass * (now.out / 100) * BAR.gain * 80;
    const [x, y] = [ux * far - uy * (long + 28), uy * far + ux * (long + 28)]; // from behind
    const name = [x + ux * 46, y + uy * 46 + 10];
    if (now.time < 1.1) this.arrow.set(x, y, uy * long, -ux * long, `${show(BAR.mass * (state.out / 100) * BAR.gain)} N`, name);
    else this.arrow.none();
  }
}

/** m × r²: the distance as a square of tiles, with the weight at its corner. */
export class Square {
  now = { out: 10 };

  constructor(words, state) {
    Object.assign(this, { state });
    this.box = svg("rect", { class: "far-square" });
    this.tiles = svg("path", { class: "far-tiles" });
    this.stick = svg("rect", { class: "wood", y: -6, height: 12, rx: 4 });
    this.weight = svg("circle", { class: "weight-disc" });
    this.mass = text(0, 0, "", { class: "weight-word" });
    this.says = [0, 1].map(() => text(0, 0, "", { class: "pull-name" }));
    this.node = svg("svg", { class: "square-picture", viewBox: "0 0 800 700", role: "group" }, at(svg("g", {}, this.box, this.tiles, this.stick, svg("circle", { class: "axle-case", r: 20 }), svg("circle", { class: "axle-pin", r: 7 }), this.weight, this.mass, this.says), 170, 130));
  }

  open() {
    this.now.out = this.state.out;
  }

  update(seconds) {
    const { now, state } = this;
    now.out = follow(now.out, state.out, seconds * 7);
    const tile = 145;
    const side = (now.out / 10) * tile;
    for (const [name, value] of Object.entries({ x: 0, y: 0, width: side, height: side })) this.box.setAttribute(name, value);
    const lines = [1, 2].filter((n) => n * tile < side - 4).map((n) => `M${n * tile} 0V${side}M0 ${n * tile}H${side}`);
    this.tiles.setAttribute("d", lines.join(""));
    this.stick.setAttribute("width", side);
    const r = 26 + state.mass * 9;
    this.weight.setAttribute("cx", side);
    this.weight.setAttribute("r", r);
    put(this.mass, side, 10, `${state.mass} kg`);
    put(this.says[0], side / 2, -28, `${show(state.out / 100)} m`);
    put(this.says[1], side / 2, side + 44, `${show(inertia(state.mass, state.out / 100), 4)} kg·m²`);
  }
}

/** The stick turns under a torque that can be chosen, and a pencil draws its turning speed. */
export class Gains {
  now = { time: 0, angle: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state });
    this.stick = stick(150, [-14, 14], 22);
    this.arrow = turning("hold", 48);
    this.speed = text(640, 130, "", { class: "speed-words" });
    this.paper = sheet({ left: 130, right: 740, top: 400, foot: 592, across: { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.time }, up: { to: 20, marks: [0, 5, 10, 15, 20], at: 40, name: names.turning } });
    this.line = svg("path", { class: "drawn" });
    this.dot = svg("circle", { class: "chart-dot", r: 10 });
    this.node = svg("svg", { class: "gains-picture", viewBox: "0 0 800 700", role: "group" }, at(this.stick.node, 330, 190), at(this.arrow.node, 330, 190), this.paper.node, this.line, this.dot, this.speed);
  }

  open() {
    this.now.time = 0;
  }

  update(seconds) {
    const { now, state } = this;
    if (now.torque !== state.torque) Object.assign(now, { torque: state.torque, time: 0 });
    now.time += seconds;
    if (now.time > 3.2) now.time = 0;
    const t = Math.min(2, now.time);
    const gain = spins(state.torque, FAR);
    this.stick.to((gain * t * t) / 2 * 0.6);
    this.arrow.set(100, now.time < 2 ? 120 + 60 + state.torque * 450 : 100);
    put(this.speed, 640, 130, `${show(gain * t, 0)} rad/s`);
    const { x, y, line } = this.paper;
    this.line.setAttribute("d", line([[0, 0], [t, gain * t]]));
    this.dot.setAttribute("transform", `translate(${x(t)} ${y(gain * t)})`);
  }
}
