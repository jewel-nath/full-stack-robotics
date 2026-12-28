// Papers above each other: a line, and below it what comes out when it is added up. What stands on them is in SCENES.

import { follow, put, svg, text } from "../drawing/draw.js";
import { sheet } from "../drawing/sheet.js";
import { ASKED, ERROR, READ, TRIP, USES, show, speed, strays, straysTwice, trembling, way } from "./sums.js";

const [LEFT, RIGHT, AT] = [130, 740, 40];
const TWO = [{ top: 74, foot: 262 }, { top: 368, foot: 594 }];
const THREE = [{ top: 62, foot: 178 }, { top: 258, foot: 374 }, { top: 454, foot: 594 }];
const REST = 1.6;
const span = (from, to, count = 60) => Array.from({ length: count + 1 }, (_, n) => from + ((to - from) * n) / count);

/** Papers above each other with one scale below. `ups` are the scales at the side, from above to below. */
function papers(places, across, ups) {
  return places.map((place, n) => {
    const last = n === places.length - 1;
    const own = sheet({ left: LEFT, right: RIGHT, ...place, across: last ? across : { ...across, name: "", show: () => "" }, up: { at: AT, ...ups[n] } });
    const zero = ups[n].from ? svg("path", { class: "zero-line", d: `M${LEFT} ${own.y(0)}H${RIGHT}` }) : svg("g");
    return { ...own, node: svg("g", {}, own.node, zero) };
  });
}

/** A line on a paper with what lies between it and 0: teal above, slate below 0. `to(time)` draws it so far. */
function graph(paper, points, { filled = false, kind = "drawn" } = {}) {
  const [plus, minus, line] = [svg("path", { class: "below-line" }), svg("path", { class: "minus-area" }), svg("path", { class: kind })];
  const value = (t) => {
    const n = Math.max(1, points.findIndex(([at]) => at >= t));
    const [[t0, v0], [t1, v1]] = [points[n - 1], points[n]];
    return t1 === t0 ? v1 : v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
  };
  const node = svg("g", {}, plus, minus, line);
  return {
    node, value,
    to(time) {
      const sofar = [...points.filter(([t]) => t <= time), ...(time < points.at(-1)[0] ? [[time, value(time)]] : [])];
      line.setAttribute("d", sofar.length > 1 ? paper.line(sofar) : "");
      if (!filled) return;
      const last = sofar.at(-1)[0];
      const shape = (clip) => (sofar.length > 1 ? `${paper.line([[sofar[0][0], 0], ...sofar.map(([t, v]) => [t, clip(v)]), [last, 0]])}Z` : "");
      plus.setAttribute("d", shape((v) => Math.max(0, v)));
      minus.setAttribute("d", shape((v) => Math.min(0, v)));
    },
  };
}

/** Steps such as [[0.5, 2], [2, 1]] as the points of a line, and the sum that grows below it. */
function stairs(parts) {
  let [time, sum] = [0, 0];
  const [line, sums] = [[], [[0, 0]]];
  for (const [rate, long] of parts) {
    line.push([time, rate], [time + long, rate]);
    time += long;
    sum += rate * long;
    sums.push([time, sum]);
  }
  return { line, sums, long: time };
}

const speeds = (names, more = {}) => ({ to: 2, marks: [0, 1, 2], name: names.speed, ...more });
const ways = (names, more = {}) => ({ to: 3, marks: [0, 1, 2, 3], name: names.way, ...more });
const seconds = (names, to = 4) => ({ to, marks: Array.from({ length: to + 1 }, (_, n) => n), name: names.time });
const TRAPEZE = [[0, 0], [1, 1], [3, 1], [4, 0]];
const trapezeWay = (t) => (t < 1 ? (t * t) / 2 : t < 3 ? 0.5 + (t - 1) : 3 - (4 - t) ** 2 / 2);

/** Each gives its papers and an `update(time, state)`; `long` is how many seconds it plays. */
const SCENES = {
  "learn-3": (names) => {
    const [a, b] = papers(TWO, seconds(names), [speeds(names), ways(names)]);
    const upper = graph(a, span(0, TRIP).map((t) => [t, speed(t)]), { filled: true });
    const lower = graph(b, span(0, TRIP).map((t) => [t, way(t)]));
    const dots = [0, 1].map(() => svg("circle", { class: "chart-dot", r: 10 }));
    const faint = svg("path", { class: "drawn faint", d: a.line(span(0, TRIP).map((t) => [t, speed(t)])) });
    let now = 0;
    return {
      node: [a.node, b.node, faint, upper.node, lower.node, dots],
      update(_, { time }, passed) {
        now = follow(now, time, passed * 8);
        upper.to(now);
        lower.to(now);
        [[a, speed(now)], [b, way(now)]].forEach(([one, v], n) => dots[n].setAttribute("transform", `translate(${one.x(now)} ${one.y(v)})`));
        b.tell([{ time, words: `${show(time)} s` }, { value: way(time), words: show(way(time)) }]);
      },
    };
  },
  "learn-4": (names) => {
    const [a, b] = papers(TWO, seconds(names), [speeds(names), ways(names)]);
    const upper = graph(a, TRAPEZE, { filled: true });
    const lower = graph(b, span(0, 4).map((t) => [t, trapezeWay(t)]));
    const ruler = svg("path", { class: "slope-line" });
    const sign = svg("path", { class: "between-arrow" });
    const says = text(0, 0, "", { class: "between-word" });
    return {
      long: 4, node: [a.node, b.node, upper.node, lower.node, ruler, sign, says],
      update(time, { goes }) {
        const down = goes === "down";
        upper.to(down ? 4 : time);
        lower.to(down ? time : 4);
        sign.setAttribute("d", down ? "M662 286V342M644 324L662 344L680 324" : "M662 344V288M644 306L662 286L680 306");
        put(says, 634, 324, names[goes], "end");
        const slope = graph(a, TRAPEZE).value(Math.max(0.01, time));
        const [x, y] = [b.x(time), b.y(trapezeWay(time))];
        const [dx, dy] = [b.x(1) - b.x(0), (b.y(1) - b.y(0)) * slope];
        const far = 62 / Math.hypot(dx, dy);
        ruler.setAttribute("d", down ? "" : `M${x - dx * far} ${y - dy * far}L${x + dx * far} ${y + dy * far}`);
      },
    };
  },
  "learn-5": (names) => {
    const [a, b] = papers(TWO, seconds(names, 3), [speeds(names), ways(names, { to: 6, marks: [0, 1, 2, 3, 4, 5, 6] })]);
    const upper = graph(a, [[0, 1], [3, 1]], { filled: true });
    const lines = [0, 1, 3].map((from, n) => graph(b, [[0, from], [3, from + 3]], { kind: n ? "drawn faint" : "drawn" }));
    return {
      long: 3, node: [a.node, b.node, upper.node, lines.map((one) => one.node)],
      update(time, { tried }) {
        upper.to(tried ? time : 3);
        lines.forEach((one) => one.to(tried ? time : 0));
      },
    };
  },
  "learn-6": (names) => {
    const [a, b] = papers(TWO, seconds(names, 6), [speeds(names, { from: -1, to: 1, marks: [-1, 0, 1], show: (v) => show(v) }), ways(names)]);
    const holder = svg("g");
    let [set, upper, lower] = [null, null, null];
    return {
      long: 6, node: [a.node, b.node, holder],
      update(time, { back }) {
        if (set !== back) {
          set = back;
          upper = graph(a, [[0, 1], [3, 1], [3, back ? -1 : 0], [3 + back, back ? -1 : 0], [3 + back, 0], [6.001, 0]], { filled: true });
          lower = graph(b, [[0, 0], [3, 3], [3 + back, 3 - back], [6.001, 3 - back]]);
          holder.replaceChildren(upper.node, lower.node);
        }
        upper.to(time);
        lower.to(time);
      },
    };
  },
  "learn-9": (names) => {
    const across = { to: 10, marks: [0, 2, 4, 6, 8, 10], name: names.minutes };
    const [a, b] = papers(TWO, across, [{ to: 10, marks: [0, 5, 10], name: names.centimetres }, { to: 30, marks: [0, 10, 20, 30], name: names.believed }]);
    const [read, real, sum] = [svg("path", { class: "drawn" }), svg("path", { class: "drawn supposed" }), svg("path", { class: "drawn" })];
    real.setAttribute("d", `${a.line([[0, 0], [10, 0]])}${b.line([[0, 0], [10, 0]])}`);
    return {
      node: [a.node, b.node, real, read, sum],
      update(_, { off, minutes }) {
        read.setAttribute("d", a.line([[0, off], [minutes, off]]));
        sum.setAttribute("d", b.line([[0, 0], [minutes, strays(off / 100, minutes * 60)]]));
      },
    };
  },
  "learn-10": (names) => {
    const across = { to: 60, marks: [0, 10, 20, 30, 40, 50, 60], name: names.time };
    const [a, b, c] = papers(THREE, across, [{ to: 0.1, marks: [0, 0.05, 0.1], name: names.change }, { to: 3, marks: [0, 1, 2, 3], name: names.speed }, { to: 90, marks: [0, 30, 60, 90], name: names.way }]);
    const lines = [a, b, c].map((one, n) => ({ one, points: span(0, 60).map((t) => [t, [ERROR, ERROR * t, straysTwice(ERROR, t)][n]]), node: svg("path", { class: "drawn" }) }));
    return {
      node: [a.node, b.node, c.node, lines.map((one) => one.node)],
      update: (_, { secs }) => lines.forEach(({ one, points, node }) => node.setAttribute("d", one.line(points.filter(([t]) => t <= secs)))),
    };
  },
  "learn-11": (names) => {
    const { step, reads, changes, ways: far } = trembling();
    const [a, b, c] = papers(THREE, seconds(names), [{ from: -6, to: 6, marks: [-6, 0, 6], show: (v) => show(v), name: names.change }, speeds(names), { to: 4, marks: [0, 2, 4], name: names.way }]);
    const jumps = graph(a, changes.map((one, n) => [(n + 1) * step, one]), { kind: "drawn thin" });
    const read = graph(b, reads.map((one, n) => [n * step, one]), { kind: "drawn thin" });
    const smooth = graph(c, [[0, 0], ...far.map((one, n) => [(n + 1) * step, one])]);
    return { long: 4, node: [a.node, b.node, c.node, jumps.node, read.node, smooth.node], update: (time) => [jumps, read, smooth].forEach((one) => one.to(time)) };
  },
  "practice-1": (names) => {
    const [a, b] = papers(TWO, seconds(names, 5), [speeds(names, { from: -2, marks: [-2, -1, 0, 1, 2], show: (v) => show(v) }), ways(names, { to: 4, marks: [0, 1, 2, 3, 4] })]);
    const upper = graph(a, [[0, 2], [2, 2], [2, -1], [5, -1]], { filled: true });
    const lower = graph(b, [[0, 0], [2, 4], [5, 1]]);
    return { long: 5, node: [a.node, b.node, upper.node, lower.node], update: (time, { tried }) => (upper.to(tried ? time : 5), lower.to(tried ? time : 0)) };
  },
  "practice-2": (names) => {
    const [a] = papers([{ top: 130, foot: 560 }], { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.time }, [{ to: 4, marks: [0, 1, 2, 3, 4], name: names.speed }]);
    const bars = READ.map((tall, n) => svg("rect", { class: "reading-bar", x: a.x(n / 2), y: a.y(tall), width: a.x(0.5) - a.x(0), height: a.y(0) - a.y(tall) }));
    return { node: [a.node, bars, READ.map((tall, n) => text(a.x(n / 2 + 0.25), a.y(tall) - 14, `${tall} m/s`, { class: "reading-word" }))], update() {} };
  },
  "practice-3": (names) => {
    const across = { to: 10, marks: [0, 2, 4, 6, 8, 10], name: names.time };
    const [a, b] = papers(TWO, across, [{ to: 4, marks: [0, 1, 2, 3, 4], name: names.centimetres }, { to: 12, marks: [0, 4, 8, 12], name: names.crept }]);
    const [read, sum] = [graph(a, [[0, 1], [10, 1]], { filled: true }), graph(b, [[0, 0], [10, 10]])];
    const none = [a, b].map((one) => svg("path", { class: "drawn", d: one.line([[0, 0], [10, 0]]) }));
    return { long: 5, node: [a.node, b.node, read.node, sum.node, none], update: (time, { told }) => { for (const one of none) one.style.opacity = told ? 1 : 0; for (const one of [read, sum]) { one.node.style.opacity = told ? 0 : 1; one.to(time * 2); } } };
  },
};

/** Current, water or power in steps, and the sum below. */
function uses(names, parts, { across, rate, sum }) {
  const { line, sums, long } = stairs(parts);
  const [a, b] = papers(TWO, { ...across, name: names[0] }, [{ ...rate, name: names[1] }, { ...sum, name: names[2] }]);
  const [upper, lower] = [graph(a, line, { filled: true, kind: "drawn" }), graph(b, sums)];
  return { long: 4, node: [a.node, b.node, upper.node, lower.node], upper, lower, update: (time) => [upper, lower].forEach((one) => one.to((time / 4) * long)) };
}
const SCALES = {
  battery: { across: { to: 3, marks: [0, 1, 2, 3] }, rate: { to: 2, marks: [0, 1, 2] }, sum: { to: 3, marks: [0, 1, 2, 3] } },
  tank: { across: { to: 6, marks: [0, 1, 2, 3, 4, 5, 6] }, rate: { to: 4, marks: [0, 2, 4] }, sum: { to: 12, marks: [0, 4, 8, 12] } },
  energy: { across: { to: 30, marks: [0, 10, 20, 30] }, rate: { to: 20, marks: [0, 10, 20] }, sum: { to: 300, marks: [0, 100, 200, 300] } },
};
SCENES["learn-8"] = (names) => {
  const all = Object.entries(SCALES).map(([name, scales]) => ({ name, own: uses(names[name], USES[name].parts, scales) }));
  const nodes = all.map(({ own }) => svg("g", {}, own.node));
  return { long: 4, node: nodes, update(time, { use }) { all.forEach(({ name, own }, n) => { nodes[n].style.display = name === use ? "" : "none"; own.update(time); }); } };
};
SCENES["practice-0"] = (names) => {
  const own = uses(names.battery, ASKED, { across: { to: 3, marks: [0, 1, 2, 3], squares: [0, 0.5, 1, 1.5, 2, 2.5, 3] }, rate: { to: 2, marks: [0, 1, 2], squares: [0, 0.5, 1, 1.5, 2] }, sum: { to: 2, marks: [0, 0.5, 1, 1.5, 2] } });
  return { ...own, update(time, { told }) { own.upper.to(2.5); own.lower.to(told ? (time / 4) * 2.5 : 0); } };
};

export class Stack {
  now = { time: 0 };
  made = {};

  constructor(words, state) {
    Object.assign(this, { names: words.names, state });
    this.node = svg("svg", { class: "stack-picture", viewBox: "0 0 800 700", role: "group" });
  }

  open(key) {
    this.scene = this.made[key] ??= SCENES[key](this.names);
    this.node.replaceChildren(...[this.scene.node].flat(Infinity));
    this.now.time = 0;
  }

  update(seconds) {
    const { now, scene, state } = this;
    const mark = `${state.use}${state.back}${state.goes}${state.tried}${state.told}${state.picked}`;
    if (now.mark !== mark) Object.assign(now, { mark, time: 0 });
    now.time += seconds;
    if (scene.long && now.time > scene.long + REST) now.time = 0;
    scene.update(Math.min(scene.long ?? 0, now.time), state, seconds);
  }
}
