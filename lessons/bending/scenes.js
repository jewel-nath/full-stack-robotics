// A bar that is held at one end and bends under a weight: which side gets longer, how far its tip sinks, and what its shape does to that.

import { bar, bent, hanging, wall, weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance, height } from "../drawing/force.js";
import { MADE } from "../stress-and-strain/stress.js";
import { ARM, FIRST, PLATE, RIBS, SOLID, THICKER, armSinks, holeOf, inertia, outer, plain, ribbed, tube } from "./bend.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const small = (words, y = 670) => text(400, y, words, { class: "note-word" });

const FIRST_ARM = { newtons: 5, wide: 20, high: 6 }; // a printed arm that sinks by 2 mm when it is 100 mm long

/** The end of a bar as seen from the front, with its middle at (x, y). `shape` is a list of rectangles [x, y, wide, high] in mm, those of a hole last. */
function section(x, y, scale) {
  const node = svg("path", { class: "section", "fill-rule": "evenodd" });
  return {
    node,
    set: (shapes) => node.setAttribute("d", shapes.map(([a, b, wide, high]) => `M${(x + a * scale).toFixed(1)} ${(y + b * scale).toFixed(1)}h${(wide * scale).toFixed(1)}v${(high * scale).toFixed(1)}h${(-wide * scale).toFixed(1)}Z`).join("")),
  };
}
const box = (wide, high) => [-wide / 2, -high / 2, wide, high];

/** An arm of `of(state)` = { long, wide, high, stiff, newtons } in mm that sinks under its weight, 10 times as far as it really does. */
function arm(names, of) {
  const [X, Y, MM, TIMES] = [100, 300, 1.75, 10];
  const [link, load, down, far, front] = [svg("path", { class: "bar-body plastic" }), weight(), height(), distance(), section(600, 130, 4.4)];
  const [says, words, view] = [said("", "start", "beside-word"), said("", "middle", "beside-word"), said("", "middle", "note-word")];
  let seen = null;
  return {
    node: [view, wall(X, 170, 450), line("goal-line", `M${X} ${Y}H740`), load.node, link, down.node, says, far.node, front.node, words, small(names.ten)],
    update(_, state, passed) {
      const own = { ...ARM, stiff: MADE.pla.stiff, ...of(state) };
      const sink = armSinks(own, own.stiff);
      const goal = [own.long, own.high, sink, own.wide];
      seen = seen ? seen.map((one, n) => follow(one, goal[n], passed * 7)) : goal;
      const [long, high, now, wide] = seen;
      const points = hanging(long * MM, Math.min(290, now * MM * TIMES), { x: X, y: Y });
      const shape = bar({ high: high * MM });
      shape.set(points);
      link.setAttribute("d", shape.body.getAttribute("d"));
      link.setAttribute("class", `bar-body ${own.stiff > 10000 ? "metal" : "plastic"}`);
      const [x, y] = points.at(-1);
      load.set(x - 6, y + (high * MM) / 2 - 2, `${own.newtons} N`, 0.95);
      down.set(Y, y, x + 34, "");
      put(says, x + 52, Math.max(Y + 40, (Y + y) / 2 + 10), own.quiet ? "? mm" : `${plain(sink)} mm`, "start");
      far.set(X, X + long * MM, 225, `${own.long} mm`);
      front.set([box(wide, high)]);
      put(words, 600, 130 + (high * 4.4) / 2 + 40, `${own.wide} × ${own.high} mm`);
      put(view, 600, 56, names.end);
    },
  };
}

/** A section above, and below it how far such a bar sinks. `of(state)` gives its shapes, how many times as stiff it is, and what stands below the section. */
function shaped(names, of, scale) {
  const [X, Y] = [110, 470];
  const [front, link, load] = [section(400, 190, scale), bar({ high: 24 }), weight()];
  const says = said("", "middle", "beside-word");
  let seen = null;
  return {
    node: [front.node, says, wall(X, 390, 560), line("goal-line", `M${X} ${Y}H720`), load.node, link.node],
    update(_, state, passed) {
      const { shapes, times, words } = of(state);
      seen = seen === null ? times : follow(seen, times, passed * 6);
      front.set(shapes);
      put(says, 400, 372, words);
      const points = hanging(520, 150 / seen, { x: X, y: Y });
      link.set(points);
      load.set(points.at(-1)[0] - 8, points.at(-1)[1] + 10, "", 0.8);
    },
  };
}

export const SCENES = {
  "learn-0": (names) => {
    const rows = [[150, 13, 120], [440, 120, 120 / 144]].map(([y, high, sink]) => ({ y, high, sink, stick: bar({ high, across: 11, kind: "wood" }), load: weight(), down: 0 }));
    return {
      node: [rows.map(({ y, load, stick }) => [wall(120, y - 90, y + 90), line("goal-line", `M120 ${y}H700`), load.node, stick.node]), text(410, 60, names.flat, { class: "beside-word" }), text(300, 350, names.edge, { class: "beside-word" })],
      update(_, { tried }, passed) {
        for (const one of rows) {
          one.down = follow(one.down, tried ? one.sink : 0, passed * 4);
          const points = hanging(470, one.down, { x: 120, y: one.y });
          one.stick.set(points);
          one.load.node.style.opacity = tried ? 1 : 0;
          one.load.set(points.at(-1)[0] - 24, points.at(-1)[1] + one.high / 2, "", 0.8);
        }
      },
    };
  },
  "learn-1": (names) => {
    const [thick, load] = [bar({ high: 150, along: 5, across: 9 }), weight()];
    const [top, middle, foot] = [line("edge-long"), line("edge-middle"), line("edge-short")];
    const [a, b, c] = [said("", "middle"), said("", "start"), said("", "middle")];
    let seen = 0;
    return {
      node: [wall(130, 90, 470), load.node, thick.node, top, middle, foot, a, b, c],
      update(_, { bends }, passed) {
        seen = follow(seen, bends / 10, passed * 6);
        const points = bent(470, (s) => seen * 0.75 * s, { x: 130, y: 250 });
        thick.set(points);
        const run = (aside) => `M${Array.from({ length: 40 }, (_, n) => thick.at(n / 39, aside).map((one) => one.toFixed(1)).join(" ")).join("L")}`;
        [[top, -1], [middle, 0], [foot, 1]].forEach(([one, aside]) => one.setAttribute("d", run(aside)));
        load.set(thick.at(0.95, 1)[0], thick.at(0.95, 1)[1], "", 0.6 + 0.6 * (bends / 10));
        put(a, thick.at(0.5, -1)[0] + 40, thick.at(0.5, -1)[1] - 34, names.longer);
        put(b, thick.at(1, 0)[0] + 16, thick.at(1, 0)[1] + 8, names.same, "start");
        put(c, thick.at(0.4, 1)[0] - 40, thick.at(0.4, 1)[1] + 62, names.shorter);
      },
    };
  },
  "learn-2": (names) => {
    const [X, Y, MM] = [330, 300, 13];
    const [link, load, tall] = [svg("path", { class: "bar-body plastic" }), weight(), height()];
    const pulls = Array.from({ length: 6 }, () => arrow("load"));
    const [most, least] = [said("", "middle", "sum-word on-stage"), said("", "middle")];
    let seen = 10;
    return {
      node: [line("goal-line", `M150 ${Y}H760`), load.node, link, line("goal-line", `M${X} 60V560`), pulls.map((one) => one.node), tall.node, most, least],
      update(_, { high }, passed) {
        seen = follow(seen, high, passed * 7);
        const half = (seen * MM) / 2;
        link.setAttribute("d", `M${X} ${Y - half}H720V${Y + half}H${X}Z`);
        load.set(690, Y + half, `${ARM.newtons} N`, 1);
        const mpa = outer(ARM.newtons, ARM.long, ARM.wide, seen);
        [0.95, 0.6, 0.25].forEach((aside, n) => {
          const far = Math.max(5, mpa * aside * 13);
          pulls[n].set(X, Y - half * aside, -far, 0);
          pulls[n + 3].set(X - far, Y + half * aside, far, 0);
        });
        tall.set(Y - half, Y + half, 755, "");
        put(least, 610, Y - half - 18, `${high} mm`);
        put(most, 200, Y - half - 36, `${plain(outer(ARM.newtons, ARM.long, ARM.wide, high))} MPa`);
      },
    };
  },
  "learn-3": (names) => arm(names, ({ long }) => ({ long })),
  "learn-4": (names) => arm(names, ({ high, wide }) => ({ high, wide })),
  "learn-5": (names) => arm(names, ({ high, long, which }) => ({ high, long, stiff: MADE[which].stiff })),
  "learn-6": (names) => shaped(names, ({ side }) => ({ shapes: side > SOLID ? [box(side, side), box(holeOf(side), holeOf(side))] : [box(side, side)], times: tube(side, side > SOLID ? holeOf(side) : 0) / inertia(SOLID, SOLID), words: `${side} × ${side} mm` }), 9),
  "learn-7": (names) => {
    const { wide, high } = PLATE;
    const plate = [-wide / 2, -high / 2, wide, high];
    const ribs = [-12, 12].map((x) => [x - RIBS.wide / 2, high / 2, RIBS.wide, RIBS.high]);
    const kinds = [{ shapes: [box(wide, 2 * high)], times: 8, words: names.thick }, { shapes: [plate, ...ribs], times: ribbed(PLATE, RIBS).second / inertia(wide, high), words: names.ribs }, { shapes: [plate], times: 1, words: names.full }];
    return shaped(names, ({ picked }) => (picked === null ? { shapes: [plate], times: 1, words: names.plate } : kinds[picked]), 11);
  },
  "learn-8": (names) => {
    const [X, Y, LONG] = [150, 280, 500];
    const [link, load] = [bar({ high: 26 }), weight()];
    const [left, right] = [wall(X, 160, 420), svg("path", { class: "wood", d: `M${X + LONG - 20} ${Y + 13}l-34 150h68Z` })];
    const post = svg("path", { class: "wood", d: `M${X + 20} ${Y + 13}l-34 150h68Z` });
    const says = said("", "middle", "sum-word on-stage");
    let [sink, both] = [160, 0];
    return {
      node: [left, post, right, line("goal-line", `M${X} ${Y}H${X + LONG + 20}`), load.node, link.node, says],
      update(_, { ends }, passed) {
        const two = ends === "both";
        both = follow(both, two ? 1 : 0, passed * 6);
        sink = follow(sink, two ? 10 : 160, passed * 6);
        left.style.opacity = 1 - both;
        post.style.opacity = right.style.opacity = both;
        const one = hanging(LONG, sink, { x: X, y: Y });
        const points = both > 0.5 ? Array.from({ length: 49 }, (_, n) => [X + (n / 48) * LONG, Y + sink * Math.sin((Math.PI * n) / 48)]) : one;
        link.set(points);
        const at = both > 0.5 ? points[24] : points.at(-2);
        load.set(at[0], at[1] + 11, "", 1);
        put(says, 400, 620, two ? names.sixteenth : names.once);
      },
    };
  },
  "practice-0": (names) => arm(names, ({ told }) => ({ ...FIRST_ARM, long: told ? FIRST.twice : FIRST.long, quiet: !told })),
  "practice-1": (names) => shaped(names, ({ told }) => ({ shapes: [box(PLATE.wide, told ? THICKER.to : THICKER.from)], times: told ? 8 : 1, words: `${told ? THICKER.to : THICKER.from} mm` }), 11),
  "practice-2": (names) => {
    const [link, load] = [bar({ high: 60, across: 10 }), weight()];
    const crack = line("crack");
    return {
      node: [wall(130, 130, 450), load.node, link.node, crack, ...[["A", 0.05, -1], ["B", 0.5, -1], ["C", 0.95, -1]].map(([name, at, aside]) => svg("g", { class: "spot", "data-at": `${at} ${aside}` }, svg("circle", { r: 22 }), text(0, 9, name)))],
      update(_, { tried }) {
        const points = hanging(500, 110, { x: 130, y: 260 });
        link.set(points);
        load.set(points.at(-1)[0] - 16, points.at(-1)[1] + 26, "", 1.1);
        for (const one of link.node.ownerSVGElement.querySelectorAll(".spot")) {
          const [x, y] = link.at(...one.dataset.at.split(" ").map(Number));
          one.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - 40).toFixed(1)})`);
        }
        const [x, y] = link.at(0.025, -1);
        crack.setAttribute("d", tried ? `M${x} ${y - 2}l7 12l-9 10l8 13` : "");
      },
    };
  },
  "practice-3": (names) => {
    const [a, b] = [section(230, 230, 9), section(560, 230, 9)];
    const rows = [[a, 1], [b, 7]].map(([, times], n) => ({ x: n ? 440 : 110, times, link: bar({ high: 18 }), load: weight() }));
    a.set([box(SOLID, SOLID)]);
    b.set([box(20, 20), box(holeOf(20), holeOf(20))]);
    return {
      node: [a.node, b.node, text(230, 370, names.solid, { class: "beside-word" }), text(560, 370, names.tube, { class: "beside-word" }), rows.map(({ x, link, load }) => [wall(x, 410, 530, 26), line("goal-line", `M${x} 470H${x + 260}`), load.node, link.node])],
      update(_, { tried }) {
        for (const { x, times, link, load } of rows) {
          const points = hanging(230, tried ? 90 / times : 0, { x, y: 470 });
          link.set(points);
          load.node.style.opacity = tried ? 1 : 0;
          load.set(points.at(-1)[0] - 8, points.at(-1)[1] + 8, "", 0.6);
        }
      },
    };
  },
};
