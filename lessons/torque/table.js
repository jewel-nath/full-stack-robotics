// The experiment on a table: a ruler as the robot's arm, a pencil as its joint, and a kitchen scale that holds the other end.

import { follow, plain, svg, text } from "../drawing/draw.js";
import { area } from "../drawing/force.js";
import { books, kitchenScale, place } from "../drawing/parts.js";
import { RULER, shared } from "./torque.js";

const [ZERO, MARK, GROUND] = [168, 16, 470]; // x of the ruler's 0, units for 1 cm on it, and y of the table
const PLATE = GROUND - kitchenScale.HIGH; // y on which things stand on the scale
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
    this.scale = kitchenScale();
    this.ruler = svg("g", {}, ruler());
    this.marks = [0, 10, 15, 30].map((n) => text(ZERO + n * MARK, PLATE - 58, String(n), { class: "mark-word" }));

    this.areas = [area("load"), area("hold")];
    const only = (part, ...nodes) => svg("g", { class: `in-${part}` }, nodes);
    this.names = svg("g", { class: "in-kit kit" }, text(SCALE, GROUND + 58, kit.scale), text(ZERO, GROUND + 58, kit.books), text(ZERO + 240, 172, kit.ruler), text(ZERO + 240, 262, kit.pencils), text(400, GROUND + 58, kit.thing));
    this.node = svg("svg", { class: "table-picture", viewBox: "0 0 800 700", role: "group" },
      (this.all = svg("g", {}, rect("table-top", -900, GROUND, 2600, 18), place(books(), ZERO, GROUND), place(this.scale.node, SCALE, PLATE), only("lever", pencil(ZERO, PLATE - 9), pencil(SCALE, PLATE - 9)), only("kit", lying(214, 292), lying(420, 292)),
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
    this.scale.show(step === 0 ? "" : `${Math.round(now.reading)} g`);
    if (step !== 2) return;
    const [top, pulls, holds] = [GROUND + 44, 80, (80 * now.mark) / RULER]; // as high as the weight, and as what the scale shows
    this.areas[0].set(ZERO, top, now.mark * MARK, pulls, `${plain(weight)} g × ${mark} cm`, 300);
    this.areas[1].set(ZERO, top + pulls + 10, RULER * MARK, Math.max(3, holds), `${Math.round(shared(weight, mark))} g × ${RULER} cm`);
  }
}
