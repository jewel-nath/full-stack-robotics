// Several values below each other, with their digits in the same columns, so that one sees which is larger. Beside or above each stands what one reads.

import { say, svg, text } from "../drawing/draw.js";
import { digitRow, stairs } from "../drawing/stairs.js";
import { STEPS, read, turned, value } from "../drawing/thousands.js";
import { DRIVERS, MOTOR, ORDER, ORDERED } from "./units.js";

const SCENES = { // the steps of each screen, where they stand, and how far it is from row to row
  "learn-6": { steps: ["", "m"], x: 374, y: 92, rise: 48, foot: 150, size: 1.24, apart: 112, rows: 3, beside: true },
  "practice-0": { steps: STEPS, x: 38, y: 60, rise: 32, foot: 190, size: 1, apart: 158, rows: 2 },
  "practice-1": { steps: STEPS, x: 38, y: 60, rise: 32, foot: 190, size: 1, apart: 158, rows: 2 },
  "practice-2": { steps: ["", "m", "µ"], x: 296, y: 56, rise: 34, foot: 150, size: 1.04, apart: 100, rows: 4, beside: true },
};
const ASKED = { "practice-0": { value: value(2.2, "k"), unit: "Ω", from: "k", to: "" }, "practice-1": { value: value(20, "m"), unit: "A", from: "m", to: "" } };

export class Rows {
  constructor(words, state) {
    this.words = words;
    this.state = state;
    this.scenes = Object.fromEntries(Object.entries(SCENES).map(([key, { steps, x, y, rise, foot, size, apart, rows: count, beside }]) => {
      const stair = stairs({ steps, rise, foot });
      const rows = Array.from({ length: count }, (_, n) => {
        const top = foot + 12 + (beside ? 0 : 54) + n * apart;
        const digits = digitRow({ steps });
        const name = text(0, 0, "", { class: "row-name", "text-anchor": "start", ...(beside ? { x: 40, y: y + (top + 24) * size } : { x: x + 4, y: y + top - 16 }) });
        const number = text(0, 0, "", { class: "row-number", "text-anchor": beside ? "start" : "end", ...(beside ? { x: 40, y: y + (top + 24) * size + 44 } : { x: x + 724, y: y + top - 14 }) });
        return { digits, name, number, words: svg("g", {}, name, number), node: svg("g", { transform: `translate(0 ${top})` }, digits.node) };
      });
      const node = svg("g", {}, svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, stair.node, rows.map((one) => one.node)), rows.map((one) => one.words));
      return [key, { stair, rows, node }];
    }));
    this.node = svg("svg", { class: "rows-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.scenes).map((one) => one.node));
  }

  open(key) {
    this.key = key;
    for (const [name, { node, rows }] of Object.entries(this.scenes)) {
      node.style.display = name === key ? "" : "none";
      for (const { digits } of rows) digits.again();
    }
  }

  /** What each row of the screen that is open shows: its name, a value or null, the step whose unit it is read with, and what is written for it. */
  rows() {
    const { key, state, words } = this;
    if (key === "learn-6") return [[words.motor, MOTOR], [words.first, DRIVERS[0]], [words.second, DRIVERS[1]]].map(([name, one]) => ({ name, value: one, step: state.look }));
    if (key === "practice-2") return ORDERED.map((_, n) => {
      const placed = state.order[n];
      return placed ? { name: "", value: value(...ORDER[placed]), step: ORDER[placed][1] } : { name: "", value: null, step: "", number: [words.least, "", "", words.most][n] };
    });
    const { value: asked, unit, from, to } = ASKED[key];
    const mine = state.typed === null ? { value: null, step: to, number: `? ${to}${unit}` } : { value: value(state.typed, to), step: to, number: `${state.typed} ${to}${unit}` };
    return [{ name: "", value: asked, step: from, number: `${read(asked, from)} ${from}${unit}` }, { name: words.yours, ...mine }];
  }

  update(seconds) {
    const { stair, rows } = this.scenes[this.key];
    const unit = ASKED[this.key]?.unit ?? "A";
    stair.show(unit, this.key === "learn-6" ? this.state.look : null);
    const all = this.rows();
    rows.forEach(({ digits, name, number, words, node }, n) => {
      const one = all[n];
      for (const part of [node, words]) part.style.display = one ? "" : "none";
      if (!one) return digits.again();
      say(name, one.name);
      const there = digits.show(one.value, one.step, seconds);
      number.classList.toggle("empty", one.value === null);
      if (one.number !== undefined || there) say(number, one.number ?? `${read(one.value, one.step)} ${one.step}${unit}`);
      return undefined;
    });
  }
}

/** The number that a question wants, and the one that it gives. */
export const goal = (key) => ({ asked: turned(ASKED[key].value, "µ", ASKED[key].from), wanted: turned(ASKED[key].value, "µ", ASKED[key].to) });
