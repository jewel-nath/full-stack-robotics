// Build: a cup of hot water and a thermometer. After ten minutes one says what it will show after twenty. The page has a cup of its own for whoever has no thermometer.

import { cup } from "../drawing/cup.js";
import { put, svg, text } from "../drawing/draw.js";
import { clock } from "../drawing/lane.js";
import { ONE, papers, span } from "../drawing/papers.js";
import { CUP, foretold, left, show } from "./rest.js";

const [LONG, REST, TAU] = [20, 3, 22.4]; // minutes, s, minutes. The cup of the page takes a second for each minute
/** From one reading to the next, bent like any tea. */
const bends = (from, to, t) => from - (from - to) * ((1 - left(t, TAU)) / (1 - left(10, TAU)));
const reads = (t) => (t < 10 ? bends(CUP.start, CUP.ten, t) : bends(CUP.ten, CUP.twenty, t - 10));

/** A kitchen thermometer that stands in a cup: its tip at (0, 0), its screen above. */
function thermometer() {
  const says = text(118, -246, "", { class: "thermo-word" });
  return { node: svg("g", { class: "thermo" }, svg("path", { class: "thermo-rod", d: "M0 0L74 -196" }), svg("rect", { class: "thermo-body", x: 44, y: -290, width: 148, height: 72, rx: 14 }), svg("rect", { class: "thermo-screen", x: 56, y: -280, width: 124, height: 52, rx: 6 }), says), says };
}

export class Bench {
  now = { time: 0 };

  constructor(words, state) {
    const { names, kit } = words;
    this.state = state;
    this.kit = this.things(kit);
    this.cup = cup();
    this.thermo = thermometer();
    this.clock = clock({ x: 690, y: 110, unit: names.minute });
    this.air = text(650, 420, names.air.replace("{n}", CUP.room), { class: "air-word" });
    this.rows = [["0", CUP.start], ["10", CUP.ten], ["20", CUP.twenty]].map(([t, value], n) => [text(610, 476 + n * 48, `${t} ${names.minute}`, { class: "row-time", "text-anchor": "end" }), text(640, 476 + n * 48, "", { class: "row-value" }), value, Number(t)]);
    this.scene = svg("g", {}, svg("rect", { class: "wood", x: 20, y: 560, width: 430, height: 22, rx: 5 }), svg("g", { transform: "translate(222 560) scale(1.9)" }, this.cup.node), svg("g", { transform: "translate(214 500) scale(1.25)" }, this.thermo.node), this.clock.node, this.air, this.rows.map((one) => one.slice(0, 2)));
    [this.paper] = papers(ONE, { to: 30, marks: [0, 10, 20, 30], name: names.minutes }, [{ to: 100, marks: [0, 25, 50, 75, 100], name: names.degrees }]);
    [this.room, this.run] = [svg("path", { class: "goal-line" }), svg("path", { class: "drawn supposed" })];
    this.dots = [0, 10].map(() => svg("circle", { class: "chart-dot", r: 11 }));
    this.graph = svg("g", {}, this.paper.node, this.room, this.run, this.dots);
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.scene, this.graph);
  }

  things(names) {
    const small = (node, x, y, size) => svg("g", { transform: `translate(${x} ${y}) scale(${size})` }, node);
    const list = svg("g", {}, svg("rect", { class: "paper-sheet", x: -56, y: -74, width: 112, height: 140 }), svg("path", { class: "list-lines", d: "M-38 -46H38M-38 -18H38M-38 10H38M-38 38H12" }));
    const one = thermometer();
    const drawings = { cup: small(cup().node, 0, 70, 1.35), thermo: small(one.node, -84, 72, 0.72), clock: small(clock({ x: 0, y: 0 }).node.firstChild, -10, 0, 1.5), list };
    return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => svg("g", { transform: `translate(${n % 2 ? 590 : 210} ${n < 2 ? 160 : 480})` }, drawings[name], text(0, 118, what, { class: "kit-name" }), text(0, 152, job, { class: "kit-job" }))));
  }

  open(index) {
    this.index = index;
    this.now.time = 0;
    [this.kit, this.scene, this.graph].forEach((one, n) => (one.style.display = n === Math.min(index, 2) ? "" : "none"));
  }

  update(seconds) {
    const { index, now, state, paper } = this;
    if (index === 1) {
      now.time += seconds;
      if (now.time > LONG + REST) now.time = 0;
      const t = Math.min(LONG, now.time);
      const degrees = reads(t);
      put(this.thermo.says, 118, -246, `${Math.round(degrees)} °C`);
      this.cup.steam(((degrees - CUP.room) / 50) * 4, seconds);
      this.clock.show(Math.floor(t));
      this.rows.forEach(([time, value, says, when]) => {
        const seen = t >= when && when < 20;
        time.style.opacity = seen ? 1 : 0.35;
        put(value, 640, Number(value.getAttribute("y")), seen ? `${says} °C` : when < 20 ? "" : "?", "start");
      });
    }
    if (index > 1) {
      const { room, start, ten } = state;
      const part = Math.min(0.98, Math.max(0.02, (ten - room) / Math.max(1, start - room)));
      this.room.setAttribute("d", `M${paper.x(0)} ${paper.y(room)}H740`);
      this.dots.forEach((one, n) => one.setAttribute("transform", `translate(${paper.x(n * 10)} ${paper.y([start, ten][n])})`));
      const shown = state.told || index > 2 ? 30 : 10;
      this.run.setAttribute("d", paper.line(span(0, shown).map((t) => [t, room + (start - room) * part ** (t / 10)])));
      paper.tell(shown > 10 ? [{ time: 20, words: "20" }, { value: foretold(state), words: show(foretold(state)) }] : []);
    }
  }
}
