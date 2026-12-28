// The way of the heat as steps of temperature: a bar for each place, as high as it is warm, and between two bars how many degrees are lost there. What
// passes is the same everywhere: the watts.

import { follow, put, svg, text } from "../drawing/draw.js";
import { waves } from "../drawing/heat.js";
import { CHIP, MOTOR, MOUNTS, ROOM, show } from "./heat.js";

const [FOOT, TOP, MOST] = [590, 96, 160]; // the scale: 0 °C, and 160 °C
const y = (degrees) => FOOT - (Math.min(degrees, MOST + 12) / MOST) * (FOOT - TOP);
const WIDE = 112;
const HELP = [{ ways: [MOTOR.inside, 6], watts: 8 }, { ways: [MOTOR.inside, MOTOR.outside], watts: 2 }, { ways: [MOTOR.inside, MOTOR.outside], watts: 8 }]; // what each answer of learn-8 does: a heat sink, half the torque, a larger battery

/** What stands on each screen: names of the places, °C/W between them, watts, the room and the limit of the first place. */
const SCENES = {
  "learn-1": (state) => ({ names: ["housing", "air"], ways: [MOTOR.outside], watts: state.watts }),
  "learn-2": (state) => ({ names: ["winding", "housing", "air"], ways: [MOTOR.inside, MOTOR.outside], watts: state.watts, limit: MOTOR.most }),
  "learn-3": (state) => ({ names: ["winding", "housing", "air"], ways: [MOTOR.inside, MOUNTS[state.mount]], watts: 5, limit: MOTOR.most }),
  "learn-8": (state) => ({ names: ["winding", "housing", "air"], limit: MOTOR.most, ...(HELP[state.picked] ?? HELP[2]) }),
  "practice-0": (state) => ({ names: ["chip", "air"], ways: [state.told ? 20 : 0], watts: 3, room: 30, hides: !state.told, limit: CHIP.most }),
  "practice-1": (state) => ({ names: ["chip", "sink", "air"], ways: [[15, 1, 15][state.picked] ?? 15, [2, 3, 1][state.picked] ?? 3], watts: 7, limit: 125 }),
  "practice-2": (state) => ({ names: ["housing", "air"], ways: [8], watts: state.told ? 7.5 : 3, limit: 85 }),
};

export class Bars {
  constructor(words, state) {
    Object.assign(this, { words: words.names, state });
    const marks = [0, 25, 50, 75, 100, 125, 150];
    this.axis = svg("g", { class: "chart" }, svg("path", { class: "chart-axes", d: `M92 ${TOP - 20}V${FOOT}H770${marks.map((one) => `M92 ${y(one)}h-11`).join("")}` }), marks.map((one) => text(72, y(one) + 9, String(one), { class: "chart-word", "text-anchor": "end" })), text(24, 46, words.names.degrees, { class: "sheet-name", "text-anchor": "start" }));
    this.bars = [0, 1, 2].map(() => ({ body: svg("rect", { class: "warm-bar", width: WIDE, rx: 5 }), value: text(0, 0, "", { class: "warm-value" }), name: text(0, FOOT + 40, "", { class: "mount-name" }) }));
    this.drops = [0, 1].map(() => ({ level: svg("path", { class: "level-with" }), arrow: svg("path", { class: "drop-arrow" }), way: text(0, 0, "", { class: "drop-way" }), falls: text(0, 0, "", { class: "drop-falls" }), heat: waves({ count: 3, gap: 20 }), place: svg("g") }));
    for (const one of this.drops) one.place.append(one.heat.node);
    this.limit = svg("path", { class: "least-line" });
    this.most = text(764, 0, "", { class: "limit-words", "text-anchor": "end" });
    this.passes = text(430, FOOT + 92, "", { class: "sum-word" });
    this.node = svg("svg", { class: "bars-picture", viewBox: "0 0 800 700", role: "group" }, this.axis, this.limit, this.drops.map((one) => [one.level, one.arrow, one.place, one.way, one.falls]), this.bars.map((one) => [one.body, one.value, one.name]), this.most, this.passes);
  }

  open(key) {
    this.key = key;
    const { ways, watts } = SCENES[key](this.state);
    this.now = { ways: [...ways], watts };
  }

  update(seconds) {
    const { now, words } = this;
    const { names, ways, watts, room = ROOM, limit, hides } = SCENES[this.key](this.state);
    const fine = ["learn-1", "learn-2"].includes(this.key) ? 1 : 0; // digits: there the text shows them too
    now.watts = follow(now.watts, watts, seconds * 6);
    now.ways = ways.map((one, n) => follow(now.ways[n], one, seconds * 6));
    const steps = now.ways.map((one) => one * now.watts);
    const warmth = names.map((_, n) => room + steps.slice(n).reduce((sum, one) => sum + one, 0));
    const middle = names.map((_, n) => (names.length === 2 ? [230, 640][n] : [170, 430, 690][n]));
    this.bars.forEach(({ body, value, name }, n) => {
      const on = n < names.length;
      for (const one of [body, value, name]) one.style.display = on ? "" : "none";
      if (!on) return;
      const unknown = hides && n === 0;
      const top = unknown ? y(MOST - 25) : y(warmth[n]);
      for (const [key, one] of Object.entries({ x: middle[n] - WIDE / 2, y: top, height: FOOT - top })) body.setAttribute(key, one);
      body.classList.toggle("unknown", Boolean(unknown));
      body.classList.toggle("too-warm", n === 0 && limit !== undefined && warmth[0] > limit + 0.3);
      body.classList.toggle("is-air", n === names.length - 1);
      put(value, middle[n], Math.max(top - 14, 74), unknown ? "?" : `${show(warmth[n], fine)} °C`);
      put(name, middle[n], FOOT + 40, words.places[names[n]]);
    });
    this.drops.forEach((one, n) => {
      const on = n < ways.length;
      for (const node of [one.level, one.arrow, one.place, one.way, one.falls]) node.style.display = on && !hides ? "" : "none";
      if (!on) return;
      const [from, to] = [middle[n] + WIDE / 2, middle[n + 1] - WIDE / 2];
      const [high, low] = [y(warmth[n]), y(warmth[n + 1])];
      const x = to + 18;
      one.level.setAttribute("d", `M${from + 6} ${high}H${x + 10}`);
      one.arrow.setAttribute("d", low - high > 60 ? `M${x} ${high + 4}V${low - 48}M${x - 9} ${low - 60}L${x} ${low - 46}L${x + 9} ${low - 60}` : "");
      const centre = (from + to) / 2;
      put(one.way, centre, FOOT - 108, `${show(now.ways[n])} °C/W`);
      put(one.falls, centre, FOOT - 74, `−${show(steps[n], fine)} °C`);
      one.place.setAttribute("transform", `translate(${centre - 20} ${FOOT - 32}) rotate(90)`);
      one.heat.move(0.6 + now.watts / 3.4, seconds);
    });
    this.limit.setAttribute("d", limit === undefined ? "" : `M92 ${y(limit)}H770`);
    put(this.most, 764, limit === undefined ? 0 : y(limit) - 12, limit === undefined ? "" : words.most.replace("{n}", limit), "end");
    put(this.passes, 430, FOOT + 92, words.passes.replace("{n}", show(now.watts)));
  }
}
