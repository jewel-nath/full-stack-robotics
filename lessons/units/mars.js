// How the Mars Climate Orbiter was to pass Mars, and how it did: heights and the planet's round shape are true to scale, the craft is not.

import { svg, text } from "../drawing/draw.js";
import { MARS } from "./units.js";

const KM = 1; // units for 1 km
const [MIDDLE, SURFACE] = [400, 540]; // where the craft comes closest, and y of the ground there
const ROUND = MARS.radius * KM;
const FLIES = 4.5; // s from one side to the other
const PAUSE = 1.2; // s before it comes again
const bent = (x, radius) => (x - MIDDLE) ** 2 / (2 * radius);
const circle = (x, km) => SURFACE - km * KM + bent(x, ROUND + km * KM);
const path = (x, km) => SURFACE - km * KM + bent(x, 2 * (ROUND + km * KM)); // near its closest point the way of something that falls past is half as bent as the planet
const line = (curve, km) => `M${Array.from({ length: 45 }, (_, n) => `${n * 20 - 40} ${curve(n * 20 - 40, km).toFixed(1)}`).join("L")}`;

const height = (x, km, name) => svg("g", { class: `height ${name}` }, svg("path", { d: `M${x} ${circle(x, 0)}V${path(x, km)}M${x - 9} ${path(x, km) + 1}H${x + 9}M${x - 9} ${circle(x, 0) - 1}H${x + 9}` }), text(x + 16, path(x, km) + (km > 100 ? 66 : 42), `${km} km`, { "text-anchor": "start" }));

export class Mars {
  time = 0;

  constructor(words, state) {
    this.state = state;
    this.craft = svg("g", { class: "craft" }, svg("rect", { class: "craft-panel", x: -46, y: -7, width: 34, height: 14, rx: 2 }), svg("rect", { class: "craft-body", x: -14, y: -13, width: 28, height: 26, rx: 4 }), svg("path", { class: "craft-dish", d: "M14 -12A16 16 0 0 1 14 12Z" }));
    this.lost = text(MIDDLE - 12, circle(MIDDLE, MARS.least) - 26, words.lost, { class: "lost", "text-anchor": "end" });
    this.goal = svg("g", {}, svg("path", { class: "way goal", d: line(path, MARS.planned) }), (this.planned = height(MIDDLE, MARS.planned, "goal")), text(MIDDLE, path(MIDDLE, MARS.planned) - 26, words.goal));
    this.real = svg("g", {}, svg("path", { class: "way real", d: line(path, MARS.real) }), height(150, MARS.real, "real"));
    this.node = svg("svg", { class: "mars-picture", viewBox: "0 0 800 700", role: "group" },
      svg("path", { class: "planet", d: `${line(circle, 0)}L840 900H-40Z` }), text(MIDDLE, SURFACE + 96, "Mars", { class: "planet-name" }),
      this.goal, this.real, svg("path", { class: "least", d: line(circle, MARS.least) }), text(772, circle(560, MARS.least) - 16, words.least, { class: "least-words", "text-anchor": "end" }), this.craft, this.lost);
  }

  open() {
    this.time = 0;
    this.last = null;
  }

  update(seconds) {
    const { way } = this.state;
    if (way !== this.last) this.time = 0;
    this.last = way;
    this.time = (this.time + seconds) % (FLIES + PAUSE);
    const real = way === "real";
    this.goal.classList.toggle("pale", real);
    this.real.style.opacity = real ? 1 : 0;
    this.planned.style.opacity = real ? 0 : 1;
    const km = real ? MARS.real : MARS.planned;
    const x = -40 + Math.min(1, this.time / FLIES) * 880;
    const y = path(x, km);
    const lean = (Math.atan2(path(x + 1, km) - y, 1) * 180) / Math.PI;
    this.craft.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})`);
    this.craft.style.opacity = real ? Math.max(0, Math.min(1, (MIDDLE + 40 - x) / 60)) : 1; // its signal ended there
    this.lost.style.opacity = real && x > MIDDLE + 20 ? 1 : 0;
  }
}
