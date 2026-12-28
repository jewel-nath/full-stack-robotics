// A bolt that is cut, a shaft that twists, and a post that folds.

import { bar, bent, wall } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance } from "../drawing/force.js";
import { POST, SHAFT, bears, folds, grams, inGrams, plain, show, slit, twist } from "./three.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const small = (words, y = 670) => text(400, y, words, { class: "note-word" });

/** How a post leans at each share of its length, for `aside` units to the side: with ends that may turn, with ends held fast, or held in its middle. */
const LEANS = {
  free: (long, aside) => (s) => ((aside * Math.PI) / long) * Math.cos(Math.PI * s),
  fast: (long, aside) => (s) => ((aside * Math.PI) / long) * Math.sin(2 * Math.PI * s),
  middle: (long, aside) => (s) => ((aside * Math.PI) / long) * Math.cos(2 * Math.PI * s),
};

/** A post on the floor at (x, foot) with a box on its head. `set` gives its length and width in units, how far it stands to the side, and what is written on the box. */
function post({ x, foot, kind = "plastic", wide = 110 }) {
  const [stick, box, says, holds] = [bar({ high: 10, kind }), svg("rect", { class: "weight-block", width: wide, height: 74, rx: 6 }), text(0, 0, "", { class: "weight-says" }), line("holder")];
  return {
    node: svg("g", {}, holds, stick.node, svg("g", { class: "hung-weight" }, box, says)),
    set({ long, thick, aside, words, held = "free" }) {
      const flat = bent(long, LEANS[held](long, aside), { x: 0, y: 0, turn: Math.PI / 2 });
      const [ex, ey] = flat.at(-1);
      const points = flat.map(([px, py]) => [px + x - ex, py + foot - ey]);
      const top = points[0][1];
      const own = bar({ high: thick, kind });
      own.set(points);
      stick.body.setAttribute("d", own.body.getAttribute("d"));
      box.setAttribute("x", x - wide / 2);
      box.setAttribute("y", top - 74);
      put(says, x, top - 28, words);
      const clamp = (y, way) => `M${x - 34} ${y}v${26 * way}h${68}v${-26 * way}Z`;
      holds.setAttribute("d", held === "fast" ? clamp(top, 1) + clamp(foot, -1) : held === "middle" ? `M${x - 150} ${foot - long / 2 - 7}H${x + 150}v14H${x - 150}Z` : "");
    },
  };
}

/** Two plates that are pulled apart, and the bolt through them. With `two`, the middle one lies in a fork, and the bolt is cut in two places. */
function bolted(names, of) {
  const [X, Y] = [400, 300];
  const plate = () => svg("rect", { class: "bar-body plastic", height: 60, width: 290, rx: 4 });
  const [left, right, third] = [plate(), plate(), plate()];
  const head = svg("path", { class: "bolt-body" });
  const pieces = [0, 1, 2].map(() => svg("path", { class: "bolt-body" }));
  const cuts = line("goal-line");
  const [a, b] = [arrow("load"), arrow("load")];
  const says = said("", "middle", "sum-word on-stage");
  let gone = 0;
  return {
    node: [head, left, right, third, svg("g", { class: "through" }, pieces.map((one) => one)), cuts, a.node, b.node, says],
    update(_, state, passed) {
      const { newtons, two, quiet } = of(state);
      const broken = newtons > bears(two ? 2 : 1);
      gone = broken ? Math.min(44, gone + passed * 260) : 0;
      const layers = two ? 3 : 2;
      const top = Y - (layers * 60) / 2;
      const at = (n) => top + n * 60;
      [[left, 0, 0], [right, 1, 1], [third, 2, 0]].forEach(([one, n, way]) => {
        one.setAttribute("x", way ? X - 50 + gone : X - 240 - gone);
        one.setAttribute("y", at(n));
        one.style.opacity = n < layers ? 1 : 0;
      });
      pieces.forEach((one, n) => {
        const x = X + (n === 1 ? gone : -gone);
        one.setAttribute("d", n < layers ? `M${x - 24} ${at(n)}h48v60h-48Z` : "");
      });
      const low = top + layers * 60;
      const end = X + (layers === 2 ? gone : -gone);
      head.setAttribute("d", `M${X - gone - 44} ${top}v-34h88v34ZM${end - 40} ${low}v30h80v-30Z`);
      cuts.setAttribute("d", Array.from({ length: layers - 1 }, (_, n) => `M${X - 110} ${at(n + 1)}H${X + 110}`).join(""));
      a.set(X - 240 - gone, two ? Y : at(0) + 30, -96, 0);
      b.set(X + 240 + gone, two ? Y : at(1) + 30, 96, 0);
      put(says, X, 560, quiet ? "" : broken ? names.sheared : `${newtons} N`);
    },
  };
}

/** A round shaft in a wall whose lines run along it until it is twisted. `of(state)` = { torque, long, thick, times }: `times` as large is the twist drawn. */
function shaft(names, of) {
  const [X, Y, LONG] = [130, 270, 440];
  const [body, lines, end, spoke, slot] = [svg("path", { class: "bar-body" }), line("twist-line"), svg("ellipse", { class: "shaft-end" }), line("twist-spoke"), line("slot")];
  const [turn, says] = [svg("g", {}), said("", "middle", "sum-word on-stage")];
  const [curl, tip] = [line("turn-arrow"), svg("path", { class: "turn-tip", d: "M0 0L-26 -13V13Z" })];
  turn.append(curl, tip);
  let [angle, high] = [0, null];
  return {
    node: [wall(X, 130, 410), body, lines, slot, end, spoke, turn, says, small(names.magnified)],
    update(_, state, passed) {
      const { torque, thick, times, open = false, words } = of(state);
      const degrees = twist(torque, SHAFT.long, thick) * times;
      angle = follow(angle, Math.min(170, degrees), passed * 6);
      high = high === null ? thick : follow(high, thick, passed * 7);
      const r = high * 9;
      const rx = r * 0.32;
      body.setAttribute("d", `M${X} ${Y - r}H${X + LONG}V${Y + r}H${X}Z`);
      for (const [name, value] of Object.entries({ cx: X + LONG, cy: Y, rx, ry: r })) end.setAttribute(name, value);
      const bend = (angle * Math.PI) / 180;
      const run = (from) => {
        let d = "";
        for (let n = 0; n <= 60; n++) {
          const phi = from + (bend * n) / 60;
          const seen = Math.cos(phi) > 0;
          d += seen ? `${d && !d.endsWith(" ") ? "L" : "M"}${(X + (LONG * n) / 60).toFixed(1)} ${(Y - r * Math.sin(phi)).toFixed(1)}` : d && !d.endsWith(" ") ? " " : "";
        }
        return d;
      };
      lines.setAttribute("d", Array.from({ length: 12 }, (_, n) => run((n / 12) * 2 * Math.PI - Math.PI)).join(""));
      slot.setAttribute("d", open ? run(0.25) : "");
      spoke.setAttribute("d", `M${X + LONG} ${Y}l${(rx * Math.cos(bend + 0.25)).toFixed(1)} ${(-r * Math.sin(bend + 0.25)).toFixed(1)}`);
      const [cx, big] = [X + LONG + 70, 100];
      curl.setAttribute("d", `M${cx} ${Y + big}A46 ${big} 0 0 0 ${cx + 14} ${Y - big + 8}`);
      tip.setAttribute("transform", `translate(${cx - 2} ${Y - big}) rotate(202)`);
      put(says, 400, 530, words);
    },
  };
}

const MM = 1.25; // units for one mm of a post
const cm = (long, aside) => ({ long: long * MM, aside });


export const SCENES = {
  "learn-0": (names) => {
    const [a, b] = [post({ x: 230, foot: 600 }), post({ x: 560, foot: 600 })];
    const [one, two] = [distance(), distance()];
    return {
      long: 4,
      node: [line("floor-line", "M70 602H730"), a.node, b.node, one.node, two.node],
      update(time, { tried }) {
        const load = 10 * Math.round((tried ? Math.min(420, time * 280) : Math.min(80, time * 80)) / 10);
        const bows = (most) => (load > most ? Math.min(70, 26 + (load - most) * 0.8) : 0);
        a.set({ ...cm(150 * 1.1, bows(409)), thick: 14, words: `${Math.min(410, load)} g` });
        b.set({ ...cm(300 * 1.1, bows(102)), thick: 14, words: `${Math.min(100, load)} g` });
        one.set(180, 280, 652, names.half);
        two.set(510, 610, 652, names.whole);
      },
    };
  },
  "learn-1": (names) => bolted(names, ({ newtons }) => ({ newtons, two: false })),
  "learn-2": (names) => bolted(names, ({ newtons, places }) => ({ newtons, two: places === "two" })),
  "learn-3": (names) => shaft(names, ({ torque }) => ({ torque, thick: 4, times: 20, words: names.turned.replace("{n}", show(twist(torque, SHAFT.long, 4), 1)) })),
  "learn-4": (names) => shaft(names, ({ thick }) => ({ torque: SHAFT.torque, thick, times: 20, words: names.turned.replace("{n}", plain(twist(SHAFT.torque, SHAFT.long, thick))) })),
  "learn-5": (names) => {
    const own = shaft({ ...names, magnified: "" }, ({ tube }) => ({ torque: 1, thick: 10, times: tube === "slit" ? 1100 : 70, open: tube === "slit", words: tube === "slit" ? names.slit.replace("{n}", Math.round(slit(9.5, 1) / 10) * 10) : names.closed }));
    return { ...own, node: [...own.node, svg("ellipse", { class: "tube-hole", cx: 570, cy: 270, rx: 23, ry: 72 })] };
  },
  "learn-6": (names) => {
    const own = post({ x: 400, foot: 610, wide: 150 });
    const [lever, push] = [distance(), line("goal-line", "M400 130V610")];
    let aside = 0;
    return {
      node: [line("floor-line", "M150 612H650"), push, own.node, lever.node],
      update(_, { push: load }, passed) {
        const most = grams(folds(POST.long, POST.thick, 2300));
        aside = follow(aside, load > most ? 60 + (load - most) * 2.4 : 2 + load * 0.04, passed * 5);
        own.set({ ...cm(POST.long * 1.2, aside), thick: 15, words: `${load} g` });
        lever.set(400 - (aside > 20 ? aside : 0), 400, 384, "");
      },
    };
  },
  "learn-7": (names) => {
    const own = post({ x: 330, foot: 610, wide: 150 });
    const [says, tall] = [said("", "start", "sum-word on-stage"), said("", "start")];
    let seen = null;
    return {
      long: 3,
      node: [line("floor-line", "M150 612H650"), own.node, says, tall],
      update(time, { long, thick }, passed) {
        const goal = [long, thick];
        seen = seen ? seen.map((one, n) => follow(one, goal[n], passed * 8)) : goal;
        const most = grams(folds(long, thick, 2300));
        const share = Math.min(1, time);
        own.set({ ...cm(seen[0] * 1.2, share >= 1 ? Math.min(70, seen[0] * 0.2) : 0), thick: seen[1] * 5, words: inGrams(most * Math.max(0.05, share)) });
        put(says, 460, 330, share >= 1 ? names.folds : "", "start");
        put(tall, 460, 400, `${long} mm`, "start");
      },
    };
  },
  "learn-8": (names) => {
    const own = post({ x: 400, foot: 610, wide: 150 });
    return {
      long: 3.4,
      node: [line("floor-line", "M150 612H650"), own.node],
      update(time, { held }) {
        const most = grams(folds(POST.long, POST.thick, 2300)) * (held === "free" ? 1 : 4);
        const share = Math.min(1, time);
        own.set({ ...cm(POST.long * 1.2, share >= 1 ? (held === "middle" ? 46 : 62) : 0), thick: 15, held, words: inGrams(most * Math.max(0.05, share)) });
      },
    };
  },
  "practice-0": (names) => shaft(names, ({ told }) => ({ torque: 1, thick: told ? 8 : 4, times: 20, words: told ? "8 mm" : "4 mm" })),
  "practice-1": (names) => {
    const channel = (closed) => `M-110 -80V80H110V-80H90V60H-90V-80Z${closed ? "M-90 -80H90V-60H-90Z" : ""}`;
    const [front, back, edges, says] = [svg("path", { class: "section" }), svg("path", { class: "section far" }), line("twist-line"), said()];
    let [angle, clock] = [0, 0];
    return {
      node: [back, edges, front, says],
      update(_, { tried }, passed) {
        clock += passed;
        angle = follow(angle, tried ? 1.2 : 17, passed * 4);
        const now = angle * (0.7 + 0.3 * Math.sin(clock * 2));
        const place = (x, y, turn) => `translate(${x} ${y}) rotate(${turn.toFixed(2)})`;
        front.setAttribute("d", channel(tried));
        back.setAttribute("d", channel(tried));
        front.setAttribute("transform", place(300, 400, now));
        back.setAttribute("transform", place(520, 230, 0));
        const corner = (x, y, cx, cy, turn) => { const a = (turn * Math.PI) / 180; return `${(cx + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(cy + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`; };
        edges.setAttribute("d", [[-110, -80], [110, -80], [110, 80], [-110, 80]].map(([x, y]) => `M${corner(x, y, 300, 400, now)}L${corner(x, y, 520, 230, 0)}`).join(""));
        put(says, 400, 610, tried ? names.lid : names.open);
      },
    };
  },
  "practice-2": (names) => {
    const own = post({ x: 400, foot: 600, wide: 150 });
    return {
      node: [line("floor-line", "M150 602H650"), own.node],
      update(_, { told }) { own.set({ ...cm(told ? 180 : 360, told ? 0 : 46), thick: 16, words: told ? "160 N" : "40 N" }); },
    };
  },
  "practice-3": (names) => {
    const legs = [220, 580].map(() => bar({ high: 14, kind: "metal" }));
    const brace = line("brace");
    let aside = 60;
    return {
      node: [line("floor-line", "M100 602H700"), brace, legs.map((one) => one.node), svg("rect", { class: "robot-body", x: 150, y: 120, width: 500, height: 90, rx: 12 })],
      update(_, { tried }, passed) {
        aside = follow(aside, tried ? 0 : 60, passed * 5);
        legs.forEach((one, n) => {
          const [x, way] = [n ? 580 : 220, n ? 1 : -1];
          one.set(Array.from({ length: 41 }, (_, k) => [x + way * aside * Math.sin((Math.PI * k) / 40), 210 + (390 * k) / 40]));
        });
        brace.setAttribute("d", tried ? "M220 405H580" : "");
      },
    };
  },
};
