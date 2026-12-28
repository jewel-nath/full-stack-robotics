// The lines: how a capacitor fills and empties, what R and C do to it, and how it holds up the voltage of a brain.

import { follow, svg, text } from "../drawing/draw.js";
import { ONE, TWO, graph, papers, span } from "../drawing/papers.js";
import { ASKED, BURST, FULL, SERVO, show, sinks, tau, volts } from "./fill.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = () => svg("circle", { class: "chart-dot", r: 10 });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const goal = (paper, value, words, kind = "goal-line") => [line(kind, `M${paper.x(0)} ${paper.y(value)}H740`), text(732, paper.y(value) - 13, words, { class: "goal-word", "text-anchor": "end" })];

/** The volts of a brain in milliseconds: from 1 to 2 its radio takes its burst, then the converter lifts it again. */
const dips = (t, drop, high) => (t < 1 ? high : t < 2 ? high - drop * (t - 1) : high - drop * Math.exp(-(t - 2) / 0.6));

function burst(names, { high, least, drop, pulls, scale = { from: 2, to: 3.6, marks: [2, 2.5, 3, 3.3] }, side = names.brain, fails = names.restart }) {
  const [paper] = papers(ONE, { to: 5, marks: [0, 1, 2, 3, 4, 5], name: names.milli }, [{ ...scale, show: (v) => show(v), name: side }]);
  const id = "dip-inside";
  const run = line("drawn of-thing");
  const [low, says] = [line("least-line", `M${paper.x(0)} ${paper.y(least)}H740`), text(732, paper.y(least) + 36, names.least, { class: "goal-word", "text-anchor": "end" })];
  const pull = [svg("rect", { class: "burst-band", x: paper.x(1), y: 74, width: paper.x(2) - paper.x(1), height: 520 }), text(paper.x(1.5), 108, pulls, { class: "goal-word" })];
  const falls = text(paper.x(2.5), paper.y(scale.from + 0.25), fails, { class: "limit-words" });
  let now = 0.3;
  return {
    node: [svg("clipPath", { id }, svg("rect", { x: 130, y: 74, width: 610, height: 520 })), pull[0], paper.node, pull[1], low, says, svg("g", { "clip-path": `url(#${id})` }, run), falls],
    update(_, state, passed) {
      now = follow(now, drop(state), passed * 8);
      run.setAttribute("d", paper.line(span(0, 5, 160).map((t) => [t, dips(t, now, high)])));
      const under = high - now < least - 0.004;
      falls.style.opacity = under ? 1 : 0;
      run.classList.toggle("too-low", under);
    },
  };
}

export const SCENES = {
  "learn-4": (names) => {
    const across = { to: 5, marks: [0, 1, 2, 3, 4, 5], name: names.time };
    const [a, b] = papers(TWO, across, [{ to: 6.6, marks: [0, 3, 6], name: names.volts }, { from: -6.6, to: 6.6, marks: [-6, 0, 6], show: (v) => show(v), name: names.amps }]);
    const make = (from, end) => {
      const upper = graph(a, span(0, 5, 100).map((t) => [t, volts(t, 1, end, from)]), { kind: "drawn of-thing" });
      const lower = graph(b, span(0, 5, 100).map((t) => [t, end - volts(t, 1, end, from)]), { kind: "drawn of-thing" });
      return { upper, lower, node: svg("g", {}, upper.node, lower.node) };
    };
    const both = { fill: make(0, FULL), empty: make(FULL, 0) };
    const [marks, dots] = [line("level-with"), [dot(), dot()]];
    return {
      long: 5, node: [a.node, b.node, marks, both.fill.node, both.empty.node, dots],
      update(time, { mode }) {
        const which = mode === "empty" ? "empty" : "fill";
        for (const [name, { node }] of Object.entries(both)) node.style.display = name === which ? "" : "none";
        const { upper, lower } = both[which];
        const t = Math.max(0.01, time);
        [upper, lower].forEach((one) => one.to(t));
        [[a, upper], [b, lower]].forEach(([paper, one], n) => to(dots[n], paper.x(t), paper.y(one.value(t))));
        marks.setAttribute("d", `M${a.x(1)} 74V262M${b.x(1)} 368V594`);
      },
    };
  },
  "learn-6": (names) => {
    const [paper] = papers(ONE, { to: 20, marks: [0, 5, 10, 15, 20], name: names.time }, [{ to: 6.6, marks: [0, 2, 4, 6], name: names.volts }]);
    const [run, down, side, point] = [line("drawn of-thing"), line("level-with"), line("level-with"), dot()];
    let now = 1;
    return {
      node: [paper.node, goal(paper, FULL, names.battery), run, down, side, point],
      update(_, { kilo, micro }, passed) {
        const long = tau(kilo * 1000, micro * 1e-6);
        now = follow(now, long, passed * 8);
        const at = volts(1, 1, FULL);
        run.setAttribute("d", paper.line(span(0, 1, 90).map((s) => 20 * s * s).map((t) => [t, volts(t, now, FULL)])));
        down.setAttribute("d", `M${paper.x(now)} ${paper.y(at)}V${paper.y(0)}`);
        side.setAttribute("d", `M${paper.x(now)} ${paper.y(at)}H${paper.x(0)}`);
        to(point, paper.x(now), paper.y(at));
        paper.tell([{ time: long, words: `τ = ${show(long, 1)}` }, { value: at, words: "63%" }]);
      },
    };
  },
  "learn-7": (names) => burst(names, { high: BURST.volts, least: BURST.least, drop: ({ store }) => sinks(BURST.amps, BURST.long, store * 1e-6), pulls: names.burst }),
  "practice-0": (names) => {
    const [paper] = papers(ONE, { to: 25, marks: [0, 5, 10, 15, 20, 25], name: names.time }, [{ to: 6.6, marks: [0, 2, 4, 6], name: names.volts }]);
    const long = tau(ASKED.ohms, ASKED.farads);
    const run = graph(paper, span(0, 25, 100).map((t) => [t, volts(t, long, FULL)]), { kind: "drawn of-thing" });
    return { long: 5, node: [paper.node, goal(paper, FULL, names.battery), run.node], update(time, { told }) { run.to(told ? time * 5 : 0.01); paper.tell(told && time * 5 > long ? [{ time: long, words: show(long) }, { value: volts(1, 1, FULL), words: "63%" }] : []); } };
  },
  "practice-2": (names) => burst(names, { high: 6, least: 6 - SERVO.drop, scale: { from: 4.5, to: 6.4, marks: [4.5, 5, 5.5, 6] }, side: names.supply, fails: names.low, drop: ({ told }) => (told ? SERVO.drop : 1), pulls: names.servo }),
};
