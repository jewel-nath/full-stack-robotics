// The arm of the lesson before in five materials: how far it sinks, what it weighs, how high it must be to be as stiff, and which questions strike a material out.

import { bar, hanging, wall, weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { kitchenScale } from "../drawing/parts.js";
import { ACROSS, ARM, AROUND, DAMP, HIGH, MATERIALS, NAMES, OTHER, PARTS, SOFT, WEEK, WOVEN, asks, costs, grams, left, plain, show, sinks } from "./material.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (kind = "beside-word", anchor = "middle") => text(0, 0, "", { class: kind, "text-anchor": anchor });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const lay = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));

const [X, MM, DRAWN] = [100, 1.9, 5]; // where the arms leave the wall, units for a mm, and how many times as far as in truth they are drawn to sink

/** One arm that is held at x = X and carries 10 N. `set` takes its material, height and sag in mm, whether the weight hangs there, its name, and up to two lines beside its tip. */
function arm(y) {
  const [link, load, level, name] = [line("bar-body"), weight(), line("goal-line", `M${X} ${y}h${ARM.long * MM + 30}`), said("beside-word", "start")];
  const lines = [said("beside-word", "start"), said("beside-word", "start")];
  let seen = null;
  return {
    node: [level, load.node, link, name, lines],
    set({ kind, high = ARM.high, sag, loaded = true, words, more = [] }, passed) {
      const goal = [high, loaded ? sag : 0, loaded ? 1 : 0];
      seen = seen ? seen.map((one, n) => follow(one, goal[n], passed * 5)) : [high, 0, 0];
      const shape = bar({ high: seen[0] * MM });
      const points = hanging(ARM.long * MM, seen[1] * MM * DRAWN, { x: X, y });
      shape.set(points);
      link.setAttribute("d", shape.body.getAttribute("d"));
      link.setAttribute("class", `bar-body ${kind}`);
      const [tx, ty] = points.at(-1);
      load.node.style.opacity = seen[2];
      load.set(tx - 24, ty + (seen[0] * MM) / 2 - 2, "", 0.55);
      put(name, X + 14, y - (seen[0] * MM) / 2 - 14, words, "start");
      lines.forEach((one, n) => put(one, X + ARM.long * MM + 40, y + 10 + n * 36 + Math.min(40, seen[1] * 2), more[n] ?? "", "start"));
    },
  };
}

/** Arms below each other at one wall. `of(state)` says what each of them is. */
function arms(names, ys, of) {
  const all = ys.map(arm);
  return {
    node: [wall(X, ys[0] - 46, ys.at(-1) + 60), all.map((one) => one.node), text(400, 690, names.five, { class: "note-word" })],
    update: (_, state, passed) => of(state).forEach((one, n) => all[n].set(one, passed)),
  };
}
const down = (names, stiff, high) => names.sinks.replace("{n}", plain(sinks(stiff, high)));
/** What an arm of one of the five looks like to `arm`. */
const made = (names, kind, high = ARM.high, more = {}) => ({ kind, high, sag: sinks(MATERIALS[kind].stiff, high), words: names[kind], more: [down(names, MATERIALS[kind].stiff, high)], ...more });

/** Ends of arms, all 20 mm wide, that stand beside each other on a floor. `set(n, kind, high, words, passed)`. */
function ends(xs, foot, scale) {
  const all = xs.map((x, n) => ({ face: rect("face", x - (ARM.wide * scale) / 2, foot, ARM.wide * scale, 0), says: said(), seen: null, n, x }));
  return {
    node: [all.map(({ face, says }) => [face, says]), line("floor-line", `M${xs[0] - ARM.wide * scale * 0.7} ${foot}H${xs.at(-1) + ARM.wide * scale * 0.7}`)],
    set(n, kind, high, words, passed) {
      const one = all[n];
      one.seen = one.seen === null ? high : follow(one.seen, high, passed * 6);
      lay(one.face, { class: `face ${kind}`, y: foot - one.seen * scale, height: one.seen * scale });
      put(one.says, one.x, foot - one.seen * scale - 16, words);
    },
  };
}

/** Bars that stand on a floor, each with its number above it and its name below. `most` is `tall` units high. A bar of null is not known yet. */
export function columns(xs, foot, tall, most) {
  const all = xs.map((x) => ({ x, box: rect("worth", x - 44, foot, 88, 0, 4), says: said(), seen: 0 }));
  return {
    node: [all.map(({ box, says }) => [box, says]), line("floor-line", `M${xs[0] - 80} ${foot}H${xs.at(-1) + 80}`)],
    set(values, write, passed) {
      all.forEach((one, n) => {
        one.seen = follow(one.seen, Math.min(1.1, (values[n] ?? 0) / most) * tall, passed * 6);
        lay(one.box, { y: foot - one.seen, height: Math.max(0, one.seen) });
        put(one.says, one.x, foot - one.seen - 12, values[n] === null ? "?" : write(values[n]));
      });
    },
  };
}
const FIVE = [100, 250, 400, 550, 700]; // where five things stand beside each other
const labels = (names, y) => NAMES.map((name, n) => text(FIVE[n], y, names[name], { class: "chart-word" }));

/** A line of °C with what is warm around a robot on its left, and what gets soft on its right. */
function warmth(names) {
  const y = (degrees) => 630 - (degrees - 20) * 5.9;
  const mark = (degrees, words, around) => {
    const side = around ? -1 : 1;
    return [svg("circle", { class: `degree-dot ${around ? "around" : ""}`, cx: 400 + side * 14, cy: y(degrees), r: 10 }), text(400 + side * 36, y(degrees) + 9, words.replace("{n}", degrees), { class: "beside-word", "text-anchor": around ? "end" : "start" })];
  };
  return svg("g", {}, line("degree-line", `M400 ${y(20)}V${y(104)}`), text(210, 48, names.around, { class: "note-word" }), text(590, 48, names.softens, { class: "note-word" }), mark(20, names.room, true), mark(AROUND.motor, names.motor, true), mark(AROUND.car, names.car, true), mark(SOFT.pla, names.soft_pla), mark(SOFT.nylon, names.soft_nylon), mark(SOFT.carbon, names.soft_carbon), line("degree-line", `M388 ${y(103)}L400 ${y(105.5)}L412 ${y(103)}`), text(436, y(104) + 9, names.metals, { class: "beside-word", "text-anchor": "start" }));
}

export const SCENES = {
  "learn-0": (names) => arms(names, [80, 180, 280, 380, 520], ({ tried }) => NAMES.map((kind) => made(names, kind, ARM.high, { loaded: tried, ...(tried ? {} : { more: [] }) }))),

  "learn-1": (names) => { // the arm from above is 40 cubes of 1 cm³
    const [SIDE, TOP] = [34, 90];
    const [face, small, scale] = [rect("face", 60, TOP, 20 * SIDE, 2 * SIDE), rect("face", 116, 262, SIDE * 2, SIDE * 2), kitchenScale()];
    const cuts = line("face-cuts", Array.from({ length: 19 }, (_, n) => `M${60 + (n + 1) * SIDE} ${TOP}v${2 * SIDE}`).join("") + `M60 ${TOP + SIDE}h${20 * SIDE}`);
    const [one, stick] = [said("sum-word on-stage", "start"), rect("bar-body", 250, 507, 300, 15)];
    return {
      node: [face, cuts, small, one, text(400, 50, names.above, { class: "note-word" }), text(400, TOP + 2 * SIDE + 40, names.cubes, { class: "beside-word" }), stick, svg("g", { transform: "translate(400 522) scale(1.45)" }, scale.node)],
      update(_, { which }) {
        for (const part of [face, small]) part.setAttribute("class", `face ${which}`);
        stick.setAttribute("class", `bar-body ${which}`);
        put(one, 210, 308, names.cube.replace("{n}", MATERIALS[which].dense), "start");
        scale.show(`${show(grams(which), 0)} g`);
      },
    };
  },

  "learn-2": (names) => { // how much of what each bears is asked of it: once, and every day
    const [LEFT, FULL] = [200, 185];
    const rows = NAMES.map((name, n) => {
      const y = 96 + n * 108;
      const { worst, daily } = asks(name);
      const { once, often } = MATERIALS[name];
      return [[worst, once, "asked-once"], [daily, often, "asked-daily"]].map(([asked, bears, kind], k) => {
        const [top, long] = [y + k * 42, bears ? (asked / bears) * FULL : FULL];
        const words = bears ? names.of.replace("{a}", asked < 20 ? show(asked) : show(asked, 0)).replace("{b}", bears) : names.unknown;
        return [bears ? rect(kind, LEFT, top, Math.min(long, FULL), 34, 3) : rect("unsure", LEFT, top, FULL, 34, 3), long > FULL ? rect("beyond", LEFT + FULL, top, long - FULL, 34, 3) : [], text(LEFT + Math.max(FULL, long) + 14, top + 26, words, { class: "beside-word", "text-anchor": "start" })];
      }).concat(text(LEFT - 14, y + 48, names[name], { class: "beside-word", "text-anchor": "end" }));
    });
    return { node: [rows, line("goal-line", `M${LEFT + FULL} 76V622`), text(LEFT + FULL, 56, names.limit, { class: "beside-word" }), rect("asked-once", 90, 654, 34, 26, 4), text(136, 676, names.worst, { class: "note-word", "text-anchor": "start" }), rect("asked-daily", 480, 654, 34, 26, 4), text(526, 676, names.daily, { class: "note-word", "text-anchor": "start" })], update() {} };
  },

  "learn-3": (names) => arms(names, [150, 400], ({ tried }) => ["alu", "pla"].map((kind, n) => {
    const high = n && tried ? HIGH.pla : ARM.high;
    return made(names, kind, high, { words: names.tall.replace("{name}", names[kind]).replace("{n}", high), more: [down(names, MATERIALS[kind].stiff, high), `${show(grams(kind, high), 0)} g`] });
  })),

  "learn-4": (names) => arms(names, [150, 400], ({ high }) => [["alu", ARM.high], ["steel", high]].map(([kind, own]) => made(names, kind, own, { words: names.tall.replace("{name}", names[kind]).replace("{n}", own), more: [down(names, MATERIALS[kind].stiff, own), `${show(grams(kind, own), 0)} g`] }))),

  "learn-5": (names) => {
    const [faces, bars] = [ends(FIVE, 270, 5.6), columns(FIVE, 620, 230, 314)];
    return {
      node: [faces.node, bars.node, labels(names, 312), text(400, 668, names.weighs, { class: "note-word" })],
      update(_, { shape }, passed) {
        const high = (name) => (shape === "stiff" ? HIGH[name] : ARM.high);
        NAMES.forEach((name, n) => faces.set(n, name, high(name), `${high(name)} mm`, passed));
        bars.set(NAMES.map((name) => grams(name, high(name))), (value) => `${show(value, 0)} g`, passed);
      },
    };
  },

  "learn-6": (names) => { // from above one sees which way the fibres run
    const [LEFT, TOP, WIDE, TALL] = [100, 86, 380, 76];
    const run = { along: Array.from({ length: 7 }, (_, n) => `M${LEFT} ${TOP + 9.5 * (n + 1)}h${WIDE}`).join(""), across: Array.from({ length: 39 }, (_, n) => `M${LEFT + 9.5 * (n + 1)} ${TOP}v${TALL}`).join("") };
    run.woven = run.along + run.across;
    const [fibres, two] = [line("fibres"), arms(names, [270, 480], ({ fibre }) => {
      const stiff = { along: MATERIALS.carbon.stiff, across: ACROSS, woven: WOVEN }[fibre];
      return [{ kind: "carbon", sag: sinks(stiff), words: names[fibre], more: [down(names, stiff), `${show(grams("carbon"), 0)} g`] }, made(names, "alu", ARM.high, { more: [down(names, MATERIALS.alu.stiff), `${show(grams("alu"), 0)} g`] })];
    })];
    return {
      ...two, node: [text(290, 52, names.fibres_above, { class: "note-word" }), rect("face carbon", LEFT, TOP, WIDE, TALL), fibres, two.node],
      update(time, state, passed) {
        fibres.setAttribute("d", run[state.fibre]);
        two.update(time, state, passed);
      },
    };
  },

  "learn-7": (names) => {
    const warm = warmth(names);
    const pairs = { water: [["nylon", MATERIALS.nylon.stiff, "dry"], ["nylon", DAMP, "damp"]], time: [["pla", MATERIALS.pla.stiff, "fresh"], ["pla", MATERIALS.pla.stiff * WEEK, "week"]] };
    const two = arms(names, [130, 370], ({ around }) => (pairs[around] ?? pairs.water).map(([kind, stiff, words]) => ({ kind, sag: sinks(stiff), words: names[words], more: [down(names, stiff)] })));
    const cold = svg("g", {}, two.node.flat(Infinity));
    return {
      node: [warm, cold],
      update(time, state, passed) {
        warm.style.display = state.around === "heat" ? "" : "none";
        cold.style.display = state.around === "heat" ? "none" : "";
        two.update(time, state, passed);
      },
    };
  },

  "learn-8": (names) => {
    const [kilo, own] = [columns(FIVE, 290, 165, 300), columns(FIVE, 622, 165, 19.1)];
    return {
      node: [kilo.node, own.node, text(400, 50, names.per_kilo, { class: "beside-word" }), text(400, 398, names.per_arm, { class: "beside-word" }), labels(names, 326), labels(names, 658)],
      update(_, { tried }, passed) {
        kilo.set(NAMES.map((name) => MATERIALS[name].price), (value) => `$${value}`, passed);
        own.set(NAMES.map((name) => (tried ? costs(name) : null)), (value) => `$${show(value, value > 10 ? 0 : 1)}`, passed);
      },
    };
  },

  "learn-9": (names) => {
    const [LEFT, EACH, TOP, ROW] = [352, 94, 160, 124];
    const at = (n) => LEFT + n * EACH;
    const heads = NAMES.map((name, n) => text(at(n), n === 1 ? 68 : 102, names[name], { class: "choice-name" }));
    const rows = [0, 1, 2, 3].map((row) => {
      const y = TOP + row * ROW;
      return { ask: text(24, y - 6, names.asks[row], { class: "beside-word", "text-anchor": "start" }), says: text(24, y + 28, "", { class: "note-word", "text-anchor": "start" }), cells: NAMES.map((_, n) => ({ disc: svg("circle", { class: "choice", cx: at(n), cy: y, r: 24 }), cross: line("strike", `M${at(n) - 27} ${y + 27}l54 -54`) })), rule: line("choice-row", `M24 ${y + ROW / 2}H770`) };
    });
    const takes = said("sum-word on-stage");
    return {
      long: Infinity, // it is played once, and what is left stays
      node: [heads, rows.map(({ ask, says, cells, rule }) => [ask, says, cells.map(({ disc, cross }) => [disc, cross]), rule]), takes],
      update(time, { part }) {
        const reached = Math.floor((time + 0.35) / 0.7); // so many questions are answered
        rows.forEach(({ says, cells }, row) => {
          put(says, 24, TOP + row * ROW + 28, reached > row ? names.answers[part][row] : "", "start");
          cells.forEach(({ disc, cross }, n) => {
            const struck = PARTS[part][NAMES[n]] ?? 9;
            const here = reached > row;
            disc.style.opacity = here && struck >= row ? 1 : 0;
            disc.setAttribute("class", `choice ${reached > 3 && row === 3 && struck === 9 ? "taken" : ""}`);
            cross.style.opacity = here && struck === row ? 1 : 0;
          });
        });
        heads.forEach((head, n) => head.classList.toggle("gone", (PARTS[part][NAMES[n]] ?? 9) < reached));
        put(takes, 400, 672, reached > 3 ? names.takes.replace("{name}", names[left(part)[0]]) : "");
      },
    };
  },

  "practice-0": (names) => {
    const scale = kitchenScale();
    const block = (y) => [svg("path", { class: "face alu", d: `M170 ${y}l120 -120h400l-120 120Z` }), svg("path", { class: "face alu", d: `M170 ${y}h400v22h-400ZM570 ${y}l120 -120v22l-120 120Z` })];
    return {
      node: [block(270), text(370, 334, "100 mm", { class: "beside-word" }), text(668, 236, "50 mm", { class: "beside-word", "text-anchor": "start" }), text(150, 292, "4 mm", { class: "beside-word", "text-anchor": "end" }), text(400, 92, names.plate, { class: "note-word" }), svg("g", { transform: "translate(400 470) scale(1.6)" }, scale.node)],
      update: (_, { told }) => scale.show(told ? "54 g" : "? g"),
    };
  },
  "practice-1": (names) => {
    const [faces, words] = [ends([250, 550], 420, 9), [said("sum-word on-stage"), said("sum-word on-stage")]];
    return {
      node: [faces.node, text(250, 470, names.first, { class: "beside-word" }), text(550, 470, names.second, { class: "beside-word" }), words, text(400, 590, names.alike, { class: "note-word" })],
      update(_, { told }, passed) {
        faces.set(0, "alu", ARM.high, `${ARM.high} mm`, passed);
        faces.set(1, "pla", told ? 2 * ARM.high : ARM.high, told ? `${2 * ARM.high} mm` : "? mm", passed);
        put(words[0], 250, 520, `${OTHER.grams} g`);
        put(words[1], 550, 520, told ? "40 g" : "? g");
      },
    };
  },
  "practice-2": (names) => { // a mount that holds a warm motor
    const [link, motor, hot] = [line("bar-body"), rect("motor-box", -70, -110, 140, 110, 10), waves({ count: 4 })];
    const says = [said("beside-word"), said("sum-word on-stage")];
    const warm = svg("g", {}, motor, text(0, -46, "60 °C", { class: "chart-word" }), svg("g", { transform: "translate(0 -126)" }, hot.node));
    let [seen, high] = [0, 34];
    return {
      node: [wall(140, 270, 520), link, warm, says],
      update(_, { picked }, passed) {
        const kind = ["pla", "nylon", "alu"][picked] ?? "";
        const goal = [150, 70, 0][picked] ?? 0;
        seen = follow(seen, goal, passed * 2);
        high = follow(high, picked === 0 ? 68 : 34, passed * 5);
        const shape = bar({ high });
        shape.set(hanging(430, seen, { x: 140, y: 390 }));
        link.setAttribute("d", shape.body.getAttribute("d"));
        link.setAttribute("class", `bar-body ${kind || "pla"}`);
        const [x, y] = shape.at(0.78, -1);
        warm.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(seen * 0.17).toFixed(1)})`);
        hot.move(4, passed);
        put(says[0], 370, 590, kind ? names[kind] : names.mount);
        put(says[1], 370, 640, ["", names.bends, names.little, names.holds][(picked ?? -1) + 1]);
      },
    };
  },
  "practice-3": (names) => arms(names, [130, 370], ({ told }) => {
    const high = told ? Math.round(ARM.high * Math.cbrt(MATERIALS.nylon.stiff / DAMP) * 2) / 2 : ARM.high;
    return [{ kind: "nylon", sag: sinks(MATERIALS.nylon.stiff), words: names.dry_season, more: [down(names, MATERIALS.nylon.stiff)] }, { kind: "nylon", high, sag: sinks(DAMP, high), words: told ? names.grown.replace("{n}", high) : names.wet_season, more: [down(names, DAMP, high)] }];
  }),
};
