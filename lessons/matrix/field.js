// One F on squared paper with its matrix below: what a screen does to it is in SCENES. A scene gives a matrix, an angle, or steps that are played one after the other.

import { follow, put, svg, text } from "../drawing/draw.js";
import { DOUBLE, KINDS, PLACED, QUARTER, SAME, SLANT, WIDE, after, applied, back, rows, show, turning } from "./grid.js";
import { brackets, paper } from "./paper.js";

const SHEET = { at: [400, 250], step: 70, across: [-5, 5], up: [-3, 3] };
const [STEP, REST] = [1.3, 1.5]; // s for one step that is played, and before it begins again
const MOVED = [...turning(60), [2, 1]]; // where the F stands that shall come back
const TRIES = [WIDE, [[1, 0], [2, 1]], SAME]; // the three answers to: move it by 2
const HALF = [[[-1, 0], [0, -1]], KINDS.flip, QUARTER]; // and those to: half a turn

const mix = (from, to, share) => to.map((column, n) => column.map((one, i) => (from[n]?.[i] ?? 0) + (one - (from[n]?.[i] ?? 0)) * share));
const moved = ([x, y]) => [...SAME, [x, y]];
const undo = back(MOVED);
const homeward = { // first the way back and then the turn, or the other way round
  right: [(t) => moved([-2 * t, -1 * t]), (t) => [...turning(-60 * t), [0, 0]]],
  wrong: [(t) => [...turning(-60 * t), [0, 0]], (t) => moved([-2 * t, -1 * t])],
};

const SCENES = {
  "learn-0": ({ tried }) => ({ play: tried ? [(t) => mix(SAME, WIDE, t)] : [(t) => mix(SAME, DOUBLE, t)], matrix: tried ? WIDE : DOUBLE }),
  "learn-1": ({ a, b, c, d }) => ({ goal: [[a, c], [b, d]], marks: true }),
  "learn-2": ({ px, py }) => ({ goal: SLANT, walk: [px, py], marks: true }),
  "learn-3": ({ angle }) => ({ angle, marks: true, names: true }),
  "learn-4": ({ kind }) => ({ goal: KINDS[kind], marks: true }),
  "learn-7": ({ tried, picked }) => ({ goal: tried ? TRIES[picked] ?? SAME : SAME, ring: true, wish: [2, 0], none: tried && picked === 2 }),
  "learn-8": ({ angle, mx, my }) => ({ angle, move: [mx, my], marks: true }),
  "learn-10": ({ way }) => ({ begin: MOVED, play: homeward[way], matrix: way === "right" ? undo : after(moved([-2, -1]), [...turning(-60), [0, 0]]), wide: true }),
  "practice-1": ({ tried, picked }) => ({ goal: tried ? HALF[picked] : SAME, blank: !tried }),
};

export class Field {
  now = { matrix: SAME, angle: 0, time: 0 };

  constructor(words, state) {
    Object.assign(this, { names: words.names, state });
    this.paper = paper(SHEET);
    this.wish = svg("path", { class: "letter wished", d: "M0 0V1.5H1V1.2H.3V.9H.75V.6H.3V0Z" });
    this.first = svg("path", { class: "legs" });
    this.second = svg("path", { class: "legs" });
    this.dot = svg("circle", { class: "point", r: 13 });
    this.ring = svg("circle", { class: "zero-ring", cx: SHEET.at[0], cy: SHEET.at[1], r: 22 });
    const [y, two, three] = [600, [2, 2], [3, 3]];
    this.small = brackets({ x: 400, y, shape: two, cell: [112, 56], marks: true });
    this.plain = brackets({ x: 400, y, shape: two, cell: [112, 56] });
    this.letters = brackets({ x: 210, y, shape: two, cell: [168, 56], marks: true });
    this.beside = brackets({ x: 590, y, shape: two, cell: [104, 56], marks: true });
    this.large = brackets({ x: 400, y: 606, shape: three, cell: [104, 50], marks: true });
    this.is = text(430, y + 12, "=", { class: "matrix-number" });
    this.words = [text(0, 0, "", { class: "walk-word" }), text(0, 0, "", { class: "walk-word" })];
    this.node = svg("svg", { class: "field-picture", viewBox: "0 0 800 700", role: "group" }, this.paper.node, this.wish, this.first, this.second, this.paper.steps, this.ring, this.dot, this.words, [this.small, this.plain, this.letters, this.beside, this.large].map((one) => one.node), this.is);
  }

  open(key) {
    this.scene = SCENES[key];
    const { goal, angle, move } = this.scene(this.state);
    this.paper.letter(key !== "learn-2");
    Object.assign(this.now, { time: 0, angle: angle ?? 0, matrix: goal ?? SAME, move: move ?? [0, 0] });
  }

  update(seconds) {
    const { now, state } = this;
    const scene = this.scene(state);
    const { goal, angle, move, play, begin = SAME } = scene;
    if (play) {
      if (now.told !== scene.matrix) Object.assign(now, { told: scene.matrix, time: 0 });
      now.time += seconds;
      if (now.time > 0.5 + play.length * STEP + REST) now.time = 0;
      now.matrix = play.reduce((sum, one, n) => after(one(Math.min(1, Math.max(0, (now.time - 0.5) / STEP - n) * 1.25)), sum), begin);
    } else if (goal) now.matrix = mix(now.matrix, goal, Math.min(1, seconds * 5)).slice(0, 2);
    else {
      now.angle = follow(now.angle, angle, seconds * 6);
      now.move = (move ?? [0, 0]).map((one, n) => follow(now.move[n], one, seconds * 6));
      now.matrix = [...turning(now.angle), ...(move ? [now.move] : [])];
    }
    this.paper.set(now.matrix);
    this.write(scene);
    this.walk(scene.walk);
    this.ring.style.opacity = scene.ring ? 1 : 0;
    this.wish.style.opacity = scene.wish ? 1 : 0;
    if (scene.wish) this.wish.setAttribute("transform", `translate(${SHEET.at[0] + scene.wish[0] * SHEET.step} ${SHEET.at[1]}) scale(${SHEET.step} ${-SHEET.step})`);
  }

  /** The matrix below: its numbers jump to where they lead, while the picture still moves. */
  write({ goal, angle, move, matrix, marks, names, blank, wide, none }) {
    const shown = matrix ?? goal ?? [...turning(angle), ...(move ? [move] : [])];
    const three = Boolean(move || wide);
    const which = names ? null : three ? this.large : marks ? this.small : this.plain;
    for (const one of [this.small, this.plain, this.large]) one.node.style.display = one === which ? "" : "none";
    for (const one of [this.letters.node, this.beside.node, this.is]) one.style.display = names ? "" : "none";
    if (blank || none) return which.set([["?", "?"], ["?", "?"]]);
    if (!names) return which.set(rows(shown));
    this.letters.set([[`cos ${angle}°`, `−sin ${angle}°`], [`sin ${angle}°`, `cos ${angle}°`]]);
    this.beside.set(rows(shown));
  }

  /** So many of the first new step, then so many of the second: there the point lies. */
  walk(point) {
    const { spot } = this.paper;
    for (const one of [this.first, this.second, this.dot]) one.style.display = point ? "" : "none";
    const [one, two] = this.words;
    put(one, 0, 0, "");
    put(two, 0, 0, "");
    if (!point) return;
    const [a, b, c] = [[0, 0], [point[0], 0], point].map((place) => spot(applied(SLANT, place)));
    this.first.setAttribute("d", `M${a.join(" ")}L${b.join(" ")}`);
    this.second.setAttribute("d", `M${b.join(" ")}L${c.join(" ")}`);
    this.dot.setAttribute("transform", `translate(${c.join(" ")})`);
    if (point[0]) put(one, (a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2 + 40, `${show(point[0])}×`);
    if (point[1]) put(two, (b[0] + c[0]) / 2 + 40, (b[1] + c[1]) / 2 - 8, `${show(point[1])}×`);
  }
}
