// Build: four strips of card on a board, whose crank goes round or stops, and a finger on two arms that stands on a kitchen scale.

import { pin, strip } from "../drawing/bars.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { books, kitchenScale, ruler } from "../drawing/parts.js";
import { CARD, HANGS, chain, shows, stop } from "./linkage.js";

const [U, FLOOR] = [34, [200, 420]]; // units for a centimetre on the board, and its dot at 0
const [CM, PLATE, FOOT, WALL] = [25, 560, 470, 170]; // units for a centimetre at the scale, y of its plate, x of the finger, and x of the pins in the box
const moved = (node, x, y, size = 1) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const nodes = (all) => all.map((one) => one.node);
/** A bag of water on a thread that hangs from (0, 0). */
const bag = () => svg("g", {}, svg("path", { class: "bag-thread", d: "M0 0V44" }), svg("path", { class: "bag-body", d: "M-9 40H9L14 52Q36 66 32 96Q28 118 0 118Q-28 118 -32 96Q-36 66 -14 52Z" }));

export class Bench {
  now = { clock: 0, near: 0, hung: 0, out: HANGS.near };

  constructor(words, state) {
    const { names, kit } = words;
    Object.assign(this, { state, names });
    this.kit = this.things(kit);
    this.board = this.bars();
    this.scale = this.weighed(names);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.board, this.scale);
  }

  things(kit) {
    const pins = [-46, 0, 46].map((x) => svg("g", { transform: `translate(${x} 0)` }, svg("path", { class: "bag-thread", d: "M0 0V32" }), rect("steel", -17, -6, 34, 9, 4)));
    const own = kitchenScale();
    const drawings = {
      card: [rect("card-box", -46, -62, 92, 118, 3), rect("wood", -30, -44, 60, 40, 3)], pins, eraser: [-60, -14, 32].map((x) => rect("eraser", x, -8, 30, 26, 4)),
      board: [rect("wood", -110, -16, 220, 16, 3), moved(books(1), -60, 34, 0.8), moved(books(1), 60, 34, 0.8)], box: rect("card-box", -44, -78, 88, 136, 3), scale: [moved(own.node, -36, -10, 0.72), moved(bag(), 88, -60)],
    };
    return svg("g", {}, Object.entries(kit).map(([name, [what, job]], n) => moved([drawings[name], text(0, 96, what, { class: "kit-name" }), text(0, 128, job, { class: "kit-job" })].flat(), n % 2 ? 602 : 200, 90 + Math.floor(n / 2) * 228)));
  }

  /** The board from above with its three dots, and the strips on it. */
  bars() {
    this.strips = [strip("card", 46), strip("card", 46), strip("card", 46)];
    this.pins = Array.from({ length: 4 }, () => pin(13));
    this.lengths = Array.from({ length: 3 }, () => text(0, 0, "", { class: "beside-word on-card" }));
    const [x, y] = FLOOR;
    const dots = [0, CARD.near, CARD.floor].map((cm) => [svg("circle", { class: "dot", cx: x + cm * U, cy: y, r: 7 }), text(x + cm * U, y + 72, String(cm), { class: "beside-word on-wood" })]);
    return svg("g", {}, rect("wood", 40, 60, 720, 470, 8), dots, this.strips[0].node, this.strips[2].node, this.strips[1].node, nodes(this.pins), this.lengths, moved(ruler(11, U), x, y + 200));
  }

  /** The box with two arms, the finger with its cross strip, and the scale below its foot. */
  weighed(words) {
    this.reads = kitchenScale();
    const low = PLATE - HANGS.foot * CM;
    this.levels = [low, low - HANGS.apart * CM];
    this.arms = [strip("card", 40), strip("card", 40)];
    this.arms.forEach((one, n) => one.set([WALL, this.levels[n]], [FOOT, this.levels[n]]));
    this.finger = [strip("card", 40), strip("card", 40)];
    this.cross = (this.levels[0] + this.levels[1]) / 2;
    this.finger[0].set([FOOT, this.levels[1]], [FOOT, PLATE - 20]);
    this.finger[1].set([FOOT, this.cross], [FOOT + 12 * CM - 20, this.cross]);
    const pins = this.levels.flatMap((y) => [WALL, FOOT].map((x) => {
      const one = pin(12);
      one.set([x, y]);
      return one;
    }));
    this.bag = bag();
    this.out = distance();
    this.tall = [height(), height()];
    this.tall[0].set(this.levels[1], this.levels[0], FOOT - 40, words.cm.replace("{n}", HANGS.apart));
    this.tall[1].set(this.levels[0], PLATE, FOOT - 40, words.cm.replace("{n}", HANGS.foot));
    const table = PLATE + kitchenScale.HIGH;
    this.armed = svg("g", {}, rect("card-box", 40, this.levels[1] - 90, 170, table - this.levels[1] + 90, 4), nodes(this.arms));
    this.handmade = svg("g", {}, nodes(this.finger).reverse());
    this.joined = svg("g", {}, nodes(pins));
    return svg("g", {}, rect("wood", -900, table, 2600, 24), moved(this.reads.node, FOOT, PLATE), this.armed, this.handmade, this.joined, this.bag, this.out.node, nodes(this.tall));
  }

  open(index) {
    this.index = index;
    [this.kit, this.board, this.scale].forEach((one, n) => (one.style.display = [index === 0, index === 1 || index === 2, index >= 3][n] ? "" : "none"));
    Object.assign(this.now, { clock: 0, near: 0, hung: 0, out: HANGS.near });
  }

  update(seconds) {
    if (this.index === 1 || this.index === 2) this.turn(seconds);
    if (this.index >= 3) this.weigh(seconds);
  }

  turn(seconds) {
    const { now, state, index } = this;
    const { ticks, tried } = state;
    const second = index === 2;
    now.near = follow(now.near, second && (ticks || tried) ? 1 : 0, seconds * 5);
    const { crank, between, rocker } = CARD;
    const lengths = { crank, between, rocker, floor: CARD.floor + (CARD.near - CARD.floor) * now.near };
    if (tried) now.clock += seconds;
    let angle = 1.6 - now.clock * 2;
    if (second) { // to and fro between the two places where it stops
      const held = stop({ ...lengths, floor: CARD.near }) + 1e-6;
      const middle = Math.PI;
      angle = middle + (middle - held) * Math.cos(now.clock * 1.3 + Math.acos((1.6 - middle) / (middle - held)));
    }
    const at = chain(lengths, angle);
    const [o, d, a, b] = [at.from, at.to, at.a, at.b].map(([x, y]) => [FLOOR[0] + x * U, FLOOR[1] - y * U]);
    this.strips[0].set(o, a);
    this.strips[1].set(a, b);
    this.strips[2].set(b, d);
    [o, d, a, b].forEach((one, n) => this.pins[n].set(one));
    const whole = second || tried;
    const seen = [whole || ticks >= 3, whole || ticks >= 4, whole || ticks >= 3];
    this.strips.forEach((one, n) => (one.node.style.opacity = seen[n] ? 1 : 0));
    this.pins.forEach((one, n) => (one.node.style.opacity = whole || ticks >= (n < 2 ? 3 : 4) ? 1 : 0));
    [[o, a, crank], [a, b, between], [b, d, rocker]].forEach(([from, to, cm], n) => put(this.lengths[n], (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 10, seen[n] ? String(cm) : ""));
  }

  weigh(seconds) {
    const { now, state, index, names } = this;
    const { ticks, bag: thing, told, tried } = state;
    const [making, second] = [index === 3, index === 5];
    const go = (node, on) => (node.style.opacity = on ? 1 : making ? 0.25 : 0); // while it is made, what is still to come is pale
    go(this.handmade, !making || ticks >= 1);
    go(this.armed, !making || ticks >= 2);
    this.tall.forEach((one) => (one.node.style.opacity = making ? 1 : 0));
    go(this.joined, !making || ticks >= 2);
    const hung = !making && (ticks >= 1 || tried || told);
    now.hung = follow(now.hung, hung ? 1 : 0, seconds * 5);
    now.out = follow(now.out, tried ? HANGS.far : HANGS.near, seconds * 3);
    const [x, y] = second ? [FOOT + now.out * CM, this.cross + 14] : [(WALL + FOOT) / 2, this.levels[0] + 14];
    this.bag.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - 60 * (1 - now.hung)).toFixed(1)})`);
    this.bag.style.opacity = now.hung;
    const reading = !hung ? 0 : second ? shows(thing, "finger") : told ? shows(thing, "arm") : "?";
    this.reads.show(making && ticks < 3 ? "" : `${reading} g`);
    if (second) this.out.set(FOOT, now.hung > 0.5 ? x : FOOT, this.cross - 32, now.hung > 0.5 ? names.cm.replace("{n}", tried ? HANGS.far : HANGS.near) : "");
    else this.out.set(WALL, now.hung > 0.5 ? x : WALL, this.levels[0] - 44, now.hung > 0.5 ? names.cm.replace("{n}", 6) : "");
  }
}
