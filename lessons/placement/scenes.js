// The pictures of Learn on which nothing but one thing moves: a chip that turns, two boards side by side, the ways of the current, a capacitor that is pulled to its pin,
// neighbours that do not get on, a module with its antenna, and the room that hands need.

import { board, sheetOf } from "../drawing/board.js";
import { outline } from "../drawing/copper.js";
import { Flow, follow, pressable, put, say, svg } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { DESIGN, PRINTED, SCREWS, SIZE, bodyOf } from "../drawing/motor-switch.js";
import { sheet } from "../drawing/sheet.js";
import { INSIDE, MADE, PLUG, crossings, faced, thin } from "./layout.js";
import { REACH, SPAN, atPin } from "./near.js";
import { ANTENNA, HOT, LOUD, ROOM, apartFrom, inside, over } from "./neighbours.js";
import { at, disc, fill, line, movable, piece, rect, said, see } from "./parts.js";
import { quiz } from "./quiz.js";

const row = (places) => `M${places.map((one) => one.join(" ")).join("L")}`;

/** A plug with `count` lines in a row, and below it a chip that is turned. `of(state)` says how many degrees, and how many mm further away it goes. */
export function turning(names, count, of, turned = null) {
  const [MM, TOP] = [33, 104];
  const lines = Array.from({ length: count }, () => line("thin-line"));
  const rings = Array.from({ length: (count * (count - 1)) / 2 }, () => disc("crossing-ring", 0, 0, 0.55));
  const wide = (count - 1) * 2.54 + 3;
  const { at: [, down], side, pitch, used } = PLUG.chip;
  const half = (used[count].at(-1) * pitch) / 2;
  const pins = Array.from({ length: used[count].at(-1) + 1 }, (_, n) => rect(used[count].includes(n) ? "copper-pad" : "copper-pad to-ground", side - 0.8, n * pitch - half - 0.32, 1.2, 0.64, 0.1));
  const button = turned && pressable(svg("g", { class: "turn-button", role: "button", transform: "translate(620 640)" }, rect("hit turn-back", -112, -36, 224, 72, 12), said(names.turn, 0, 10, "turn-word")), turned);
  const body = svg("g", {}, pins, rect("part-dark", -3.1, -half - 0.8, 6.2, 2 * half + 1.6, 0.3), disc("chip-dot", -2.3, -half, 0.3));
  const word = said(names.chip, 0, 0, "on-dark");
  const tells = [said("", 0, 0, "cost-value"), said(names.crossed, 0, 40, "cost-name")];
  let [shown, away] = [null, 0];
  return {
    node: [
      rect("board-piece", 90, 40, 620, 550, 14),
      svg("g", { transform: `translate(400 ${TOP}) scale(${MM})` }, rect("part-white", -wide / 2, -1.6, wide, 1.5, 0.2), faced(count, 0).map(({ from: { at: [x] } }) => rect("copper-pad", x - 0.32, -0.5, 0.64, 1, 0.1)), (body.holder = svg("g", {}, body)), lines, rings),
      said(names.plug, 400, TOP - 22, "on-white"), word, svg("g", { transform: `translate(${button ? 300 : 400} 636)` }, tells), button ?? [],
    ],
    update(_, state, passed) {
      const { turn, further = 0 } = of(state);
      if (button) see(button, state.tried);
      if (shown === null) shown = turn;
      shown = follow(shown, turn, passed * 5);
      away = follow(away, further, passed * 5);
      const all = faced(count, ((turn % 360) + 360) % 360);
      const now = faced(count, 0).map((one) => {
        const [x, y] = [one.to.at[0], one.to.at[1] - down];
        const [cos, sin] = [Math.cos((shown * Math.PI) / 180), Math.sin((shown * Math.PI) / 180)];
        return [one.from.at, [x * cos - y * sin, down + away + x * sin + y * cos]];
      });
      body.holder.setAttribute("transform", `translate(0 ${down + away}) rotate(${shown})`);
      at(word, 400, TOP + (down + away) * MM + 9);
      now.forEach((ends, n) => lines[n].setAttribute("d", row(ends)));
      const rests = Math.abs(shown - turn) < 1.5;
      const met = rests ? crossings(all.map((one) => ({ ...one, to: { at: [one.to.at[0], one.to.at[1] + away] } }))) : [];
      rings.forEach((one, n) => {
        see(one, met[n]);
        if (met[n]) at(one, ...met[n]);
      });
      if (rests) say(tells[0], String(met.length));
      tells[0].classList.toggle("too-much", met.length > 0);
    },
  };
}

/** A placement that stands still, with its thin lines. */
function still(placed) {
  const words = { J1: [0, 3.5], J2: [0, -1.5], J3: [0, 2.5] };
  return svg("g", { class: "board" }, svg("path", { class: "board-mask", d: outline(sheetOf(SIZE)) }), SCREWS.map(({ points: [[x, y]], r }) => disc("board-hole", x, y, r)),
    Object.entries(placed).map(([name, { at: [x, y], turn }]) => svg("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, piece(name))),
    thin(placed).map(({ from, to }) => line("thin-line", row([from.at, to.at]))), Object.entries(words).map(([name, [x, y]]) => said(name, placed[name].at[0] + x, placed[name].at[1] + y, `piece-name wide${name === "J3" ? " on-white" : ""}`)));
}
/** 2: the shortest lines beside the board as it was made. Once the question is answered, the cables come. */
function both(names) {
  const cables = (ways) => svg("g", {}, ways.map((d) => [line("cable-edge", d), line("cable-line", d)]));
  const inner = cables(["M25 16.5C19 18 22 27 21 37", "M21 8.5C26 7 24 0 25 -7", "M14 15.4C13 9 6 8 5 -7"]);
  const outer = cables(["M0.8 13H-3V38", "M0.8 18H-1.4V38", "M39.2 13H42.4V-8", "M39.2 18H41.2V38", "M21 0.6V-8"]);
  const [marks, one, other] = [svg("g", {}, [[29.5, 16.5], [16.5, 8.5], [14, 18]].map(([x, y]) => disc("fault-ring", x, y, 6))), said("", 188, 556, "cost-name"), said("", 602, 556, "cost-name")];
  return {
    node: [svg("g", { transform: "translate(20 190) scale(8.4)" }, still(INSIDE), inner, marks), svg("g", { transform: "translate(434 190) scale(8.4)" }, still(MADE), outer), one, other],
    update(_, { tried, inside: a, made: b }) {
      for (const node of [inner, outer, marks]) see(node, tried);
      say(one, fill(names.a_long, { n: a }));
      say(other, fill(names.b_long, { n: b }));
    },
  };
}

const [LEFT, TOP, MM] = [16, 120, 15]; // of the board with the ways of the current
const on = (places) => row(places.map(([x, y]) => [LEFT + x * MM, TOP + y * MM]));
const WAYS = {
  on: { d: `${on([[13, 14.6], [13, 13], [40, 13]])}H716V${TOP + 18.08 * MM}${on([[40, 18.08], [29.6, 18.08], [27.62, 20.06], [23.94, 20.06], [22.06, 21], [22.06, 23.4], [13, 19.8], [13, 14.6]]).replace("M", "L")}` },
  off: { d: `${on([[27.7, 19], [27.7, 13], [40, 13]])}H716V${TOP + 18.08 * MM}${on([[40, 18.08], [29.6, 18.08], [27.7, 19]]).replace("M", "L")}` },
  both: { d: `${on([[27.7, 13], [40, 13]])}H716V${TOP + 18.08 * MM}${on([[40, 18.08], [29.6, 18.08], [28.2, 19.5]]).replace("M", "L")}`, area: `${on([[13, 13], [27.7, 13], [27.7, 19.98], [23.94, 20.06], [22.06, 21], [22.06, 23.4], [13, 19.8]])}Z` },
};
/** 3: which way the current goes while Q1 is on, and while it is off. What comes and goes is red. */
function comes(names) {
  const own = board(DESIGN, { mm: MM, parts: true });
  const flow = new Flow();
  const area = line("loop-area bold");
  const wires = line("lead", `M${LEFT + 40 * MM - 12} ${TOP + 13 * MM}H716V${TOP + 18.08 * MM}H${LEFT + 40 * MM - 12}`);
  const spot = (name) => {
    const [x, y, wide, high] = bodyOf(DESIGN.parts.find((one) => one.name === name));
    return rect("works", LEFT + x * MM - 12, TOP + y * MM - 12, wide * MM + 24, high * MM + 24, 8);
  };
  const spots = Object.fromEntries(["C1", "Q1", "D1"].map((name) => [name, spot(name)]));
  const works = { on: ["C1", "Q1"], off: ["D1"], both: [] };
  return {
    node: [svg("g", { transform: `translate(${LEFT} ${TOP})` }, own.node), area, wires, disc("motor-round", 716, TOP + 15.54 * MM, 44), said("M", 716, TOP + 15.54 * MM + 13, "motor-word"), said(names.motor, 716, TOP + 23 * MM, "cost-name"), Object.values(spots), flow.node],
    update(_, { way }, passed) {
      flow.along(WAYS[way].d);
      flow.move(passed * 130);
      see(area, WAYS[way].area);
      if (WAYS[way].area) area.setAttribute("d", WAYS[way].area);
      for (const [name, one] of Object.entries(spots)) see(one, works[way].includes(name));
    },
  };
}

/** 5: a capacitor on the two traces of a chip, and what is left of the 5 V at its pin. */
function near(names, state) {
  const [EACH, PIN, PLUS, ZERO] = [20, 640, 120, 150];
  const paper = sheet({ left: 110, right: 740, top: 330, foot: 610, across: { from: 0, to: SPAN, marks: [0, 6, 12, 18, 24], name: names.nano }, up: { from: 4.4, to: 5.6, marks: [4.6, 4.8, 5, 5.2, 5.4], name: names.pin, at: 40 } });
  const curve = line("drawn of-thing");
  const area = rect("loop-area", 0, PLUS, 0, ZERO - PLUS);
  const can = svg("g", {}, rect("part-metal", -13, -5, 26, 40), rect("part-sand", -13, 4, 26, 22));
  const grip = rect("pull-grip hit", -44, -50, 88, 130);
  const [ruler, word] = [line("span-line"), said("", 0, 226, "cost-name dark")];
  const legs = Array.from({ length: 7 }, (_, n) => rect("copper-pad", PIN - 6, 54 + n * 30 + 6, 30, 12, 2));
  let shown = state.reach;
  const node = svg("g", {}, rect("board-piece", 20, 30, 760, 236, 12), line("trace", `M34 ${PLUS}H${PIN}`), line("trace", `M34 ${ZERO}H${PIN}`), area, legs, rect("part-dark", PIN + 18, 44, 112, 208, 6), said(names.chip, PIN + 74, 156, "on-dark"), said(names.supply, 40, 92, "on-mask", "start"), ruler, word, can, paper.node, curve, grip);
  requestAnimationFrame(() => movable({ node: node.ownerSVGElement, grip, where: () => [PIN - state.reach * EACH, PLUS + 15], to: (x) => state.reached(Math.round((PIN - x) / EACH)), by: (right) => state.reached(state.reach - right) }));
  grip.setAttribute("role", "slider");
  grip.setAttribute("aria-label", names.small);
  return {
    node,
    update(_, { reach }, passed) {
      shown = Math.abs(shown - reach) < 0.02 ? reach : follow(shown, reach, passed * 12);
      const x = PIN - shown * EACH;
      for (const one of [can, grip]) at(one, x, PLUS);
      area.setAttribute("x", x);
      area.setAttribute("width", PIN - x);
      ruler.setAttribute("d", `M${x} 186v18M${PIN} 186v18M${x} 195H${PIN}`);
      put(word, Math.max(70, (x + PIN) / 2 - (reach < 5 ? 50 : 0)), 236, fill(names.mm, { n: reach }));
      const points = Array.from({ length: 481 }, (_, n) => (n * SPAN) / 480).map((ns) => [ns, atPin(ns, shown)]);
      curve.setAttribute("d", paper.line(points));
    },
  };
}

/** 6: a sensor and a can that sit in the wrong place, beside a hot regulator and a loud trace. */
function neighbours(names, state) {
  const [EACH, X, Y] = [18, 40, 44];
  const heat = waves({ count: 5, gap: 30 });
  const looks = {
    sensor: svg("g", {}, rect("part-white", -1.5, -1.5, 3, 3, 0.3), disc("sensor-eye", 0, 0, 0.6)),
    can: svg("g", {}, disc("can-top", 0, 0, 4), line("can-stripe", "M-3.2 -2.4A4 4 0 0 0 -3.2 2.4Z")),
  };
  const words = { sensor: said(names.sensor, 0, 0, "on-mask"), can: said(names.can, 0, 0, "on-white") };
  const grips = { sensor: rect("pull-grip hit", -3, -3, 6, 6), can: rect("pull-grip hit", -4.5, -4.5, 9, 9) };
  const spans = ["sensor", "can", "loud"].map(() => ({ way: line("span-line"), word: said("", 0, 0, "span-word") }));
  const node = svg("g", {},
    svg("g", { transform: `translate(${X} ${Y}) scale(${EACH})` }, svg("path", { class: "board-mask", d: outline(sheetOf(SIZE)) }), rect("hot-part", ...HOT), rect("part-metal", HOT[0] + 1, HOT[1] - 1.4, HOT[2] - 2, 1.4), rect("loud-trace", ...LOUD, 1.2), Object.values(looks)),
    svg("g", { class: "hot-air", transform: `translate(${X + (HOT[0] + HOT[2] / 2) * EACH} ${Y + 7.4 * EACH})` }, heat.node),
    said(names.regulator, X + (HOT[0] + HOT[2] / 2) * EACH, Y + (HOT[1] + HOT[3] - 1.4) * EACH, "on-dark"), said(names.loud, X + 20 * EACH, Y + (LOUD[1] + LOUD[3] / 2) * EACH + 9, "on-copper"),
    spans.map(({ way, word }) => [way, word]), Object.values(words), svg("g", { transform: `translate(${X} ${Y}) scale(${EACH})` }, Object.values(grips)));
  for (const name of ["sensor", "can"]) {
    Object.entries({ role: "button", "aria-label": names[name] }).forEach((pair) => grips[name].setAttribute(...pair));
    const go = (mm) => state.put(name, inside(name, mm, state.spots));
    requestAnimationFrame(() => movable({ node: node.ownerSVGElement, grip: grips[name], where: () => [X + state.spots[name][0] * EACH, Y + state.spots[name][1] * EACH], to: (x, y) => go([(x - X) / EACH, (y - Y) / EACH]), by: (right, down) => go([state.spots[name][0] + right, state.spots[name][1] + down]) }));
  }
  return {
    node,
    update(_, { spots }, passed) {
      heat.move(5, passed);
      for (const name of ["sensor", "can"]) {
        const [x, y] = spots[name];
        for (const one of [looks[name], grips[name]]) at(one, x, y);
        const aside = name === "sensor" && x < 31; // near the right edge its name stands above it
        put(words[name], X + x * EACH + (aside ? 38 : 0), Y + y * EACH + (name === "can" || aside ? 9 : -36), names[name], aside ? "start" : "middle");
      }
      [["sensor", HOT], ["can", HOT], ["sensor", LOUD]].forEach(([name, from], n) => {
        const { mm, ends } = apartFrom(name, spots[name], from);
        const [[a, b], [c, d]] = ends.map(([x, y]) => [X + x * EACH, Y + y * EACH]);
        see(spans[n].way, mm > 0.4);
        spans[n].way.setAttribute("d", `M${a} ${b}L${c} ${d}`);
        put(spans[n].word, (a + c) / 2 + (n === 2 ? 46 : 0), (b + d) / 2 + (n === 2 ? 9 : -10), mm > 3 ? fill(names.mm, { n: Math.round(mm) }) : "");
      });
    },
  };
}

/** 7: a module with its antenna, pushed out over the edge of a board that is full of ground copper. */
function antenna(names) {
  const [EACH, EDGE, Y] = [11, 540, 215]; // units for a mm, where the board ends, and the upper edge of the module
  const { long, wide, tip } = ANTENNA;
  const [L, W, T] = [long * EACH, wide * EACH, tip * EACH];
  const ground = line("ground-copper");
  const under = rect("under-antenna", 0, Y, 0, W);
  const zigzag = `M${-T + 14} 22${Array.from({ length: 6 }, (_, n) => `h${n % 2 ? -36 : 36}v26`).join("")}`;
  const module = svg("g", {}, rect("module-board", -L, 0, L, W, 4), rect("module-can", -L + 14, 16, L - T - 26, W - 32, 4), line("antenna-line", zigzag), said(names.brain, -(L + T) / 2, W / 2 + 9));
  const rays = [0, 1, 2].map(() => line("antenna-wave"));
  const free = svg("g", {}, rect("free-zone", 0, 0, 2 * ROOM * EACH + T, 2 * ROOM * EACH + W - 60, 60), said(names.free, ROOM * EACH + T / 2, -14, "cost-name"));
  let [x, clock] = [EDGE - 8 * EACH, 0];
  return {
    node: [free, ground, under, module, rays, said(names.ground, 60, 480, "on-mask", "start"), said(names.edge, EDGE - 8, 612, "cost-name", "end"), line("edge-mark", `M${EDGE} 506V612`)],
    update(_, { out, cut }, passed) {
      clock += passed;
      x = follow(x, EDGE + (out - 8) * EACH, passed * 10);
      ground.setAttribute("d", `M40 120H${EDGE}${cut ? `V${Y - 50}H${EDGE - T}V${Y + W + 50}H${EDGE}` : ""}V500H40Z`);
      const [from, to] = [x - T, Math.min(x, cut ? EDGE - T : EDGE)];
      under.setAttribute("x", from);
      under.setAttribute("width", Math.max(0, to - from));
      at(module, x, Y);
      rays.forEach((one, n) => {
        const part = (clock * 0.5 + n / 3) % 1;
        const r = 16 + part * 90;
        one.setAttribute("d", `M${x + 8 + r * 0.5} ${Y + W / 2 - r}A${r * 1.2} ${r * 1.2} 0 0 1 ${x + 8 + r * 0.5} ${Y + W / 2 + r}`);
        one.style.opacity = (1 - part) * (over(out, cut) ? 0.25 : 1);
      });
      see(free, !over(out, cut));
      at(free, x - T - ROOM * EACH, Y - ROOM * EACH + 30);
    },
  };
}

/** 8: what has to stay free for a hand, a plug and a machine, in pale yellow over the board as it was made. */
function rooms(names) {
  const [EACH, X, Y] = [14, 120, 154];
  const own = board(DESIGN, { mm: EACH, parts: true });
  const px = ([x, y]) => [X + x * EACH, Y + y * EACH];
  const area = (kind, x, y, wide, high, rx = 0) => rect(kind, X + x * EACH, Y + y * EACH, wide * EACH, high * EACH, rx);
  const word = (words, x, y) => said(words, ...px([x, y]), "cost-name");
  const RAIL = 5;
  const views = {
    driver: svg("g", {}, [[5.4, 13], [34.6, 18.08]].map((place) => [disc("free-room", ...px(place), 10 * EACH), disc("driver-tip", ...px(place), 1.3 * EACH)]), word(names.handle, 20, 33.4)),
    plug: svg("g", {}, area("free-room", 14, -9.5, 14, 10.1, 10), area("plug-body", 17.4, -7, 7.2, 7, 6), line("cable-line thick", `M${px([21, -7]).join(" ")}V${Y - 140}`), area("free-room", -9, 10.4, 9.8, 10.2, 10), area("free-room", 39.2, 10.4, 9.8, 10.2, 10), said(names.plug_way, X + 28.8 * EACH, Y - 60, "cost-name", "start")),
    machine: svg("g", {}, svg("path", { class: "free-room", "fill-rule": "evenodd", d: `M${X} ${Y}h${40 * EACH}v${30 * EACH}h${-40 * EACH}ZM${X + 2.5 * EACH} ${Y + 2.5 * EACH}v${25 * EACH}h${35 * EACH}v${-25 * EACH}Z` }),
      [[-RAIL - 0.3, -RAIL - 0.3, RAIL, 40.6], [40.3, -RAIL - 0.3, RAIL, 40.6], [0, -RAIL - 0.3, 40, RAIL], [0, 30.3, 40, RAIL]].map((one) => area("rail", ...one)), ["J1", "J2", "J3"].map((name) => area("too-near", ...bodyOf(DESIGN.parts.find((one) => one.name === name)), 4)), word(names.extra, 20, -6.6), word(names.rim, 20, 37.6)),
    names: svg("g", {}, PRINTED.filter(([words]) => /^[QRDC]\d$|^[+-]$/.test(words)).map(([words, x, y, high]) => area("name-ring", x - words.length * high * 0.5 - 0.3, y - high / 2 - 0.5, words.length * high + 0.6, high + 1, 5))),
  };
  return {
    node: [views.machine, svg("g", { transform: `translate(${X} ${Y})` }, own.node), svg("g", { class: "over-board" }, Object.entries(views).filter(([name]) => name !== "machine").map(([, one]) => one)), (views.rim = svg("g", { class: "over-board" }, [...views.machine.children].slice(0, 1).map((one) => one.cloneNode()), [...views.machine.querySelectorAll(".too-near")]))],
    update(_, { needs }) {
      for (const [name, one] of Object.entries(views)) see(one, name === needs || (name === "rim" && needs === "machine"));
    },
  };
}

export const reach = (mm) => Math.max(REACH[0], Math.min(REACH[1], mm));
/** One scene for each screen. A hand in a picture tells `state` what it did: reached(mm), and put(name, place). */
export const scenes = (state) => ({
  "learn-1": (names) => turning(names, 3, ({ picked, turns }) => ({ turn: (picked === 1 ? -90 : 0) + turns * 90, further: picked === 0 && !turns ? 1 : 0 }), state.turned),
  "learn-2": both, "learn-3": comes, "learn-5": (names) => near(names, state), "learn-6": (names) => neighbours(names, state), "learn-7": antenna, "learn-8": rooms,
  ...quiz(state, turning),
});
