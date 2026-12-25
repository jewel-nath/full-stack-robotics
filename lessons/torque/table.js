// The experiment on a table: a ruler as the robot's arm, a pencil as its joint, and a kitchen scale that holds the other end.

import { follow, plain, say, svg, text } from "../drawing/draw.js";
import { area } from "../drawing/force.js";
import { RULER, shared } from "./torque.js";

const [ZERO, MARK, GROUND] = [168, 16, 470]; // x of the ruler's 0, units for 1 cm on it, and y of the table
const PLATE = GROUND - 84; // y on which things stand on the scale
const SCALE = ZERO + RULER * MARK; // x of its middle
const rect = (name, x, y, width, height, rx = 0) => svg("rect", { class: name, x, y, width, height, rx });

/** A pencil under the ruler is seen from its end, one that lies on the table from the side. */
const pencil = (x, y) => svg("g", { transform: `translate(${x} ${y})` }, svg("path", { class: "pencil", d: "M-10 0L-5 -9H5L10 0L5 9H-5Z" }), svg("circle", { class: "lead-point", r: 3 }));
const lying = (x, y) => svg("g", { transform: `translate(${x} ${y})` }, rect("pencil", 0, -9, 150, 18), rect("pencil-end", -16, -9, 18, 18, 5),
  svg("path", { class: "pencil-wood", d: "M150 -9L180 0L150 9Z" }), svg("path", { class: "lead-point", d: "M170 -3L180 0L170 3Z" }));

function ruler() {
  const marks = Array.from({ length: RULER + 1 }, (_, n) => `M${n * MARK} -18v${n % 5 ? 7 : 12}`).join("");
  return svg("g", {}, rect("ruler", -12, -18, RULER * MARK + 24, 18, 3), svg("path", { class: "ruler-marks", d: marks }));
}

function jar() {
  return svg("g", {}, rect("jar", -30, -78, 60, 78, 12), rect("jar-inside", -24, -58, 48, 52, 7), rect("jar-lid", -26, -92, 52, 17, 5));
}

export class Table {
  now = { mark: 15, reading: 0 };

  constructor(words, state) {
    this.state = state;
    const { kit } = words;
    this.jar = jar();
    this.reading = text(SCALE, PLATE + 55, "", { class: "reading" });
    this.ruler = svg("g", {}, ruler());
    this.marks = [0, 10, 15, 30].map((n) => text(ZERO + n * MARK, PLATE - 58, String(n), { class: "mark-word" }));
    this.scale = svg("g", {}, rect("scale-plate", SCALE - 96, PLATE, 192, 13, 6), svg("path", { class: "scale-body", d: `M${SCALE - 78} ${PLATE + 13}h156l14 ${GROUND - PLATE - 13}h-184z` }),
      rect("scale-screen", SCALE - 54, PLATE + 26, 108, 40, 7), this.reading);
    this.books = svg("g", {}, [["#2f7f86", 156, 30, 0], ["#7d5bd0", 140, 26, 8], ["#c9793b", 150, 28, 3]].map(([colour, wide, high, aside], n, all) => {
      const below = all.slice(0, n).reduce((sum, one) => sum + one[2], 0);
      return svg("g", {}, svg("rect", { x: ZERO - wide / 2 + aside, y: GROUND - below - high, width: wide, height: high, rx: 4, fill: colour }), rect("pages", ZERO + wide / 2 + aside - 12, GROUND - below - high + 4, 12, high - 8));
    }));

    this.areas = [area("load"), area("hold")];
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.names = svg("g", { class: "in-kit kit" }, text(SCALE, GROUND + 58, kit.scale), text(ZERO, GROUND + 58, kit.books), text(ZERO + 240, 172, kit.ruler), text(ZERO + 240, 262, kit.pencils), text(400, GROUND + 58, kit.thing));
    this.node = svg("svg", { class: "table-picture", viewBox: "0 0 800 700", role: "group" },
      (this.all = svg("g", {}, rect("table-top", -900, GROUND, 2600, 18), this.books, this.scale, only("lever", pencil(ZERO, PLATE - 9), pencil(SCALE, PLATE - 9)), only("kit", lying(214, 292), lying(420, 292)),
        only("parts", this.ruler), only("lever", this.marks), this.jar, only("lever", this.areas.map((one) => one.node)), this.names)));
  }

  open(key) {
    this.step = Number(key.split("-")[1]);
    this.node.dataset.step = this.step;
    Object.assign(this.now, { mark: this.state.mark, reading: 0 });
    this.ruler.setAttribute("transform", `translate(${ZERO} ${this.step === 0 ? 212 : PLATE - 18})`); // at first it lies apart from the rest
    this.all.setAttribute("transform", `translate(0 ${this.step === 2 ? 0 : 50})`); // the areas need the room below
  }

  update(seconds) {
    const { step, now, state: { weight, mark } } = this;
    now.mark = follow(now.mark, mark, seconds * 6);
    const [x, y] = step === 0 ? [400, GROUND] : step === 1 ? [SCALE, PLATE] : [ZERO + now.mark * MARK, PLATE - 36];
    this.jar.setAttribute("transform", `translate(${x} ${y})`);
    now.reading = follow(now.reading, step === 0 ? 0 : step === 1 ? weight : shared(weight, mark), seconds * 7);
    say(this.reading, step === 0 ? "" : `${Math.round(now.reading)} g`);
    if (step !== 2) return;
    const [top, pulls, holds] = [GROUND + 44, 80, (80 * now.mark) / RULER]; // as high as the weight, and as what the scale shows
    this.areas[0].set(ZERO, top, now.mark * MARK, pulls, `${plain(weight)} g × ${mark} cm`, 300);
    this.areas[1].set(ZERO, top + pulls + 10, RULER * MARK, Math.max(3, holds), `${Math.round(shared(weight, mark))} g × ${RULER} cm`);
  }
}
