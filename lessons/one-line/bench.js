// Build: a bottle of water on a rubber band. What it takes, how it hangs, the learner's own dots with a line by hand and the best one, and the lengths that the line has to foretell.
// Without enough measurements of their own it shows an example, and says so.

import { bottle } from "../drawing/bottle.js";
import { follow, put, say, svg, text } from "../drawing/draw.js";
import { handles, scatter, straight } from "../drawing/fit.js";
import { papers } from "../drawing/papers.js";
import { sheet } from "../drawing/sheet.js";
import { kitchenScale, ruler } from "../drawing/parts.js";
import { INSIDE, LOADS, OUTSIDE, at, best, leftovers, squares, usual } from "./line.js";
import { between, signed } from "./scenes.js";

export const HANDS = [25, 325]; // g where the two handles are
const TALL = [200, 300, 400, 600, 900, 1500]; // mm at the top of a sheet
const [HOOK, MM, FLOOR] = [96, 1.15, 660]; // y of the upper clip, units for 1 mm of the band, and y of the floor
const EMPTY = 25; // g of the bottle alone
const TRIAL = { grams: 300, mm: 166 }; // the first band
const [SCALE_AT, FRESH_AT] = [520, 330]; // x of the scale, and of the fresh band
const BOTTLE = { cm: 8.6, high: 22, wideAt: (cm) => (cm < 16 ? 6.5 : Math.max(2.6, 6.5 - (cm - 16) * 1.1)) };

const path = (kind, d = "") => svg("path", { class: kind, d });
const said = (words = "", kind = "beside-word on-paper", anchor = "start") => text(0, 0, words, { class: kind, "text-anchor": anchor });
const move = (x, y, ...inside) => svg("g", { transform: `translate(${x} ${y})` }, inside);

/** A rubber band between two heights, both of its strands. The longer, the thinner. */
function band() {
  const node = path("rubber");
  return {
    node,
    set(x, top, foot, rest = 80 * MM) {
      const wide = Math.max(5, 15 * Math.sqrt(rest / (foot - top)));
      node.setAttribute("d", `M${x - wide} ${top + wide}A${wide} ${wide} 0 0 1 ${x + wide} ${top + wide}V${foot - wide}A${wide} ${wide} 0 0 1 ${x - wide} ${foot - wide}Z`);
    },
  };
}

function kit(names) {
  const flat = [0, 1, 2].map((n) => {
    const one = band();
    one.set(-46 + n * 46, -90, 40, 130);
    return one.node;
  });
  const flask = bottle(BOTTLE);
  flask.tape(false);
  flask.fill(10);
  const scale = kitchenScale();
  scale.show("300 g");
  const drawings = {
    bands: flat,
    bottle: move(0, 60, flask.node),
    string: [path("string", "M-70 -40C-40 -90 -10 0 14 -50S70 -70 64 -20S-30 10 -58 -6"), [-42, 42].map((x) => path("paper-clip", `M${x - 26} 26h46a13 13 0 0 1 0 26h-40a9 9 0 0 1 0 -18h34`))],
    scale: move(0, -40, scale.node),
    ruler: move(-90, 0, ruler(9, 20)),
    towel: [svg("rect", { class: "towel", x: -84, y: -14, width: 168, height: 62, rx: 8 }), path("towel-fold", "M-84 14H84"), path("glasses", "M-52 -62a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M8 -62a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M-8 -66Q0 -74 8 -66M-52 -66L-70 -76M52 -66L70 -76")],
  };
  return svg("g", {}, Object.entries(names).map(([name, [what, job]], n) => move(210 + (n % 2) * 380, 112 + Math.floor(n / 2) * 232, svg("g", { transform: "scale(0.82)" }, drawings[name]), text(0, 78, what, { class: "kit-name" }), text(0, 110, job, { class: "kit-job" }))));
}

export class Bench {
  drawn = "";

  constructor({ names, kit: things }, state, lay) {
    Object.assign(this, { names, state, lay });
    this.kit = kit(things);
    this.rig = this.hanging();
    this.trial = this.aside();
    this.sheets = svg("g");
    this.note = text(740, 38, "", { class: "note-word", "text-anchor": "end" });
    this.node = svg("svg", { class: "bench-picture", viewBox: "0 0 800 700", role: "group" }, this.kit, this.rig.node, this.trial.node, this.sheets, this.note);
  }

  /** The door handle, the band and the bottle, and beside the band a ruler. */
  hanging() {
    const [own, flask] = [band(), bottle(BOTTLE)];
    flask.tape(false);
    const hung = svg("g", {}, path("string", "M0 -6V22M-14 34Q0 10 14 34"), path("paper-clip", "M-6 -20V4A6 6 0 0 0 6 4V-20A6 6 0 0 0 -6 -20"), move(0, 22 + BOTTLE.high * BOTTLE.cm, flask.node));
    const loop = svg("g", {}, path("string", "M112 42Q98 66 112 80Q126 66 112 42"), path("paper-clip", `M106 82V${HOOK + 6}A6 6 0 0 0 118 ${HOOK + 6}V82A6 6 0 0 0 106 82`));
    const [towel, floor] = [svg("rect", { class: "towel", x: 40, y: FLOOR - 16, width: 150, height: 14, rx: 6 }), path("floor")];
    const fixed = svg("g", {}, svg("rect", { class: "door-side", x: -30, y: 20, width: 44, height: FLOOR - 20 }), svg("rect", { class: "handle-bar", x: 0, y: 40, width: 170, height: 18, rx: 9 }), floor);
    const measure = move(168, HOOK, svg("g", { transform: "rotate(90)" }, ruler(30, 10 * MM)));
    const [long, weighs] = [said("", "beside-word"), said("", "beside-word", "middle")];
    let seen = 80;
    return {
      node: svg("g", {}, fixed, towel, loop, measure, own.node, hung, long, weighs),
      /** On the screen of the first band only what is ticked off is there. Beside the dots of the next one the floor is short. */
      shows({ towel: down = true, loop: tied = true, band: on = true, ruler: beside = true, wide = 340 } = {}) {
        for (const [part, there] of [[towel, down], [loop, tied], [own.node, on], [hung, on], [long, on], [weighs, on], [measure, beside]]) part.style.display = there ? "" : "none";
        floor.setAttribute("d", `M-900 ${FLOOR}H${wide}`);
      },
      set(grams, mm, passed, words) {
        seen = follow(seen, mm, passed * 4);
        const foot = HOOK + seen * MM;
        own.set(112, HOOK, foot);
        hung.setAttribute("transform", `translate(112 ${(foot + 12).toFixed(1)})`);
        flask.fill(Math.max(0.2, ((grams - EMPTY) / 500) * 17));
        put(long, 196, foot + 10, words, "start");
        put(weighs, 112, foot + 12 + 22 + BOTTLE.cm * 14, grams ? `${grams} g` : "", "middle");
      },
    };
  }

  open(index) {
    Object.assign(this, { index, drawn: "" });
    this.kit.style.display = index ? "none" : "";
    this.rig.node.style.display = index === 1 || index === 2 ? "" : "none";
    this.trial.node.style.display = index === 1 ? "" : "none";
    this.sheets.style.display = index > 1 ? "" : "none";
    if (index === 2) this.rig.shows();
  }

  update(seconds) {
    const { index, state: { data, typed }, names } = this;
    say(this.note, index > 2 && data.example ? names.example : "");
    if (index === 1) this.tries(seconds);
    else if (index === 2) this.collects(typed, seconds);
    else if (index === 3) this.lays();
    else if (index > 3) this.foretells();
  }

  /** The first band, step by step: a yellow ring shows where the next thing goes. */
  tries(seconds) {
    const step = [0, 1, 2, 3, 4].find((n) => !this.ticks.has(n)) ?? 5;
    this.rig.shows({ towel: step > 0, loop: step > 1, band: step > 3, ruler: false, wide: 1700 });
    this.rig.set(TRIAL.grams, TRIAL.mm, seconds, "");
    const { ring, stand, fresh } = this.trial;
    stand.style.display = step === 2 || step === 3 ? "" : "none";
    this.flask.fill(step > 2 ? ((TRIAL.grams - EMPTY) / 500) * 17 : 0.2);
    this.scale.show(step > 2 ? `${TRIAL.grams} g` : `${EMPTY} g`);
    fresh.style.display = step > 4 ? "" : "none";
    const at = [[115, FLOOR - 10], [112, 64], [SCALE_AT, FLOOR - 170], [112, HOOK + 8], [FRESH_AT, HOOK + 40]][step];
    ring.classList.toggle("away", !at);
    if (at) ring.setAttribute("transform", `translate(${at.join(" ")})`);
  }

  /** What only the first band needs: the scale with the bottle on it, a fresh band to compare, and the ring. */
  aside() {
    [this.flask, this.scale] = [bottle(BOTTLE), kitchenScale()];
    this.flask.tape(false);
    const stand = svg("g", {}, move(SCALE_AT, FLOOR - kitchenScale.HIGH, this.scale.node, this.flask.node));
    const own = band();
    own.set(FRESH_AT, HOOK, HOOK + 80 * MM);
    const times = [[1, "1 ×"], [1.5, "1.5 ×"], [3, "3 ×"]].map(([share, words]) => [path("guide-line", `M70 ${HOOK + 80 * MM * share}H${FRESH_AT + 60}`), text(FRESH_AT + 76, HOOK + 80 * MM * share + 9, words, { class: "beside-word", "text-anchor": "start" })]);
    const ring = svg("g", { class: "guide-ring" }, svg("circle", { class: "guide-edge", r: 30 }), svg("circle", { r: 30 }));
    const fresh = svg("g", {}, times, own.node);
    return { stand, fresh, ring, node: svg("g", {}, stand, fresh, ring) };
  }

  /** A sheet of g and mm that fits these lengths. It is made anew only when something else has to stand on it. */
  sheet(key, { to = 350, marks = [0, 100, 200, 300], most, left = 130, place = { top: 74, foot: 594 } }, more = () => ({})) {
    if (this.drawn !== key) {
      const top = TALL.find((one) => one >= most * 1.04) ?? TALL.at(-1);
      const step = top / 4 > 100 ? 200 : top / 4 > 60 ? 100 : 50;
      const across = { from: 0, to, marks, squares: Array.from({ length: Math.floor(to / 50) + 1 }, (_, n) => n * 50), name: this.names.grams };
      const up = { to: top, marks: Array.from({ length: Math.floor(top / step) + 1 }, (_, n) => n * step), name: this.names.long };
      const [paper] = left === 130 ? papers([place], across, [up]) : [narrow(left, place, across, up)];
      this.own = { paper, top, reach: [0, top], ...more(paper, top) };
      this.sheets.replaceChildren(...[paper.node, this.own.nodes ?? []].flat(Infinity));
      this.drawn = key;
    }
    return this.own;
  }

  collects(typed, seconds) {
    const lengths = typed.lengths;
    const n = Math.min(lengths.length, LOADS.length - 1);
    const done = lengths.length;
    this.rig.set(done ? LOADS[done - 1] : LOADS[0], done ? lengths[done - 1] : 88, seconds, done ? `${lengths[done - 1]} mm` : "");
    const most = Math.max(190, ...lengths);
    const { dots, ask, paper } = this.sheet(`collects${TALL.find((one) => one >= most * 1.04)}`, { most, left: 400, marks: [0, 100, 200, 300] }, (own) => {
      const [all, next] = [scatter(own, { most: LOADS.length }), path("asked-for")];
      return { dots: all, ask: next, nodes: [next, all.node] };
    });
    dots.show(lengths.map((mm, k) => [LOADS[k], mm]));
    ask.setAttribute("d", done < LOADS.length ? `M${paper.x(LOADS[n])} 594V74` : "");
  }

  lays() {
    const { names, state: { data, bandEnds, compared, leftover } } = this;
    const dots = data.dots;
    const line = best(dots);
    if (leftover) {
      const all = leftovers(line, dots);
      const wide = Math.max(5, Math.ceil(Math.max(...all.map(Math.abs)) / 5) * 5);
      if (this.drawn !== `rest${wide}${data.key}`) {
        const [own] = papers([{ top: 150, foot: 520 }], { from: 0, to: 350, marks: [0, 100, 200, 300], name: names.grams }, [{ from: -wide * 1.2, to: wide * 1.2, marks: [-wide, 0, wide], name: names.leftover, show: signed }]);
        const rest = scatter(own, { most: dots.length });
        rest.show(dots.map(([x], n) => [x, all[n]]), { line: { start: 0, slope: 0 }, sticks: 1 });
        this.sheets.replaceChildren(own.node, rest.node);
        this.drawn = `rest${wide}${data.key}`;
      }
      return;
    }
    const most = Math.max(...data.lengths);
    const { paper, reach, all, mine, ideal, grips, says } = this.sheet(`lays${data.key}`, { most }, (own, top) => {
      const [dotsOn, hand, bestOne] = [scatter(own, { most: LOADS.length }), path("fit-line"), path("fit-line of-thing beyond")];
      const holds = handles(own, { at: HANDS, range: [0, top], names: names.ends, changed: this.lay });
      const sums = [said(), said()];
      return { all: dotsOn, mine: hand, ideal: bestOne, grips: holds, says: sums, nodes: [bestOne, dotsOn.node, hand, sums, holds.node] };
    });
    const now = between(bandEnds, HANDS);
    mine.setAttribute("d", straight(paper, now, 0, 350, reach));
    ideal.setAttribute("d", compared ? straight(paper, line, 0, 350, reach) : "");
    all.show(dots, { line: now, sticks: 1 });
    grips.put(bandEnds);
    put(says[0], 160, 118, `${names.yours} ${Math.round(squares(now, dots))}`, "start");
    put(says[1], 160, 156, compared ? `${names.best} ${Math.round(squares(line, dots))}` : "", "start");
  }

  foretells() {
    const { names, index, state: { data, met } } = this;
    const outside = index === 5;
    const line = best(data.dots);
    const goals = outside ? OUTSIDE : [INSIDE];
    const real = outside ? data.outside : [data.inside];
    const most = Math.max(...data.lengths, ...(outside ? [at(line, OUTSIDE[0]), ...(met ? data.outside : [])] : []));
    this.sheet(`foretells${index}${data.key}${met}`, outside ? { to: 550, marks: [0, 100, 200, 300, 400, 500], most } : { most }, (paper, top) => {
      const [dots, fresh] = [scatter(paper, { most: LOADS.length }), scatter(paper, { most: 2 })];
      dots.show(data.dots);
      fresh.show(met ? goals.map((grams, n) => [grams, real[n]]) : []);
      fresh.dots.forEach((dot) => dot.classList.add("fresh"));
      const wide = 2 * usual(line, data.dots);
      const strip = svg("path", { class: "known", d: outside ? "" : `M${paper.x(INSIDE) - 30} ${paper.y(at(line, INSIDE) - wide)}H${paper.x(INSIDE) + 30}V${paper.y(at(line, INSIDE) + wide)}H${paper.x(INSIDE) - 30}Z` });
      const says = goals.map((grams) => svg("circle", { class: "start-ring", r: 13, cx: paper.x(grams), cy: paper.y(at(line, grams)) }));
      const to = outside ? 550 : 350;
      return { nodes: [strip, path("fit-line of-thing", straight(paper, line, LOADS[0], LOADS.at(-1), [0, top])), path("fit-line of-thing beyond", outside ? straight(paper, line, 0, LOADS[0], [0, top]) + straight(paper, line, LOADS.at(-1), to, [0, top]) : ""), dots.node, says, fresh.node,
        goals.map((grams, n) => text(paper.x(grams) + (n ? 22 : outside ? -20 : 38), paper.y(at(line, grams)) + (outside && n === 0 ? 44 : 40), Math.round(at(line, grams)), { class: "beside-word on-paper", "text-anchor": outside && !n ? "end" : "start" }))] };
    });
  }
}

/** A sheet that leaves the left side of the stage to the rubber band. */
function narrow(left, { top, foot }, across, up) {
  return sheet({ left, right: 760, top, foot, across, up: { at: left - 60, ...up } });
}
