// The lines over time: a winding that is hot within a minute and a housing that takes many, and how long an overload may last. And what gives in at which temperature.

import { follow, svg, text } from "../drawing/draw.js";
import { thermometer } from "../drawing/heat.js";
import { ONE, TWO, graph, papers, span } from "../drawing/papers.js";
import { MOTOR, bears, motorAt, pushes, show } from "./heat.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const LASTS = 30; // s on the paper of the overload

export const SCENES = {
  "learn-6": (names) => {
    const up = { to: 150, marks: [0, 25, 75, 125], name: "" };
    const [a] = papers([TWO[0]], { to: 60, marks: [0, 15, 30, 45, 60], show: () => "", name: "" }, [{ ...up, name: names.first }]);
    const [b] = papers([TWO[1]], { to: 60, marks: [0, 15, 30, 45, 60], name: names.across }, [{ ...up, name: names.hour }]);
    const all = [[a, 1], [b, 60]].map(([paper, many]) => ({ paper, many, housing: line("drawn supposed housing-line"), winding: line("drawn of-thing"), limit: line("least-line", `M${paper.x(0)} ${paper.y(MOTOR.most)}H740`) }));
    const says = ["winding", "housing"].map((one) => text(732, 0, names.places[one], { class: "goal-word", "text-anchor": "end" }));
    let now = 5;
    return {
      node: [a.node, b.node, all.map((one) => [one.limit, one.housing, one.winding]), says],
      update(_, { load }, passed) {
        now = follow(now, load, passed * 8);
        const end = motorAt(3600, now);
        says[0].setAttribute("y", b.y(end.winding) - 14);
        says[1].setAttribute("y", b.y(end.housing) + 36);
        for (const { paper, many, housing, winding } of all) {
          const points = span(0, 60, 120).map((t) => [t, motorAt(t * many, now)]);
          housing.setAttribute("d", paper.line(points.map(([t, one]) => [t, one.housing])));
          winding.setAttribute("d", paper.line(points.map(([t, one]) => [t, one.winding]), says));
        }
      },
    };
  },
  "learn-7": (names) => {
    const [paper] = papers(ONE, { to: LASTS, marks: [0, 5, 10, 15, 20, 25, 30], name: names.time }, [{ to: 2, marks: [0, 0.5, 1, 1.5, 2], show: (v) => `${v * 100}%`, name: names.share }]);
    const run = line("drawn of-thing");
    const dot = svg("circle", { class: "chart-dot", r: 10 });
    let now = 2;
    return {
      node: [svg("clipPath", { id: "share-inside" }, svg("rect", { x: 130, y: 74, width: 610, height: 520 })), paper.node, line("least-line", `M${paper.x(0)} ${paper.y(1)}H740`), svg("g", { "clip-path": "url(#share-inside)" }, run), dot],
      update(_, { times }, passed) {
        now = follow(now, times, passed * 8);
        run.setAttribute("d", paper.line(span(0, LASTS, 150).map((t) => [t, now ** 2 * (1 - Math.exp(-t / MOTOR.quick))])));
        const long = bears(now);
        const seen = long < LASTS;
        dot.style.opacity = seen ? 1 : 0;
        if (seen) dot.setAttribute("transform", `translate(${paper.x(long)} ${paper.y(1)})`);
        paper.tell(seen ? [{ time: long, words: `${show(bears(times))} s` }] : []);
      },
    };
  },
  "learn-9": (names) => {
    const meter = thermometer({ x: 110, foot: 610, tall: 440, low: 0, high: 180, limit: 200 });
    meter.node.querySelector(".limit-mark").remove();
    meter.node.querySelector(".limit-words").remove();
    meter.node.querySelector(".too-hot").remove();
    const rows = names.gives.map(([degrees, words], n) => ({ degrees, node: svg("g", { class: "gives-row" }, svg("rect", { class: "gives-back", x: 210, y: 560 - n * 90, width: 560, height: 74, rx: 10 }), text(232, 607 - n * 90, `${degrees} °C`, { class: "gives-degrees", "text-anchor": "start" }), text(356, 606 - n * 90, words, { class: "gives-words", "text-anchor": "start" })) }));
    let now = 25;
    return {
      node: [meter.node, rows.map((one) => one.node)],
      update(_, { heated }, passed) {
        now = follow(now, heated, passed * 6);
        meter.show(now);
        for (const { degrees, node } of rows) node.classList.toggle("gives", now >= degrees - 0.3);
      },
    };
  },
  "practice-3": (names) => {
    const [paper] = papers(ONE, { to: 12, marks: [0, 2, 4, 6, 8, 10, 12], name: names.time }, [{ to: 4, marks: [0, 1, 2, 3, 4], show: (v) => `${v * 100}%`, name: names.share }]);
    const all = pushes(3, 1.5, 1, 5).filter(([t]) => t <= 12);
    const first = line("drawn of-thing", paper.line(all.filter(([t]) => t <= 1.5)));
    const run = graph(paper, all, { kind: "drawn of-thing" });
    return { long: 5, node: [paper.node, line("least-line", `M${paper.x(0)} ${paper.y(1)}H740`), first, run.node], update: (time, { tried }) => run.to(tried ? time * 2.4 : 0.01) };
  },
};
