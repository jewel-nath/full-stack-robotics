// What lies in the way of the heat, and what fins and a fan do for a chip.

import { follow, put, svg, text } from "../drawing/draw.js";
import { thermometer, waves } from "../drawing/heat.js";
import { CHIP, ROOM, chip, show, through } from "./heat.js";

const THICK = { aluminium: 120, steel: 120, plastic: 120, gap: 14 }; // units

/** A warm block, something 5 mm thick, and a cold plate behind it. 5 W pass. */
export class Slab {
  now = { warm: ROOM };

  constructor(words, state) {
    Object.assign(this, { names: words.names, state });
    this.left = svg("rect", { class: "warm-block", x: 40, y: 210, height: 260, rx: 8 });
    this.middle = svg("rect", { y: 210, height: 260 });
    this.right = svg("rect", { class: "cold-block", x: 520, y: 150, width: 240, height: 380, rx: 8 });
    this.says = text(200, 356, "", { class: "block-degrees" });
    this.cold = text(640, 356, "25 °C", { class: "block-degrees" });
    this.heat = waves({ count: 5, gap: 34 });
    this.kind = text(0, 510, "", { class: "mount-name" });
    this.way = text(0, 184, "", { class: "sum-word" });
    this.node = svg("svg", { class: "slab-picture", viewBox: "0 0 800 700", role: "group" }, this.right, this.left, this.middle, svg("g", { transform: "translate(330 340) rotate(90)" }, this.heat.node), this.says, this.cold, this.kind, this.way, text(190, 176, names(words, "housing"), { class: "mount-name" }), text(640, 116, words.names.cold, { class: "mount-name" }), text(400, 620, words.names.passes.replace("{n}", "5"), { class: "sum-word" }));
  }

  open() {
    this.now.warm = ROOM + 5 * through(this.state.kind);
  }

  update(seconds) {
    const { now, state } = this;
    const goal = ROOM + 5 * through(state.kind);
    now.warm = follow(now.warm, goal, seconds * 4);
    const wide = THICK[state.kind];
    this.left.setAttribute("width", 480 - wide);
    this.middle.setAttribute("x", 520 - wide);
    this.middle.setAttribute("width", wide);
    this.middle.setAttribute("class", `slab ${state.kind}`);
    this.left.classList.toggle("too-warm", now.warm > 125);
    this.says.textContent = `${show(now.warm, Math.abs(goal - ROOM) < 1 ? 1 : 0)} °C`;
    put(this.kind, 520 - wide / 2, 566, this.names.kinds[state.kind]);
    put(this.way, 520 - wide / 2, 60, `${show(through(state.kind), 2)} °C/W`);
    this.heat.move(3, seconds);
  }
}
const names = (words, one) => words.names.places[one];

/** A chip with as many fins on its back as one likes, and a fan. */
export class Sink {
  now = { warm: ROOM, turn: 0 };

  constructor(words, state) {
    const { names } = words;
    this.state = state;
    this.meter = thermometer({ x: 672, foot: 600, tall: 400, low: 0, high: 220, limit: CHIP.most });
    this.fins = Array.from({ length: 8 }, () => svg("rect", { class: "fin", y: 214, width: 12, height: 190, rx: 2 }));
    this.base = svg("rect", { class: "fin", x: 236, y: 402, width: 270, height: 26, rx: 3 });
    this.steam = waves({ count: 7, gap: 36 });
    this.steamPlace = svg("g", {}, this.steam.node);
    this.blades = svg("g", {}, [0, 120, 240].map((turn) => svg("path", { class: "blade", d: "M0 0C18 -22 22 -52 6 -66C-14 -60 -16 -24 0 0Z", transform: `rotate(${turn})` })));
    this.wind = svg("path", { class: "wind", d: "M178 260H222M178 310H222M178 360H222" });
    this.fan = svg("g", {}, svg("rect", { class: "fan-frame", x: 22, y: 230, width: 146, height: 160, rx: 14 }), svg("g", { transform: "translate(95 310)" }, this.blades, svg("circle", { class: "axle", r: 13 })), this.wind);
    this.node = svg("svg", { class: "sink-picture", viewBox: "0 0 800 700", role: "group" }, this.steamPlace, this.fins, this.base, svg("path", { class: "can-leg", d: "M330 486V560M371 486V560M412 486V560" }), svg("rect", { class: "chip-body", x: 306, y: 430, width: 130, height: 62, rx: 6 }), text(371, 470, names.places.chip, { class: "chip-name" }), this.fan, text(371, 604, names.passes.replace("{n}", CHIP.watts), { class: "sum-word" }), this.meter.node);
  }

  open() {
    this.now.warm = chip(this.state.fins, this.state.blown);
  }

  update(seconds) {
    const { now, state } = this;
    const { fins, blown } = state;
    now.warm = follow(now.warm, chip(fins, blown), seconds * 3);
    this.meter.show(now.warm);
    this.base.style.display = fins ? "" : "none";
    this.fins.forEach((one, n) => {
      one.style.display = n < fins ? "" : "none";
      one.setAttribute("x", fins > 1 ? 236 + (n * 258) / (fins - 1) : 365);
    });
    this.steamPlace.setAttribute("transform", `translate(371 ${fins ? 196 : 412})`);
    this.steam.move(fins ? Math.min(7, 1.6 + fins * 0.7) : 1.4, seconds);
    this.fan.style.display = blown ? "" : "none";
    now.turn += seconds * 500;
    this.blades.setAttribute("transform", `rotate(${now.turn % 360})`);
    this.wind.style.strokeDashoffset = -now.turn / 9;
  }
}
