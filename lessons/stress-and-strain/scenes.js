// Strips that are pulled: how the pull is shared out over the squares of a cut, how much longer a thing gets, and the line that says where it no longer comes back.

import { bar, hanging, wall, weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance } from "../drawing/force.js";
import { ONE, papers, span } from "../drawing/papers.js";
import { LONGER, MADE, PART, ROD, STRIP, TIE, curve, longer, show, stays, strain, stress } from "./stress.js";

const line = (kind = "drawn", d = "") => svg("path", { class: kind, d });
const dot = (r = 10) => svg("circle", { class: "chart-dot", r });
const to = (node, x, y) => node.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const beam = (x, y, wide) => svg("rect", { class: "wood", x: x - wide / 2, y: y - 30, width: wide, height: 30, rx: 4 });
const percent = (most, marks, name) => ({ to: most, marks, show: (v) => show(v, 2), name });

/** A strip that hangs with a weight on it, and tears. `layers` draws the lines of a print: along the pull or across it. */
function strip({ x, top, long, wide, along = 0, across = 0 }) {
  const [upper, lower, load] = [bar({ high: wide, along, across }), bar({ high: wide, along, across: Math.round(across / 2) }), weight()];
  let fallen = 0;
  return {
    node: svg("g", {}, upper.node, lower.node, load.node),
    set(words, torn, passed, size = 1) {
      fallen = torn ? Math.min(150, fallen + passed * 420) : 0;
      const half = long * 0.55;
      const cut = torn ? half : long;
      upper.set([[x, top], [x, top + cut / 2], [x, top + cut]]);
      lower.node.style.opacity = torn ? 1 : 0;
      if (torn) lower.set([[x, top + half + 12 + fallen], [x, top + long + 12 + fallen]]);
      load.set(x, top + long + (torn ? 12 + fallen : 0), words, size);
    },
  };
}

/** A strip that is cut: on each square millimetre of the cut there is one arrow. Below it the cut from its end. `of(state)` says the pull in N and its width and thickness in mm. */
function shared(names, of) {
  const [X, TOP, CUT, MM] = [410, 70, 210, 26];
  const [front, end] = [bar({ high: 1 }), svg("path", { class: "cells" })];
  const pulls = Array.from({ length: 20 }, () => arrow("load"));
  const [across, words, cells] = [distance(), said("", "middle", "sum-word on-stage"), svg("path", { class: "cell-lines" })];
  let seen = null;
  return {
    node: [beam(X, TOP, 600), front.node, line("goal-line", `M100 ${CUT}H720`), pulls.map((one) => one.node), end, cells, across.node, text(X, 430, names.end, { class: "beside-word" }), words],
    update(_, state, passed) {
      const { newtons, wide, thick, quiet } = of(state);
      seen = seen === null ? wide : follow(seen, wide, passed * 8);
      const half = (seen * MM) / 2;
      const each = stress(newtons, wide, thick);
      front.body.setAttribute("d", `M${X - half} ${TOP}V${CUT}H${X + half}V${TOP}Z`);
      pulls.forEach((one, n) => one.set(X - (wide * MM) / 2 + (n + 0.5) * MM, CUT, 0, n < wide ? 14 + Math.min(100, each * 2.4) : 0));
      const [left, foot] = [X - half, 470];
      end.setAttribute("d", `M${left} ${foot}h${2 * half}v${thick * MM}h${-2 * half}Z`);
      cells.setAttribute("d", [...Array.from({ length: Math.max(0, wide - 1) }, (_, n) => `M${left + (n + 1) * (2 * half) / wide} ${foot}v${thick * MM}`), ...Array.from({ length: thick - 1 }, (_, n) => `M${left} ${foot + (n + 1) * MM}h${2 * half}`)].join(""));
      across.set(left, left + 2 * half, foot + thick * MM + 46, `${wide} mm`);
      put(words, X, 390, quiet ? "" : names.each.replace("{n}", show(each, each < 10 ? 2 : 1)));
    },
  };
}

/** A rod between a wall and a pull. What it gets longer is drawn 100 times as large. `of(state)` says of what it is made. */
function rod(names, of) {
  const [X, Y, MM] = [90, 280, 2.2];
  const [body, pull, more, stretched] = [bar({ high: 74 }), arrow("load"), distance(), said()];
  const end = X + ROD.long * MM;
  let seen = 0;
  return {
    node: [wall(X, 150, 410), body.node, line("goal-line", `M${end} 170V420`), pull.node, more.node, stretched, text(end + 130, 214, names.rod, { class: "beside-word" }), text(400, 610, names.magnified, { class: "note-word" })],
    update(_, state, passed) {
      const { mpa, stiff, long, quiet } = of(state);
      const far = stiff ? longer(mpa, stiff, long) : 0;
      seen = follow(seen, far * 100, passed * 7);
      body.body.setAttribute("class", `bar-body ${stiff > 10000 ? "metal" : "plastic"}`);
      body.set([[X, Y], [end + seen, Y]]);
      pull.set(end + seen, Y, 90, 0);
      more.set(end, end + Math.max(7, seen), 460, "");
      put(stretched, end + seen / 2, 508, quiet ? "? mm" : `${show(far, far < 0.1 ? 3 : 2)} mm`);
    },
  };
}

/** The line of a material: `made` is pulled up to a strain and let go. */
function loop(paper, made) {
  const [whole, up, back, end] = [line("drawn supposed"), line(), line("drawn of-thing"), dot()];
  whole.setAttribute("d", paper.line(span(0, paper.most, 200).filter((at) => at / 100 <= made.ends).map((at) => [at, curve(at / 100, made)])));
  return {
    node: svg("g", {}, whole, up, back, end),
    /** `top` in %: up to there it is pulled. `share` from 0 to 2: 1 is there, 2 is let go again. */
    set(top, share) {
      const [there, rest] = [Math.min(1, share) * top, stays(top / 100, made) * 100];
      up.setAttribute("d", paper.line(span(0, Math.max(0.0001, there), 80).map((at) => [at, curve(at / 100, made)])));
      const gone = Math.max(0, share - 1);
      const high = curve(top / 100, made);
      const [x, y] = share <= 1 ? [there, curve(there / 100, made)] : [top + (rest - top) * gone, high * (1 - gone)];
      back.setAttribute("d", gone ? paper.line([[top, high], [x, y]]) : "");
      to(end, paper.x(x), paper.y(y));
      return rest;
    },
  };
}

/** For each material a row: how stiff it is on the left, and how much it bears on the right. */
function rows(names) {
  const all = [["steel", 200, 250], ["bolt", 200, 640], ["alu", 69, 276], ["pla", 2.3, 51], ["petg", 1.5, 47]];
  const [LEFT, RIGHT, WIDE] = [70, 440, 270];
  return {
    node: [text(LEFT, 60, names.stiffness, { class: "sheet-name", "text-anchor": "start" }), text(RIGHT, 60, names.bears, { class: "sheet-name", "text-anchor": "start" }),
      all.map(([name, stiff, bears], n) => {
        const y = 120 + n * 112;
        const one = (x, share, value) => [svg("rect", { class: "row-back", x, y: y + 14, width: WIDE, height: 36, rx: 5 }), svg("rect", { class: `row-bar ${stiff > 10 ? "metal" : ""}`, x, y: y + 14, width: Math.max(4, share * WIDE), height: 36, rx: 3 }), text(x + (share > 0.6 ? share * WIDE - 12 : share * WIDE + 14), y + 42, value, { class: "row-value", "text-anchor": share > 0.6 ? "end" : "start" })];
        return svg("g", {}, text(LEFT, y, names[name], { class: "beside-word", "text-anchor": "start" }), one(LEFT, stiff / 200, String(stiff)), one(RIGHT, bears / 640, String(bears)));
      })],
    update() {},
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const [a, b] = [strip({ x: 240, top: 80, long: 170, wide: 46 }), strip({ x: 560, top: 80, long: 340, wide: 46 })];
    return {
      long: 4.4,
      node: [beam(400, 80, 640), a.node, b.node],
      update(time, { tried }, passed) {
        const newtons = Math.min(510, Math.round((tried ? time * 170 : Math.min(time, 1.5) * 170) / 10) * 10);
        for (const one of [a, b]) one.set(`${newtons} N`, tried && time >= 3.05, passed, 1.2);
      },
    };
  },
  "learn-1": (names) => shared(names, ({ newtons, wide }) => ({ newtons, wide, thick: STRIP.thick })),
  "learn-2": (names) => {
    const [X, MM, TIMES] = [90, 1.2, 20];
    const [before, after, pull, one, two] = [bar({ high: 60 }), bar({ high: 54 }), arrow("load"), distance(), distance()];
    const more = said("", "middle", "sum-word on-stage");
    let seen = 200;
    return {
      node: [wall(X, 100, 520), before.node, after.node, pull.node, one.node, two.node, more, text(400, 640, names.twenty, { class: "note-word" })],
      update(_, { long }, passed) {
        seen = follow(seen, long, passed * 8);
        const pieces = Math.round(long / 50);
        const [end, grown] = [X + seen * MM, X + seen * MM * (1 + 0.01 * TIMES)];
        for (const [which, x, y] of [[before, end, 200], [after, grown, 380]]) {
          which.set([[X, y], [x, y]]);
          which.node.lastChild.setAttribute("d", Array.from({ length: pieces - 1 }, (_, n) => `M${X + ((x - X) * (n + 1)) / pieces} ${y - 28}v56`).join(""));
        }
        pull.set(grown, 380, 76, 0);
        one.set(X, end, 140, `${long} mm`);
        two.set(end, grown, 470, "");
        put(more, Math.max(230, (end + grown) / 2), 526, `+ ${show(long * 0.01, 1)} mm`);
      },
    };
  },
  "learn-3": (names) => {
    const [paper] = papers(ONE, percent(0.42, [0, 0.1, 0.2, 0.3, 0.4], names.strain), [{ to: 290, marks: [0, 50, 100, 150, 200, 250], name: names.stress }]);
    const lines = ["steel", "alu", "pla"].map((name) => ({ name, node: line("drawn", paper.line([[0, 0], [Math.min(0.4, (100 * MADE[name].gives) / MADE[name].stiff), Math.min(MADE[name].gives, 0.004 * MADE[name].stiff)]])) }));
    return {
      node: [paper.node, lines.map((one) => one.node), text(paper.x(0.13), paper.y(252), names.steel, { class: "beside-word on-paper", "text-anchor": "start" }), text(paper.x(0.3), paper.y(160), names.alu, { class: "beside-word on-paper", "text-anchor": "start" }), text(paper.x(0.3), paper.y(18), names.pla, { class: "beside-word on-paper", "text-anchor": "start" })],
      update(_, { which }) { lines.forEach((one) => one.node.setAttribute("class", one.name === which ? "drawn" : "drawn faint-thing")); },
    };
  },
  "learn-4": (names) => rod(names, ({ which }) => ({ mpa: stress(ROD.newtons, ROD.wide, ROD.thick), stiff: MADE[which].stiff, long: ROD.long })),
  "learn-5": (names) => {
    const [own] = papers(ONE, percent(1.25, [0, 0.4, 0.8, 1.2], names.strain), [{ to: 330, marks: [0, 100, 200, 300], name: names.stress }]);
    const paper = Object.assign(own, { most: 1.25 });
    const pulled = loop(paper, MADE.alu);
    const level = line("goal-line", `M${paper.x(0)} ${paper.y(MADE.alu.gives)}H${paper.x(1.25)}`);
    return {
      long: 4,
      node: [paper.node, level, text(paper.x(1.23), paper.y(MADE.alu.gives) + 38, names.yield, { class: "beside-word on-paper", "text-anchor": "end" }), pulled.node],
      update(time, { top }) {
        const rest = pulled.set(top, Math.min(1, time / 1.6) + Math.min(1, Math.max(0, (time - 2) / 1.4)));
        paper.tell(time > 3.4 && rest > 0.01 ? [{ time: rest, words: `${show(rest)} %` }] : []);
      },
    };
  },
  "learn-6": (names) => {
    const [own] = papers(ONE, percent(22, [0, 5, 10, 15, 20], names.strain), [{ to: 440, marks: [0, 100, 200, 300, 400], name: names.stress }]);
    const all = Object.fromEntries(["steel", "alu", "pla"].map((name) => [name, span(0, 100 * MADE[name].ends, 200).map((at) => [at, curve(at / 100, MADE[name])])]));
    const [ghosts, run, cross] = [Object.values(all).map((one) => line("drawn faint-thing", own.line(one))), line(), line("break-cross", "M-13 -13L13 13M13 -13L-13 13")];
    const says = said("", "start", "beside-word on-paper");
    return {
      long: 3,
      node: [own.node, ghosts, run, cross, says, [["steel", 12, 372], ["alu", 7.4, 282], ["pla", 0.8, 78]].map(([name, x, y]) => text(own.x(x), own.y(y), names[name], { class: "beside-word on-paper", "text-anchor": "start" }))],
      update(time, { which }) {
        const points = all[which];
        const n = Math.max(2, Math.round(Math.min(1, time / 2.4) * points.length));
        run.setAttribute("d", own.line(points.slice(0, n)));
        const [at, high] = points[Math.min(n, points.length) - 1];
        to(cross, own.x(at), own.y(high));
        cross.style.opacity = time > 2.4 ? 1 : 0;
        put(says, own.x(at) + 24, own.y(high) + 10, time > 2.4 && which !== "steel" ? names.breaks : "", "start");
      },
    };
  },
  "learn-7": rows,
  "learn-8": (names) => {
    const [a, b] = [strip({ x: 230, top: 90, long: 280, wide: 100, along: 7 }), strip({ x: 570, top: 90, long: 280, wide: 100, across: 20 })];
    return {
      node: [beam(400, 90, 640), a.node, b.node, text(230, 660, names.along, { class: "beside-word" }), text(570, 660, names.across, { class: "beside-word" })],
      update(_, { load }, passed) {
        const holds = TIE.wide * TIE.thick;
        a.set(`${load} N`, load > holds * MADE.pla.gives, passed, 1.4);
        b.set(`${load} N`, load > holds * MADE.pla.across, passed, 1.4);
      },
    };
  },
  "practice-0": (names) => shared(names, ({ told }) => ({ ...PART, quiet: !told })),
  "practice-1": (names) => {
    const bolt = (long, thin) => svg("g", {}, svg("path", { class: "bolt-body", d: `M-26 0H26V${long * 0.42}L${26 - thin} ${long * 0.5}V${long * 0.72}L26 ${long * 0.8}V${long}H-26V${long * 0.8}L${-26 + thin} ${long * 0.72}V${long * 0.5}L-26 ${long * 0.42}Z` }), svg("path", { class: "bolt-thread", d: Array.from({ length: Math.floor(long / 18) }, (_, n) => `M-25 ${n * 18 + 12}L25 ${n * 18 + 6}`).join("") }), svg("rect", { class: "bolt-body", x: -52, y: -62, width: 104, height: 62, rx: 8 }));
    return {
      node: [svg("g", { transform: "translate(260 170)" }, bolt(280, 0)), svg("g", { transform: "translate(540 170)" }, bolt(330, 9)), line("goal-line", "M180 450H640"), text(260, 560, names.fresh, { class: "beside-word" }), text(540, 560, names.used, { class: "beside-word" })],
      update() {},
    };
  },
  "practice-2": (names) => rod({ ...names, rod: "23 MPa" }, ({ told }) => ({ mpa: LONGER.stress, stiff: told ? MADE.pla.stiff : null, long: LONGER.long, quiet: !told })),
  "practice-3": (names) => {
    const [holder, load] = [bar({ high: 20, kind: "metal" }), weight()];
    let [high, sink] = [20, 90];
    return {
      node: [wall(130, 150, 470), line("goal-line", "M130 290H700"), load.node, holder.node],
      update(_, { tried }, passed) {
        high = follow(high, tried ? 40 : 20, passed * 4);
        sink = follow(sink, tried ? 11 : 90, passed * 4);
        const points = hanging(470, sink, { x: 130, y: 290 });
        const lean = points.map(([x, y], n) => [x, y, n]);
        holder.body.setAttribute("d", `M${lean.map(([x, y]) => `${x} ${y - high / 2}`).join("L")}L${lean.reverse().map(([x, y]) => `${x} ${y + high / 2}`).join("L")}Z`);
        load.set(points.at(-1)[0] - 20, points.at(-1)[1] + high / 2, "", 1.2);
      },
    };
  },
};
