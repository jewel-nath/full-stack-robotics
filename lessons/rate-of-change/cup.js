// How much acceleration is much: a small table of what one knows, and a cup of tea on the robot, whose water leans the more the harder the robot brakes. And the squares with their steps.

import { follow, put, svg, text } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { robot } from "../drawing/robot.js";
import { SPILLS, SQUARES, show, steep, steps } from "./rate.js";

const [X, FLOOR, SIZE] = [400, 600, 1.35];
const CUP = { wide: 118, high: 116, full: 101 }; // 8 cm wide, and full to 1 cm below its rim

export class Cup {
  now = { lean: 0, gone: 0 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state, words: names });
    this.table = table({ x: 90, y: 40, wide: 620, columns: [[0, "start"], [620, "end"]], line: 50, head: [names.what, "m/s²"] });
    this.table.show(names.known);
    this.seams = svg("path", { class: "wood-lines" });
    this.tea = svg("path", { class: "tea" });
    const { wide, high } = CUP;
    this.cup = svg("g", { transform: `translate(${X - 36 * SIZE} ${FLOOR - 120 * SIZE})` }, svg("path", { class: "cup-inside", d: `M${-wide / 2} ${-high}L${-wide / 2 + 12} 0H${wide / 2 - 12}L${wide / 2} ${-high}Z` }), svg("clipPath", { id: "cup-shape" }, svg("path", { d: `M${-wide / 2} ${-high}L${-wide / 2 + 12} 0H${wide / 2 - 12}L${wide / 2} ${-high}Z` })), svg("g", { "clip-path": "url(#cup-shape)" }, this.tea), svg("path", { class: "cup-wall", d: `M${-wide / 2} ${-high}L${-wide / 2 + 12} 0H${wide / 2 - 12}L${wide / 2} ${-high}` }), svg("path", { class: "cup-wall", d: `M${-wide / 2 + 3} ${-high + 22}C${-wide / 2 - 42} ${-high + 20} ${-wide / 2 - 36} -28 ${-wide / 2 + 9} -30` }));
    this.robot = robot();
    this.says = text(0, 0, "", { class: "pull-name" });
    this.node = svg("svg", { class: "cup-picture", viewBox: "0 0 800 700", role: "group" }, this.table.node, svg("rect", { class: "wood", x: -900, y: FLOOR, width: 2600, height: 26 }), svg("g", { transform: `translate(0 ${FLOOR})` }, this.seams), svg("g", { transform: `translate(${X} ${FLOOR}) scale(${SIZE})` }, this.robot.node), this.cup, this.says);
  }

  open() {
    Object.assign(this.now, { lean: 0, speed: 1, rest: 0, cruise: 0 });
  }

  /** It drives at 1 m/s and brakes, again and again. */
  update(seconds) {
    const { now, state } = this;
    const { brake } = state;
    now.cruise += seconds;
    const brakes = now.cruise > 1 && now.speed > 0;
    if (brakes) now.speed = Math.max(0, now.speed - Math.min(1, brake * 0.35) * seconds);
    if (now.speed === 0) now.rest += seconds;
    if (now.rest > 1) Object.assign(now, { speed: 1, rest: 0, cruise: 0 });
    now.lean = follow(now.lean, brakes ? steep(brake) : 0, seconds * 9);
    now.gone += now.speed * 230 * seconds;
    this.robot.turn(now.gone / (30 * SIZE));
    this.seams.setAttribute("d", Array.from({ length: 14 }, (_, n) => `M${(-900 - (now.gone % 200) + n * 200).toFixed(1)} 0v26`).join(""));
    const rise = Math.tan((now.lean * Math.PI) / 180) * 80;
    this.tea.setAttribute("d", `M-80 ${-CUP.full + rise}L80 ${-CUP.full - rise}V10H-80Z`);
    put(this.says, X + 60, FLOOR - 120 * SIZE - 46, brakes ? `${show(steep(brake), 0)}°${steep(brake) > SPILLS ? `, ${this.words.spills}` : ""}` : "", "start");
  }
}

/** 0, 1, 4, 9, 16 with the steps between them, and the steps between these. */
export class Squares {
  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state });
    const at = (n) => 170 + n * 125;
    const row = (all, y, from, name) => svg("g", {}, all.map((one, n) => [svg("circle", { class: "number-ring", cx: at(n) + from, cy: y, r: 36 }), text(at(n) + from, y + 12, one, { class: "number-word" })]), text(40, y - 58, name, { class: "row-name", "text-anchor": "start" }));
    const lines = (all, y, from) => svg("path", { class: "number-lines", d: all.map((_, n) => `M${at(n) + from - 62.5 + 16} ${y - 106}L${at(n) + from - 12} ${y - 36}M${at(n) + from + 62.5 - 16} ${y - 106}L${at(n) + from + 12} ${y - 36}`).join("") });
    const [first, second] = [steps(SQUARES), steps(steps(SQUARES))];
    this.rows = [svg("g", {}, lines(first, 358, 62.5), row(first, 358, 62.5, names.each)), svg("g", {}, lines(second, 500, 125), row(second, 500, 125, names.again))];
    this.node = svg("svg", { class: "squares-picture", viewBox: "0 0 800 700", role: "group" }, SQUARES.map((_, n) => text(at(n), 118, `${n} s`, { class: "pull-name" })), row(SQUARES, 216, 0, names.places), this.rows);
  }

  open() {}

  update() {
    this.rows[0].style.opacity = this.state.first ? 1 : 0;
    this.rows[1].style.opacity = this.state.first && this.state.second ? 1 : 0;
  }
}
