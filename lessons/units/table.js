// What one measures at home: three things with a unit on each, and a pile of paper beside a ruler.

import { follow, say, svg, text } from "../drawing/draw.js";
import { table } from "../drawing/notes.js";
import { digitRow, stairs } from "../drawing/stairs.js";
import { value } from "../drawing/thousands.js";
import { PAPER, SHEETS, sheet } from "./units.js";

const rect = (name, x, y, width, height, rx = 0, more = {}) => svg("rect", { class: name, x, y, width, height, rx, ...more });
const GROUND = 520;
const MM = 26; // units for 1 mm beside the pile
const LABELS = [["2 A", "= 2000 mA"], ["500 mg", "= 0.5 g"], ["500 ml", "= 0.5 L"]]; // what stands on our three things, and the same in another unit

/** The three things, each standing on y = 0 round x = 0, with room for what is printed on it. */
const charger = () => svg("g", {}, rect("prong", -34, -196, 12, 36, 3), rect("prong", 22, -196, 12, 36, 3), rect("charger", -74, -164, 148, 164, 18));
const pills = () => svg("g", {}, rect("blister", -84, -190, 168, 190, 12), [-42, 42].flatMap((x) => [-152, -38].map((y) => svg("circle", { class: "pill", cx: x, cy: y, r: 27 }))));
const bottle = () => svg("g", {}, rect("cap", -24, -232, 48, 26, 5), svg("path", { class: "bottle", d: "M-20 -206H20V-186Q60 -170 60 -132V-14Q60 0 46 0H-46Q-60 0 -60 -14V-132Q-60 -170 -20 -186Z" }), rect("water", -56, -112, 112, 108, 8), rect("label", -62, -122, 124, 62, 0));
const THINGS = [{ draw: charger, x: 150, print: -52 }, { draw: pills, x: 400, print: -84 }, { draw: bottle, x: 650, print: -80 }];

const book = () => svg("g", {}, rect("book", -80, -58, 160, 58, 5), rect("pages", 62, -50, 18, 42, 0));
const ruler = () => svg("g", {}, rect("ruler", -210, -32, 420, 32, 3), svg("path", { class: "ruler-marks", d: Array.from({ length: 41 }, (_, n) => `M${n * 10 - 200} -32v${n % 5 ? 9 : 16}`).join("") }));

export class Table {
  now = { high: 0 };

  constructor(words, state) {
    this.words = words;
    this.state = state;
    const { kit, paper } = words;
    const named = (thing, x, name) => svg("g", { transform: `translate(${x} ${GROUND})` }, thing, text(0, 44, name));
    const kits = svg("g", { class: "kit" }, svg("g", { transform: "translate(400 210)" }, ruler(), text(0, 42, kit.ruler)), named(book(), 118, kit.book),
      THINGS.map(({ draw }, n) => named(svg("g", { transform: "scale(0.72)" }, draw()), [310, 500, 688][n], [kit.charger, kit.pills, kit.bottle][n])));
    this.answers = LABELS.map(([, other], n) => text(THINGS[n].x, GROUND + 60, other, { class: "stick-number" }));
    const labels = svg("g", {}, THINGS.map(({ draw, x, print }, n) => svg("g", { transform: `translate(${x} ${GROUND})` }, draw(), n ? [] : text(0, -108, "Output", { class: "print small" }), text(0, print, LABELS[n][0], { class: "print" }))), this.answers);

    // the pile: the ruler stands on the left with the numbers that a real one has, 1 mm is 26 units high
    const spaces = Array.from({ length: 17 }, (_, n) => `M250 ${GROUND - n * MM}h${n % 10 ? (n % 5 ? -24 : -36) : -52}`).join("");
    this.sheets = svg("path", { class: "sheet-lines" });
    this.pile = rect("pile", 262, 0, 330, 0);
    this.count = text(427, 0, "", { class: "pile-words" });
    const upright = svg("g", {}, rect("ruler", 150, GROUND - 17 * MM, 100, 17 * MM, 3), svg("path", { class: "ruler-marks", d: spaces }), [0, 1].map((cm) => text(188, GROUND - cm * 10 * MM + (cm ? 11 : -8), String(cm), { class: "ruler-number", "text-anchor": "end" })), text(134, GROUND - 6 * MM, "1 cm =", { "text-anchor": "end" }), text(134, GROUND - 4 * MM, "10 mm", { "text-anchor": "end" }));
    const piles = svg("g", {}, upright, this.pile, this.sheets, this.count);
    this.single = svg("g", {}, svg("path", { class: "single", d: `M622 ${GROUND - 3}H770` }), (this.thin = text(696, GROUND - 64, "", { class: "stick-number" })), text(696, GROUND - 24, paper.sheet));

    this.steps = ["m", "µ"];
    [this.stair, this.row] = [stairs({ steps: this.steps, rise: 46, foot: 158 }), digitRow({ steps: this.steps })];
    this.known = table({ x: 130, y: 430, wide: 540, columns: [[0, "start"], [540, "end"]], line: 52, most: 4, head: [paper.head] });
    this.number = text(612, 190, "", { class: "readout own-sheet" });
    const last = svg("g", {}, svg("g", { transform: "translate(60 56) scale(1.26)" }, this.stair.node, svg("g", { transform: "translate(0 168)" }, this.row.node)), this.number, this.known.node);

    this.parts = { "build-0": [kits], "build-1": [labels], "build-2": [piles], "build-3": [piles, this.single], "build-4": [last] };
    this.ground = rect("table-top", -900, GROUND, 2600, 14);
    this.all = [kits, labels, piles, this.single, last];
    this.node = svg("svg", { class: "table-picture", viewBox: "0 0 800 700", role: "group" }, this.ground, this.all);
  }

  open(key) {
    this.key = key;
    for (const one of this.all) one.style.display = this.parts[key].includes(one) ? "" : "none";
    this.ground.style.display = key === "build-4" ? "none" : "";
    this.row.again();
    this.now.high = 0;
  }

  update(ticks, seconds) {
    const { key, state: { mine, sheets, solved }, words: { paper } } = this;
    if (key === "build-1") this.answers.forEach((one, n) => (one.style.opacity = ticks.has(n) ? 1 : 0));
    if (key === "build-2" || key === "build-3") {
      const [count, thick] = key === "build-2" ? [sheets, PAPER] : [SHEETS, sheet(mine)];
      this.now.high = follow(this.now.high, count * thick * MM, seconds * 6);
      const top = GROUND - Math.min(17 * MM, Math.max(2, this.now.high));
      for (const [name, one] of Object.entries({ y: top, height: GROUND - top })) this.pile.setAttribute(name, one.toFixed(1));
      const lines = Math.min(count, Math.floor(this.now.high / (thick * MM * (count > 20 ? 4 : 1)))); // of a high pile only each fourth sheet has a line
      this.sheets.setAttribute("d", Array.from({ length: lines }, (_, n) => `M262 ${(GROUND - (n + 1) * thick * MM * (count > 20 ? 4 : 1)).toFixed(1)}h330`).join(""));
      this.count.setAttribute("y", top - 18);
      say(this.count, `${count === 1 ? paper.one : paper.some.replace("{n}", count)}${key === "build-3" ? `: ${mine} mm` : ""}`);
      if (key === "build-3") say(this.thin, solved ? `${Number(sheet(mine).toPrecision(4))} mm` : "? mm");
    }
    if (key === "build-4") {
      const own = value(sheet(mine), "m");
      this.stair.show("m", solved ? "µ" : "m");
      const there = this.row.show(own, solved ? "µ" : "m", seconds);
      if (there) say(this.number, solved ? `${own} µm` : `${Number(sheet(mine).toPrecision(4))} mm`);
      this.known.show([...paper.rows, [paper.yours, solved ? `${own} µm` : "? µm"]], 3);
    }
  }
}
