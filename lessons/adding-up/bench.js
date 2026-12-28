// Build: the speed of a bus is read every ten seconds, and the readings are added up to a way. The page has a trip of its own for whoever stays at home.

import { put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { sheet } from "../drawing/sheet.js";
import { EVERY } from "./sums.js";

export const TRIP = [12, 25, 31, 28, 18, 6]; // km/h: the trip of the page, assumed
const [X, Y, R, MOST] = [270, 300, 200, 60];
const angle = (kmh) => 220 - (kmh / MOST) * 260;
const at = (degrees, r) => `${(X + r * Math.cos((degrees * Math.PI) / 180)).toFixed(1)} ${(Y - r * Math.sin((degrees * Math.PI) / 180)).toFixed(1)}`;
const phone = (inside) => svg("g", {}, svg("rect", { class: "phone-body", x: -44, y: -74, width: 88, height: 148, rx: 13 }), svg("rect", { class: "phone-screen", x: -36, y: -58, width: 72, height: 114, rx: 4 }), inside);

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    this.state = state;
    this.kit = this.things(kit);
    const marks = Array.from({ length: MOST / 10 + 1 }, (_, n) => n * 10);
    this.needle = svg("path", { class: "needle" });
    this.speed = text(X, Y + 118, "", { class: "speed-word" });
    this.clock = clock({ x: 700, y: 90 });
    this.rows = TRIP.map((_, n) => [text(600, 212 + n * 62, `${n * EVERY} s`, { class: "row-time", "text-anchor": "end" }), text(700, 212 + n * 62, "", { class: "row-speed", "text-anchor": "end" })]);
    this.meter = svg("g", {}, svg("circle", { class: "meter-face", cx: X, cy: Y, r: R + 34 }), svg("path", { class: "meter-marks", d: marks.map((one) => `M${at(angle(one), R + 14)}L${at(angle(one), R - 12)}`).join("") }), marks.map((one) => {
      const [x, y] = at(angle(one), R - 44).split(" ").map(Number);
      return text(x, y + 9, String(one), { class: "meter-number" });
    }), this.needle, svg("circle", { class: "needle-hub", cx: X, cy: Y, r: 15 }), this.speed, this.clock.node, text(700, 160, "km/h", { class: "row-time", "text-anchor": "end" }), this.rows);
    this.paper = sheet({ left: 130, right: 740, top: 110, foot: 580, across: { to: 60, marks: [0, 10, 20, 30, 40, 50, 60], name: names.time }, up: { to: 60, marks: [0, 20, 40, 60], squares: [0, 10, 20, 30, 40, 50, 60], at: 40, name: names.kmh } });
    this.bars = TRIP.map((_, n) => svg("rect", { class: "reading-bar", x: this.paper.x(n * EVERY), width: this.paper.x(EVERY) - this.paper.x(0) }));
    this.graph = svg("g", {}, this.paper.node, this.bars);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.meter, this.graph);
  }

  things(names) {
    const bus = svg("g", {}, svg("rect", { class: "bus", x: -100, y: -56, width: 200, height: 84, rx: 14 }), [-84, -40, 4, 48].map((x) => svg("rect", { class: "bus-window", x, y: -42, width: 36, height: 32, rx: 5 })), [-58, 58].map((cx) => svg("circle", { class: "bus-wheel", cx, cy: 30, r: 18 })));
    const list = svg("g", {}, svg("rect", { class: "paper-sheet", x: -56, y: -74, width: 112, height: 140 }), svg("path", { class: "list-lines", d: "M-38 -46H38M-38 -18H38M-38 10H38M-38 38H12" }));
    const drawings = { bus, map: phone([svg("path", { class: "map-way", d: "M-22 34L-6 6L10 -8L20 -40" }), svg("circle", { class: "map-dot", cx: 20, cy: -40, r: 8 })]), list, clock: svg("g", { transform: "translate(-10 0) scale(1.5)" }, clock({ x: 0, y: 0 }).node.firstChild) };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now.time = 0;
    [this.kit, this.meter, this.graph].forEach((one, n) => (one.style.display = n === Math.min(index, 2) ? "" : "none"));
  }

  update(ticks, seconds) {
    const { index, now, state } = this;
    if (index === 1) {
      now.time = Math.min(68, now.time + seconds * 4); // a minute in a quarter of it
      const at0 = Math.min(TRIP.length - 1, Math.floor(now.time / EVERY));
      const share = Math.max(0, (now.time / EVERY - at0 - 0.5) * 2);
      const kmh = now.time >= 60 ? TRIP.at(-1) : TRIP[at0] + ((TRIP[at0 + 1] ?? TRIP[at0]) - TRIP[at0]) * share;
      this.needle.setAttribute("d", `M${at(angle(kmh), R - 74)}L${at(angle(kmh) + 180, 34)}`);
      put(this.speed, X, Y + 118, `${Math.round(kmh)} km/h`);
      this.clock.show(Math.min(60, now.time));
      this.rows.forEach(([time, value], n) => {
        const seen = now.time >= n * EVERY;
        time.style.opacity = seen ? 1 : 0.35;
        put(value, 700, 212 + n * 62, seen ? String(TRIP[n]) : "", "end");
      });
      if (now.time >= 68) now.time = 0;
    }
    if (index > 1) this.bars.forEach((one, n) => {
      const top = this.paper.y(state[`s${n + 1}`]);
      one.setAttribute("y", top);
      one.setAttribute("height", this.paper.y(0) - top);
    });
  }
}
