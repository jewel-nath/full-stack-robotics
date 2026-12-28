// What stands on the paper on each screen: a line that runs towards its goal, and how much is left to it.

import { cup } from "../drawing/cup.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { ONE, graph, papers, span } from "../drawing/papers.js";
import { plate } from "../drawing/sheet.js";
import { ASKED, COASTS, COOLS, MEASURED, RISES, SCALES, SENSOR, SPEED, TEA, falls, inSteps, left, show, smoothed, teaAt } from "./rest.js";

const LOW = [{ top: 236, foot: 594 }]; // with a cup above it
const minutes = (names, to = 60) => ({ to, marks: [0, 15, 30, 45, 60].filter((one) => one <= to), name: names.minutes });
const degrees = (names) => ({ to: 90, marks: [0, 25, 40, 55, 85], name: names.degrees });
const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const goal = (paper, value, words, below = false) => [line("goal-line", `M${paper.x(0)} ${paper.y(value)}H740`), text(732, paper.y(value) + (below ? 34 : -13), words, { class: "goal-word", "text-anchor": "end" })];
const dot = () => svg("circle", { class: "chart-dot", r: 10 });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
/** A ruler that lies along a line at one point: `slope` in units of the picture. */
const along = (x, y, slope, long = 80) => { const wide = long / Math.hypot(1, slope); const back = Math.min(wide, x - 130); return `M${x - back} ${y - slope * back}L${x + wide} ${y + slope * wide}`; };

/** The cup above the paper of the tea. */
function table(names) {
  const [paper] = papers(LOW, minutes(names), [degrees(names)]);
  const [own, says] = [cup(), plate()];
  return { paper, own, says, node: [paper.node, goal(paper, TEA.room, names.room, true), svg("g", { transform: "translate(560 168)" }, own.node), says.node] };
}

export const SCENES = {
  "learn-0": (names) => {
    const { paper, own, says, node } = table(names);
    const tea = graph(paper, span(0, 60).map((t) => [t, teaAt(t)]), { kind: "drawn of-thing" });
    const known = line("drawn of-thing", paper.line(span(0, 15).map((t) => [t, teaAt(t)])));
    const point = dot();
    return {
      long: 6, node: [node, known, tea.node, point],
      update(time, { tried }, passed) {
        const t = tried ? 15 + (time / 6) * 45 : 15;
        tea.to(t);
        to(point, paper.x(t), paper.y(teaAt(t)));
        own.steam(((teaAt(t) - TEA.room) / 60) * 4, passed);
        says.to(395, 118, `${show(teaAt(t), 0)} °C`);
        paper.tell([{ time: t, words: show(t, 0) }]);
      },
    };
  },
  "learn-1": (names) => {
    const { paper, own, says, node } = table(names);
    const all = line("drawn of-thing", paper.line(span(0, 60).map((t) => [t, teaAt(t)])));
    const [gap, ruler, point] = [line("rest-bar"), line("slope-line"), dot()];
    let now = 0;
    return {
      node: [node, all, gap, ruler, point],
      update(_, { time }, passed) {
        now = follow(now, time, passed * 8);
        const [x, y] = [paper.x(now), paper.y(teaAt(now))];
        gap.setAttribute("d", `M${x} ${y}V${paper.y(TEA.room)}`);
        ruler.setAttribute("d", along(x, y, (falls(now) * (paper.y(0) - paper.y(1))) / (paper.x(1) - paper.x(0))));
        to(point, x, y);
        own.steam(((teaAt(now) - TEA.room) / 60) * 4, passed);
        says.to(395, 118, `${show(teaAt(now), 0)} °C`);
        paper.tell([{ time, words: String(time) }]);
      },
    };
  },
  "learn-2": (names) => {
    const [paper] = papers(ONE, minutes(names), [{ to: 66, marks: [0, 15, 30, 45, 60], name: names.over }]);
    const all = line("drawn of-thing", paper.line(span(0, 60).map((t) => [t, teaAt(t) - TEA.room])));
    const steps = [0, 15, 30, 45, 60].map((t) => ({ t, rest: teaAt(t) - TEA.room }));
    const bars = steps.map(({ t, rest }) => [line("rest-bar", `M${paper.x(t)} ${paper.y(0)}V${paper.y(rest)}`), text(paper.x(t) + (t === 60 ? -14 : 18), paper.y(rest) - (t === 60 ? 36 : t === 45 ? 46 : t ? 16 : 10), `${show(rest, 2)} °C`, { class: "sum-word", "text-anchor": t === 60 ? "end" : "start" })]);
    const halves = steps.slice(1).map(({ t }, n) => text(paper.x(t - 7.5), paper.y(steps[n].rest * 0.32) + 8, "÷ 2", { class: "half-word" }));
    return {
      long: 5, node: [paper.node, all, bars, halves],
      update(time) {
        bars.forEach((pair, n) => pair.forEach((one) => (one.style.opacity = time >= n ? 1 : 0)));
        halves.forEach((one, n) => (one.style.opacity = time >= n + 0.5 ? 1 : 0));
      },
    };
  },
  "learn-3": (names) => {
    const [paper] = papers(ONE, { to: 5, marks: [0, 1, 2, 3, 4, 5], show: () => "", name: names.clock }, [{ to: 1.12, marks: [0, 1], show: () => "", name: "" }]);
    const times = span(0, 5, 80);
    const [run, end, gaps] = [line(), line("goal-line"), line("gap-lines")];
    const [what, where] = [text(0, 0, "", { class: "sum-word" }), text(0, 0, "", { class: "goal-word" })];
    let now = 0;
    return {
      node: [paper.node, gaps, end, run, what, where],
      update(_, { flip }, passed) {
        now = follow(now, flip ? 1 : 0, passed * 4);
        if (Math.abs(now - flip) < 0.004) now = Number(flip);
        const at = (t) => now + (1 - 2 * now) * left(t, 1);
        const last = paper.y(now);
        run.setAttribute("class", `drawn ${now < 0.5 ? "of-thing" : ""}`);
        run.setAttribute("d", paper.line(times.map((t) => [t, at(t)])));
        end.setAttribute("d", `M${paper.x(0)} ${last}H740`);
        gaps.setAttribute("d", span(0.25, 4.75, 18).map((t) => `M${paper.x(t)} ${paper.y(at(t))}V${last}`).join(""));
        put(what, 440, paper.y(0.56), now > 0.04 && now < 0.96 ? "" : flip ? names.robot : names.tea);
        put(where, 732, now < 0.5 ? last + 36 : last - 13, now > 0.04 && now < 0.96 ? "" : flip ? names.full : names.room, "end");
      },
    };
  },
  "learn-4": (names) => {
    const [paper] = papers(ONE, { to: 1, marks: [0, 0.2, 0.4, 0.6, 0.8, 1], name: names.time }, [{ to: 2.2, marks: [0, 0.5, 1, 1.5, 2], name: names.speed }]);
    const [run, ruler, down, side, point, end] = [line(), line("slope-line"), line("level-with"), line("level-with"), dot(), dot()];
    let now = 0.2;
    return {
      node: [paper.node, goal(paper, SPEED.full, names.full), run, down, side, ruler, point, end],
      update(_, { tau }, passed) {
        now = follow(now, tau, passed * 8);
        const part = SPEED.full * (1 - left(1, 1));
        run.setAttribute("d", paper.line(span(0, 1, 90).map((t) => [t, SPEED.full * (1 - left(t, now))])));
        ruler.setAttribute("d", paper.line([[0, 0], [now, SPEED.full]]));
        down.setAttribute("d", `M${paper.x(now)} ${paper.y(SPEED.full)}V${paper.y(0)}`);
        side.setAttribute("d", `M${paper.x(now)} ${paper.y(part)}H${paper.x(0)}`);
        to(point, paper.x(now), paper.y(part));
        to(end, paper.x(now), paper.y(SPEED.full));
        paper.tell([{ time: tau, words: `τ = ${show(tau, 2)}` }, { value: part, words: "63%" }]);
      },
    };
  },
  "learn-5": (names) => {
    const [paper] = papers(ONE, { to: 1, marks: [0, 1], show: (v) => (v ? "τ" : "0"), squares: [0, 0.25, 0.5, 0.75, 1], name: names.time }, [{ to: 1.08, marks: [0, 0.25, 0.5, 0.75, 1], show: (v) => `${v * 100}%`, name: names.rest }]);
    const smooth = line("drawn supposed", paper.line(span(0, 1).map((t) => [t, left(t, 1)])));
    const [run, corners, point] = [line("drawn thin of-thing"), svg("g"), dot()];
    let made = 0;
    return {
      node: [paper.node, smooth, text(paper.x(0.62), paper.y(0.66), names.truth, { class: "goal-word", "text-anchor": "start" }), run, corners, point],
      update(_, { steps }) {
        if (made !== steps) {
          made = steps;
          const points = Array.from({ length: steps + 1 }, (_, n) => [n / steps, (1 - 1 / steps) ** n]);
          run.setAttribute("d", paper.line(points));
          corners.replaceChildren(...(steps > 20 ? [] : points.slice(1, -1).map(([t, v]) => svg("circle", { class: "corner-dot", cx: paper.x(t), cy: paper.y(v), r: 6 }))));
          to(point, paper.x(1), paper.y(inSteps(steps)));
        }
        paper.tell([{ value: inSteps(steps), words: `${show(100 * inSteps(steps), 1)}%` }]);
      },
    };
  },
  "learn-6": (names) => {
    const [paper] = papers(ONE, { to: 5, marks: [0, 1, 2, 3, 4, 5], show: (v) => (v ? `${v}τ` : "0"), name: names.time }, [{ to: 1.08, marks: [0, 0.25, 0.5, 0.75, 1], show: (v) => `${v * 100}%`, name: names.rest }]);
    const all = line("drawn of-thing", paper.line(span(0, 5).map((t) => [t, left(t, 1)])));
    const [bar, point] = [line("rest-bar"), dot()];
    let now = 1;
    return {
      node: [paper.node, all, bar, point],
      update(_, { taus }, passed) {
        now = follow(now, taus, passed * 8);
        bar.setAttribute("d", `M${paper.x(now)} ${paper.y(0)}V${paper.y(left(now, 1))}`);
        to(point, paper.x(now), paper.y(left(now, 1)));
        paper.tell([{ time: taus, words: taus ? `${show(taus)}τ` : "0" }]);
      },
    };
  },
  "learn-7": (names) => {
    const own = Object.fromEntries(Object.entries(SCALES).map(([name, { tau }]) => {
      const rises = name === "motor" || name === "winding";
      const [paper] = papers(ONE, { to: 5, marks: [0, 1, 2, 3, 4, 5], show: (v) => show(v * tau, 1), name: names.scales[name] }, [{ to: 1.12, marks: [0, 0.5, 1], show: (v) => `${v * 100}%`, name: names.parts[name] }]);
      const run = graph(paper, span(0, 5, 80).map((t) => [t, rises ? 1 - left(t, 1) : left(t, 1)]), { kind: `drawn ${name === "motor" ? "" : "of-thing"}` });
      const [mark, point] = [line("level-with", `M${paper.x(1)} ${paper.y(0)}V${paper.y(1)}`), dot()];
      return [name, { node: svg("g", {}, paper.node, mark, text(paper.x(1), paper.y(1) - 18, "τ", { class: "sum-word" }), run.node, point), paper, run, point }];
    }));
    return {
      long: 5, node: Object.values(own).map((one) => one.node),
      update(time, { which }) {
        for (const [name, one] of Object.entries(own)) one.node.style.display = name === which ? "" : "none";
        const { paper, run, point } = own[which];
        run.to(time);
        to(point, paper.x(time), paper.y(run.value(Math.max(0.001, time))));
      },
    };
  },
  "learn-8": smoothing,
  "learn-9": (names) => {
    const [paper] = papers(ONE, { to: 2, marks: [0, 0.5, 1, 1.5, 2], name: names.time }, [{ to: 1.15, marks: [0, 0.25, 0.5, 0.75, 1], name: names.speed }]);
    const run = line("drawn", paper.line(span(0, 2, 90).map((t) => [t, 1 - left(t, MEASURED.tau)])));
    const [down, side, point] = [line("level-with"), line("level-with"), dot()];
    let now = 1;
    return {
      node: [paper.node, goal(paper, 1, names.full), run, down, side, point],
      update(_, { find }, passed) {
        now = follow(now, find, passed * 10);
        const [x, y] = [paper.x(now), paper.y(1 - left(now, MEASURED.tau))];
        down.setAttribute("d", `M${x} ${y}V${paper.y(0)}`);
        side.setAttribute("d", `M${x} ${y}H${paper.x(0)}`);
        to(point, x, y);
        paper.tell([{ time: find, words: `${show(find)} s` }, { value: 1 - left(find, MEASURED.tau), words: show(1 - left(find, MEASURED.tau), 2) }]);
      },
    };
  },
  "learn-10": (names) => {
    const [paper] = papers(ONE, { to: 5, marks: [0, 1, 2, 3, 4, 5], name: names.time }, [{ to: 2.2, marks: [0, 0.5, 1, 1.5, 2], name: names.speed }]);
    const slow = (t) => Math.max(0, COASTS.start * (1 - t / COASTS.stops));
    const bent = line("drawn supposed", paper.line(span(0, 5).map((t) => [t, COASTS.start * left(t, 1)])));
    const straight = line("drawn supposed", paper.line([0, COASTS.stops, 5].map((t) => [t, slow(t)])));
    const real = graph(paper, [0, COASTS.stops, 5].map((t) => [t, slow(t)]), { kind: "drawn of-thing" });
    const marks = [text(paper.x(3.1), paper.y(0.2), "A", { class: "sum-word" }), text(paper.x(1.05), paper.y(1.15), "B", { class: "sum-word" })];
    return { long: 5, node: [paper.node, bent, straight, real.node, marks], update: (time, { tried }) => ((real.node.style.opacity = tried ? 1 : 0), real.to(time)) };
  },

  "practice-0": (names) => {
    const [paper] = papers(ONE, { to: 40, marks: [0, 10, 20, 30, 40], name: names.minutes }, [{ to: 90, marks: [0, 20, 50, 80], name: names.degrees }]);
    const at = (t) => teaAt(t, ASKED);
    const known = line("drawn of-thing", paper.line(span(0, ASKED.half).map((t) => [t, at(t)])));
    const rest = graph(paper, span(0, 40).map((t) => [t, at(t)]), { kind: "drawn of-thing" });
    return {
      long: 5, node: [paper.node, goal(paper, ASKED.room, names.room, true), known, rest.node],
      update(time, { told }) {
        rest.to(told ? 10 + time * 6 : 10);
        paper.tell(told && time > 3.4 ? [{ time: ASKED.at, words: "30" }, { value: at(ASKED.at), words: show(at(ASKED.at)) }] : []);
      },
    };
  },
  "practice-1": (names) => {
    const [paper] = papers(ONE, { to: 3, marks: [0, 0.5, 1, 1.5, 2, 2.5, 3], name: names.time }, [{ to: 1.12, marks: [0, 0.5, 1], show: (v) => `${v * 100}%`, name: names.parts.motor }]);
    const run = graph(paper, span(0, 3, 90).map((t) => [t, 1 - left(t, RISES)]));
    return { long: 5, node: [paper.node, goal(paper, 1, names.full), run.node], update: (time, { tried }) => run.to(tried ? RISES + time * 0.54 : RISES) };
  },
  "practice-2": (names) => {
    const [paper] = papers(ONE, { to: 40, marks: [0, 10, 20, 30, 40], name: names.minutes }, [{ to: 55, marks: [0, 10, 20, 30, 40, 50], name: names.over }]);
    const run = graph(paper, span(0, 40).map((t) => [t, COOLS.over * left(t, COOLS.tau)]), { kind: "drawn of-thing" });
    return { long: 5, node: [paper.node, run.node], update: (time, { told }) => run.to(told ? time * 8 : 0.01) };
  },
  "practice-3": smoothing,
};

/** A trembling distance sensor that suddenly sees a wall, and what the smoothing makes of it. */
function smoothing(names) {
  const [paper] = papers(ONE, { to: SENSOR.long, marks: [0, 2, 4, 6, 8], name: names.time }, [{ to: 120, marks: [0, 50, 100], name: names.distance }]);
  const [raw, out] = [line("raw-line"), line()];
  let made = 0;
  return {
    node: [paper.node, raw, out, text(paper.x(4.4), paper.y(50) + 62, names.raw, { class: "goal-word", "text-anchor": "start" })],
    update(_, { share }) {
      if (made === share) return;
      made = share;
      const all = smoothed(share / 100);
      raw.setAttribute("d", paper.line(all.map(({ time, read }) => [time, read])));
      out.setAttribute("d", paper.line(all.map(({ time, out: value }) => [time, value])));
    },
  };
}
