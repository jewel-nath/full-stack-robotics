// The sketch of the plate as in a CAD program: four corners that one can drag, the constraints that hold them, and how many numbers are still free.

import { draggable } from "../drawing/drag.js";
import { follow, put, say, svg, text } from "../drawing/draw.js";
import { distance, height } from "../drawing/force.js";
import { ALL, LOOSE, again, said } from "./holder.js";
import { path, view } from "./shapes.js";
import { diagnose, dragged, solve, standing } from "./solver.js";

const on = view(220, 470, 10);
const BOX = { left: -16, right: 52, foot: -7, top: 42 }; // mm: where the corners may go
const [CORNERS, SHOWN_OFF] = [[0, 1, 2, 3], 2]; // and the corner that moves by itself, to show what is still loose
const PATIENCE = 4; // s after which it does so again
const SIDES = { bottom: [0, 1], right: [1, 2], top: [3, 2], left: [0, 3] };
const [CLASHES, REPEATS] = [38, 36];

export class Sketch {
  node = svg("svg", { class: "sketch", viewBox: "0 0 800 700", role: "group" });

  constructor({ names }) {
    this.names = names;
    this.sides = Object.fromEntries(Object.keys(SIDES).map((name) => [name, svg("path", { class: "side" })]));
    this.signs = Object.fromEntries(Object.keys(SIDES).map((name) => [name, svg("g", { class: "side-sign" }, svg("rect", { x: -17, y: -17, width: 34, height: 34, rx: 8 }), svg("path", { d: name === "bottom" || name === "top" ? "M-9 0H9" : "M0 -9V9" }))]));
    this.sizes = { width: distance(), height: height(), again: distance() };
    this.dots = CORNERS.map(() => svg("circle", { class: "corner", r: 12 }));
    this.words = CORNERS.map(() => text(0, 0, "", { class: "corner-words" }));
    this.ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 25 }), svg("circle", { r: 25 }));
    this.grips = CORNERS.map((n) => {
      const grip = svg("circle", { class: "pull-grip", r: 48, role: "button", "aria-label": `${names.a_corner} ${n + 1}` });
      const pull = (x, y) => {
        this.idle = 0;
        this.corners = this.shown = dragged(this.corners, this.constraints, n, [x, y], BOX);
      };
      draggable({ node: this.node, grip, to: (x, y) => pull((x - on.x(0)) / on.mm, (on.y(0) - y) / on.mm), by: (right, down) => pull(this.corners[2 * n] + right, this.corners[2 * n + 1] - down) });
      return grip;
    });
    this.zero = svg("g", { class: "zero-cross", transform: `translate(${on.x(0)} ${on.y(0)})` }, svg("path", { d: "M-20 0H20M0 -20V20" }));
    this.nail = svg("rect", { class: "nail", x: on.x(0) - 15, y: on.y(0) - 15, width: 30, height: 30 });
    this.count = text(400, 640, "", { class: "free-count" });
    const squares = Array.from({ length: 14 }, (_, n) => `M${on.x(-15 + n * 5)} 40V545`).concat(Array.from({ length: 10 }, (_, n) => `M55 ${on.y(-5 + n * 5)}H745`)).join("");
    this.lines = svg("g", {}, Object.values(this.sizes).map((one) => one.node), Object.values(this.sides), Object.values(this.signs), this.nail, this.dots, this.words, this.ring, this.grips);
    this.node.append(svg("rect", { class: "sheet-paper", x: 55, y: 40, width: 690, height: 505 }), svg("path", { class: "sheet-squares", d: squares }), this.zero, this.lines, this.count);
  }

  /**
   * `names` are the constraints that hold now, and `held` more of them that no button names. `free` says whether a hand may drag it, `numbers` whether each corner
   * says where it is, and `counted` whether the free numbers are counted below.
   */
  open({ names = [], held = [], corners = LOOSE, free = true, numbers = false, counted = true }) {
    Object.assign(this, { held, free, numbers, counted, extra: 0, empty: false, idle: PATIENCE, corners, shown: corners });
    this.hold(names);
    this.shown = this.corners;
    for (const grip of this.grips) {
      grip.style.display = free ? "" : "none";
      grip.toggleAttribute("tabindex", false);
      if (free) grip.setAttribute("tabindex", "0");
    }
  }

  hold(names) {
    this.constraints = [...said(...names), ...this.held];
    this.corners = solve(this.corners, this.constraints);
    this.state = diagnose(this.constraints, 8);
    this.stands = standing(this.constraints, 8);
    this.idle = PATIENCE - 0.6; // first one sees it settle, then what still moves
  }

  /** The top gets a width of its own: one that contradicts the others, or one that says the same again. "asked": it is written there, and nobody has judged it yet. */
  overfill(kind) {
    this.extra = kind === "repeat" ? REPEATS : CLASHES;
    this.held = kind === "asked" ? ALL : [...ALL, again(this.extra)];
    this.hold([]);
  }

  update(seconds) {
    this.idle += seconds;
    const { state, names } = this;
    const moves = state.free > 0 && this.idle > PATIENCE;
    let goal = this.corners;
    if (moves) {
      const a = (this.idle - PATIENCE) * 2.4;
      const [x, y] = [this.corners[2 * SHOWN_OFF], this.corners[2 * SHOWN_OFF + 1]];
      goal = dragged(this.corners, this.constraints, SHOWN_OFF, [x + 4 * Math.sin(a), y + 4 * Math.sin(a * 0.8 + 0.6) - 2.2], BOX);
    }
    this.shown = this.shown.map((value, k) => follow(value, goal[k], seconds * 9));
    this.ring.classList.toggle("away", !moves);
    this.draw(names);
  }

  draw(names) {
    const { shown, state, constraints } = this;
    this.lines.style.display = this.empty ? "none" : "";
    const at = (n) => [shown[2 * n], shown[2 * n + 1]];
    const has = (name) => constraints.some((one) => one.name === name);
    const mark = (node, name) => {
      node.classList.toggle("clashes", state.clash.includes(name));
      node.classList.toggle("repeats", state.repeats.includes(name));
    };
    for (const [name, [a, b]] of Object.entries(SIDES)) {
      const [side, sign, from, to] = [this.sides[name], this.signs[name], at(a), at(b)];
      if (name === "top" && state.clash.includes("again")) to[0] = from[0] + CLASHES; // it cannot be: it would stick out
      side.setAttribute("d", on.line([from, to]));
      side.classList.toggle("stands", this.stands[a] && this.stands[b]);
      mark(side, name);
      sign.style.display = has(name) ? "" : "none";
      sign.setAttribute("transform", `translate(${on.x((from[0] + to[0]) / 2)} ${on.y((from[1] + to[1]) / 2)})`);
    }
    this.sides.top.classList.toggle("clashes", state.clash.includes("again"));
    for (const n of CORNERS) {
      const [x, y] = at(n);
      for (const one of [this.dots[n], this.grips[n]]) {
        one.setAttribute("cx", on.x(x));
        one.setAttribute("cy", on.y(y));
      }
      this.dots[n].classList.toggle("stands", this.stands[n]);
      const where = [x, y].map((one) => String(Math.round(one) || 0).replace("-", "−"));
      put(this.words[n], Math.max(145, Math.min(655, on.x(x))), Math.max(76, Math.min(536, on.y(y) + (n < 2 ? 50 : -36))), this.numbers ? `x ${where[0]}, y ${where[1]}` : "");
      if (n === SHOWN_OFF) this.ring.setAttribute("transform", `translate(${on.x(x)} ${on.y(y)})`);
    }
    this.nail.style.display = has("corner") ? "" : "none";
    this.dots[0].style.display = has("corner") ? "none" : "";
    this.zero.style.display = has("corner") ? "none" : "";
    const [left, lower, upper] = [shown[0], shown[1], shown[7]];
    const { width, height: high, again: more } = this.sizes;
    for (const [name, size] of Object.entries(this.sizes)) {
      size.node.style.display = has(name) || (name === "again" && this.extra) ? "" : "none";
      mark(size.node, name);
    }
    width.set(on.x(left), on.x(shown[2]), on.y(lower) + 58, "36");
    high.set(on.y(upper), on.y(lower), on.x(left) - 44, "33");
    more.set(on.x(left), on.x(left + this.extra), on.y(upper) - 32, String(this.extra));
    say(this.count, !this.counted ? "" : state.clash.length ? names.clash : state.repeats.length ? names.repeat : state.free === 1 ? names.free_one : names.free.replace("{n}", state.free));
  }
}
