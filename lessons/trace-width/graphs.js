// The lines on paper: how wide a trace has to be, how it warms while a motor is blocked, how warm a neck is along its way, and how many volts arrive.

import { follow, put, svg, text } from "../drawing/draw.js";
import { graph, span } from "../drawing/papers.js";
import { sheet } from "../drawing/sheet.js";
import { AMPS, FEED, NECK, READ, THIN, WARMING, neckAt, show, warmer, wideFor } from "./trace.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word on-paper") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const dot = () => svg("circle", { class: "here-dot", r: 11 });
const put_ = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const upto = (all) => Array.from({ length: all + 1 }, (_, n) => n);

/** mm of width over A, for as many °C as the learner allows, outside and inside a board. */
export function widths(names) {
  const [MOST, HIGH] = [10, 8];
  const paper = sheet({ left: 130, right: 740, top: 74, foot: 560, across: { to: MOST, marks: [0, 2, 4, 6, 8, 10], squares: upto(MOST), name: names.amps }, up: { to: HIGH, marks: [0, 2, 4, 6, 8], squares: upto(HIGH), name: names.wide, at: 40 } });
  const lines = { outside: line("drawn of-thing"), inside: line("drawn of-thing") };
  const words = { outside: said(), inside: said() };
  const [guide, here] = [line("goal-line"), dot()];
  let now;
  return {
    node: [paper.node, Object.values(lines), Object.values(words), guide, here, text(435, 688, names.tentative, { class: "note-word" })],
    update(_, { amps, degrees, where }, passed) {
      now = now ? { amps: follow(now.amps, amps, passed * 9), degrees: follow(now.degrees, degrees, passed * 9) } : { amps, degrees };
      for (const [name, one] of Object.entries(lines)) {
        const points = span(0, MOST).map((x) => [x, x ? wideFor(x, now.degrees, undefined, name) : 0]);
        const n = points.findIndex(([, wide]) => wide > HIGH);
        const seen = n < 0 ? points : points.slice(0, n);
        if (n > 0) seen.push([points[n - 1][0] + ((HIGH - points[n - 1][1]) / (points[n][1] - points[n - 1][1])) * (points[n][0] - points[n - 1][0]), HIGH]);
        one.setAttribute("d", paper.line(seen));
        one.classList.toggle("faint", name !== where);
        const [x, y] = seen.at(-1);
        const inside = name === "inside";
        put(words[name], Math.min(728, paper.x(x) + (inside ? -14 : -8)), Math.max(106, paper.y(y) + (inside ? 26 : 48)), names[name], "end");
      }
      const need = wideFor(now.amps, now.degrees, undefined, where);
      const [x, y] = [paper.x(now.amps), paper.y(Math.min(HIGH, need))];
      guide.setAttribute("d", `M${x} 560V${y}H130`);
      put_(here, x, y);
      here.style.opacity = need > HIGH ? 0 : 1;
      const goal = wideFor(amps, degrees, undefined, where);
      paper.tell([{ time: now.amps, words: `${show(amps, 1)} A` }, { value: Math.min(HIGH, need), words: `${show(goal, 1)}${need > HIGH ? " ↑" : ""}` }]);
    },
  };
}

/** A thin trace while the motor is blocked: the first seconds, or five minutes. */
export function warmingUp(names) {
  const LASTS = { first: 10, long: 300 }; // s
  const ends = warmer(AMPS, THIN);
  const views = Object.fromEntries(Object.entries({ first: [0, 2, 4, 6, 8, 10], long: [0, 60, 120, 180, 240, 300] }).map(([name, marks]) => {
    const paper = sheet({ left: 130, right: 740, top: 90, foot: 560, across: { to: LASTS[name], marks, name: names.seconds }, up: { to: 30, marks: [0, 10, 20, 30], squares: [0, 5, 10, 15, 20, 25, 30], name: names.degrees, at: 40 } });
    const own = graph(paper, WARMING.filter(([at]) => at <= LASTS[name]), { kind: "drawn of-thing" });
    return [name, { paper, own, node: svg("g", {}, paper.node, line("goal-line", `M130 ${paper.y(ends)}H740`), own.node) }];
  }));
  const [here, says] = [dot(), said("", "end")];
  put(says, 730, views.long.paper.y(ends) - 14, names.line_says.replace("{n}", show(ends, 0)), "end");
  return {
    long: 3,
    node: [Object.values(views).map((one) => one.node), says, here, text(435, 688, names.computed, { class: "note-word" })],
    update(time, { spell }) {
      for (const [name, one] of Object.entries(views)) one.node.style.display = name === spell ? "" : "none";
      const { paper, own } = views[spell];
      const at = Math.min(1, time / 2.6) * LASTS[spell];
      const degrees = own.value(at);
      own.to(at);
      put_(here, paper.x(at), paper.y(degrees));
      paper.tell([{ time: at, words: `${show(at, 0)} s` }, { value: degrees, words: show(degrees, 0) }]);
    },
  };
}

/** How warm each mm is of a wide trace with a neck. The paper stands under the trace, with the same millimetres. */
export function along(names) {
  const paper = sheet({ left: 100, right: 700, top: 286, foot: 586, across: { from: -15, to: 15, marks: [-15, -10, -5, 0, 5, 10, 15], show: (mm) => String(Math.abs(mm)), name: names.place }, up: { to: 40, marks: [0, 10, 20, 30, 40], name: names.degrees, at: 40 } });
  const all = warmer(AMPS, NECK);
  const [own, says] = [line("drawn of-thing"), said("", "middle", "sum-word")];
  const name = said("", "end");
  put(name, 692, paper.y(all) - 12, names.along, "end");
  return {
    node: [paper.node, line("goal-line", `M100 ${paper.y(all)}H700`), name, own, says],
    show(long, tried, goal) {
      const inside = span(-long / 2, long / 2, 40).map((from) => [from, neckAt(long, from)]);
      own.setAttribute("d", tried ? paper.line([[-15, 0], ...inside, [15, 0]]) : "");
      const peak = neckAt(goal);
      const now = neckAt(long);
      put(says, 400, tried ? paper.y(peak < 16 ? now : now / 2) - (peak < 16 ? 18 : 0) : paper.y(14), tried ? `${show(peak, peak < 1 ? 1 : 0)} °C` : "? °C");
    },
  };
}

/** The volts along a long supply, and what is left for the sensor at its end. `left(wide)` is what arrives. */
export function arriving(names, left) {
  const paper = sheet({ left: 130, right: 740, top: 250, foot: 586, across: { to: 30, marks: [0, 10, 20, 30], squares: [0, 5, 10, 15, 20, 25, 30], name: names.from_start }, up: { from: 4.6, to: 5, marks: [4.6, 4.7, 4.8, 4.9, 5], show: (volts) => volts.toFixed(1), name: names.volts, at: 40 } });
  const least = FEED.volts * (1 - FEED.may);
  const [strip, own, here, limit] = [svg("rect", { class: "copper-cut" }), line("drawn"), dot(), said("", "start")];
  const box = svg("rect", { class: "part-dark", x: 660, y: 60, width: 100, height: 90, rx: 10 });
  put(limit, 142, paper.y(least) + 34, names.may_lose, "start");
  let now = 0.25;
  return {
    node: [strip, box, text(710, 178, names.sensor, { class: "beside-word" }), text(66, 112, "5 V", { class: "sum-word on-stage" }), paper.node, line("goal-line", `M130 ${paper.y(least)}H740`), limit, own, here],
    update(_, { feed }, passed) {
      now = follow(now, feed, passed * 9);
      const volts = left(now);
      const high = now * 20;
      for (const [name, value] of Object.entries({ x: 120, y: 105 - high / 2, width: 540, height: high })) strip.setAttribute(name, value);
      own.setAttribute("d", paper.line([[0, FEED.volts], [30, volts]]));
      own.classList.toggle("too-few", left(feed) < least - 1e-9);
      own.classList.toggle("of-thing", left(feed) >= least - 1e-9);
      put_(here, paper.x(30), paper.y(volts));
      paper.tell([{ value: volts, words: left(feed).toFixed(2) }]);
    },
  };
}

/** Practice: two lines to read a width from. After the right answer a dashed way shows how. */
export function reading(names) {
  const paper = sheet({ left: 130, right: 740, top: 90, foot: 586, across: { to: 5, marks: upto(5), squares: upto(10).map((n) => n / 2), name: names.amps }, up: { to: 3, marks: [0, 1, 2, 3], squares: upto(15).map((n) => n / 5), name: names.wide, at: 40 } });
  const lines = [10, 20].map((degrees) => {
    const points = span(0, 5).map((x) => [x, x ? wideFor(x, degrees) : 0]);
    const [x, y] = [4.4, wideFor(4.4, degrees)];
    return [line(`drawn of-thing ${degrees === READ.degrees ? "" : "slim"}`, paper.line(points)), text(paper.x(x) + 8, paper.y(y) + (degrees === 10 ? -26 : 56), `${degrees} °C`, { class: "beside-word on-paper", "text-anchor": degrees === 10 ? "end" : "start" })];
  });
  const guide = line("goal-line", `M${paper.x(READ.amps)} 586V${paper.y(wideFor(READ.amps, READ.degrees))}H130`);
  return {
    node: [paper.node, lines, guide],
    update: (_, { told }) => (guide.style.opacity = told ? 1 : 0),
  };
}
