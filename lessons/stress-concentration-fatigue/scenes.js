// Where the pull has to squeeze past a hole or round a corner, how a crack creeps on, and the line that says how many cycles a stress may come.

import { weight } from "../drawing/bar.js";
import { follow, put, svg, text } from "../drawing/draw.js";
import { arrow, distance, height } from "../drawing/force.js";
import { ONE, papers, span } from "../drawing/papers.js";
import { ARM, BLUNT, HOLE, MANY, PLAIN, PLATE, REF, SHARP, about, arm, bears, beside, deep, factor, lasts, peak, show } from "./fatigue.js";

const line = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", anchor = "middle", kind = "beside-word") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const small = (words, y = 670) => text(400, y, words, { class: "note-word" });
const rect = (kind, x, y, width, height, rx = 0) => svg("rect", { class: kind, x, y, width, height, rx });
const clear = (points) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
const STEP = (ARM.block - ARM.high) / 2; // mm: how far the block stands out over the arm, above and below

/** The upper edge of an arm that grows out of a block, from the corner on: [along, up] in mm, from the block's face and the arm's middle. */
const edge = (radius, long) => [...Array.from({ length: 13 }, (_, n) => [radius * (1 - Math.cos((n * Math.PI) / 24)), ARM.high / 2 + radius * (1 - Math.sin((n * Math.PI) / 24))]), [long, ARM.high / 2]];

/** The block with its arm. `set(radius, sink)` bends it down; `corner()` is where its upper corner is. */
function bracket({ x, y, mm, long, back }) {
  const body = line("bar-body plastic");
  const fall = (along, sink) => sink * (along / long) ** 2;
  return {
    node: body,
    set(radius, sink = 0) {
      const fine = edge(radius, long).flatMap((one, n, all) => (n < all.length - 1 ? [one] : span(all[n - 1][0], long, 20).map((along) => [along, one[1]])));
      const place = (way) => fine.map(([along, up]) => [x + along * mm, y - way * up * mm + fall(along, sink)]);
      const half = STEP + ARM.high / 2;
      body.setAttribute("d", `M${x - back} ${y - half * mm}H${x}L${clear(place(1))}L${clear(place(-1).reverse())}L${x} ${y + half * mm}H${x - back}Z`);
      return y + fall(long, sink);
    },
  };
}

/** A jagged crack from (x, y) down. */
const jagged = (x, y, long) => `M${x} ${y}${Array.from({ length: Math.max(1, Math.round(long / 14)) }, (_, n, all = Math.max(1, Math.round(long / 14))) => `l${n % 2 ? -7 : 7} ${long / all}`).join("")}`;

/** A wide plate with a hole or a slit, pulled from above and below. On the cut through the hole one arrow for each mm beside it. `of(state)` says the pull in MPa, how high the hole is, and `lines` or arrows. */
function plate(names, of) {
  const [X, CUT, MM, EACH] = [400, 235, 24, 7]; // EACH: units for 1 MPa
  const beyond = 14 - HOLE / 2; // mm of plate on each side of the hole
  const hole = svg("ellipse", { class: "hole", cx: X, cy: CUT, rx: (HOLE / 2) * MM });
  const pulls = Array.from({ length: 2 * beyond + 2 }, () => arrow("load"));
  const ways = Array.from({ length: 14 }, () => line("way"));
  const [flow, cut] = [svg("g", {}, ways), svg("g", {}, line("goal-line", `M46 ${CUT}H${X - (HOLE / 2) * MM}M${X + (HOLE / 2) * MM} ${CUT}H754`), pulls.map((one) => one.node))];
  const [most, rest] = [said("", "middle", "sum-word on-stage"), said("", "middle", "note-word")];
  let seen = null;
  return {
    node: [rect("bar-body plastic", X - 14 * MM, 40, 28 * MM, 550), flow, hole, cut, most, rest],
    update(_, state, passed) {
      const { mpa, high, lines, quiet, scale = EACH } = of(state);
      seen = seen ? [follow(seen[0], high, passed * 7), follow(seen[1], mpa, passed * 7)] : [high, mpa];
      hole.setAttribute("ry", (seen[0] / 2) * MM);
      flow.style.opacity = lines ? 1 : 0;
      cut.style.opacity = most.style.opacity = rest.style.opacity = lines ? 0 : 1;
      if (lines) ways.forEach((one, n) => one.setAttribute("d", round(X, CUT, (HOLE / 2) * MM, (n - 6.5) * 46)));
      pulls.forEach((one, n) => {
        const [side, far] = [n % 2 ? 1 : -1, Math.floor(n / 2)];
        one.set(X + side * (HOLE / 2 + far) * MM, CUT, 0, quiet ? 0 : beside(far, Math.max(1, seen[0])) * seen[1] * scale);
      });
      put(most, X, 640, quiet ? "? MPa" : names.edge.replace("{n}", show(peak(high) * mpa)));
      put(rest, X, 675, names.plate.replace("{n}", show(mpa)));
    },
  };
}
/** One way of the pull, `aside` units from the middle, that goes round a hole of `radius` as water goes round a stone. */
function round(x, y, radius, aside) {
  const points = span(-195, 355, 60).map((down) => {
    let [from, to] = [Math.sqrt(Math.max(0, radius ** 2 - down ** 2)), Math.abs(aside) + radius];
    for (let n = 0; n < 24; n++) { // halve the gap, until aside = at × (1 − r² ÷ far²)
      const at = (from + to) / 2;
      if (at * (1 - radius ** 2 / (at ** 2 + down ** 2)) < Math.abs(aside)) from = at;
      else to = at;
    }
    return [x + Math.sign(aside) * to, y + down];
  });
  return `M${clear(points)}`;
}

/** The root of the arm, large, with the stress on its cut, and the whole arm below it. */
function root(names) {
  const [X, Y, MM, EACH] = [330, 250, 17, 12]; // EACH: units for 1 MPa
  const large = bracket({ x: X, y: Y, mm: MM, long: 25, back: 230 });
  const pulls = Array.from({ length: 8 }, () => arrow("load"));
  const cut = line("goal-line");
  const whole = bracket({ x: 160, y: 575, mm: 2.4, long: ARM.long, back: 60 });
  const [load, far, tall, says] = [weight(), distance(), height(), said("", "start", "sum-word on-stage")];
  let seen = null;
  return {
    node: [large.node, cut, pulls.map((one) => one.node), says, whole.node, svg("circle", { class: "look-here", cx: 162, cy: 565, r: 30 }), load.node, far.node, tall.node],
    update(_, { radius }, passed) {
      seen = seen === null ? radius : follow(seen, radius, passed * 7);
      large.set(seen);
      const at = X + seen * MM * 0.7;
      const up = (ARM.high / 2 + seen * (1 - Math.sin(Math.acos(0.3)))) * MM; // the edge of the arm at the cut
      cut.setAttribute("d", `M${at} ${Y - up - 40}V${Y + up + 40}`);
      const extra = factor(radius) - 1;
      [0, 1.2, 2.4, 3.6].forEach((inside, n) => { // mm below the edge
        const long = PLAIN * (1 - inside / (ARM.high / 2) + extra * Math.exp((-2 * inside) / seen)) * EACH;
        const place = up - 5 - inside * MM;
        pulls[n].set(at, Y - place, -long, 0);
        pulls[n + 4].set(at - long, Y + place, long, 0);
      });
      put(says, X + 5.2 * MM + 50, 110, `${show(PLAIN * factor(radius))} MPa`, "start");
      const tip = whole.set(seen, 26);
      load.set(630, tip + 8, `${ARM.newtons} N`, 0.8);
      tall.set(Y - 5 * MM, Y + 5 * MM, X + 23 * MM, `${ARM.high} mm`);
      far.set(160, 640, 530, `${ARM.long} mm`);
    },
  };
}

/** An arm that broke, or a round shaft, seen from its end: lines where the crack crept, grey grains where the rest snapped. `share` of its height is smooth. */
function face(x, y, size, turned = false) {
  const [smooth, rings] = [svg("path", { class: "crept" }), line("rings")];
  const grains = svg("g", { class: "grains" }, Array.from({ length: 160 }, (_, n) => svg("circle", { cx: x + ((n * 0.7549) % 1) * size, cy: y + ((n * 0.5698) % 1) * size, r: 3 + (n % 3) })));
  const shape = (kind) => rect(kind, x, y, size, size, turned ? size / 2 : 0);
  const id = `face-${x}`;
  return {
    node: svg("g", {}, svg("clipPath", { id }, shape("snapped")), svg("g", { "clip-path": `url(#${id})` }, shape("snapped"), grains, smooth, rings), shape("face-edge")),
    set(share) {
      const bow = (deep) => `M${x} ${y + deep * 0.72}Q${x + size / 2} ${y + deep * 1.28} ${x + size} ${y + deep * 0.72}`;
      smooth.setAttribute("d", share > 0 ? `${bow(share * size)}V${y}H${x}Z` : "");
      rings.setAttribute("d", span(0, share * size, Math.max(1, Math.round((share * size) / 16))).slice(1, -1).map(bow).join(""));
    },
  };
}

/** Squared paper whose scale below goes by tens: a place on it is the number of zeros. */
const tens = (names, up) => papers(ONE, { from: 1.8, to: 6.5, marks: [2, 3, 4, 5, 6], squares: span(2, 6, 8), show: (zeros) => (zeros === 6 ? names.million : (10 ** zeros).toLocaleString("en-US")), name: names.cycles }, [up])[0];
const zeros = (cycles) => Math.log10(cycles);

export const SCENES = {
  "learn-0": (names) => {
    const both = [[SHARP, 170], [BLUNT, 480]].map(([radius, y]) => ({ radius, y, body: bracket({ x: 190, y, mm: 8, long: 58, back: 110 }), load: weight(), crack: line("crack") }));
    const [counts, says] = [said("", "middle", "sum-word on-stage"), said("", "start")];
    return {
      long: 6,
      node: [both.map((one) => [one.load.node, one.body.node, one.crack]), text(420, 60, names.sharp, { class: "beside-word" }), text(420, 370, names.round, { class: "beside-word" }), counts, says],
      update(time, { tried }) {
        const breaks = arm(SHARP).cycles;
        const cycles = tried ? Math.min(breaks, (time / 4) * breaks) : 0;
        const broken = tried && time >= 4;
        both.forEach(({ radius, y, body, load, crack }, n) => {
          const down = broken && !n ? 14 : 14 - 12 * Math.cos(time * 7);
          const tip = body.set(radius, down);
          load.set(630, tip + 34, "1 kg", 0.85);
          crack.setAttribute("d", broken && !n ? jagged(197, y - 41, 84) : "");
        });
        put(counts, 420, 668, tried ? names.times.replace("{n}", about(Math.max(1, cycles))) : "");
        put(says, 215, 116, broken ? names.broken : "", "start");
      },
    };
  },
  "learn-1": (names) => plate(names, ({ mpa, view }) => ({ mpa, high: HOLE, lines: view === "lines" })),
  "learn-2": (names) => plate(names, ({ flat }) => ({ mpa: 1, high: flat, scale: 21.5 })),
  "learn-3": root,
  "learn-4": (names) => { // one pull that grows, on a plate with a hole
    const [X, CUT, MM, FULL] = [400, 210, 24, 150];
    const [pulls, crack] = [Array.from({ length: 22 }, () => arrow("load")), line("crack")];
    const [says, name, body] = [said("", "middle", "sum-word on-stage"), said(), rect("bar-body", X - 14 * MM, 50, 28 * MM, 420)];
    const share = [...Array(11).keys()].map((far) => beside(far, HOLE));
    return {
      long: 4.5,
      node: [body, svg("ellipse", { class: "hole", cx: X, cy: CUT, rx: 4 * MM, ry: 4 * MM }), line("goal-line", `M46 ${CUT + FULL}H754`), pulls.map((one) => one.node), crack, text(X, CUT + FULL + 52, names.limit, { class: "beside-word" }), name, says],
      update(time, { which }) {
        const [ductile, grown] = [which === "alu", Math.min(1, time / 2.6)];
        const pull = grown * (ductile ? 1.02 : 1 / 3); // of the limit, far from the hole
        const broken = !ductile && grown === 1;
        put(name, X, 86, ductile ? names.metal : names.printed);
        body.setAttribute("class", `bar-body ${ductile ? "metal" : "plastic"}`);
        pulls.forEach((one, n) => one.set(X + (n % 2 ? 1 : -1) * (4 + Math.floor(n / 2)) * MM, CUT, 0, broken ? 0 : Math.min(1, share[Math.floor(n / 2)] * pull) * FULL));
        crack.setAttribute("d", broken ? [-1, 1].map((side) => `M${X + side * 4 * MM} ${CUT}${Array.from({ length: 10 }, (_, n) => `l${side * MM} ${n % 2 ? -9 : 9}`).join("")}`).join("") : "");
        put(says, X, 560, broken ? names.cracks : ductile && grown === 1 ? names.shares : "");
      },
    };
  },
  "learn-5": (names) => {
    const [X, Y, MM] = [190, 230, 20];
    const [body, crack, end] = [bracket({ x: X, y: Y, mm: MM, long: 25, back: 130 }), line("crack"), face(530, 440, 190)];
    const [depth, crept, rest] = [said("", "start", "sum-word on-stage"), said("", "end"), said("", "end")];
    const tore = said("", "start");
    const view = text(720, 672, names.end, { class: "note-word", "text-anchor": "end" });
    let [seen, clock] = [0, 0];
    return {
      node: [body.node, crack, svg("circle", { class: "look-here", cx: X + 9, cy: Y - (ARM.high / 2) * MM + 4, r: 34 }), depth, tore, end.node, crept, rest, view],
      update(_, { done }, passed) {
        clock += passed;
        const now = deep(done / 100);
        seen = follow(seen, now, passed * 7);
        const whole = done >= 100;
        body.set(SHARP, whole ? 0 : 7 - 7 * Math.cos(clock * 5));
        const open = whole ? 0 : 2 - 2 * Math.cos(clock * 5); // the crack opens each time the arm goes down
        const [x, top, foot] = [X + 9, Y - (ARM.high / 2) * MM, Y - (ARM.high / 2 - seen) * MM];
        crack.style.opacity = now ? 1 : 0;
        crack.setAttribute("d", `M${x - 2 - open} ${top}L${x} ${foot}L${x + 2 + open} ${top}Z${whole ? jagged(x, foot, (ARM.high - seen) * MM) : ""}`);
        put(depth, X + 60, 78, names.deep.replace("{n}", show(now, now < 1 ? 2 : 1)), "start");
        put(tore, X + 60, Y + 60, whole ? names.tore : "", "start");
        end.set(whole ? now / ARM.high : 0);
        end.node.style.opacity = view.style.opacity = whole ? 1 : 0;
        put(crept, 512, 494, whole ? names.crept : "", "end");
        put(rest, 512, 596, whole ? names.snapped : "", "end");
      },
    };
  },
  "learn-6": (names) => {
    const [LEFT, RIGHT, FIRST, SECOND] = [95, 685, 190, 480];
    const [plain, byTens] = [(value) => LEFT + (value / 1e6) * (RIGHT - LEFT), (value) => LEFT + ((zeros(value) - 2) / 4) * (RIGHT - LEFT)];
    const all = [100, 1000, 10000, 100000, 1000000];
    const written = (value) => (value === 1e6 ? names.million : value.toLocaleString("en-US"));
    const ruled = (y, place, marks) => svg("g", {}, rect("ruled", LEFT - 65, y, RIGHT - LEFT + 130, 76, 6), line("ruled-marks", marks.map((value) => `M${place(value)} ${y}v28`).join("")));
    const dots = [svg("circle", { class: "chart-dot", r: 13 }), svg("circle", { class: "chart-dot", r: 13 })];
    const word = (value, x, y) => text(x, y, written(value), { class: "chart-word" });
    let seen = 2;
    return {
      node: [text(400, 110, names.even, { class: "beside-word" }), ruled(FIRST, plain, [0, 200000, 400000, 600000, 800000, 1000000]), [200000, 400000, 600000, 800000].map((value) => word(value, plain(value), FIRST + 60)), text(LEFT, FIRST + 60, "0", { class: "chart-word" }), text(RIGHT, FIRST + 60, names.million, { class: "chart-word" }),
        text(400, 400, names.tens, { class: "beside-word" }), ruled(SECOND, byTens, all), all.map((value) => word(value, byTens(value), SECOND + 60)), all.slice(1).map((value) => text((byTens(value) + byTens(value / 10)) / 2, SECOND + 116, "× 10", { class: "note-word" })), dots],
      update(_, { zeros: goal }, passed) {
        seen = follow(seen, goal, passed * 7);
        dots[0].setAttribute("transform", `translate(${plain(10 ** seen).toFixed(1)} ${FIRST})`);
        dots[1].setAttribute("transform", `translate(${byTens(10 ** seen).toFixed(1)} ${SECOND})`);
      },
    };
  },
  "learn-7": (names) => {
    const own = tens(names, { from: 0, to: 34, marks: [0, 5, 10, 15, 20, 25, 30], name: names.stress });
    const curve = line("drawn", own.line(span(2, zeros(REF.moves), 80).map((at) => [at, bears(10 ** at)]).filter(([, mpa]) => mpa < 34)));
    const [guide, dot, more, first] = [line("goal-line"), svg("circle", { class: "chart-dot", r: 12 }), distance(), svg("circle", { class: "chart-dot first", r: 9 })];
    first.setAttribute("transform", `translate(${own.x(zeros(lasts(REF.stress)))} ${own.y(REF.stress)})`);
    let seen = REF.stress;
    return {
      node: [own.node, curve, guide, [300, 3000, 30000, 300000].map((cycles) => text(own.x(zeros(cycles)) - 5, own.y(0) - 14, cycles.toLocaleString("en-US"), { class: "half-word", "text-anchor": "end" })), more.node, first, dot, text(own.x(2.65), own.y(31), names.pla, { class: "beside-word on-paper", "text-anchor": "start" })],
      update(_, { stress }, passed) {
        seen = follow(seen, stress, passed * 7);
        const [x, y] = [own.x(zeros(Math.min(REF.moves, lasts(seen)))), own.y(seen)];
        guide.setAttribute("d", `M${own.x(1.8)} ${y}H${x}V${own.y(0)}`);
        dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        const half = stress === REF.stress / 2;
        more.set(half ? own.x(zeros(lasts(REF.stress))) : 0, half ? own.x(zeros(lasts(stress))) : 0, own.y(4), half ? names.more : "");
      },
    };
  },
  "learn-8": (names) => {
    const [X, Y, CELL, ROW] = [85, 285, 42, 15];
    const cells = Array.from({ length: 105 }, (_, n) => rect("day", X + (n % ROW) * CELL, Y + Math.floor(n / ROW) * CELL, CELL - 6, CELL - 6, 4));
    const [body, load, says] = [bracket({ x: 200, y: 130, mm: 7.5, long: 60, back: 100 }), weight(), said("", "middle", "sum-word on-stage")];
    let [seen, full] = [SHARP, 0];
    return {
      node: [load.node, body.node, cells, says, small(names.day, 672)],
      update(_, { radius }, passed) {
        seen = follow(seen, radius, passed * 7);
        const { days } = arm(radius);
        full = follow(full, days, passed * 5);
        const tip = body.set(seen, 14);
        load.set(628, tip + 32, "1 kg", 0.8);
        cells.forEach((one, n) => (one.style.fillOpacity = Math.max(0, Math.min(1, full - n)).toFixed(2)));
        put(says, 400, 622, names.days.replace("{n}", show(days, days < 10 ? 1 : 0)));
      },
    };
  },
  "learn-9": (names) => {
    const [LEFT, WIDE] = [70, 660];
    const rows = Object.entries(MANY).map(([name, { once, many }], n) => {
      const y = 110 + n * 190;
      const part = many / once;
      return svg("g", {}, text(LEFT, y, names[name], { class: "beside-word", "text-anchor": "start" }), rect("bears-once", LEFT, y + 18, WIDE, 40, 5), rect("bears-often", LEFT, y + 62, WIDE * part, 40, 5),
        text(LEFT + WIDE - 14, y + 47, `${once} MPa`, { class: "row-value", "text-anchor": "end" }), text(LEFT + WIDE * part + 14, y + 92, `${many} MPa, ${names[`often_${name}`]}`, { class: "chart-word", "text-anchor": "start" }));
    });
    return { node: [rows, rect("bears-once", 90, 648, 34, 26, 4), text(136, 670, names.once, { class: "note-word", "text-anchor": "start" }), rect("bears-often", 420, 648, 34, 26, 4), text(466, 670, names.often, { class: "note-word", "text-anchor": "start" })], update() {} };
  },
  "practice-0": (names) => plate(names, ({ told }) => ({ mpa: PLATE, high: HOLE, quiet: !told, scale: 10 })),
  "practice-1": (names) => { // a clear plate with a crack from the hole of its screw
    const screw = svg("g", {}, svg("circle", { class: "hole", cx: 250, cy: 330, r: 46 }), svg("circle", { class: "bar-body metal", cx: 250, cy: 330, r: 36 }), line("bar-fibre", "M230 330H270M250 310V350"));
    const crack = line("crack", "M296 330l34 -9l30 13l32 -11l34 9l30 -4");
    const [drilled, longer] = [svg("circle", { class: "hole", cx: 462, cy: 328, r: 15 }), line("crack")];
    return {
      node: [rect("bar-body plastic", 90, 130, 620, 400, 14), screw, crack, longer, drilled],
      long: 2.5,
      update(time, { picked, told }) {
        const grown = picked !== null && !told ? Math.min(1, time / 2.5) : 0;
        drilled.style.opacity = told ? 1 : 0;
        longer.setAttribute("d", grown ? `M456 328${Array.from({ length: Math.ceil(grown * 8) }, (_, n) => `l30 ${n % 2 ? -9 : 9}`).join("")}` : "");
      },
    };
  },
  "practice-2": (names) => {
    const [body, load] = [bracket({ x: 200, y: 280, mm: 11, long: 42, back: 120 }), weight()];
    return {
      long: 2 * Math.PI - 1.6, // with the pause at its end three whole cycles
      node: [load.node, body.node, text(400, 590, names.bears, { class: "sum-word on-stage" })],
      update(time) { load.set(642, body.set(2, 14 - 14 * Math.cos(time * 3)) + 46, "", 1); },
    };
  },
  "practice-3": (names) => {
    const end = face(220, 120, 360, true);
    end.set(0.72);
    return { node: [end.node, text(400, 550, names.shaft, { class: "note-word" })], update() {} };
  },
};
