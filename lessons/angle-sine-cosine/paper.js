// Build: a paper corner folded in three is an angle of 30°. The lower left corner of a second sheet is the joint, its lower edge the floor, its left edge the wall.

import { put, svg, text } from "../drawing/draw.js";
import { ruler } from "../drawing/parts.js";
import { pencil } from "../drawing/sheet.js";
import { arc, spot } from "./arm.js";
import { DOT, LINE, along, high, towards } from "./turn.js";

const CM = 21; // units
const [LEFT, FOOT] = [90, 600]; // the corner of the sheet that is the joint
const [WIDE, HIGH] = [29.7 * CM, 21 * CM]; // A4 on its side
const SIDE = 440; // units of the corner that is folded, seen from near
const CORNER = [160, 600]; // where that corner is
const at = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const shape = (...points) => `M${points.map(at).join("L")}Z`;
const cut = SIDE * Math.tan(Math.PI / 6); // where a fold leaves the square
const on = (x, y) => [CORNER[0] + x, CORNER[1] - y];

export class Paper {
  constructor(words, state) {
    Object.assign(this, { words, state });
    this.kit = this.things(words.kit);
    this.folding = svg("g", {},
      svg("path", { class: "fold-gone", d: shape(on(0, 0), on(SIDE, 0), on(SIDE, SIDE), on(0, SIDE)) }),
      svg("path", { class: "paper-sheet", d: shape(on(0, 0), on(SIDE, cut), on(SIDE, SIDE), on(cut, SIDE)) }),
      (this.lower = svg("path", { class: "paper-sheet" })), (this.left = svg("path", { class: "paper-sheet" })), (this.creases = svg("path", { class: "crease" })), (this.numbers = [[SIDE - 42, cut + 22], [cut + 22, SIDE - 42]].map(([x, y], n) => text(on(x, y)[0], on(x, y)[1] + 11, String(n + 1), { class: "fold-number" }))), (this.cornerArc = svg("path", { class: "sector-line" })), (this.cornerWord = text(0, 0, "", { class: "angle-word" })));
    this.wedge = svg("g", {}, svg("path", { class: "paper-sheet folded", d: "M0 0L250 0L216.5 125L0 0Z" })); // folded, 30° from the level down: turned into place below
    this.wedgeShape = this.wedge.firstChild;
    this.line = svg("path", { class: "pencil-line" });
    this.dots = svg("path", { class: "pencil-dot" });
    this.measure = svg("g", {}, ruler(30, CM));
    this.pencil = pencil(0.9);
    this.size = svg("path", { class: "drawn-size" });
    this.asked = text(0, 0, "", { class: "size-word" });
    this.angle = text(0, 0, "", { class: "angle-word" });
    this.sheet = svg("g", {}, svg("rect", { class: "paper-sheet", x: LEFT, y: FOOT - HIGH, width: WIDE, height: HIGH }), svg("circle", { class: "corner-ring", cx: LEFT, cy: FOOT, r: 20 }), text(LEFT, FOOT + 50, words.corner, { class: "edge-word" }), text(LEFT + WIDE / 2, FOOT + 50, words.floor, { class: "edge-word" }), this.wedge, this.line, this.size, this.dots, this.measure, this.asked, this.angle, this.pencil.node);
    this.node = svg("svg", { class: "paper-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.folding, this.sheet);
  }

  /** What one needs, each with its name and its job. */
  things(names) {
    const phone = svg("g", {}, svg("rect", { class: "phone", x: -88, y: -46, width: 176, height: 92, rx: 12 }), svg("rect", { class: "phone-screen", x: -74, y: -36, width: 148, height: 72, rx: 5 }), text(0, 12, "sin 30", { class: "phone-word" }));
    const sheets = svg("g", {}, svg("rect", { class: "paper-sheet", x: -84, y: -66, width: 150, height: 106 }), svg("rect", { class: "paper-sheet", x: -62, y: -46, width: 150, height: 106 }));
    const pen = svg("g", { transform: "translate(-40 44) scale(1.5)" }, svg("path", { class: "pencil-wood", d: "M0 0L4 -21L32 -83L50 -75L22 -13Z" }), svg("path", { class: "pencil-tip", d: "M0 0L3 -14L14 -9Z" }));
    const drawings = { paper: sheets, ruler: svg("g", { transform: "translate(-126 12)" }, ruler(28, 9)), pencil: pen, phone };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 580 : 210} ${n < 2 ? 170 : 480})` }, drawings[name], text(0, 112, what, { class: "kit-name" }), text(0, 146, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    [this.kit, this.folding, this.sheet].forEach((one, n) => (one.style.display = n === Math.min(index, 2) ? "" : "none"));
  }

  update(ticks) {
    if (this.index === 1) this.fold(ticks);
    if (this.index > 1) this.draw(ticks);
  }

  /** The lower third goes up over the middle, then the left one over both. */
  fold(ticks) {
    const [first, second] = [ticks.has(1), ticks.has(2)];
    const back = [SIDE / 2, SIDE * Math.sin(Math.PI / 3)]; // where the end of an edge comes to lie
    this.lower.setAttribute("d", first ? shape(on(0, 0), on(SIDE, cut), on(...back)) : shape(on(0, 0), on(SIDE, 0), on(SIDE, cut)));
    this.left.setAttribute("d", second ? shape(on(0, 0), on(cut, SIDE), on(back[1], back[0])) : shape(on(0, 0), on(cut, SIDE), on(0, SIDE)));
    this.lower.classList.toggle("turned", first);
    this.left.classList.toggle("turned", second);
    this.creases.setAttribute("d", first || second ? "" : `M${at(on(0, 0))}L${at(on(SIDE, cut))}M${at(on(0, 0))}L${at(on(cut, SIDE))}`);
    for (const one of this.numbers) one.style.opacity = first || second ? 0 : 1;
    const [from, to] = [first ? 30 : 0, second ? 60 : 90];
    const middle = (from + to) / 2;
    const [a, b] = [spot(CORNER, 120, from), spot(CORNER, 120, to)];
    this.cornerArc.setAttribute("d", `M${at(a)}A120 120 0 0 0 ${at(b)}`);
    const [x, y] = spot(CORNER, 166, middle);
    put(this.cornerWord, x, y + 9, `${to - from}°`);
  }

  draw(ticks) {
    const { index, state } = this;
    const own = index === 4;
    const lean = index === 2 ? 30 : index === 3 ? 60 : towards(...DOT);
    const has = (n) => ticks.has(n);
    const corner = [LEFT, FOOT];
    const reach = own ? Math.hypot(...DOT) : LINE;
    const [x, y] = spot(corner, reach * CM, lean);
    const laid = own ? has(3) : has(0) && !has(2);
    this.wedge.style.opacity = laid ? 1 : 0;
    const open = index === 3 ? 60 : 30;
    const far = 270;
    this.wedgeShape.setAttribute("d", shape(corner, [LEFT + far, FOOT], spot(corner, far, open)));
    this.line.setAttribute("d", (own ? has(2) : has(1)) ? `M${at(corner)}L${at([x, y])}` : "");
    this.dots.setAttribute("d", (own ? has(1) : has(1)) ? `M${at([x, y])}h0.1` : "");
    // the ruler: along the wedge to draw, then down from the end, or along the floor from the left edge
    const lies = own ? (has(2) ? null : has(0) ? [LEFT + DOT[0] * CM, FOOT, -90] : [LEFT, FOOT, 0]) : has(2) || !has(0) ? null : [LEFT, FOOT, -lean];
    this.measure.style.opacity = lies ? 1 : 0;
    if (lies) this.measure.setAttribute("transform", `translate(${lies[0]} ${lies[1]}) rotate(${lies[2]})${own && !has(0) ? " translate(0 18)" : ""}`);
    const measured = own ? has(0) : has(2);
    const flat = index === 3;
    this.size.setAttribute("d", !measured ? "" : own ? `M${LEFT} ${FOOT - 5}H${x}${has(1) ? `M${x} ${FOOT}V${y}` : ""}` : flat ? `M${LEFT} ${y}H${x}` : `M${x} ${FOOT}V${y}`);
    const known = state.told ? "10 cm" : "?";
    put(this.asked, own ? 0 : flat ? (LEFT + x) / 2 : x + 20, own ? 0 : flat ? y - 16 : (FOOT + y) / 2 + 10, measured && !own ? known : "", flat ? "middle" : "start");
    const [aX, aY] = spot(corner, 150, lean / 2);
    const drawn = own ? has(2) : has(2);
    put(this.angle, aX, aY + 9, !drawn ? "" : own ? (state.told ? "33.7°" : "?") : `${lean}°`);
    const busy = own ? has(0) && !has(2) : has(0) && !has(1);
    if (busy) this.pencil.to(x, y);
    else this.pencil.to();
  }
}
