// The experiment on a table: a ruler as the robot's arm, a pencil as its joint, and a kitchen scale that holds the other end. It is put together as its
// steps are ticked off. What the learner has to find out stands as a question mark until it is written.

import { follow, plain, say, svg, text } from "../drawing/draw.js";
import { area, distance, height } from "../drawing/force.js";
import { books, kitchenScale, place, ruler } from "../drawing/parts.js";
import { CELL, RULER, shared, torque } from "./torque.js";

const [ZERO, MARK, GROUND] = [168, 16, 470]; // x of the ruler's 0, units for 1 cm on it, and y of the table
const PLATE = GROUND - kitchenScale.HIGH; // y on which things stand on the scale
const SCALE = ZERO + RULER * MARK; // x of its middle
const [PULLS, UNDER] = [96, 40]; // units that the weight of the jar is high in its area, and y of that under the table
const [PENCIL, BAR] = [5, 26]; // g, assumed: a pencil and a wooden ruler, for what the scale shows before it is set to 0
const [KIT, WEIGH, MAKE, MEASURE] = [0, 1, 2, 3]; // the screens
const [BOOKS, PENCILS, LAID, TARE, TRIED] = [1, 2, 3, 4, 5]; // how many steps are done when each of them is
const NEXT = [[ZERO, PLATE - 14], [SCALE, PLATE - 10], [ZERO, PLATE - 27], [SCALE, PLATE + 46], [SCALE, PLATE - 60]]; // where the next step happens
const rect = (name, x, y, width, high, rx = 0) => svg("rect", { class: name, x, y, width, height: high, rx });

/** A pencil under the ruler is seen from its end, with a strip of tape over it. One that lies on the table is seen from the side. */
const pencil = (x, y) => svg("g", { transform: `translate(${x} ${y})` }, svg("path", { class: "tape", d: "M-26 9V4Q-12 6 -10 -4Q-6 -13 0 -13T10 -4Q12 6 26 4V9Z" }), svg("path", { class: "pencil", d: "M-10 0L-5 -9H5L10 0L5 9H-5Z" }), svg("circle", { class: "lead-point", r: 3 }));
const lying = (x, y) => svg("g", { transform: `translate(${x} ${y})` }, rect("pencil", 0, -9, 150, 18), rect("pencil-end", -16, -9, 18, 18, 5),
  svg("path", { class: "pencil-wood", d: "M150 -9L180 0L150 9Z" }), svg("path", { class: "lead-point", d: "M170 -3L180 0L170 3Z" }));
const jar = () => svg("g", {}, rect("jar", -30, -78, 60, 78, 12), rect("jar-inside", -24, -58, 48, 52, 7), rect("jar-lid", -26, -92, 52, 17, 5));
const roll = () => svg("g", {}, svg("circle", { class: "tape", r: 34 }), svg("circle", { class: "tape-hole", r: 17 }), svg("path", { class: "tape", d: "M0 34H52V24H24Z" }));

/** All that is needed, each thing with its name and, under it, with what it is there for. */
function kit(words) {
  const named = (name, x, y, step = 33) => [text(x, y, words[name][0]), text(x, y + step, words[name][1], { class: "kit-role" })];
  return svg("g", { class: "in-kit kit" }, place(ruler(RULER, MARK), ZERO, 142), named("ruler", ZERO + 240, 176), lying(150, 252), lying(182, 280), named("pencils", 262, 326), place(roll(), 552, 262), named("tape", 552, 326),
    named("books", ZERO - 4, GROUND + 54), named("thing", 400, GROUND + 54), named("scale", SCALE - 8, GROUND + 54));
}

export class Table {
  now = { mark: 15, reading: 0 };

  constructor(words, state) {
    Object.assign(this, { words, state });
    this.jar = jar();
    this.scale = kitchenScale();
    this.stacks = [2, 3].map((count) => place(books(count), ZERO, GROUND));
    this.pencils = svg("g", {}, pencil(ZERO, PLATE - 9), pencil(SCALE, PLATE - 9));
    this.ruler = svg("g", { transform: `translate(${ZERO} ${PLATE - 18})` }, ruler(RULER, MARK), [["0", -20, -2, "end"], ["10", 10 * MARK, 27, "middle"], ["15", 15 * MARK, 27, "middle"], ["30", RULER * MARK + 20, -2, "start"]].map(([what, x, y, anchor]) => text(x, y, what, { class: "mark-word", "text-anchor": anchor }))); // under the ruler, where the jar covers none
    this.way = distance();
    this.lines = svg("path", { class: "plumb" });
    this.areas = [area("load"), area("hold")];
    this.highs = [height(), height()];
    this.spot = svg("circle", { class: "next-spot", r: 30 });
    this.node = svg("svg", { class: "table-picture", viewBox: "0 0 800 700", role: "group" },
      (this.all = svg("g", {}, rect("table-top", -900, GROUND, 2600, 18), this.stacks, place(this.scale.node, SCALE, PLATE), this.pencils, this.ruler, this.jar, this.spot, svg("g", { class: "in-sum" }, this.lines, this.way.node, this.areas.map((one) => one.node), this.highs.map((one) => one.node)), kit(words.kit))));
  }

  open(key) {
    this.step = Number(key.split("-")[1]);
    this.node.dataset.step = this.step;
    Object.assign(this.now, { mark: this.state.mark, reading: 0 });
    this.all.setAttribute("transform", `translate(0 ${this.step === MEASURE ? -14 : 50})`); // the areas need the room below
  }

  /** How many steps of putting it together are ticked off, one after the other. */
  steps(ticks) {
    if (this.step !== MAKE) return this.step === MEASURE ? TRIED : 0;
    let n = 0;
    while (ticks.has(n)) n += 1;
    return n;
  }

  update(ticks, seconds) {
    const { step, now, state: { weight, weighed, mark, solved } } = this;
    const done = this.steps(ticks);
    const goal = step === MEASURE ? mark : RULER;
    now.mark = follow(now.mark, goal, seconds * 6);
    this.stacks.forEach((one, n) => one.classList.toggle("away", (n === 1) !== (step !== MAKE || done >= BOOKS)));
    this.pencils.classList.toggle("away", done < PENCILS);
    this.ruler.classList.toggle("away", done < LAID);
    this.jar.classList.toggle("away", step === MAKE && done < TRIED);
    const [x, y] = step === KIT ? [400, GROUND] : step === WEIGH ? [SCALE, PLATE] : [ZERO + now.mark * MARK, PLATE - 36];
    this.jar.setAttribute("transform", `translate(${x} ${y})`);

    const unknown = (step === WEIGH && !weighed) || (step === MEASURE && mark === 10 && !solved);
    const shows = step === KIT ? 0 : step === WEIGH ? weight : done === TRIED ? shared(weight, step === MEASURE ? mark : RULER) : done >= TARE ? 0 : done >= LAID ? PENCIL + BAR / 2 : done >= PENCILS ? PENCIL : 0;
    now.reading = follow(now.reading, shows, seconds * 7);
    this.scale.show(step === KIT ? "" : unknown ? "? g" : `${Math.round(now.reading)} g`);
    this.spot.classList.toggle("away", step !== MAKE || done >= TRIED);
    if (step === MAKE && done < TRIED) ["cx", "cy"].forEach((name, n) => this.spot.setAttribute(name, NEXT[done][n]));
    if (step === MEASURE) this.sum(now.mark, mark, weight, unknown);
  }

  /** The torque of the jar and that of the scale, as two areas: the ruler does not turn, so they are made of equally many cells. */
  sum(place, mark, weight, unknown) {
    const { words: { kit: { thing, scale } }, areas, highs } = this;
    const cell = [CELL.far * MARK, (PULLS * CELL.mass * 1000) / weight];
    const holds = (PULLS * place) / RULER;
    const top = GROUND + UNDER;
    const x = ZERO + place * MARK;
    this.lines.setAttribute("d", `M${ZERO} ${PLATE - 40}V${PLATE - 172}M${x} ${PLATE - 134}V${PLATE - 172}`);
    this.way.set(ZERO, x, PLATE - 172, `${mark} cm`);
    const both = `${plain(torque(weight / 1000, mark))} kg·cm`;
    areas[0].set(ZERO, top, place * MARK, PULLS, `${thing[0]}: ${both}`, 999, cell);
    highs[0].set(top, top + PULLS, ZERO - 30, `${plain(weight)} g`);
    areas[1].set(ZERO, top + PULLS + 14, RULER * MARK, unknown ? 0 : Math.max(3, holds), unknown ? "" : `${scale[0]}: ${both}`, 300, cell);
    highs[1].set(top + PULLS + 14, top + PULLS + 14 + (unknown ? 40 : holds), ZERO - 30, unknown ? "? g" : `${Math.round(shared(weight, mark))} g`);
  }
}
