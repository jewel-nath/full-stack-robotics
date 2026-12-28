// The waves on paper: an arm that turns and draws one, waves added up and taken apart again, and a wave that is read too seldom.

import { follow, put, svg, text } from "../drawing/draw.js";
import { ONE, THREE, TWO, papers, span } from "../drawing/papers.js";
import { HUM, SEEN, SHAKES, looksLike, period, reads, share, shaking, show, smooth, square, sum, wave } from "./waves.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = (r = 10) => svg("circle", { class: "chart-dot", r });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const second = (names, long = 1) => ({ to: long, marks: long === 1 ? [0, 0.25, 0.5, 0.75, 1] : Array.from({ length: long + 1 }, (_, n) => n), name: names.time });
const high = (most, name, marks = [-most, 0, most]) => ({ from: -most * 1.15, to: most * 1.15, marks, show: (v) => show(v), name });
const drawn = (paper, at, long, count = 240) => paper.line(span(0, long, count).map((t) => [t, at(t)]));
const KINDS = ["wave-one", "wave-two"];

/** The wheel of an arm on the left, and the paper on which the height of its tip becomes a wave. `of(state)` gives the wave, and `long` seconds fit on the paper. */
function turning(names, of, long, slow = 1, marked = true) {
  const [cx, cy, r] = [150, 350, 110];
  const [left, right] = [330, 760];
  const x = (t) => left + (t / long) * (right - left);
  const y = (v) => cy - v * r;
  const [arm, tip, level, run, whole, own, mark] = [line("turn-arm"), dot(), line("level-with"), line(), line("drawn faint"), dot(), line("period-mark")];
  const says = text(0, 0, "", { class: "sum-word" });
  const ring = svg("circle", { class: "turn-ring", cx, cy, r });
  let clock = 0;
  return {
    node: [svg("rect", { class: "sheet-paper", x: left, y: cy - 1.3 * r, width: right - left, height: 2.6 * r }), svg("path", { class: "sheet-squares", d: span(0, long, long * 4).slice(1, -1).map((t) => `M${x(t)} ${cy - 1.3 * r}V${cy + 1.3 * r}`).join("") }), svg("path", { class: "chart-line-thin", d: `M${left} ${cy}H${right}M${left} ${cy - 1.3 * r}V${cy + 1.3 * r}` }),
      Array.from({ length: long + 1 }, (_, n) => text(x(n), cy + 1.3 * r + 36, String(n), { class: "chart-word" })), text((left + right) / 2, cy + 1.3 * r + 78, names.time, { class: "sheet-name" }), ring, whole, mark, says, level, run, arm, svg("circle", { class: "axle", cx, cy, r: 11 }), tip, own],
    update(_, state, passed) {
      const one = of(state);
      clock = (clock + passed * slow) % (long + 1);
      const t = Math.min(long, clock);
      const angle = 2 * Math.PI * one.hertz * t + ((one.phase ?? 0) * Math.PI) / 180;
      const tall = one.tall ?? 1;
      const [tx, ty] = [cx + Math.cos(angle) * r * tall, cy - Math.sin(angle) * r * tall];
      ring.setAttribute("r", r * tall);
      arm.setAttribute("d", `M${cx} ${cy}L${tx} ${ty}`);
      to(tip, tx, ty);
      to(own, x(t), y(wave(t, one)));
      level.setAttribute("d", `M${tx} ${ty}H${x(t)}`);
      const path = (end) => `M${span(0, end, Math.max(2, Math.ceil(end * 120))).map((s) => `${x(s).toFixed(1)} ${y(wave(s, one)).toFixed(1)}`).join("L")}`;
      run.setAttribute("d", path(Math.max(0.01, t)));
      whole.setAttribute("d", path(long));
      const wide = period(one.hertz);
      const from = marked ? 0 : null;
      mark.setAttribute("d", from === null ? "" : `M${x(0)} ${cy - 1.3 * r - 26}v16M${x(0)} ${cy - 1.3 * r - 18}H${x(wide)}M${x(wide)} ${cy - 1.3 * r - 26}v16`);
      put(says, Math.min(x(wide / 2), 690), cy - 1.3 * r - 40, from === null ? "" : `T = ${show(wide)} s`);
    },
  };
}

/** Two waves above each other, and below them what they are together. */
function added(names, of) {
  const ps = papers(THREE, second(names), [high(1, names.first, [-1, 0, 1]), high(1, names.second, [-1, 0, 1]), high(2, names.both, [-2, 0, 2])]);
  const lines = [line(KINDS[0]), line(KINDS[1]), line("wave-sum")];
  const sticks = [line("stick one"), line("stick two"), line("stick one"), line("stick two")];
  const point = dot(9);
  let clock = 0;
  return {
    node: [ps.map((one) => one.node), lines, sticks, point],
    update(_, state, passed) {
      const two = of(state);
      clock = (clock + passed * 0.16) % 1.12;
      const t = Math.min(1, clock);
      two.forEach((one, n) => lines[n].setAttribute("d", drawn(ps[n], (s) => wave(s, one), 1)));
      lines[2].setAttribute("d", drawn(ps[2], (s) => sum(s, two), 1));
      const [a, b] = two.map((one) => wave(t, one));
      const stick = (paper, from, end, aside = 0) => `M${paper.x(t) + aside} ${paper.y(from)}V${paper.y(end)}`;
      [stick(ps[0], 0, a), stick(ps[1], 0, b), stick(ps[2], 0, a, -4), stick(ps[2], a, a + b, 4)].forEach((d, n) => sticks[n].setAttribute("d", d));
      to(point, ps[2].x(t), ps[2].y(a + b));
    },
  };
}

/** The crooked line, and below it how much of each frequency is in it. */
function apart(names, { tried = () => true, looks = null }) {
  const [a] = papers([TWO[0]], { ...second(names), show: () => "", name: "" }, [high(1.5, names.shaking, [-1, 0, 1])]);
  const [b] = papers([TWO[1]], { to: 12.5, marks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], name: names.hertz }, [{ to: 1.15, marks: [0, 0.5, 1], name: names.inside }]);
  const crooked = line("wave-sum", drawn(a, shaking, 1));
  const trial = line("trial-wave");
  const bars = Array.from({ length: 12 }, () => line("spectrum-bar"));
  return {
    node: [a.node, b.node, crooked, trial, bars],
    update(_, state) {
      const at = looks ? state.trial : 12;
      const shown = tried(state);
      trial.setAttribute("d", looks ? drawn(a, (t) => wave(t, { hertz: at }), 1) : "");
      bars.forEach((one, n) => {
        const seen = shown && (looks ? state.found.has(n + 1) : true);
        const tall = seen ? Math.max(0.012, share(n + 1, shaking)) : 0;
        one.setAttribute("d", seen ? `M${b.x(n + 1)} ${b.y(0)}V${b.y(tall)}` : "");
        one.classList.toggle("now", Boolean(looks) && n + 1 === at);
      });
      b.tell(looks ? [{ time: at, words: `${at} Hz` }] : []);
    },
  };
}

/** A wave, the dots at which a program reads it, and what the program then believes. */
function seldom(names, hertz, of) {
  const [paper] = papers(ONE, second(names), [high(1, names.sensor, [-1, 0, 1])]);
  const [real, believes, dots] = [line("drawn faint"), line("believed"), svg("g")];
  real.setAttribute("d", drawn(paper, (t) => wave(t, { hertz, phase: 40 }), 1, 500));
  let made = 0;
  return {
    node: [paper.node, real, believes, dots],
    update(_, state) {
      const { readings, shows } = of(state);
      const mark = `${readings}${shows}`;
      if (made === mark) return;
      made = mark;
      const all = reads(hertz, readings, 1);
      dots.replaceChildren(...all.map(([t, v]) => svg("circle", { class: "read-dot", cx: paper.x(t), cy: paper.y(v), r: 9 })));
      const slow = looksLike(hertz, readings);
      const back = hertz % readings > readings / 2; // then it seems to run the other way
      believes.setAttribute("d", shows ? drawn(paper, (t) => (slow === hertz ? wave(t, { hertz, phase: 40 }) : wave(t, back ? { hertz: slow, phase: 140 } : { hertz: slow, phase: 40 })), 1, 400) : "");
    },
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const [a] = papers(ONE, second(names), [high(1.5, names.shaking, [-1, 0, 1])]);
    const crooked = line("wave-sum", drawn(a, shaking, 1));
    const parts = SHAKES.map((one, n) => line(KINDS[n], drawn(a, (t) => wave(t, one), 1)));
    return { node: [a.node, parts, crooked], update(_, { tried }) { parts.forEach((one) => (one.style.opacity = tried ? 1 : 0)); crooked.style.opacity = tried ? 0.25 : 1; } };
  },
  "learn-1": (names) => turning(names, () => ({ hertz: 0.5 }), 4, 1, false),
  "learn-2": (names) => turning(names, ({ hertz }) => ({ hertz }), 2, 0.5),
  "learn-3": (names) => turning(names, ({ tall, phase }) => ({ hertz: 1, tall, phase }), 2, 0.5),
  "learn-4": (names) => added(names, ({ other, small }) => [{ hertz: 1 }, { hertz: other, tall: small }]),
  "learn-5": (names) => added(names, ({ against }) => [{ hertz: 2 }, { hertz: 2, phase: against ? 180 : 0 }]),
  "learn-6": (names) => {
    const [paper] = papers(ONE, second(names, 2), [high(1.3, names.signal, [-1, 0, 1])]);
    const goal = line("goal-line", `M${paper.x(0)} ${paper.y(0)}${[0, 0.5, 1, 1.5].map((t, n) => `L${paper.x(t)} ${paper.y(n % 2 ? -1 : 1)}H${paper.x(t + 0.5)}`).join("")}`);
    const [last, run] = [line("wave-two"), line("wave-sum")];
    let made = 0;
    return {
      node: [paper.node, goal, last, run],
      update(_, { count }) {
        if (made === count) return;
        made = count;
        const all = square(count);
        run.setAttribute("d", drawn(paper, (t) => sum(t, all), 2, 600));
        last.setAttribute("d", drawn(paper, (t) => wave(t, all.at(-1)), 2, 600));
      },
    };
  },
  "learn-7": (names) => apart(names, { looks: true }),
  "learn-8": (names) => {
    const [a, b] = papers(TWO, second(names), [high(1.5, names.before, [-1, 0, 1]), high(1.5, names.after, [-1, 0, 1])]);
    const crooked = line("wave-sum", drawn(a, shaking, 1));
    const slow = line("drawn supposed", drawn(b, (t) => wave(t, SHAKES[0]), 1));
    const run = line("wave-sum");
    let made = 0;
    return {
      node: [a.node, b.node, slow, crooked, run],
      update(_, { part }) {
        if (made === part) return;
        made = part;
        run.setAttribute("d", b.line(smooth((t) => shaking(t - 1), 2, 0.01, part / 100).filter(([t]) => t >= 1).map(([t, v]) => [t - 1, v]))); // the second before is there, so that it does not begin at 0
      },
    };
  },
  "learn-9": (names) => seldom(names, SEEN, ({ readings }) => ({ readings, shows: true })),
  "practice-0": (names) => {
    const [paper] = papers(ONE, second(names, 2), [high(1, names.shaking, [-1, 0, 1])]);
    const run = line("wave-sum", drawn(paper, (t) => Math.max(0, wave(t, { hertz: 1.5, phase: -40 })) ** 6 * 0.9, 2, 500));
    return { node: [paper.node, run], update() {} };
  },
  "practice-1": (names) => {
    const [paper] = papers(ONE, { to: 100, marks: [0, 20, 40, 60, 80, 100], squares: Array.from({ length: 11 }, (_, n) => n * 10), name: names.hertz }, [{ to: 1.15, marks: [0, 0.5, 1], name: names.inside }]);
    const bars = [[1, 0.24], [10, 0.12], [90, 0.95]].map(([at, tall]) => line("spectrum-bar wide", `M${paper.x(at)} ${paper.y(0)}V${paper.y(tall)}`));
    return { node: [paper.node, bars], update() {} };
  },
  "practice-2": (names) => seldom(names, 4, ({ told }) => ({ readings: told ? 20 : 4, shows: told })),
  "practice-3": (names) => seldom(names, HUM, ({ tried }) => ({ readings: 10, shows: !tried })),
};
