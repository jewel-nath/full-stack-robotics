// The pictures of Learn and Practice: dots of a robot's speed over its volts, the line among them, and what is left over.

import { follow, put, svg, text } from "../drawing/draw.js";
import { handles, scatter, straight } from "../drawing/fit.js";
import { table } from "../drawing/notes.js";
import { ONE, papers } from "../drawing/papers.js";
import { robot } from "../drawing/robot.js";
import { AGAIN, CHIP, LIFT, LINE, ROBOT, SAG, SHAPES, TAPE, TRUTH, at, best, fan, leftovers, off, places, squares, trembles, withWild } from "./line.js";

export const HANDS = [0.5, 6.5]; // V where the two handles are
const REACH = [-10, 70]; // cm/s from the foot of the paper to its top
const LIVELY = 7; // how fast something new grows, in shares of the way each second
const DRIVE = 1.7; // s for one drive of one second, with a rest after it
const FULL = 620; // the sum of squares that fills the bar

const path = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word", anchor = "middle") => text(0, 0, words, { class: kind, "text-anchor": anchor });
export const signed = (value) => (value > 0 ? `+${value}` : String(value).replace("-", "−"));
const plain = (value) => String(value).replace("-", "−");
const tenth = (value) => Math.round(value * 10) / 10 || 0;
const every = (from, to, by) => Array.from({ length: Math.floor((to - from) / by + 1e-9) + 1 }, (_, n) => from + n * by);
const fill = (words, n) => words.replace("{n}", n);

/** The line that two handles hold. */
export const between = ([left, right], [from, to] = HANDS) => ({ slope: (right - left) / (to - from), start: left - (from * (right - left)) / (to - from) });

/** The sheet of the robot: volts below, cm/s at the side. */
function speeds(names, place = ONE[0], { to = 7, marks = every(0, to, 1), up = REACH, ups = every(0, up[1], 20), squared = every(up[0], up[1], 10), show = String } = {}) {
  const [own] = papers([place], { from: 0, to, marks, name: names.volts, show }, [{ from: up[0], to: up[1], marks: ups, squares: squared, name: names.speed, show: plain }]);
  return { ...own, reach: up, wide: [0, to] };
}
const across = (own, line, [from, to] = own.wide) => straight(own, line, from, to, own.reach);

/** A bar as long as a sum of squares, with its number behind it. */
function sumBar(y, kind) {
  const [bar, words] = [svg("rect", { class: `sum-bar ${kind}`, x: 130, y, height: 26, rx: 3 }), said("", "beside-word", "start")];
  return {
    node: svg("g", {}, bar, words),
    put(value, name) {
      const long = Math.max(3, Math.min(1, value / FULL) * 380);
      bar.setAttribute("width", name ? long.toFixed(1) : 0);
      put(words, 142 + long, y + 23, name && `${name} ${Math.round(value)}`, "start");
    },
  };
}

export const scenes = (lay) => ({
  "learn-0": (names) => { // each drive lasts one second, here too. How far the robot gets is how high its dot is
    const own = speeds(names, { top: 236, foot: 594 });
    const [FLOOR, FROM, CM] = [106, 150, 8.6];
    const [body, shows] = [robot(), said("", "beside-word")];
    const car = svg("g", {}, body.node);
    const old = scatter(own, { most: 5 });
    const fresh = scatter(own, { most: 5 });
    fresh.dots.forEach((dot) => dot.classList.add("fresh"));
    const says = [said("", "beside-word on-paper", "start"), said("", "beside-word on-paper", "start")];
    const floor = svg("g", {}, path("floor", `M-900 ${FLOOR}H1700`), path("floor-marks", every(0, 60, 10).map((cm) => `M${FROM + cm * CM} ${FLOOR}v14`).join("")), every(0, 60, 20).map((cm) => text(FROM + cm * CM, FLOOR + 42, cm ? cm : "0 cm", { class: "chart-word" })));
    old.show(ROBOT);
    return {
      long: 1e6,
      node: [floor, car, shows, own.node, path("zigzag", own.line(ROBOT)), path("fit-line of-motor", across(own, LINE, [1.4, 6.6])), old.node, fresh.node, says],
      update(time, { tried }) {
        const [n, passed] = [Math.floor(time / DRIVE) % 5, time % DRIVE];
        const [volts, speed] = (tried ? AGAIN : ROBOT)[n];
        const far = speed * Math.min(1, passed);
        car.setAttribute("transform", `translate(${(FROM - 46 + far * CM).toFixed(1)} ${FLOOR}) scale(0.5)`);
        body.turn(far * 0.3);
        put(shows, FROM - 46 + far * CM, FLOOR - 76, `${volts} V`);
        [old, fresh].forEach((all, k) => all.dots.forEach((dot, m) => dot.classList.toggle("now", m === n && Boolean(k) === tried && passed >= 1)));
        fresh.show(tried ? AGAIN.slice(0, Math.min(5, Math.floor(time / 0.4))) : []);
        const done = tried && time > 2;
        const { line: near, zigzag: far2 } = off(ROBOT, AGAIN);
        put(says[0], 160, 282, done ? fill(names.off_line, near.toFixed(1)) : "", "start");
        put(says[1], 160, 320, done ? fill(names.off_zigzag, far2.toFixed(1)) : "", "start");
      },
    };
  },
  "learn-1": (names) => {
    const own = speeds(names);
    const dots = scatter(own, { most: 5 });
    const [line, steps, guide] = [path("fit-line"), path("steps-under"), path("guide-line")];
    const [begins, rises] = [said("", "beside-word on-paper", "start"), said("", "beside-word on-paper", "start")];
    const ring = svg("circle", { class: "start-ring", r: 13 });
    return {
      node: [own.node, guide, steps, line, dots.node, ring, begins, rises],
      update(_, { start, slope }) {
        const now = { start, slope };
        dots.show(ROBOT);
        dots.dots.forEach((dot) => dot.classList.add("outside"));
        line.setAttribute("d", across(own, now));
        const inside = every(0, 6, 1).filter((x) => at(now, x + 1) <= REACH[1]);
        steps.setAttribute("d", slope ? inside.map((x) => `M${own.x(x)} ${own.y(at(now, x))}H${own.x(x + 1)}V${own.y(at(now, x + 1))}`).join("") : "");
        guide.setAttribute("d", own.guide(5, own.y(at(now, 5))));
        own.tell([{ time: 5, words: "5 V" }, { value: at(now, 5), words: plain(at(now, 5)) }]);
        ring.setAttribute("cx", own.x(0));
        ring.setAttribute("cy", own.y(start));
        put(begins, own.x(0) + 22, own.y(start) + (slope > 0 ? 38 : -20), `${names.start} ${plain(start)}`, "start");
        put(rises, own.x(3) + 12, own.y(at(now, 2.5)) + 9 + (slope < 3 ? 26 : 0), `${names.slope} ${slope}`, "start");
      },
    };
  },
  "learn-2": (names) => {
    const own = speeds(names, { top: 140, foot: 594 });
    const dots = scatter(own, { most: 5 });
    const line = path("fit-line");
    const [words, sum] = [ROBOT.map(() => said("", "beside-word on-paper", "start")), said("", "sum-word on-stage")];
    const grips = handles(own, { at: HANDS, range: REACH, names: names.ends, changed: lay });
    return {
      node: [own.node, line, dots.node, words, sum, grips.node],
      update(_, { ends }) {
        const now = between(ends);
        const all = leftovers(now, ROBOT).map(tenth);
        line.setAttribute("d", across(own, now));
        dots.show(ROBOT, { line: now, sticks: 1 });
        words.forEach((one, n) => put(one, own.x(ROBOT[n][0]) + 18, own.y(ROBOT[n][1]) + (all[n] < 0 ? 24 : -8), signed(all[n]), "start"));
        put(sum, 400, 46, `${all.map((one, n) => (n ? `${one < 0 ? "−" : "+"} ${Math.abs(one)}` : plain(one))).join(" ")} = ${plain(tenth(all.reduce((a, b) => a + b, 0)))}`);
        grips.put(ends);
      },
    };
  },
  "learn-3": (names) => {
    const own = speeds(names, { top: 146, foot: 594 });
    const dots = scatter(own, { most: 5 });
    const [line, ideal] = [path("fit-line"), path("fit-line of-motor")];
    const bars = [sumBar(14, "mine"), sumBar(52, "of-best")];
    const grips = handles(own, { at: HANDS, range: REACH, names: names.ends, changed: lay });
    let grown = 0;
    return {
      node: [own.node, ideal, dots.node, line, bars.map((one) => one.node), grips.node],
      update(_, { ends, shown }, passed) {
        const now = between(ends);
        grown = follow(grown, 1, passed * LIVELY);
        line.setAttribute("d", across(own, now));
        ideal.setAttribute("d", shown ? across(own, LINE) : "");
        dots.show(ROBOT, { line: now, sticks: 1, squares: grown });
        bars[0].put(squares(now, ROBOT), names.yours);
        bars[1].put(squares(LINE, ROBOT), shown ? names.best : "");
        grips.put(ends);
      },
    };
  },
  "learn-4": (names) => { // the line above, and below it how large the sum gets when one of the two sliders moves
    const own = speeds(names, { top: 74, foot: 280 }, { ups: [0, 30, 60] });
    const dots = scatter(own, { most: 5, r: 10 });
    const line = path("fit-line of-motor");
    const ways = { shift: { to: [32, 40], show: plain, name: names.shift }, turn: { to: [7, 13], show: plain, name: names.slope_of } };
    const bowls = Object.fromEntries(Object.entries(ways).map(([way, { to: [from, to], show, name }]) => [way, papers([{ top: 400, foot: 594 }], { from, to, marks: every(from, to, 1), show, name }, [{ to: 220, marks: [0, 100, 200], name: names.sum }])[0]]));
    const [curve, ball, says] = [path("bowl"), svg("circle", { class: "fit-handle", r: 13 }), said("", "beside-word on-paper", "middle")];
    const middle = svg("circle", { class: "middle-point", cx: own.x(LINE.x), cy: own.y(LINE.y), r: 9 });
    return {
      node: [own.node, line, dots.node, middle, Object.values(bowls).map((one) => one.node), curve, ball, says],
      update(_, { shift, turn, moved, found }) {
        middle.style.display = found ? "" : "none";
        const lifted = (high, slope) => ({ slope, start: high - slope * LINE.x }); // so high at 4 V
        const now = lifted(shift, turn);
        const bowl = bowls[moved];
        for (const [way, one] of Object.entries(bowls)) one.node.style.display = way === moved ? "" : "none";
        line.setAttribute("d", across(own, now));
        dots.show(ROBOT, { line: now, sticks: 1, squares: 1 });
        const sum = (value) => squares(moved === "shift" ? lifted(value, turn) : lifted(shift, value), ROBOT);
        const [from, to] = ways[moved].to;
        curve.setAttribute("d", bowl.line(every(from, to, 0.25).map((value) => [value, sum(value)])));
        const here = moved === "shift" ? shift : turn;
        ball.setAttribute("cx", bowl.x(here));
        ball.setAttribute("cy", bowl.y(sum(here)));
        put(says, Math.max(bowl.x(from) + 30, Math.min(bowl.x(to) - 30, bowl.x(here))), bowl.y(sum(here)) - 26, Math.round(sum(here)));
      },
    };
  },
  "learn-5": (names) => byHand(names),
  "learn-6": (names) => {
    const own = speeds(names, ONE[0], { up: [-10, 90] });
    const dots = scatter(own, { most: 5 });
    const [before, line, arrows] = [path("fit-line of-motor beyond"), path("fit-line of-motor"), path("falls")];
    const marks = [0, 1].map(() => svg("circle", { class: "heap-dot wild", r: 12 }));
    const [asks, says] = [[0, 1].map(() => said("?", "beside-word on-paper", "start")), said("", "sum-word")];
    const sticks = path("fit-stick");
    let seen = LINE;
    return {
      node: [own.node, before, line, arrows, sticks, dots.node, marks, asks, says],
      update(_, { which, wild, tried }, passed) {
        const now = withWild(which, wild);
        const goal = tried ? best(now) : LINE;
        seen = { start: follow(seen.start, goal.start, passed * LIVELY), slope: follow(seen.slope, goal.slope, passed * LIVELY) };
        before.setAttribute("d", across(own, LINE));
        line.setAttribute("d", across(own, tried ? seen : LINE));
        const falls = tried ? [ROBOT.findIndex(([, y], n) => y !== now[n][1])].filter((n) => n >= 0).map((n) => [ROBOT[n], now[n][1]]) : [ROBOT[2], ROBOT[4]].map((one) => [one, one[1] - 30]);
        sticks.setAttribute("d", tried ? now.map(([x, y]) => `M${own.x(x)} ${own.y(y)}V${own.y(at(seen, x)).toFixed(1)}`).join("") : "");
        arrows.setAttribute("d", falls.map(([[x, y], low]) => (Math.abs(y - low) > 8 ? `M${own.x(x)} ${own.y(y)}V${own.y(low) + (low < y ? -14 : 14)}` : "")).join(""));
        dots.show(ROBOT);
        dots.dots.forEach((dot, n) => dot.classList.toggle("outside", tried && now[n][1] !== ROBOT[n][1]));
        marks.forEach((mark, n) => {
          mark.style.display = falls[n] ? "" : "none";
          if (falls[n]) for (const [name, value] of Object.entries({ cx: own.x(falls[n][0][0]), cy: own.y(falls[n][1]) })) mark.setAttribute(name, value);
          put(asks[n], falls[n] ? own.x(falls[n][0][0]) + 22 : 0, falls[n] ? own.y(falls[n][1]) + 9 : 0, falls[n] && !tried ? "?" : "", "start");
        });
        put(says, 440, 122, tried ? `${names.start} ${plain(tenth(goal.start))}, ${names.slope} ${tenth(goal.slope)}` : "");
      },
    };
  },
  "learn-7": (names) => {
    const [above, below] = [{ top: 74, foot: 300 }, { top: 400, foot: 594 }];
    const kinds = {
      motor: { dots: ROBOT, r: 11, across: { from: 0, to: 7, marks: every(0, 7, 1), name: names.volts }, ups: [{ from: -10, to: 70, marks: [0, 30, 60], name: names.speed, show: plain }, { from: -8, to: 8, marks: [-5, 0, 5], name: names.leftover, show: signed }], reach: REACH },
      chip: { dots: CHIP, r: 7, across: { from: 0, to: 1.9, marks: [0, 0.5, 1, 1.5], name: names.pin }, ups: [{ from: 0, to: 4100, marks: [0, 2000, 4000], name: names.number }, { from: -32, to: 32, marks: [-20, 0, 20], name: names.leftover, show: signed }], reach: [0, 4100] },
    };
    const groups = Object.fromEntries(Object.entries(kinds).map(([kind, { dots, r, across: below2, ups, reach }]) => {
      const pair = papers([above, below], below2, ups);
      const line = best(dots);
      const [first, second] = pair.map((paper) => scatter(paper, { most: dots.length, r }));
      first.show(dots);
      const over = path("fit-line of-motor", straight(pair[0], line, 0, below2.to, reach));
      if (kind === "chip") over.setAttribute("class", "fit-line of-thing");
      const level = { start: 0, slope: 0 };
      const rest = dots.map(([x], n) => [x, leftovers(line, dots)[n]]);
      return [kind, { node: svg("g", {}, pair.map((one) => one.node), over, first.node, second.node), grow: (share) => second.show(rest.map(([x, y]) => [x, y * share]), { line: level, sticks: 1 }) }];
    }));
    let [grown, kind] = [0, ""];
    return {
      node: Object.values(groups).map((one) => one.node),
      update(_, { rest }, passed) {
        if (kind !== rest) [kind, grown] = [rest, 0];
        grown = follow(grown, 1, passed * 3);
        for (const [name, one] of Object.entries(groups)) one.node.style.display = name === rest ? "" : "none";
        groups[rest].grow(grown > 0.99 ? 1 : grown);
      },
    };
  },
  "learn-8": (names) => {
    const own = speeds(names, ONE[0], { to: 13, marks: every(0, 12, 2), up: [-10, 130] });
    const dots = scatter(own, { most: 5, r: 11 });
    const zone = svg("rect", { class: "known", x: own.x(2), y: 74, width: own.x(6) - own.x(2), height: 520 });
    const [line, beyond, guide] = [path("fit-line of-motor", across(own, LINE, [2, 6])), path("fit-line of-motor beyond"), path("guide-line")];
    const [ring, here, stands] = [svg("circle", { class: "start-ring", r: 12 }), said("", "beside-word on-paper", "start"), svg("circle", { class: "heap-dot fresh", r: 11, cx: own.x(0), cy: own.y(0) })];
    dots.show(ROBOT);
    return {
      node: [own.node, zone, text((own.x(2) + own.x(6)) / 2, 112, names.known, { class: "note-word" }), beyond, line, guide, dots.node, stands, ring, here],
      update(_, { place, tried }) {
        const y = at(LINE, place);
        const outside = place < 2 || place > 6;
        beyond.setAttribute("d", tried ? across(own, LINE, [0, 2]) + across(own, LINE, [6, 13]) : "");
        guide.setAttribute("d", outside && !tried ? "" : own.guide(place, own.y(y)));
        own.tell([{ time: place, words: `${place} V` }, ...(outside && !tried ? [] : [{ value: y, words: plain(y) }])]);
        ring.style.display = outside && !tried ? "none" : "";
        ring.setAttribute("cx", own.x(place));
        ring.setAttribute("cy", own.y(y));
        stands.style.display = tried && place === 0 ? "" : "none";
        const words = { 0: tried ? names.stands : "?", 12: names.untried }[place] ?? "";
        put(here, own.x(place) + (place > 6 ? -26 : 18), place > 6 ? own.y(y) - 4 : own.y(tried ? 22 : 4), words, place > 6 ? "end" : "start");
      },
    };
  },
  "learn-9": (names) => { // the same number of dots, close together above and far apart below, a hundred tries each
    const where = [{ top: 74, foot: 300 }, { top: 368, foot: 594 }];
    const both = where.map((place, n) => speeds({ ...names, volts: n ? names.volts : "", speed: n ? names.far : names.near }, place, { ups: [0, 30, 60], show: n ? String : () => "" }));
    const bundles = both.map(() => Array.from({ length: 100 }, () => path("one-try of-motor")));
    const dots = both.map((own) => scatter(own, { most: 15, r: 9 }));
    const says = both.map(() => said("", "beside-word on-paper", "start"));
    let drawn = "";
    return {
      long: 1e6,
      node: both.map((own, n) => [own.node, bundles[n], dots[n].node, says[n]]),
      update(time, { count, tried }) {
        const counts = count ? [count, count] : [15, 2];
        if (drawn !== counts.join()) {
          drawn = counts.join();
          ["near", "far"].forEach((range, n) => {
            fan(counts[n], range).forEach((line, k) => bundles[n][k].setAttribute("d", across(both[n], line)));
            dots[n].show(places(counts[n], range).map((volts) => [volts, at(TRUTH, volts)]));
          });
        }
        const shown = tried ? time * 60 : 0;
        bundles.forEach((all) => all.forEach((one, k) => (one.style.display = k < shown ? "" : "none")));
        ["near", "far"].forEach((range, n) => put(says[n], 152, where[n].top + 38, tried ? fill(names.trembles, trembles(places(counts[n], range)).toFixed(1)) : "", "start"));
      },
    };
  },
  "practice-0": (names) => {
    const [own] = papers(ONE, { from: 0, to: 5, marks: every(0, 5, 1), name: names.turns }, [{ to: 35, marks: every(0, 35, 5), name: names.high }]);
    const dots = scatter(own, { most: 1 });
    const [guide, foretold, measured] = [path("guide-line"), said("", "beside-word on-paper", "start"), said("", "beside-word on-paper", "start")];
    let grown = 0;
    return {
      node: [own.node, path("fit-line of-motor", straight(own, LIFT.line, 0, 5, [0, 35])), guide, dots.node, foretold, measured],
      update(_, { tried }, passed) {
        const [[x, y], high] = [LIFT.dot, at(LIFT.line, LIFT.dot[0])];
        grown = tried ? follow(grown, 1, passed * LIVELY) : 0;
        dots.show([LIFT.dot], { line: LIFT.line, sticks: grown });
        guide.setAttribute("d", tried ? own.guide(x, own.y(high)) : "");
        own.tell(tried ? [{ value: high, words: String(high) }] : []);
        put(measured, own.x(x) + 22, own.y(y) + 30, `${y}`, "start");
        put(foretold, own.x(x) + 22, own.y((y + high) / 2) + 2, tried ? signed(y - high) : "", "start");
      },
    };
  },
  "practice-1": (names) => {
    const [own] = papers(ONE, { from: 0, to: 6, marks: every(0, 6, 1), name: names.hundred }, [{ to: 22, marks: every(0, 20, 5), name: names.sinks }]);
    const dots = scatter(own, { most: SAG.length });
    const line = best(SAG);
    const [cross, over, words] = [path("middle-cross", `M${own.x(line.x)} 594V74M130 ${own.y(line.y)}H740`), path("fit-line of-thing", straight(own, line, 0, 6, [0, 22])), SAG.map(([x, y]) => text(own.x(x) + 20, own.y(y) + 34, `${x}, ${y}`, { class: "beside-word on-paper", "text-anchor": "start" }))];
    dots.show(SAG);
    return { node: [own.node, cross, over, dots.node, words], update: (_, { told }) => [cross, over].forEach((one) => (one.style.display = told ? "" : "none")) };
  },
  "practice-2": (names) => {
    const three = SHAPES.map((values, n) => {
      const [own] = papers([{ top: 40 + n * 212, foot: 200 + n * 212 }], { from: -0.6, to: 7.6, marks: [], squares: every(0, 7, 1) }, [{ from: -10, to: 10, marks: [0], squares: every(-10, 10, 5) }]);
      const dots = scatter(own, { most: values.length, r: 11 });
      dots.show(values.map((y, x) => [x, y]), { line: { start: 0, slope: 0 }, sticks: 1 });
      return { own, node: svg("g", {}, own.node, dots.node, text(60, 80 + n * 212, "ABC"[n], { class: "sum-word on-stage" })) };
    });
    const bow = path("bow", three[2].own.line(every(0, 7, 0.25).map((x) => [x, 4.6 - 0.8 * (x - 3.5) ** 2])));
    return { node: [three.map((one) => one.node), bow, text(436, 680, names.leftovers, { class: "note-word" })], update: (_, { tried }) => (bow.style.display = tried ? "" : "none") };
  },
  "practice-3": (names) => {
    const [own] = papers(ONE, { from: 0, to: 330, marks: every(0, 300, 50), name: names.says }, [{ to: 330, marks: every(0, 300, 50), name: names.tape }]);
    const dots = TAPE.map(([tape, says]) => [says, tape]); // one wants the truth from what the sensor says
    const all = scatter(own, { most: 5, r: 10 });
    const line = best(dots);
    all.show(dots);
    const beyond = path("fit-line of-thing beyond", straight(own, line, 100, 330, [0, 330]));
    const zone = svg("rect", { class: "known", x: own.x(dots[0][0]), y: 74, width: own.x(dots[4][0]) - own.x(dots[0][0]), height: 520 });
    const asked = [70, 300].map((x) => text(own.x(x), own.y(x) - 24, "?", { class: "sum-word" }));
    return { node: [own.node, zone, beyond, path("fit-line of-thing", straight(own, line, dots[0][0], dots[4][0], [0, 330])), all.node, asked], update: (_, { tried }) => (zone.style.display = tried ? "" : "none") };
  },
});

/** The slope by hand: the middle point, how far right and up each dot is from it, right × up, right × right, and the line. Below it the same as numbers. */
function byHand(names) {
  const own = speeds(names, { top: 60, foot: 330 }, { ups: [0, 30, 60] });
  const dots = scatter(own, { most: 5, r: 10 });
  const [mx, my] = [own.x(LINE.x), own.y(LINE.y)];
  const cross = path("middle-cross", `M${mx} 60V330M130 ${my}H740`);
  const middle = svg("circle", { class: "middle-point", cx: mx, cy: my, r: 9 });
  const [rights, ups] = [path("way-right"), path("fit-stick")];
  const areas = LINE.steps.map(() => svg("rect", { class: "fit-square" }));
  const line = path("fit-line of-motor", across(own, LINE));
  const begins = svg("g", {}, path("steps-under", [4, 3, 2, 1].map((x) => `M${own.x(x)} ${own.y(at(LINE, x))}V${own.y(at(LINE, x - 1))}H${own.x(x - 1)}`).join("")), svg("circle", { class: "start-ring", r: 13, cx: own.x(0), cy: own.y(LINE.start) }));
  const rows = table({ x: 40, y: 416, wide: 720, line: 46, most: 4, columns: [[0, "start"], ...[1, 2, 3, 4, 5].map((n) => [150 + n * 84, "end"]), [712, "end"]], head: ["", ...ROBOT.map(([volts]) => `${volts} V`), names.together] });
  const [end, now] = [said("", "sum-word on-stage"), { out: 0, area: 0 }];
  const listed = [["right", 2], ["up", 2], ["product", 3], ["square", 4]];
  return {
    node: [own.node, areas, cross, line, begins, rights, ups, dots.node, middle, rows.node, end],
    update(_, { stage }, passed) {
      now.out = follow(now.out, stage > 1 ? 1 : 0, passed * LIVELY);
      now.area = follow(now.area, stage === 3 ? 1 : 0, passed * LIVELY);
      dots.show(ROBOT);
      for (const one of [cross, middle]) one.style.display = stage ? "" : "none";
      const reach = LINE.steps.map(({ right, up }, n) => ({ x: own.x(ROBOT[n][0]), y: own.y(ROBOT[n][1]), wide: (own.x(LINE.x + right) - mx) * now.out, high: (own.y(LINE.y + up) - my) * now.out }));
      begins.style.display = stage === 6 ? "" : "none";
      rights.setAttribute("d", stage > 1 && stage < 5 ? reach.map(({ x, y, wide }) => `M${x} ${y}h${(-wide).toFixed(1)}`).join("") : "");
      rights.classList.toggle("strong", stage === 4);
      ups.setAttribute("d", stage === 2 || stage === 3 ? reach.map(({ x, y, high }) => `M${x} ${y}v${(-high).toFixed(1)}`).join("") : "");
      areas.forEach((area, n) => {
        const { wide, high } = reach[n];
        area.style.opacity = now.area * 0.75;
        for (const [name, value] of Object.entries({ x: Math.min(mx, mx + wide), y: Math.min(my, my + high), width: Math.abs(wide), height: Math.abs(high) })) area.setAttribute(name, value.toFixed(1));
      });
      line.style.display = stage > 4 ? "" : "none";
      rows.show(listed.map(([name, from]) => [names[name], ...(stage < from ? [] : [...LINE.steps.map((one) => (name === "right" || name === "up" ? signed(one[name] || 0) : one[name])), LINE[name] ?? ""])]), { 3: 2, 4: 3 }[stage] ?? -1);
      put(end, 400, 680, { 5: "100 ÷ 10 = 10", 6: "36 − 10 × 4 = −4" }[stage] ?? "");
    },
  };
}
