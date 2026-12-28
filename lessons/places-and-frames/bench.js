// Build: the room is a sheet of paper, 1 cm for 1 m, and the robot a dot with an arrow. A ruler checks what the sum has said.

import { put, svg, text } from "../drawing/draw.js";
import { axes } from "../drawing/frame.js";
import { ruler } from "../drawing/parts.js";
import { pencil } from "../drawing/sheet.js";
import { PAPER, goTo, toRoom } from "./places.js";

const CM = 23.6; // units
const [LEFT, FOOT] = [56, 596];
const [WIDE, HIGH] = [29.7 * CM, 21 * CM]; // A4 on its side
const SECOND = [18.7, 13]; // the dot that gives the direction, 30°
const spot = ([x, y]) => [LEFT + x * CM, FOOT - y * CM];
const line = (a, b) => `M${spot(a).join(" ")}L${spot(b).join(" ")}`;

export class Bench {
  constructor(words, state) {
    Object.assign(this, { names: words.names, state });
    this.kit = this.things(words.kit);
    this.room = axes("room");
    this.own = axes("body");
    this.lines = svg("path", { class: "pencil-line" });
    this.legs = svg("path", { class: "legs" });
    this.second = svg("path", { class: "legs second" });
    this.way = svg("path", { class: "sight" });
    this.dots = svg("path", { class: "pencil-dot" });
    this.corner = svg("path", { class: "paper-sheet turned", d: "M0 0V-150H210V0Z" });
    this.ball = svg("circle", { class: "ball", r: 13 });
    this.charger = svg("g", {}, svg("rect", { class: "charger", x: -18, y: -18, width: 36, height: 36, rx: 6 }), svg("path", { class: "lightning", transform: "scale(0.66)", d: "M5 -20L-13 4H-2L-6 20L13 -5H2Z" }));
    this.measure = svg("g", {}, ruler(16, CM));
    this.pencil = pencil(0.8);
    this.words = Array.from({ length: 4 }, () => text(0, 0, "", { class: "size-word" }));
    this.sheet = svg("g", {}, svg("rect", { class: "paper-sheet", x: LEFT, y: FOOT - HIGH, width: WIDE, height: HIGH }), this.room.node, this.lines, this.corner, this.way, this.legs, this.second, this.own.node, this.measure, this.dots, this.ball, this.charger, this.words, this.pencil.node);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.sheet);
  }

  things(names) {
    const phone = svg("g", {}, svg("rect", { class: "phone", x: -88, y: -46, width: 176, height: 92, rx: 12 }), svg("rect", { class: "phone-screen", x: -74, y: -36, width: 148, height: 72, rx: 5 }), text(0, 12, "cos 30", { class: "phone-word" }));
    const sheets = svg("g", {}, svg("rect", { class: "paper-sheet", x: -84, y: -66, width: 150, height: 106 }), svg("rect", { class: "paper-sheet turned", x: -62, y: -46, width: 150, height: 106 }));
    const pen = svg("g", { transform: "translate(-40 44) scale(1.5)" }, svg("path", { class: "pencil-wood", d: "M0 0L4 -21L32 -83L50 -75L22 -13Z" }), svg("path", { class: "pencil-tip", d: "M0 0L3 -14L14 -9Z" }));
    const drawings = { paper: sheets, ruler: svg("g", { transform: "translate(-126 12)" }, ruler(28, 9)), pencil: pen, phone };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 580 : 210} ${n < 2 ? 170 : 480})` }, drawings[name], text(0, 112, what, { class: "kit-name" }), text(0, 146, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.kit.style.display = index ? "none" : "";
    this.sheet.style.display = index ? "" : "none";
  }

  update(ticks) {
    const { index, words } = this;
    if (!index) return;
    const done = (n) => index > 1 || ticks.has(n);
    const { x, y, looks } = PAPER;
    const robot = [x, y];
    const [px, py] = spot(robot);
    this.room.node.style.opacity = done(0) ? 1 : 0;
    this.room.set([LEFT, FOOT], 0, 27.6 * CM, 19.2 * CM);
    this.own.node.style.opacity = done(2) ? 1 : 0;
    this.own.set([px, py], looks, 10 * CM, done(3) ? 6 * CM : 0);
    this.own.node.lastChild.style.opacity = done(3) ? 1 : 0;
    this.dots.setAttribute("d", `${done(1) ? line(robot, robot) : ""}${index === 1 && done(2) ? line(SECOND, SECOND) : ""}`);
    for (const one of words) put(one, 0, 0, "");
    if (done(1)) put(words[0], px + 6, py + 40, `(${x}, ${y})`);
    this.fit(this.corner, index === 1 && ticks.has(2) && !ticks.has(3) ? robot : index === 2 && ticks.has(0) && !ticks.has(1) ? toRoom(PAPER, [6, 0]) : null, looks);

    const [turn, ball] = [toRoom(PAPER, [6, 0]), toRoom(PAPER, PAPER.ball)];
    const [six, four] = [index === 2 && ticks.has(0), index === 2 && ticks.has(1)];
    this.legs.setAttribute("d", six ? line(robot, turn) : "");
    this.second.setAttribute("d", four ? line(turn, ball) : "");
    if (six) put(words[1], spot([14, 8.4])[0], spot([14, 8.4])[1], "6 cm");
    if (four) put(words[2], spot([16.2, 12.4])[0], spot([16.2, 12.4])[1], "4 cm");
    this.ball.style.opacity = four ? 1 : 0;
    this.ball.setAttribute("transform", `translate(${spot(ball).join(" ")})`);

    const measures = index === 2 && ticks.has(2);
    const turned = index === 3 && ticks.has(1);
    this.measure.style.opacity = measures || turned ? 1 : 0;
    if (measures) this.measure.setAttribute("transform", `translate(${spot([0, ball[1]]).join(" ")}) translate(0 18)`);
    if (turned) this.measure.setAttribute("transform", `translate(${px} ${py}) rotate(${-goTo(PAPER, PAPER.charger).lies}) translate(0 18)`);
    this.charger.style.opacity = index === 3 && ticks.has(0) ? 1 : 0;
    this.charger.setAttribute("transform", `translate(${spot(PAPER.charger).join(" ")})`);
    this.way.setAttribute("d", index === 3 && ticks.has(1) ? line(robot, PAPER.charger) : measures ? `${line([0, ball[1]], ball)}` : "");
    if (index === 3 && ticks.has(0)) put(words[3], spot(PAPER.charger)[0] + 60, spot(PAPER.charger)[1] - 28, `(${PAPER.charger.join(", ")})`);
    this.pencil.to(...(index === 1 && done(1) && !done(2) ? [px, py] : [undefined]));
  }

  /** The second sheet: its corner makes the right angle. */
  fit(node, place, looks) {
    node.style.opacity = place ? 1 : 0;
    if (place) node.setAttribute("transform", `translate(${spot(place).join(" ")}) rotate(${-looks})`);
  }
}
