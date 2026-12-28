// The line of a robot that gets faster and faster: its slope at one moment with a ruler, over a step that gets smaller, and through a magnifying glass.

import { follow, put, svg, text } from "../drawing/draw.js";
import { sheet } from "../drawing/sheet.js";
import { BRAKED, CHANGES, DOTS, HOT, WALL, WATCHED, bent, place, show, speed } from "./rate.js";

const PAPER = { left: 120, right: 750, top: 96, foot: 580 };
const times = (from, to, step = 0.05) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, n) => from + n * step);
const LENS = { x: 400, y: 360, r: 268 };

export class Curve {
  now = { time: 1, step: 2, zoom: 1 };

  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { words: names, state });
    this.sheet = sheet({ ...PAPER, across: { to: WALL, marks: [0, 1, 2, 3, 4], name: names.time }, up: { to: WALL, marks: [0, 1, 2, 3, 4], at: 40, name: names.far } });
    this.line = svg("path", { class: "drawn", d: this.sheet.line(times(0, WALL).map((t) => [t, place(t)])) });
    this.ruler = svg("g", {}, svg("rect", { class: "ruler-body", x: -210, y: 5, width: 420, height: 26, rx: 3 }), svg("path", { class: "ruler-marks", d: Array.from({ length: 27 }, (_, n) => `M${-195 + n * 15} 5v${n % 5 ? 8 : 14}`).join("") }));
    this.dots = [0, 1].map(() => svg("circle", { class: "chart-dot", r: 11 }));
    [this.chord, this.legs] = ["chord-line", "step-line"].map((name) => svg("path", { class: name }));
    this.says = [0, 1, 2].map(() => text(0, 0, "", { class: "pull-name" }));
    this.paper = svg("g", {}, this.sheet.node, this.line, this.ruler, this.legs, this.chord, this.dots, this.says);
    this.lens = this.makeLens();
    this.asked = this.makeAsked(names);
    this.node = svg("svg", { class: "curve-picture", viewBox: "0 0 800 700", role: "group" }, this.paper, this.lens.node, this.asked.node);
  }

  makeLens() {
    const { x, y, r } = LENS;
    const [grid, line, ruler] = ["sheet-squares", "drawn", "chord-line straight"].map((name) => svg("path", { class: name }));
    const says = text(x, 66, "", { class: "speed-words" });
    return { grid, line, ruler, says, node: svg("g", {}, svg("clipPath", { id: "curve-lens" }, svg("circle", { cx: x, cy: y, r })), svg("circle", { class: "sheet-paper", cx: x, cy: y, r }), svg("g", { "clip-path": "url(#curve-lens)" }, grid, line, ruler), svg("circle", { class: "chart-dot", cx: x, cy: y, r: 11 }), svg("circle", { class: "lens-ring", cx: x, cy: y, r }), says) };
  }

  /** Practice: four dots on a line that is slow, then fast, then slow. */
  makeAsked(names) {
    const own = sheet({ ...PAPER, across: { to: 6, marks: [0, 1, 2, 3, 4, 5, 6], name: names.time }, up: { to: 4, marks: [0, 1, 2, 3, 4], at: 40, name: names.far } });
    const rulers = DOTS.map((time) => {
      const lean = (Math.atan2(own.y(bent(time - 0.05)) - own.y(bent(time + 0.05)), own.x(0.1) - own.x(0)) * 180) / Math.PI;
      return svg("path", { class: "chord-line", d: "M-86 0H86", transform: `translate(${own.x(time)} ${own.y(bent(time))}) rotate(${-lean})` });
    });
    const slopes = svg("g", {}, rulers);
    return { slopes, node: svg("g", {}, own.node, svg("path", { class: "drawn", d: own.line(times(0, 6).map((t) => [t, bent(t)])) }), slopes, DOTS.map((time, n) => [svg("circle", { class: "chart-dot", cx: own.x(time), cy: own.y(bent(time)), r: 11 }), text(own.x(time) - 26, own.y(bent(time)) - 20, "ABCD"[n], { class: "pull-name" })])) };
  }

  open(key) {
    this.key = key;
    const [zooms, asks] = [key === "learn-4", key === "practice-1"];
    this.paper.style.display = zooms || asks ? "none" : "";
    this.lens.node.style.display = zooms ? "" : "none";
    this.asked.node.style.display = asks ? "" : "none";
    for (const one of this.says) put(one, 0, 0, "");
    Object.assign(this.now, { time: this.state.time, step: this.state.step, zoom: this.state.zoom });
  }

  update(seconds) {
    const { now, state, key } = this;
    if (key === "practice-1") this.asked.slopes.style.opacity = state.tried ? 1 : 0;
    else if (key === "learn-4") {
      now.zoom = Math.exp(follow(Math.log(now.zoom), Math.log(state.zoom), seconds * 3.5));
      this.near();
    } else {
      now.time = follow(now.time, state.time, seconds * 9);
      now.step = follow(now.step, state.step, seconds * 9);
      this.touch();
    }
  }

  /** A ruler that lies along the line at one moment, or two dots with the step between them. */
  touch() {
    const { now, state, key, sheet: { x, y } } = this;
    const steps = key === "learn-3";
    this.ruler.style.display = steps ? "none" : "";
    this.dots[1].style.display = this.chord.style.display = steps ? "" : "none";
    const time = steps ? WATCHED : now.time;
    const [px, py] = [x(time), y(place(time))];
    this.dots[0].setAttribute("transform", `translate(${px} ${py})`);
    if (!steps) {
      const lean = (Math.atan2((y(0) - y(1)) * speed(time), x(1) - x(0)) * 180) / Math.PI;
      this.ruler.setAttribute("transform", `translate(${px} ${py}) rotate(${-lean})`);
      this.sheet.tell([{ time: state.time, words: `${show(state.time)} s` }]);
      const from = time > 3 ? time - 1 : time; // 1 s along the ruler, inside the paper
      const level = y(place(time) + (from - time) * speed(time));
      this.legs.setAttribute("d", `M${x(from)} ${level}H${x(from + 1)}V${level - (y(0) - y(1)) * speed(time)}`);
      put(this.says[1], x(from + 0.5), level + 40, speed(state.time) > 0.3 ? "1 s" : "");
      put(this.says[2], x(from + 1) + (time > 2.5 ? -14 : 14), level - 16, speed(state.time) > 0.3 ? `${show(speed(state.time), 2)} m` : "", time > 2.5 ? "end" : "start");
      return put(this.says[0], 146, 160, `${show(speed(state.time), 2)} m/s`, "start");
    }
    const [qx, qy] = [x(time + now.step), y(place(time + now.step))];
    this.dots[1].setAttribute("transform", `translate(${qx} ${qy})`);
    this.legs.setAttribute("d", `M${px} ${py}H${qx}V${qy}`);
    const [dx, dy] = [qx - px, qy - py];
    const long = Math.hypot(dx, dy) || 1;
    this.chord.setAttribute("d", `M${px - (dx / long) * 90} ${py - (dy / long) * 90}L${qx + (dx / long) * 40} ${qy + (dy / long) * 40}`);
    put(this.says[0], (px + qx) / 2, py + 42, `${show(state.step)} s`);
    const wide = state.step > 1; // then there is room for it on the inner side
    put(this.says[1], qx + (wide ? -16 : 16), wide ? py - 24 : Math.min(py - 6, (py + qy) / 2 + 24), `${show(place(WATCHED + state.step) - 1, 2)} m`, wide ? "end" : "start");
    this.sheet.tell([]);
  }

  /** The same dot, ever nearer: the line looks more and more straight. */
  near() {
    const { now, state, lens } = this;
    const { x, y, r } = LENS;
    const unit = 118 * now.zoom; // for 1 s and for 1 m
    const square = 10 ** Math.floor(Math.log10(500 / unit)); // s and m between two lines of the paper
    const first = (middle) => Math.ceil((middle - r / unit) / square);
    const all = (middle) => Array.from({ length: Math.floor((2 * r) / unit / square) + 1 }, (_, n) => (first(middle) + n) * square);
    lens.grid.setAttribute("d", all(WATCHED).map((t) => `M${(x + (t - WATCHED) * unit).toFixed(1)} ${y - r}v${2 * r}`).concat(all(1).map((m) => `M${x - r} ${(y - (m - 1) * unit).toFixed(1)}h${2 * r}`)).join(""));
    const points = Array.from({ length: 81 }, (_, n) => -r - 10 + (n * (2 * r + 20)) / 80);
    lens.line.setAttribute("d", `M${points.map((far) => `${x + far} ${(y - (place(WATCHED + far / unit) - 1) * unit).toFixed(1)}`).join("L")}`);
    lens.ruler.setAttribute("d", `M${x - r} ${y + r}L${x + r} ${y - r}`);
    put(lens.says, x, 66, `× ${state.zoom}`);
  }
}

/** Things that change, each with its own paper: water, a robot, and tea that cools. And two whose rate is asked for: a hot motor, and a robot that brakes. */
export class Changes {
  constructor(words, state) {
    const { names } = words;
    Object.assign(this, { state });
    const papers = {
      water: { across: { to: 60, marks: [0, 20, 40, 60], name: names.time }, up: { to: 16, marks: [0, 4, 8, 12, 16], name: names.high }, line: [[0, 0], [60, 12]] },
      robot: { across: { to: 4, marks: [0, 1, 2, 3, 4], name: names.time }, up: { to: 3, marks: [0, 1, 2, 3], name: names.far }, line: [[0, 0], [4, 2]] },
      tea: { across: { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.minutes }, up: { from: 70, to: 84, marks: [70, 74, 78, 82], name: names.heat }, line: [[0, 80], [2, 74]] },
      motor: { across: { to: 5, marks: [0, 1, 2, 3, 4, 5], name: names.minutes }, up: { from: 24, to: 48, marks: [24, 30, 36, 42, 48], name: names.motor }, line: [[0, HOT.from], [HOT.span, HOT.to]], step: { span: HOT.span, per: "min" } },
      brakes: { across: { to: 0.8, marks: [0, 0.2, 0.4, 0.6, 0.8], name: names.time }, up: { to: 2.5, marks: [0, 0.5, 1, 1.5, 2, 2.5], name: names.speed }, line: [[0, BRAKED.from], [BRAKED.span, BRAKED.to]], step: { span: BRAKED.span, per: "s" } },
    };
    this.papers = Object.fromEntries(Object.entries(papers).map(([name, { across, up, line, step }]) => {
      const own = sheet({ ...PAPER, across, up: { ...up, at: 40 } });
      const [[t0, v0], [t1, v1]] = line;
      const { change, unit, per, span } = CHANGES[name] ?? { ...step, change: v1 - v0 };
      const says = step ? "?" : `${show(change)} ${unit}`; // what is asked for is not told
      const node = svg("g", {}, own.node, svg("path", { class: "step-line", d: `M${own.x(t0)} ${own.y(v0)}H${own.x(t1)}V${own.y(v1)}` }), svg("path", { class: "drawn", d: own.line(line) }),
        text((own.x(t0) + own.x(t1)) / 2, own.y(v0) + (change < 0 ? -18 : -14), `${span} ${per}`, { class: "pull-name" }), text(own.x(t1) - 14, (own.y(v0) + own.y(v1)) / 2 + (change < 0 ? -30 : 34), says, { class: "pull-name", "text-anchor": "end" }));
      return [name, node];
    }));
    this.node = svg("svg", { class: "changes-picture", viewBox: "0 0 800 700", role: "group" }, Object.values(this.papers));
  }

  open(key) {
    this.asks = { "practice-0": "motor", "practice-2": "brakes" }[key];
  }

  update() {
    for (const [name, node] of Object.entries(this.papers)) node.style.display = name === (this.asks ?? this.state.what) ? "" : "none";
  }
}
