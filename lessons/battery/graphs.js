// The lines on paper: how the volts of the four kinds sink, why a hard pull ends sooner, how long a battery lasts, and how a lithium cell is charged.

import { Fade, follow, put, svg, text } from "../drawing/draw.js";
import { TWO as PAPERS, graph, papers } from "../drawing/papers.js";
import { pencil, plate, sheet } from "../drawing/sheet.js";
import { CELL, CHARGED, HOUR, KINDS, LAMPS, PACK, PULLED, hoursOf, show, voltsAt } from "./cell.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word on-paper") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const lay = (node, x, y, width, height) => Object.entries({ x, y, width: Math.max(0, width), height: Math.max(0, height) }).forEach(([name, value]) => node.setAttribute(name, value));

/** An area as high as the mA and as wide as the hours: all that the label promises, and in front the part that one plans with. `of(state)` = { mah, mean, share, quiet }: quiet, it only says how much is taken. */
export function lasting(names, of) {
  const paper = sheet({ left: 130, right: 740, top: 90, foot: 580, across: { to: 20, marks: [0, 5, 10, 15, 20], name: names.hours }, up: { to: 1000, marks: [0, 200, 400, 600, 800, 1000], name: names.mean, at: 40 } });
  const [level, all, usable, words, rest] = [line("goal-line"), svg("rect", { class: "charge spare" }), svg("rect", { class: "charge" }), said("", "start", "sum-word"), said("", "start")];
  let seen = 1000;
  return {
    node: [paper.node, level, all, usable, words, rest],
    update(_, state, passed) {
      const { mah, mean, share = PACK.share, digits = 1, quiet } = of(state);
      for (const one of [all, usable]) one.style.opacity = quiet ? 0 : 1;
      seen = follow(seen, mean, passed * 7);
      const [x, y, foot] = [paper.x(0), paper.y(seen), paper.y(0)];
      const [whole, part] = [hoursOf(mah, 1, seen), hoursOf(mah, share, seen)];
      lay(all, x, y, paper.x(Math.min(20, whole)) - x, foot - y);
      lay(usable, x, y, paper.x(Math.min(20, part)) - x, foot - y);
      const hours = quiet ? "? h" : `${show(hoursOf(mah, share, mean), digits)} h`;
      const beside = !quiet && paper.x(whole) + 20 < 480;
      level.setAttribute("d", quiet ? `M${x} ${y}H740` : "");
      put(words, beside ? paper.x(whole) + 22 : 150, beside ? Math.max(y + 34, 130) : y - 58, hours, "start");
      put(rest, beside ? paper.x(whole) + 22 : 150, beside ? Math.max(y + 74, 170) : y - 20, `${mean} mA`, "start");
      paper.tell([]);
    },
  };
}

/** The four lines on one paper. The chosen one is drawn by a pencil, and a dot on it says how many volts are left when so much is used up. */
export function sinking(names) {
  const paper = sheet({ left: 130, right: 740, top: 90, foot: 580, across: { to: 100, marks: [0, 20, 40, 60, 80, 100], name: names.used }, up: { to: 4.5, marks: [0, 1, 2, 3, 4], name: names.volts, at: 40 } });
  const fade = new Fade([0, paper.y(0)], [0, paper.y(CELL.full)]);
  fade.set(0, 1);
  const own = Object.fromEntries(Object.entries(KINDS).map(([kind, points]) => [kind, graph(paper, points)]));
  const [pen, dot, tells, name, empty] = [pencil(0.8), svg("circle", { class: "here-dot", r: 11 }), plate(), said(), said("", "end")];
  return {
    long: 1,
    node: [paper.node, svg("g", { class: "by-volts", style: `--own: ${fade.paint}` }, fade.node, Object.values(own).map((one) => one.node)), dot, name, empty, pen.node, tells.node],
    update(time, { kind, used, seen }) {
      const share = Math.min(1, time);
      for (const [one, { node, to }] of Object.entries(own)) {
        node.style.opacity = one === kind ? 1 : seen.has(one) ? 0.25 : 0;
        to(one === kind ? share * 100 : 100);
      }
      const line = KINDS[kind];
      const draws = share < 1;
      pen.to(...(draws ? [paper.x(share * 100), paper.y(voltsAt(line, share * 100))] : []));
      const [x, y] = [paper.x(used), paper.y(voltsAt(line, used))];
      dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      dot.style.opacity = draws ? 0 : 1;
      tells.to(Math.max(190, Math.min(690, x)), y - 44, draws ? "" : `${voltsAt(line, used).toFixed(2)} V`);
      put(name, paper.x(45), paper.y(voltsAt(line, 45)) + 62, names[kind]);
      put(empty, paper.x(100) - 12, paper.y(line.at(-1)[1]) + (kind === "alkaline" || kind === "nimh" ? 44 : 34), draws ? "" : names.empty.replace("{n}", String(line.at(-1)[1])), "end");
    },
  };
}

/** One AA pulled softly and pulled hard: the line of the hard pull lies lower, so it is empty sooner. */
export function pulled(names) {
  const paper = sheet({ left: 130, right: 740, top: 90, foot: 580, across: { to: 2800, marks: [0, 500, 1000, 1500, 2000, 2500], name: names.gave }, up: { from: 0.6, to: 1.6, marks: [0.6, 0.8, 1, 1.2, 1.4, 1.6], name: names.volts, at: 40 } });
  const own = [[KINDS.alkaline, PULLED.soft], [PULLED.hard.line, PULLED.hard]].map(([points, { mah }], n) => ({ mah, line: graph(paper, points.map(([used, volts]) => [(used / 100) * mah, volts]), { kind: n ? "drawn of-thing" : "drawn volts-line" }), dot: svg("circle", { class: "here-dot", r: 11, cx: paper.x(mah), cy: paper.y(0.8) }), says: said(String(mah), n ? "end" : "start") }));
  put(own[0].says, paper.x(2470) + 14, paper.y(0.8) - 20, "2470", "start");
  put(own[1].says, paper.x(2120) - 6, paper.y(0.8) + 40, "2120", "end");
  const [soft, hard, empty] = [text(paper.x(1250), paper.y(1.26) - 34, names.soft, { class: "beside-word on-paper" }), text(paper.x(800), paper.y(1.16) + 62, names.hard, { class: "beside-word on-paper" }), text(paper.x(0) + 14, paper.y(0.8) + 34, names.here_empty, { class: "beside-word on-paper", "text-anchor": "start" })];
  return {
    long: 1,
    node: [paper.node, line("goal-line", `M130 ${paper.y(0.8)}H740`), own.map((one) => one.line.node), own.map((one) => one.dot), own.map((one) => one.says), soft, hard, empty],
    update(time) {
      const at = Math.min(1, time) * PULLED.soft.mah;
      for (const { mah, line: drawn, dot, says } of own) {
        drawn.to(Math.min(mah, at));
        dot.style.opacity = says.style.opacity = at >= mah ? 1 : 0;
      }
    },
  };
}

/** Volts and amperes while a lithium cell is charged. Until the learner has guessed it stands still where 4.2 V are reached. */
export function charging(names) {
  const across = { to: 80, marks: [0, 20, 40, 60, 80], name: names.minutes };
  const [volts, amps] = papers(PAPERS, across, [{ from: 3, to: 4.4, marks: [3, 3.6, 4.2], name: names.volts_cell }, { to: 3, marks: [0, 1, 2, 3], name: names.amps }]);
  const fade = new Fade([0, volts.y(3)], [0, volts.y(CELL.full)]);
  fade.set(0.7, 1);
  const [up, down] = [graph(volts, CHARGED.volts), graph(amps, CHARGED.current, { kind: "drawn ink-line" })];
  const [full, says, first, second] = [line("goal-line", `M130 ${volts.y(CELL.full)}H740`), said("", "start", "sum-word"), said("", "middle"), said("", "middle")];
  return {
    long: 4,
    node: [svg("g", { class: "no-zero" }, volts.node), amps.node, svg("g", { class: "by-volts", style: `--own: ${fade.paint}` }, fade.node, full, up.node), down.node, line("zero-line", `M130 ${amps.y(0)}H740`), first, second, says],
    update(time, { tried }) {
      const at = tried ? Math.min(CHARGED.ends, CHARGED.holds * 0.75 + (time / 2.6) * (CHARGED.ends - CHARGED.holds * 0.75)) : Math.min(CHARGED.holds, (time / 2) * CHARGED.holds);
      up.to(at);
      down.to(at);
      put(first, volts.x(27), amps.y(2.8) + 44, names.same_amps);
      put(second, volts.x(67), volts.y(4.2) + 44, tried && at > 60 ? names.same_volts : "");
      put(says, volts.x(CHARGED.holds) + 14, amps.y(1.5), !tried && at >= CHARGED.holds ? "?" : "", "start");
    },
  };
}
export const HOURS = { learn: ({ mean }) => ({ mah: PACK.label, mean }), practice: ({ told }) => ({ mah: LAMPS.label, mean: LAMPS.mean, quiet: !told }), build: ({ told }) => ({ mah: HOUR.mah, mean: HOUR.amps * 1000, share: 1, digits: 0, quiet: !told }) };
